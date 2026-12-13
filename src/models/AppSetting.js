import mongoose from "mongoose";

/** Cài đặt chung dạng key/value (vd. "auto-allocate"). */
const appSettingSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    value: { type: mongoose.Schema.Types.Mixed, default: {} }
  },
  { timestamps: true, collection: "app_settings" }
);

export const AppSetting = mongoose.model("AppSetting", appSettingSchema);
