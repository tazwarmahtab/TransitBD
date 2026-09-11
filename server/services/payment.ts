import Stripe from "stripe";
import { transitCards, transactions, splitPaymentGroups, type Transaction } from "@shared/schema";
import { db } from "../db";
import { eq, and, sql } from "drizzle-orm";
import axios from "axios";
import crypto from "crypto";
import dotenv from "dotenv";

dotenv.config();

// Stripe payment gateway
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-02-24.acacia", // Updated to match the latest version
});

// Mock API credentials for local development
// In production, these would come from environment variables
const BKASH_API_CREDENTIALS = {
  username: process.env.BKASH_USERNAME || "bkash_username",
  password: process.env.BKASH_PASSWORD || "bkash_password",
  appKey: process.env.BKASH_APP_KEY || "bkash_app_key",
  appSecret: process.env.BKASH_APP_SECRET || "bkash_app_secret",
  baseURL: process.env.BKASH_API_URL || "https://sandbox.bkash.com",
};

const NAGAD_API_CREDENTIALS = {
  merchantID: process.env.NAGAD_MERCHANT_ID || "nagad_merchant_id",
  merchantNumber: process.env.NAGAD_MERCHANT_NUMBER || "01XXXXXXXXX",
  publicKey: process.env.NAGAD_PUBLIC_KEY || "nagad_public_key",
  privateKey: process.env.NAGAD_PRIVATE_KEY || "nagad_private_key",
  baseURL: process.env.NAGAD_API_URL || "https://sandbox.nagad.com.bd",
};

const SSLCOMMERZ_CREDENTIALS = {
  storeID: process.env.SSLCOMMERZ_STORE_ID || "sslcommerz_store_id",
  storePassword: process.env.SSLCOMMERZ_PASSWORD || "sslcommerz_password",
  baseURL: process.env.SSLCOMMERZ_API_URL || "https://sandbox.sslcommerz.com",
};

// Common utils for payment integrations
interface BkashTokenResponse {
  id_token: string;
  token_type: string;
  expires_in: number;
  refresh_token: string;
}

interface NagadInitResponse {
  sensitiveData: string;
  signature: string;
  merchantId: string;
  orderId: string;
  challenge: string;
}

interface SplitDetail {
  userId: number;
  share: number;
  status: 'PENDING' | 'COMPLETED';
  paymentMethodId?: string;
}

interface TransactionMetadata {
  paymentIntentId?: string;
  phoneNumber?: string;
  provider?: string;
  paymentId?: string;
  customerInfo?: any;
  initiatedAt?: string;
  tran_id?: string;
  customerEmail?: string;
  orderId?: string;
}

// Helper type for JSON metadata column
type JsonMetadata = {
  [key: string]: any;
};

// bKash API configuration
const SANDBOX_MODE = process.env.BKASH_SANDBOX_MODE === 'true';
const BASE_URL = SANDBOX_MODE 
  ? 'https://checkout.sandbox.bka.sh/v1.2.0-beta' 
  : 'https://checkout.pay.bka.sh/v1.2.0-beta';

// bKash credentials
const APP_KEY = process.env.BKASH_APP_KEY;
const APP_SECRET = process.env.BKASH_APP_SECRET;
const USERNAME = process.env.BKASH_USERNAME;
const PASSWORD = process.env.BKASH_PASSWORD;

// Handle authentication with bKash
let authToken = '';
let tokenExpiry = new Date();

async function getAuthToken() {
  if (authToken && tokenExpiry > new Date()) {
    return authToken;
  }

  try {
    const response = await axios.post(`${BASE_URL}/checkout/token/grant`, {
      app_key: APP_KEY,
      app_secret: APP_SECRET
    }, {
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'username': USERNAME,
        'password': PASSWORD
      }
    });

    if (response.data.status === 'success') {
      authToken = response.data.id_token;
      const expiresIn = 3600 * 1000; // 1 hour in milliseconds
      tokenExpiry = new Date(Date.now() + expiresIn);
      return authToken;
    } else {
      throw new Error('Failed to get auth token: ' + response.data.status_message);
    }
  } catch (error) {
    console.error('Error getting bKash auth token:', error);
    throw error;
  }
}

