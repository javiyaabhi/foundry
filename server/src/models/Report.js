import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema({
  itemName: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  reportType: { type: String, required: true, enum: ['lost', 'found'] },
  location: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
  date: { type: Date, required: true, validate: { validator: (value) => value <= new Date(), message: 'Date cannot be in the future.' } },
  description: { type: String, required: true, trim: true, minlength: 5, maxlength: 500 },
  contactPhone: { type: String, trim: true, maxlength: 25 },
}, { timestamps: true, versionKey: false });

reportSchema.index({ itemName: 1 });
reportSchema.index({ createdAt: -1 });

export const Report = mongoose.models.Report || mongoose.model('Report', reportSchema);
