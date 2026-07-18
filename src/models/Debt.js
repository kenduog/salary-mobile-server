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
    }
  },
  {
    timestamps: true,
    collection: "debts"
  }
);

debtSchema.index({ personId: 1, role: 1, debtDate: -1 });

export const Debt = mongoose.model("Debt", debtSchema);