export async function createPayment(amount: number, reference: string, callbackURL: string) {
  try {
    const token = await getAuthToken();
    
    const response = await axios.post(`${BASE_URL}/checkout/payment/create`, {
      amount: amount.toString(),
      currency: 'BDT',
      intent: 'sale',
      merchantInvoiceNumber: reference,
      callbackURL
    }, {
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': token,
        'X-APP-Key': APP_KEY
      }
    });

    return response.data;
  } catch (error) {
    console.error('Error creating bKash payment:', error);
    throw error;
  }
}

export async function executePayment(paymentID: string) {
  try {
    const token = await getAuthToken();
    
    const response = await axios.post(`${BASE_URL}/checkout/payment/execute/${paymentID}`, {}, {
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': token,
        'X-APP-Key': APP_KEY
      }
    });

    return response.data;
  } catch (error) {
    console.error('Error executing bKash payment:', error);
    throw error;
  }
}

export async function queryPayment(paymentID: string) {
  try {
    const token = await getAuthToken();
    
    const response = await axios.get(`${BASE_URL}/checkout/payment/query/${paymentID}`, {
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': token,
        'X-APP-Key': APP_KEY
      }
    });

    return response.data;
  } catch (error) {
    console.error('Error querying bKash payment:', error);
    throw error;
  }
}

export default {
  createPayment,
  executePayment,
  queryPayment
};

// Nagad integration
class NagadIntegration {
  async generateSignature(data: string, privateKey: string): Promise<string> {
    return crypto.createSign('RSA-SHA256')
      .update(data)
      .sign(privateKey, 'base64');
  }

  async initiatePayment(amount: number, reference: string): Promise<any> {
    try {
      const { baseURL, merchantID, merchantNumber, privateKey, publicKey } = NAGAD_API_CREDENTIALS;
      const dateTime = new Date().toISOString();
      const orderId = `ORDER-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      
      // Generate random challenge
      const challenge = crypto.randomBytes(32).toString('hex');
      
      // Create sensitive data
      const sensitiveData = {
        merchantId: merchantID,
        datetime: dateTime,
        orderId,
        challenge
      };
      
      // Encrypt using Nagad's public key
      const sensitiveDataStr = JSON.stringify(sensitiveData);
      const encryptedData = sensitiveDataStr; // In actual implementation, we'd use RSA encryption
      
      // Sign using our private key
      const signature = await this.generateSignature(sensitiveDataStr, privateKey);
      
      // Initial API call to get payment URL
      const initialResponse = await axios.post(
        `${baseURL}/api/dfs/check-out/initialize/${merchantID}/${orderId}`,
        {
          accountNumber: merchantNumber,
          dateTime,
          sensitiveData: encryptedData,
          signature
        }
      );
      
      return initialResponse.data;
    } catch (error) {
      console.error('Failed to initiate Nagad payment:', error);
      throw new Error('Failed to initiate Nagad payment');
    }
  }

  async completePayment(paymentRefId: string): Promise<any> {
    try {
      const { baseURL, merchantID } = NAGAD_API_CREDENTIALS;
      
      const response = await axios.get(
        `${baseURL}/api/dfs/verify/payment/${paymentRefId}`
      );
      
      return response.data;
    } catch (error) {
      console.error('Failed to complete Nagad payment:', error);
      throw new Error('Failed to complete Nagad payment');
    }
  }
}

// SSLCOMMERZ integration
class SSLCommerzIntegration {
  async initiatePayment(amount: number, customerInfo: any, productInfo: any, callbackURL: string): Promise<any> {
    try {
      const { baseURL, storeID, storePassword } = SSLCOMMERZ_CREDENTIALS;
      
      const response = await axios.post(
        `${baseURL}/gwprocess/v4/api.php`,
        {
          store_id: storeID,
          store_passwd: storePassword,
          total_amount: amount,
          currency: 'BDT',
          tran_id: `TRAN-${Date.now()}`,
          success_url: `${callbackURL}/success`,
          fail_url: `${callbackURL}/fail`,
          cancel_url: `${callbackURL}/cancel`,
          cus_name: customerInfo.name,
          cus_email: customerInfo.email,
          cus_phone: customerInfo.phone,
          shipping_method: 'NO',
          product_name: productInfo.name,
          product_category: 'Transit',
          product_profile: 'general',
          cus_add1: customerInfo.address || 'Dhaka'
        }
      );
      
      return response.data;
    } catch (error) {
      console.error('Failed to initiate SSLCOMMERZ payment:', error);
      throw new Error('Failed to initiate SSLCOMMERZ payment');
    }
  }

  async validateTransaction(valId: string): Promise<any> {
    try {
      const { baseURL, storeID, storePassword } = SSLCOMMERZ_CREDENTIALS;
      
      const response = await axios.get(
        `${baseURL}/validator/api/validationserverAPI.php?val_id=${valId}&store_id=${storeID}&store_passwd=${storePassword}&format=json`
      );
      
      return response.data;
    } catch (error) {
      console.error('Failed to validate SSLCOMMERZ transaction:', error);
      throw new Error('Failed to validate SSLCOMMERZ transaction');
    }
  }
}

// City Bank integration
class CityBankIntegration {
  async initiatePayment(amount: number, orderId: string, customerEmail: string): Promise<any> {
    try {
      // In actual implementation, would use real City Bank API endpoints and credentials
      const response = await axios.post(
        `https://citybank-api.example.com/api/payment/initiate`,
        {
          amount,
          orderId,
          customerEmail,
          currency: 'BDT',
          callbackUrl: `https://transitbd.com/api/payment/citybank/callback`
        },
        {
          headers: {
            'Authorization': `Bearer ${process.env.CITY_BANK_API_KEY || 'test_api_key'}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      return response.data;
    } catch (error) {
      console.error('Failed to initiate City Bank payment:', error);
      throw new Error('Failed to initiate City Bank payment');
    }
  }

  async checkPaymentStatus(transactionId: string): Promise<any> {
    try {
      // In actual implementation, would use real City Bank API endpoints
      const response = await axios.get(
        `https://citybank-api.example.com/api/payment/status/${transactionId}`,
        {
          headers: {
            'Authorization': `Bearer ${process.env.CITY_BANK_API_KEY || 'test_api_key'}`
          }
        }
      );
      
      return response.data;
    } catch (error) {
      console.error('Failed to check City Bank payment status:', error);
      throw new Error('Failed to check City Bank payment status');
    }
  }
}

// Initialize payment gateway integrations
const nagadIntegration = new NagadIntegration();
const sslCommerzIntegration = new SSLCommerzIntegration();
const cityBankIntegration = new CityBankIntegration();

export class PaymentService {
  // New methods for bKash, Nagad, SSLCOMMERZ, and City Bank integrations
  
