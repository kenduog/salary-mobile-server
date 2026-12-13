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
    },
    /** Giao dịch sinh ra từ công nợ: open = lúc cho vay/đi vay, repay = lúc trả nợ. */
    debtId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Debt",
      default: null
    },
    debtAction: {
      type: String,
      enum: ["open", "repay", null],
      default: null
    }
  },
  {
    timestamps: true,
    collection: "transactions"
  }
);

transactionSchema.index({ date: -1, categoryId: 1 });
transactionSchema.index({ categoryId: 1 });
transactionSchema.index({ debtId: 1 });

export const Transaction = mongoose.model("Transaction", transactionSchema);
