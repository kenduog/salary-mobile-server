import mongoose from "mongoose";

const debtPersonSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      unique: true
    }
  },
  {
    timestamps: true,
    collection: "debtpersons"
  }
);

export const DebtPerson = mongoose.model("DebtPerson", debtPersonSchema);
