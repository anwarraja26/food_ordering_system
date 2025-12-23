import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
  {
    paymentId: { type: String, required: true, unique: true },
    userId: { type: String, required: true },
    amount: { type: Number, required: true },
    status: {
      type: String,
      enum: ['pending', 'successful', 'failed'],
      default: 'pending'
    },
    method: String,
    provider: String
  },
  { timestamps: true }
);

export const Payment = mongoose.model('Payment', paymentSchema);
