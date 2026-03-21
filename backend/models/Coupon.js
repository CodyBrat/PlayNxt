const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true, trim: true },
  description: { type: String, maxlength: 500 },
  type: { type: String, enum: ['percentage', 'fixed'], required: true },
  value: { type: Number, required: true, min: 0 },
  maxDiscount: { type: Number, min: 0, default: null },
  minOrderAmount: { type: Number, default: 0, min: 0 },
  maxUses: { type: Number, default: null },
  usedCount: { type: Number, default: 0 },
  maxUsesPerUser: { type: Number, default: 1 },
  usedBy: [{ user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, usedAt: { type: Date, default: Date.now } }],
  startDate: { type: Date, default: Date.now },
  endDate: { type: Date, required: true },
  isActive: { type: Boolean, default: true },
  applicableCategories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category' }],
}, { timestamps: true });

couponSchema.index({ code: 1 });

couponSchema.methods.isValid = function (userId = null, orderAmount = 0) {
  if (!this.isActive) return { valid: false, message: 'Coupon is inactive.' };
  const now = new Date();
  if (now < this.startDate) return { valid: false, message: 'Coupon not yet active.' };
  if (now > this.endDate) return { valid: false, message: 'Coupon has expired.' };
  if (this.maxUses && this.usedCount >= this.maxUses) return { valid: false, message: 'Coupon usage limit reached.' };
  if (orderAmount < this.minOrderAmount) return { valid: false, message: `Minimum order amount is ₹${this.minOrderAmount}.` };
  if (userId && this.maxUsesPerUser) {
    const userUses = this.usedBy.filter((u) => u.user.toString() === userId.toString()).length;
    if (userUses >= this.maxUsesPerUser) return { valid: false, message: 'You have already used this coupon.' };
  }
  return { valid: true };
};

couponSchema.methods.calculateDiscount = function (amount) {
  let discount = 0;
  if (this.type === 'percentage') {
    discount = (amount * this.value) / 100;
    if (this.maxDiscount) discount = Math.min(discount, this.maxDiscount);
  } else {
    discount = this.value;
  }
  return Math.min(discount, amount);
};

module.exports = mongoose.model('Coupon', couponSchema);
