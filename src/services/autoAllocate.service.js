import { AppSetting } from "../models/AppSetting.js";
import { Fund } from "../models/Fund.js";

const KEY = "auto-allocate";
const DEFAULT = { enabled: false, categoryIds: [] };

export async function getAutoAllocateSetting() {
  const doc = await AppSetting.findOne({ key: KEY }).lean();
  return { ...DEFAULT, ...(doc?.value || {}) };
}

export async function updateAutoAllocateSetting(value) {
  const doc = await AppSetting.findOneAndUpdate(
    { key: KEY },
    { key: KEY, value },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  ).lean();
  return { ...DEFAULT, ...doc.value };
}

/** Xóa các dòng quỹ đã tự chia từ khoản thu này. */
export async function removeAutoEntries(transactionId) {
  await Fund.updateMany(
    { "entries.transactionId": transactionId },
    { $pull: { entries: { transactionId } } }
  );
}

/**
 * Tự chia khoản thu vào các quỹ tiết kiệm theo allocationPercent.
 * Gọi sau khi tạo/sửa giao dịch: luôn xóa phần chia cũ rồi chia lại theo số tiền mới,
 * nên sửa số tiền / đổi danh mục / đổi sang khoản chi đều tự đúng.
 */
export async function syncAutoAllocation(transaction) {
  const transactionId = transaction._id;
  await removeAutoEntries(transactionId);

  const category = transaction.categoryId;
  const categoryId = category?._id ? category._id.toString() : String(category);
  if (category?.type && category.type !== "income") {
    return;
  }

  const setting = await getAutoAllocateSetting();
  if (!setting.enabled || !setting.categoryIds.includes(categoryId)) {
    return;
  }

  const funds = await Fund.find({ kind: { $ne: "budget" }, archived: { $ne: true }, allocationPercent: { $gt: 0 } });
  const label = category?.name ? ` ${category.name}` : "";

  await Promise.all(
    funds.map((fund) => {
      const amount = Math.floor((transaction.amount * fund.allocationPercent) / 100 / 1000) * 1000;
      if (amount <= 0) {
        return null;
      }
      fund.entries.push({
        amount,
        date: transaction.date,
        note: `Tự chia ${fund.allocationPercent}% từ khoản thu${label}`,
        transactionId
      });
      return fund.save();
    })
  );
}

/** Không để lỗi tự chia làm hỏng việc lưu giao dịch. */
export async function safeSync(fn) {
  try {
    await fn();
  } catch (error) {
    console.error("auto-allocate failed", error);
  }
}