  async createBkashPayment(amount: number, transitCardId: number, phoneNumber: string): Promise<any> {
    try {
      // Create a pending transaction first
      const [transaction] = await db
        .insert(transactions)
        .values({
          transitCardId,
          amount: amount.toString(),
          type: 'TOPUP',
          paymentMethod: 'BKASH',
          status: 'PENDING',
          metadata: { phoneNumber, provider: 'BKASH' }
        })
        .returning();
      
      // In real implementation, use the createPayment to initiate a payment
      const callbackURL = `https://transitbd.com/api/payments/bkash/callback`;
      const bkashResponse = await createPayment(
        amount,
        phoneNumber,
        callbackURL
      );
      
      // Update transaction with bKash payment ID
      await this.updateTransactionMetadata(transaction.id, {
        phoneNumber,
        provider: 'BKASH',
        paymentId: bkashResponse.paymentID || 'mock-payment-id'
      });
      
      return {
        paymentId: bkashResponse.paymentID || 'mock-payment-id',
        transactionId: transaction.id,
        status: "PENDING",
        paymentURL: bkashResponse.bkashURL || 'https://sandbox.bkash.com/payment',
        callbackURL
      };
    } catch (error) {
      console.error('bKash payment creation failed:', error);
      throw new Error('Failed to create bKash payment');
    }
  }
  
