import mongoose from 'mongoose';

const walletTransactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: ['credit', 'debit'],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    paymentMethod: {
      type: String,
      enum: ['easypaisa', 'jazzcash', 'bank_transfer', 'bitcoin', 'wallet'],
      required: false, // Made optional, validation handled in pre-save hook
    },
    paymentProof: {
      type: String, // URL to uploaded image
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    adminNotes: {
      type: String,
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    approvedAt: {
      type: Date,
    },
    description: {
      type: String,
    },
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
    },
  },
  {
    timestamps: true,
  }
);

// Pre-save validation: paymentMethod is required for credit transactions
walletTransactionSchema.pre('validate', function(next) {
  if (this.type === 'credit' && !this.paymentMethod) {
    this.invalidate('paymentMethod', 'Payment method is required for credit transactions');
  }
  // For debit transactions, paymentMethod is optional but if provided, must be valid
  if (this.type === 'debit' && !this.paymentMethod) {
    // Set default to 'wallet' for debit transactions if not provided
    this.paymentMethod = 'wallet';
  }
  next();
});

export default mongoose.model('WalletTransaction', walletTransactionSchema);
