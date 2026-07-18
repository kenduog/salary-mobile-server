import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    date: {
      type: Date,
      required: true
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true
    },
    amount: {
      type: Number,
      required: true,
      min: 1
    },
    note: {
      type: String,
      default: ""
    }
  },
  {
    timestamps: true,
    collection: "transactions"
  }
);

transactionSchema.index({ date: -1, categoryId: 1 });
transactionSchema.index({ categoryId: 1 });

export const Transaction = mongoose.model("Transaction", transactionSchema);
