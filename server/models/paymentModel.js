import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    // ADDED: links the payment to the logged-in user
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // ADDED: links the payment to the resident profile
    resident: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Resident",
      required: true,
    },

    // ADDED: fixed monthly fee for MVP
    amount: {
      type: Number,
      required: true,
      default: 100,
      min: 0,
    },

    // ADDED: identifies which month this payment is for
    // Example: "2026-03"
    billingMonth: {
      type: String,
      required: true,
      trim: true,
    },

    // ADDED: payment status flow for MVP
    status: {
      type: String,
      enum: ["pending", "paid", "failed"],
      default: "pending",
    },

    // ADDED: payment provider name
    paymentMethod: {
      type: String,
      default: "paymongo",
      trim: true,
    },

    // ADDED: PayMongo reference fields for tracking
    paymongoLinkId: {
      type: String,
      default: null,
      trim: true,
    },

    paymongoCheckoutUrl: {
      type: String,
      default: null,
      trim: true,
    },

    // ADDED: when the payment was successfully completed
    paidAt: {
      type: Date,
      default: null,
    },

    // ADDED: when the payment expires (30 days after paidAt)
    expiresAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// ADDED: prevents duplicate payment records for the same resident in the same billing month
paymentSchema.index({ resident: 1, billingMonth: 1 }, { unique: true });

const Payment = mongoose.model("Payment", paymentSchema);

export default Payment;