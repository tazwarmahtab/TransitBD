import axios from "axios";
import { db } from "../db";
import { transactions, transitCards } from "@shared/schema";
import { eq } from "drizzle-orm";

// Define types for bKash API responses
interface BkashTokenResponse {
  id_token: string;
  token_type: string;
  expires_in: number;
  refresh_token: string;
}

interface BkashCreatePaymentResponse {
  paymentID: string;
  createTime: string;
  orgLogo: string;
  orgName: string;
  transactionStatus: string;
  amount: string;
  currency: string;
  intent: string;
  merchantInvoiceNumber: string;
  bkashURL?: string;
}

interface BkashExecutePaymentResponse {
  paymentID: string;
  customerMsisdn: string;
  trxID: string;
  amount: string;
  transactionStatus: string;
  paymentExecuteTime: string;
  currency: string;
  intent: string;
  merchantInvoiceNumber: string;
}

/**
 * Service for handling bKash payment processing
 */
export class BkashService {
  private authToken: string | null = null;
  private tokenExpiry: number = 0;
  private readonly baseUrl: string;
  
  constructor() {
    const isSandbox = process.env.BKASH_SANDBOX === "true";
    this.baseUrl = isSandbox 
      ? "https://tokenized.sandbox.bka.sh/v1.2.0-beta"
      : "https://tokenized.pay.bka.sh/v1.2.0-beta";
  }
  
  /**
   * Get valid auth token for bKash API
   * Handles token refreshing when expired
   */
  private async getAuthToken(): Promise<string> {
    const now = Date.now();
    
    // Return existing token if still valid
    if (this.authToken && this.tokenExpiry > now) {
      return this.authToken;
    }
    
    try {
      // Check for required environment variables
      if (!process.env.BKASH_USERNAME || !process.env.BKASH_PASSWORD || 
          !process.env.BKASH_APP_KEY || !process.env.BKASH_APP_SECRET) {
        throw new Error("Missing required bKash credentials");
      }
      
      // Request new token
      const response = await axios.post<BkashTokenResponse>(
        `${this.baseUrl}/tokenized/checkout/token/grant`,
        {
          app_key: process.env.BKASH_APP_KEY,
          app_secret: process.env.BKASH_APP_SECRET,
        },
        {
          headers: {
            username: process.env.BKASH_USERNAME,
            password: process.env.BKASH_PASSWORD,
          },
        }
      );
      
      // Save token and calculate expiry time (subtracting 60 seconds for safety)
      this.authToken = response.data.id_token;
      this.tokenExpiry = now + (response.data.expires_in - 60) * 1000;
      
      return this.authToken;
    } catch (error) {
      console.error("bKash token grant error:", error);
      throw new Error("Failed to authenticate with bKash");
    }
  }
  
  /**
   * Create a bKash payment request
   * @param amount Amount to charge in BDT
   * @param transitCardId ID of the transit card to top up
   * @returns Payment creation response with bKash redirect URL
   */
  async createPayment(amount: number, transitCardId: number): Promise<BkashCreatePaymentResponse> {
    try {
      // Get auth token
      const token = await this.getAuthToken();
      
      // Retrieve transit card data
      const [card] = await db
        .select()
        .from(transitCards)
        .where(eq(transitCards.id, transitCardId));
        
      if (!card) {
        throw new Error("Transit card not found");
      }
      
      // Create a unique invoice number using card number and timestamp
      const invoiceNumber = `TOPUP-${card.cardNumber}-${Date.now()}`;
      
      // Calculate callback URL (should be deployed URL in production)
      const callbackURL = process.env.BKASH_CALLBACK_URL || 
        `${process.env.APP_URL || 'http://localhost:5000'}/payment/bkash/callback`;
      
      // Create payment request
      const response = await axios.post<BkashCreatePaymentResponse>(
        `${this.baseUrl}/tokenized/checkout/create`,
        {
          mode: "0011",
          payerReference: card.cardNumber,
          callbackURL,
          amount: amount.toString(),
          currency: "BDT",
          intent: "sale",
          merchantInvoiceNumber: invoiceNumber,
        },
        {
          headers: {
            Authorization: token,
            "X-APP-Key": process.env.BKASH_APP_KEY,
          },
        }
      );
      
      // Create pending transaction record
      await db.insert(transactions).values({
        type: "TOPUP",
        status: "PENDING",
        transitCardId: transitCardId,
        amount: amount.toString(),
        paymentMethod: "BKASH",
        paymentIntentId: response.data.paymentID,
        metadata: {
          invoiceNumber,
          cardNumber: card.cardNumber,
        },
      });
      
      return response.data;
    } catch (error) {
      console.error("bKash payment creation error:", error);
      throw new Error("Failed to create bKash payment");
    }
  }
  