  async createNagadPayment(amount: number, transitCardId: number, phoneNumber: string): Promise<any> {
    try {
      // Create a pending transaction first
      const [transaction] = await db
        .insert(transactions)
        .values({
          transitCardId,
          amount: amount.toString(),
          type: 'TOPUP',
          paymentMethod: 'NAGAD',
          status: 'PENDING',
          metadata: { phoneNumber, provider: 'NAGAD' }
        })
        .returning();
      
      // In real implementation, use the nagadIntegration to initiate a payment
      const nagadResponse = await nagadIntegration.initiatePayment(
        amount,
        phoneNumber
      );
      
      // Update transaction with Nagad payment ID
      await this.updateTransactionMetadata(transaction.id, {
        phoneNumber,
        provider: 'NAGAD',
        paymentId: nagadResponse.paymentRefId || 'mock-payment-id'
      });
      
      return {
        paymentId: nagadResponse.paymentRefId || 'mock-payment-id',
        transactionId: transaction.id,
        status: "PENDING",
        paymentURL: nagadResponse.callbackURL || 'https://sandbox.nagad.com.bd/payment',
      };
    } catch (error) {
      console.error('Nagad payment creation failed:', error);
      throw new Error('Failed to create Nagad payment');
    }
  }
  
  async createSSLCommerzPayment(
    amount: number, 
    transitCardId: number, 
    customerInfo: { name: string; email: string; phone: string; address?: string }
  ): Promise<any> {
    try {
      // Create a pending transaction first
      const [transaction] = await db
        .insert(transactions)
        .values({
          transitCardId,
          amount: amount.toString(),
          type: 'TOPUP',
          paymentMethod: 'CARD',
          status: 'PENDING',
          metadata: { provider: 'SSLCOMMERZ', customerInfo }
        })
        .returning();
      
      // In real implementation, use the sslCommerzIntegration to initiate a payment
      const callbackURL = `https://transitbd.com/api/payments/sslcommerz/callback`;
      const productInfo = {
        name: `Transit Card Top Up - ${transitCardId}`,
        category: 'Transit'
      };
      
      const sslResponse = await sslCommerzIntegration.initiatePayment(
        amount,
        customerInfo,
        productInfo,
        callbackURL
      );
      
      // Update transaction with SSL payment info
      await this.updateTransactionMetadata(transaction.id, {
        provider: 'SSLCOMMERZ',
        customerInfo,
        tran_id: sslResponse.tran_id || `TRAN-${Date.now()}`
      });
      
      return {
        transactionId: transaction.id,
        status: "PENDING",
        paymentURL: sslResponse.GatewayPageURL || 'https://sandbox.sslcommerz.com/payment',
        tran_id: sslResponse.tran_id || `TRAN-${Date.now()}`
      };
    } catch (error) {
      console.error('SSLCOMMERZ payment creation failed:', error);
      throw new Error('Failed to create SSLCOMMERZ payment');
    }
  }
  
  async createCityBankPayment(amount: number, transitCardId: number, customerEmail: string): Promise<any> {
    try {
      // Create a pending transaction first
      const [transaction] = await db
        .insert(transactions)
        .values({
          transitCardId,
          amount: amount.toString(),
          type: 'TOPUP',
          paymentMethod: 'CARD',
          status: 'PENDING',
          metadata: { provider: 'CITYBANK', customerEmail }
        })
        .returning();
      
      // In real implementation, use the cityBankIntegration to initiate a payment
      const orderId = `ORDER-${Date.now()}-${transitCardId}`;
      
      const cityBankResponse = await cityBankIntegration.initiatePayment(
        amount,
        orderId,
        customerEmail
      );
      
      // Update transaction with City Bank payment info
      await this.updateTransactionMetadata(transaction.id, {
        provider: 'CITYBANK',
        customerEmail,
        orderId,
        paymentId: cityBankResponse.transactionId || 'mock-transaction-id'
      });
      
      return {
        transactionId: transaction.id,
        cityBankTransactionId: cityBankResponse.transactionId || 'mock-transaction-id',
        status: "PENDING",
        paymentURL: cityBankResponse.paymentURL || 'https://sandbox.citybank.com/payment',
        orderId
      };
    } catch (error) {
      console.error('City Bank payment creation failed:', error);
      throw new Error('Failed to create City Bank payment');
    }
  }
  async createStripePayment(amount: number, transitCardId: number, currency: string = "bdt") {
    try {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to smallest currency unit
        currency,
        metadata: {
          transitCardId: transitCardId.toString(),
          type: 'TOPUP'
        }
      });

