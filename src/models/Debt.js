import mongoose from "mongoose";

const debtSchema = new mongoose.Schema(
  {
    personId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DebtPerson",
      required: true
    },
    role: {
      type: String,
      enum: ["debtor", "creditor"],
      required: true
    },
    amount: {
      type: Number,
      required: true,
      min: 1
    },
    paidAmount: {
      type: Number,
      default: 0,
      min: 0
    },
    note: {
      type: String,
      default: ""
    },
    debtDate: {
      type: Date,
      required: true,
      default: Date.now
    },
    /** Khoản chi/thu tự tạo lúc cho vay/đi vay (null với nợ cũ hoặc khi tắt tự tạo). */
    transactionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Transaction",
      default: null
    }
  },
  {
    timestamps: true,
    collection: "debts"
  }
);

debtSchema.index({ personId: 1, role: 1, debtDate: -1 });

export const Debt = mongoose.model("Debt", debtSchema);
