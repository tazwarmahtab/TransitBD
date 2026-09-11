import Stripe from "stripe";
import { db } from "../db";
import { transactions, transitCards } from "@shared/schema";
import { eq } from "drizzle-orm";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error("Missing required Stripe key: STRIPE_SECRET_KEY");
}

// Initialize Stripe
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2023-10-16",
});

/**
 * Service for handling Stripe payment processing
 */
export class StripeService {
  /**
   * Create a payment intent for topping up a transit card
   * @param amount Amount to charge in local currency (BDT)
   * @param transitCardId ID of the transit card to top up
   * @returns Client secret for the payment intent
   */
  async createPaymentIntent(amount: number, transitCardId: number) {
    try {
      // Retrieve the transit card to ensure it exists and to include its number in the metadata
      const [card] = await db
        .select()
        .from(transitCards)
        .where(eq(transitCards.id, transitCardId));

      if (!card) {
        throw new Error("Transit card not found");
      }

      // Create a payment intent with Stripe
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to smallest currency unit (paisa)
        currency: "bdt", // Bangladeshi Taka
        metadata: {
          transitCardId: transitCardId.toString(),
          cardNumber: card.cardNumber,
          type: "TOPUP",
        },
      });

      // Create a pending transaction in our database
      await db.insert(transactions).values({
        type: "TOPUP",
        status: "PENDING",
        transitCardId: transitCardId,
        amount: amount.toString(),
        paymentMethod: "STRIPE",
        paymentIntentId: paymentIntent.id,
        metadata: {
          cardNumber: card.cardNumber,
        },
      });

      return {
        clientSecret: paymentIntent.client_secret,
      };
    } catch (error) {
      console.error("Error creating payment intent:", error);
      throw error;
    }
  }

  /**
   * Handle Stripe webhook events for payment processing
   * @param event Stripe webhook event
   */
  async handleWebhookEvent(event: Stripe.Event) {
    try {
      switch (event.type) {
        case "payment_intent.succeeded":
          await this.handlePaymentIntentSucceeded(event.data.object as Stripe.PaymentIntent);
          break;
        case "payment_intent.payment_failed":
          await this.handlePaymentIntentFailed(event.data.object as Stripe.PaymentIntent);
          break;
        default:
          console.log(`Unhandled event type: ${event.type}`);
      }
    } catch (error) {
      console.error("Error handling webhook event:", error);
      throw error;
    }
  }

  /**
   * Handle successful payment intent completion
   * @param paymentIntent The completed payment intent from Stripe
   */
  private async handlePaymentIntentSucceeded(paymentIntent: Stripe.PaymentIntent) {
    try {
      // Update the transaction status in our database
      const [transaction] = await db
        .select()
        .from(transactions)
        .where(eq(transactions.paymentIntentId, paymentIntent.id));

      if (!transaction) {
        console.error(`Transaction not found for payment intent: ${paymentIntent.id}`);
        return;
      }

      // Update transaction status to COMPLETED
      await db
        .update(transactions)
        .set({ status: "COMPLETED" })
        .where(eq(transactions.id, transaction.id));

      // Update the transit card balance
      const amount = parseFloat(transaction.amount);
      await db
        .update(transitCards)
        .set({
          balance: db.raw(`balance + ${amount}`),
          updatedAt: new Date(),
        })
        .where(eq(transitCards.id, transaction.transitCardId));

      console.log(`Successfully processed payment for transaction ${transaction.id}`);
    } catch (error) {
      console.error("Error handling successful payment:", error);
      throw error;
    }
  }

  /**
   * Handle failed payment intent
   * @param paymentIntent The failed payment intent from Stripe
   */
  private async handlePaymentIntentFailed(paymentIntent: Stripe.PaymentIntent) {
    try {
      // Update the transaction status in our database
      const [transaction] = await db
        .select()
        .from(transactions)
        .where(eq(transactions.paymentIntentId, paymentIntent.id));

      if (!transaction) {
        console.error(`Transaction not found for payment intent: ${paymentIntent.id}`);
        return;
      }

      // Update transaction status to FAILED
      await db
        .update(transactions)
        .set({ 
          status: "FAILED",
          metadata: {
            ...transaction.metadata,
            failureReason: paymentIntent.last_payment_error?.message || "Payment failed",
          }
        })
        .where(eq(transactions.id, transaction.id));

      console.log(`Marked payment as failed for transaction ${transaction.id}`);
    } catch (error) {
      console.error("Error handling failed payment:", error);
      throw error;
    }
  }
}

export const stripeService = new StripeService();