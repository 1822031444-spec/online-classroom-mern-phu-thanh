import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    description: { type: String, required: true, trim: true, maxlength: 1200 },
    category: { type: String, required: true, trim: true },
    teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['draft', 'open', 'closed'], default: 'draft' },
    coverColor: { type: String, default: '#5b5bd6' },
    schedule: { type: String, default: 'Linh hoạt' },
    maxStudents: { type: Number, min: 1, max: 500, default: 60 },
  },
  { timestamps: true },
);

export default mongoose.model('Course', courseSchema);
