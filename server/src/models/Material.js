import mongoose from 'mongoose';

const materialSchema = new mongoose.Schema(
  {
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    title: { type: String, required: true, trim: true },
    type: { type: String, enum: ['pdf', 'video', 'article', 'link'], required: true },
    content: { type: String, default: '' },
    url: { type: String, default: '' },
    fileName: { type: String, default: '' },
    order: { type: Number, default: 0 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true },
);

export default mongoose.model('Material', materialSchema);
