import express from 'express';
import { paymentService } from '../services/payment';

const router = express.Router();

// Create bKash payment
router.post('/bkash/create', async (req, res) => {
  try {
    const { amount, transitCardId, phoneNumber } = req.body;
    
    if (!amount || !transitCardId || !phoneNumber) {
      return res.status(400).json({ error: 'Missing required parameters' });
    }
    
    const payment = await paymentService.createBkashPayment(amount, transitCardId, phoneNumber);
    res.json(payment);
  } catch (error) {
    console.error('bKash payment creation error:', error);
    res.status(500).json({ error: 'Failed to create bKash payment' });
  }
});

// Handle bKash callback
router.get('/bkash/callback', async (req, res) => {
  try {
    const { paymentID, status } = req.query;
    
    if (!paymentID) {
      return res.status(400).json({ error: 'Missing payment ID' });
    }
    
    if (status === 'success') {
      // Query payment status instead of direct execution
      const result = await paymentService.queryPayment(paymentID.toString());
      
      if (result.transactionStatus === 'Completed') {
        return res.redirect('/payment/success');
      }
    }
    
    // Payment failed or canceled
    return res.redirect('/payment/failure');
  } catch (error) {
    console.error('bKash callback error:', error);
    res.redirect('/payment/failure');
  }
});

export default router;