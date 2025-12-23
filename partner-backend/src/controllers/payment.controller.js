import { v4 as uuid } from 'uuid';
import { Payment } from '../models/Payment.js';

export const processPayment = async (req, res) => {
  try {
    const { userId, amount, method } = req.body;

    if (!userId || !amount) {
      return res.status(400).json({ message: 'Missing payment details.' });
    }

    const payment = await Payment.create({
      paymentId: uuid(),
      userId,
      amount,
      method,
      provider: process.env.PAYMENT_PROVIDER || 'mock-gateway',
      status: 'successful'
    });

    res.status(201).json({
      paymentId: payment.paymentId,
      status: payment.status
    });
  } catch (error) {
    console.error('Processing payment failed', error);
    res.status(500).json({ message: 'Payment processing failed.' });
  }
};

export const getPaymentStatus = async (req, res) => {
  try {
    const payment = await Payment.findOne({ paymentId: req.params.id }).lean();

    if (!payment) {
      return res.status(404).json({ message: 'Payment not found.' });
    }

    res.json(payment);
  } catch (error) {
    console.error('Fetching payment failed', error);
    res.status(500).json({ message: 'Unable to fetch payment.' });
  }
};