  /**
   * Execute a bKash payment after user authorization
   * @param paymentId Payment ID from bKash create payment response
   * @returns Payment execution response with transaction details
   */
  async executePayment(paymentId: string): Promise<BkashExecutePaymentResponse> {
    try {
      // Get auth token
      const token = await this.getAuthToken();
      
      // Execute payment
      const response = await axios.post<BkashExecutePaymentResponse>(
        `${this.baseUrl}/tokenized/checkout/execute`,
        {
          paymentID: paymentId,
        },
        {
          headers: {
            Authorization: token,
            "X-APP-Key": process.env.BKASH_APP_KEY,
          },
        }
      );
      
      // Find and update the transaction
      const [transaction] = await db
        .select()
        .from(transactions)
        .where(eq(transactions.paymentIntentId, paymentId));
        
      if (!transaction) {
        throw new Error("Transaction not found");
      }
      
      // Update transaction with success status
      const status = response.data.transactionStatus === "Completed" ? "COMPLETED" : "FAILED";
      await db
        .update(transactions)
        .set({
          status,
          metadata: {
            ...transaction.metadata,
            trxID: response.data.trxID,
            customerMsisdn: response.data.customerMsisdn,
          },
        })
        .where(eq(transactions.id, transaction.id));
        
      // Update transit card balance if payment was successful
      if (status === "COMPLETED") {
        const amount = parseFloat(transaction.amount);
        await db
          .update(transitCards)
          .set({
            balance: db.raw(`balance + ${amount}`),
            updatedAt: new Date(),
          })
          .where(eq(transitCards.id, transaction.transitCardId));
      }
      
      return response.data;
    } catch (error) {
      console.error("bKash payment execution error:", error);
      
      // Try to update transaction status if possible
      try {
        // Find transaction by payment ID
        const [transaction] = await db
          .select()
          .from(transactions)
          .where(eq(transactions.paymentIntentId, paymentId));
          
        if (transaction) {
          // Update transaction with failed status
          await db
            .update(transactions)
            .set({
              status: "FAILED",
              metadata: {
                ...transaction.metadata,
                error: error instanceof Error ? error.message : "Unknown error",
              },
            })
            .where(eq(transactions.id, transaction.id));
        }
      } catch (updateError) {
        console.error("Failed to update transaction status:", updateError);
      }
      
      throw new Error("Failed to execute bKash payment");
    }
  }
  
  /**
   * Query payment status from bKash
   * @param paymentId Payment ID to query
   * @returns Updated payment status
   */
  async queryPayment(paymentId: string): Promise<any> {
    try {
      // Get auth token
      const token = await this.getAuthToken();
      
      // Query payment
      const response = await axios.post(
        `${this.baseUrl}/tokenized/checkout/payment/status`,
        {
          paymentID: paymentId,
        },
        {
          headers: {
            Authorization: token,
            "X-APP-Key": process.env.BKASH_APP_KEY,
          },
        }
      );
      
      return response.data;
    } catch (error) {
      console.error("bKash payment query error:", error);
      throw new Error("Failed to query bKash payment status");
    }
  }
}

export const bkashService = new BkashService();