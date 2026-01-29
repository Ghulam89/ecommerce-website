import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'admin',
    },
    wallet: {
      cardNumber: {
        type: String,
        unique: true,
        sparse: true,
      },
      cvc: {
        type: String,
      },
      balance: {
        type: Number,
        default: 0,
      },
    },
    profile: {
      phone: String,
      address: String,
      city: String,
      country: String,
      zipCode: String,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Generate wallet card number and CVC on first save
userSchema.pre('save', async function (next) {
  if (this.isNew && !this.wallet.cardNumber) {
    // Generate unique 16-digit card number
    const cardNumber = '4' + Math.random().toString().slice(2, 18).substring(0, 15);
    this.wallet.cardNumber = cardNumber;
    
    // Generate 3-digit CVC
    this.wallet.cvc = Math.floor(100 + Math.random() * 900).toString();
  }
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.model('User', userSchema);
