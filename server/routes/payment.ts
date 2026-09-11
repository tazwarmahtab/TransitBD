import { Router } from "express";
import Stripe from "stripe";
import { storage } from "../storage";
import { Transaction } from "@shared/schema";
import { requireAuth } from "../auth";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error("STRIPE_SECRET_KEY is required in environment variables");
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2023-10-16",
});

const router = Router();

/**
 * Create a payment intent for topping up a transit card
 */
router.post("/create-intent", requireAuth, async (req, res) => {
  try {
    const { amount, transitCardId, paymentMethod = "stripe" } = req.body;

    if (!amount || !transitCardId) {
      return res.status(400).json({ error: "Amount and transitCardId are required" });
    }

    const amountInCents = Math.round(amount * 100); // Convert to cents

    // Verify transit card belongs to user
    const transitCard = await storage.getTransitCard(req.user!.id);
    if (!transitCard || transitCard.id !== transitCardId) {
      return res.status(403).json({ error: "Transit card not found or does not belong to user" });
    }

    // Create a payment intent with Stripe
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountInCents,
      currency: "bdt",
      automatic_payment_methods: {
        enabled: true,
      },
      metadata: {
        transitCardId: transitCardId.toString(),
        userId: req.user!.id.toString(),
        username: req.user!.username,
        paymentType: "top-up",
      }
    });

    // Create a pending transaction in our database
    await storage.createTransaction({
      transitCardId,
      amount: amount.toString(),
      type: "top-up",
      status: "pending",
      paymentMethod,
      paymentIntentId: paymentIntent.id,
      metadata: {
        paymentIntentId: paymentIntent.id,
      }
    });

    res.json({
      clientSecret: paymentIntent.client_secret,
    });
  } catch (error) {
    console.error("Error creating payment intent:", error);
    res.status(500).json({ error: "Failed to create payment intent" });
  }
});

/**
 * Handle Stripe webhooks
 * Note: This endpoint doesn't use the Express JSON middleware because
 * it needs the raw request body for signature verification
 */
router.post("/webhook", async (req, res) => {
  const sig = req.headers["stripe-signature"];

  if (!process.env.STRIPE_WEBHOOK_SECRET) {
    return res.status(500).send("Webhook secret is not configured");
  }

  if (!sig) {
    return res.status(400).send("No signature provided");
  }

  let event;

  try {
    // Extract raw body from request
    const rawBody = req.body;
    
    // Verify the event came from Stripe
    event = stripe.webhooks.constructEvent(
      rawBody, 
      sig, 
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err: any) {
    console.error(`Webhook signature verification failed: ${err.message}`);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the event
  switch (event.type) {
    case "payment_intent.succeeded":
      const paymentIntent = event.data.object as Stripe.PaymentIntent;
      await handleSuccessfulPayment(paymentIntent);
      break;
    case "payment_intent.payment_failed":
      await handleFailedPayment(event.data.object as Stripe.PaymentIntent);
      break;
    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  // Return a 200 response to acknowledge receipt of the event
  res.send({ received: true });
});

/**
 * Handle a successful payment
 */
async function handleSuccessfulPayment(paymentIntent: Stripe.PaymentIntent) {
  try {
    // Get metadata from the payment intent
    const { transitCardId, userId } = paymentIntent.metadata;
    const amount = (paymentIntent.amount / 100).toString(); // Convert from cents to BDT

    if (!transitCardId) {
      console.error("Missing transitCardId in payment intent metadata");
      return;
    }

    // Find the corresponding transaction in our database
    const transactions = await storage.getTransactionsByPaymentIntentId(paymentIntent.id);
    if (transactions.length === 0) {
      console.error("Transaction not found for payment intent:", paymentIntent.id);
      return;
    }

    const transaction = transactions[0] as Transaction;

    // Update transaction status
    await storage.updateTransactionStatus(transaction.id, "completed");

    // Update transit card balance
    const transitCard = await storage.getTransitCardById(parseInt(transitCardId));
    if (!transitCard) {
      console.error("Transit card not found:", transitCardId);
      return;
    }

    const newBalance = parseFloat(transitCard.balance) + parseFloat(amount);
    await storage.updateTransitCardBalance(transitCard.id, newBalance.toString());

    console.log(`Successfully topped up card ${transitCardId} with ${amount} BDT`);
  } catch (error) {
    console.error("Error handling successful payment:", error);
  }
}

/**
 * Handle a failed payment
 */
async function handleFailedPayment(paymentIntent: Stripe.PaymentIntent) {
  try {
    // Find the corresponding transaction in our database
    const transactions = await storage.getTransactionsByPaymentIntentId(paymentIntent.id);
    if (transactions.length === 0) {
      console.error("Transaction not found for payment intent:", paymentIntent.id);
      return;
    }

    const transaction = transactions[0] as Transaction;

    // Update transaction status
    await storage.updateTransactionStatus(transaction.id, "failed");

    console.log(`Payment failed for transaction ${transaction.id}`);
  } catch (error) {
    console.error("Error handling failed payment:", error);
  }
}

/**
 * Create a bKash payment for topping up a transit card
 */
router.post("/bkash/create", requireAuth, async (req, res) => {
  try {
    // This is a placeholder for bKash integration
    // In a real implementation, you would call the bKash API
    res.json({
      paymentID: "mock-bkash-" + Date.now(),
      status: "success",
      message: "bKash payment creation successful (mock)"
    });
  } catch (error) {
    console.error("Error creating bKash payment:", error);
    res.status(500).json({ error: "Failed to create bKash payment" });
  }
});

/**
 * Execute a bKash payment after user authorization
 */
router.post("/bkash/execute", requireAuth, async (req, res) => {
  try {
    // This is a placeholder for bKash integration
    // In a real implementation, you would execute the payment with bKash
    res.json({
      status: "success",
      message: "bKash payment executed successfully (mock)"
    });
  } catch (error) {
    console.error("Error executing bKash payment:", error);
    res.status(500).json({ error: "Failed to execute bKash payment" });
  }
});

/**
 * Query bKash payment status
 */
router.get("/bkash/status/:paymentId", requireAuth, async (req, res) => {
  try {
    // This is a placeholder for bKash integration
    // In a real implementation, you would check the payment status with bKash
    res.json({
      status: "completed",
      message: "bKash payment completed (mock)"
    });
  } catch (error) {
    console.error("Error querying bKash payment status:", error);
    res.status(500).json({ error: "Failed to query bKash payment status" });
  }
});

/**
 * Handle bKash callback after payment
 * This is a public endpoint that bKash will redirect to
 */
router.get("/bkash/callback", async (req, res) => {
  const { status, paymentID } = req.query;
  
  // In a real implementation, you would verify this callback with bKash
  
  // Redirect to the client app with the status
  res.redirect(`/payment-result?status=${status}&paymentId=${paymentID}`);
});

export default router;