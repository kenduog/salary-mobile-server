import mongoose from "mongoose";

const fundEntrySchema = new mongoose.Schema(
  {
    // Dương = nạp vào quỹ, âm = rút ra khỏi quỹ.
    amount: { type: Number, required: true },
    date: { type: Date, required: true, default: Date.now },
    note: { type: String, default: "" },
    /** Có giá trị khi dòng này được TỰ CHIA từ một khoản thu – sửa/xóa khoản thu sẽ tính lại. */
    transactionId: { type: mongoose.Schema.Types.ObjectId, ref: "Transaction", default: null }
  },
  { timestamps: true }
);

/**
 * Quỹ tiết kiệm: một "phong bì" chia ra từ số dư hiện có.
 * Nạp/rút quỹ KHÔNG tạo giao dịch thu chi → không làm sai thống kê chi tiêu.
 */
const fundSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    /**
     * saving = quỹ tiết kiệm (nạp/rút tay).
     * budget = ngân sách chi tiêu mỗi tháng: targetAmount là hạn mức/tháng,
     * số đã chi được client tự cộng từ giao dịch thuộc categoryIds trong tháng.
     */
    kind: { type: String, enum: ["saving", "budget"], default: "saving" },
    categoryIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "Category" }],
    icon: { type: String, default: "wallet" },
    color: { type: String, default: "#0F766E" },
    targetAmount: { type: Number, default: 0, min: 0 },
    targetDate: { type: Date, default: null },
    /** Tỷ lệ % gợi ý khi chia tiền theo thu nhập (0–100). */
    allocationPercent: { type: Number, default: 0, min: 0, max: 100 },
    note: { type: String, default: "" },
    archived: { type: Boolean, default: false },
    entries: { type: [fundEntrySchema], default: [] }
  },
  { timestamps: true, collection: "funds" }
);

export const Fund = mongoose.model("Fund", fundSchema);