      // Create a pending transaction
      const [transaction] = await db
        .insert(transactions)
        .values({
          transitCardId,
          amount: amount.toString(),
          type: 'TOPUP',
          paymentMethod: 'CARD',
          status: 'PENDING',
          metadata: { paymentIntentId: paymentIntent.id }
        })
        .returning();

      return {
        clientSecret: paymentIntent.client_secret,
        transactionId: transaction.id
      };
    } catch (error) {
      console.error('Stripe payment creation failed:', error);
      throw new Error('Failed to create payment intent');
    }
  }

  async handleStripeWebhook(event: Stripe.Event) {
    try {
      switch (event.type) {
        case 'payment_intent.succeeded': {
          const paymentIntent = event.data.object as Stripe.PaymentIntent;
          const transitCardId = parseInt(paymentIntent.metadata.transitCardId);
          const amount = paymentIntent.amount / 100;

          // Update transaction status using JsonMetadata type
          const [transaction] = await db
            .select()
            .from(transactions)
            .where(
              eq(transactions.status, 'PENDING')
            );

          const metadata = transaction?.metadata as JsonMetadata;
          if (metadata?.paymentIntentId === paymentIntent.id) {
            await db
              .update(transactions)
              .set({
                status: 'COMPLETED'
              })
              .where(eq(transactions.id, transaction.id));

            // Update transit card balance
            await db
              .update(transitCards)
              .set({
                balance: sql`CAST(balance AS DECIMAL) + ${amount}`
              })
              .where(eq(transitCards.id, transitCardId));
          }
          break;
        }
        case 'payment_intent.payment_failed': {
          const paymentIntent = event.data.object as Stripe.PaymentIntent;

          // Update transaction status - using a more type-safe approach
          const [transaction] = await db
            .select()
            .from(transactions)
            .where(eq(transactions.status, 'PENDING'));

          const metadata = transaction?.metadata as JsonMetadata;
          if (metadata?.paymentIntentId === paymentIntent.id) {
            await db
              .update(transactions)
              .set({ status: 'FAILED' })
              .where(eq(transactions.id, transaction.id));
          }
          break;
        }
      }
    } catch (error) {
      console.error('Webhook handling failed:', error);
      throw error;
    }
  }

  async updateTransactionMetadata(id: number, newMetadata: Partial<TransactionMetadata>) {
    try {
      const [transaction] = await db
        .select()
        .from(transactions)
        .where(eq(transactions.id, id));

      if (!transaction) {
        throw new Error('Transaction not found');
      }

      const existingMetadata = (transaction.metadata || {}) as JsonMetadata;
      const updatedMetadata = {
        ...existingMetadata,
        ...newMetadata
      };

      await db
        .update(transactions)
        .set({ metadata: updatedMetadata })
        .where(eq(transactions.id, id));

      return true;
    } catch (error) {
      console.error('Failed to update transaction metadata:', error);
      throw error;
    }
  }

  async initiateMobilePayment(
    type: "BKASH" | "NAGAD",
    amount: number,
    transitCardId: number,
    phoneNumber: string
  ) {
    try {
      // Create a pending transaction first
      const [transaction] = await db
        .insert(transactions)
        .values({
          transitCardId,
          amount: amount.toString(),
          type: 'TOPUP',
          paymentMethod: type,
          status: 'PENDING',
          metadata: { phoneNumber } as JsonMetadata
        })
        .returning();

      // This would integrate with bKash/Nagad APIs in production
      const paymentId = Math.random().toString(36).substring(7);

      // Update transaction with payment ID using type-safe metadata
      const metadata = (transaction.metadata || {}) as JsonMetadata;
      await this.updateTransactionMetadata(transaction.id, {
        ...metadata,
        paymentId
      });

      return {
        paymentId,
        transactionId: transaction.id,
        status: "PENDING",
        amount,
        provider: type,
      };
    } catch (error) {
      console.error('Mobile payment initiation failed:', error);
      throw new Error('Failed to initiate mobile payment');
    }
  }

  async verifyMobilePayment(transactionId: number) {
    try {
      // Get the transaction
      const [transaction] = await db
        .select()
        .from(transactions)
        .where(eq(transactions.id, transactionId));

      if (!transaction) {
        throw new Error('Transaction not found');
      }

      // In production, verify with the actual payment provider
      // For now, simulate success
      const success = Math.random() > 0.1; // 90% success rate

      if (success) {
        // Update transaction status
        await db
          .update(transactions)
          .set({
            status: 'COMPLETED'
          })
          .where(eq(transactions.id, transaction.id));

        // Update transit card balance
        await db
          .update(transitCards)
          .set({
            balance: sql`CAST(balance AS DECIMAL) + ${transaction.amount}`
          })
          .where(eq(transitCards.id, transaction.transitCardId));

        return {
          status: "COMPLETED",
          transactionId: `${transaction.id}_${Date.now()}`,
        };
      } else {
        await db
          .update(transactions)
          .set({ status: 'FAILED' })
          .where(eq(transactions.id, transaction.id)); // Fixed missing parenthesis

        return {
          status: "FAILED",
          error: "Payment verification failed",
        };
      }
    } catch (error) {
      console.error('Payment verification failed:', error);
      throw new Error('Failed to verify payment');
    }
  }

  async initiateSplitPayment(
    amount: number,
    transitCardId: number,
    splitGroupId: number,
    paymentMethod: string
  ): Promise<Transaction> {
    try {
      const group = await db
        .select()
        .from(splitPaymentGroups)
        .where(eq(splitPaymentGroups.id, splitGroupId))
        .then(rows => rows[0]);

      if (!group) {
        throw new Error('Split payment group not found');
      }

      // Cast members to the correct type
      const members = group.members as Array<{ userId: number; percentage: number }>;
      const splitDetails: SplitDetail[] = members.map(member => ({
        userId: member.userId,
        share: (amount * member.percentage) / 100,
        status: 'PENDING'
      }));

      // Create the split payment transaction
      const [transaction] = await db
        .insert(transactions)
        .values({
          transitCardId,
          amount: amount.toString(),
          type: 'SPLIT_PAYMENT',
          paymentMethod,
          status: 'PENDING',
          splitGroupId,
          splitDetails,
          metadata: { initiatedAt: new Date().toISOString() }
        })
        .returning();

      return transaction;
    } catch (error) {
      console.error('Split payment initiation failed:', error);
      throw new Error('Failed to initiate split payment');
    }
  }

  async approveSplitPaymentShare(
    transactionId: number,
    userId: number,
    paymentMethodId: string
  ) {
    try {
      const [transaction] = await db
        .select()
        .from(transactions)
        .where(eq(transactions.id, transactionId));

      if (!transaction) {
        throw new Error('Transaction not found');
      }

      // Safely type the splitDetails
      const splitDetails = transaction.splitDetails as SplitDetail[] || [];
      const updatedSplitDetails = splitDetails.map(detail =>
        detail.userId === userId
          ? { ...detail, status: 'COMPLETED' as const, paymentMethodId }
          : detail
      );

      await db
        .update(transactions)
        .set({
          splitDetails: updatedSplitDetails,
          status: updatedSplitDetails.every(d => d.status === 'COMPLETED')
            ? 'COMPLETED'
            : 'PENDING'
        })
        .where(eq(transactions.id, transactionId));

      // Update transit card balance if all shares are paid
      if (updatedSplitDetails.every(d => d.status === 'COMPLETED')) {
        await db
          .update(transitCards)
          .set({
            balance: sql`CAST(balance AS DECIMAL) + ${transaction.amount}`
          })
          .where(eq(transitCards.id, transaction.transitCardId));
      }

      return true;
    } catch (error) {
      console.error('Split payment share approval failed:', error);
      throw new Error('Failed to approve split payment share');
    }
  }

  async queryPayment(paymentID: string) {
    try {
      const token = await getAuthToken();
      
      const response = await axios.get(`${BASE_URL}/checkout/payment/query/${paymentID}`, {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': token,
          'X-APP-Key': APP_KEY
        }
      });

      return response.data;
    } catch (error) {
      console.error('Error querying bKash payment:', error);
      throw error;
    }
  }

  async executePayment(paymentID: string) {
    try {
      const token = await getAuthToken();
      
      const response = await axios.post(`${BASE_URL}/checkout/payment/execute/${paymentID}`, {}, {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        'Authorization': token,
        'X-APP-Key': APP_KEY
      }
    });

      return response.data;
    } catch (error) {
      console.error('Error executing bKash payment:', error);
      throw error;
    }
  }
}

export const paymentService = new PaymentService();