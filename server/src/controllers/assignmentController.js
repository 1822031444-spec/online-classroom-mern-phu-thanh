import Assignment from '../models/Assignment.js';
import Submission from '../models/Submission.js';
import Enrollment from '../models/Enrollment.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { assertCanManage } from './courseController.js';

export const createAssignment = asyncHandler(async (req, res) => {
  await assertCanManage(req.params.courseId, req.user);
  const { title, description, dueDate, maxScore, allowText, allowFile } = req.body;
  if (!title || !description || !dueDate) throw new AppError('Vui lòng nhập đủ thông tin bài tập.', 400);
  const assignment = await Assignment.create({
    course: req.params.courseId,
    title,
    description,
    dueDate,
    maxScore: Number(maxScore) || 10,
    allowText: allowText !== false && allowText !== 'false',
    allowFile: allowFile !== false && allowFile !== 'false',
    createdBy: req.user._id,
  });
  res.status(201).json({ success: true, assignment });
});

export const submitAssignment = asyncHandler(async (req, res) => {
  const assignment = await Assignment.findById(req.params.id);
  if (!assignment) throw new AppError('Không tìm thấy bài tập.', 404);
  const enrolled = await Enrollment.exists({ course: assignment.course, student: req.user._id, status: 'active' });
  if (!enrolled) throw new AppError('Bạn chưa ghi danh khóa học này.', 403);
  if (!req.body.text && !req.file) throw new AppError('Vui lòng nhập nội dung hoặc chọn tệp bài làm.', 400);
  if (req.body.text && !assignment.allowText) throw new AppError('Bài tập này không nhận nội dung dạng văn bản.', 400);
  if (req.file && !assignment.allowFile) throw new AppError('Bài tập này không nhận tệp đính kèm.', 400);

  const update = {
    text: req.body.text || '',
    submittedAt: new Date(),
    score: null,
    feedback: '',
    gradedBy: null,
    gradedAt: null,
  };
  if (req.file) {
    update.fileName = req.file.originalname;
    update.fileUrl = `/uploads/${req.file.filename}`;
  }
  const submission = await Submission.findOneAndUpdate(
    { assignment: assignment._id, student: req.user._id },
    { $set: update },
    { new: true, upsert: true, setDefaultsOnInsert: true },
  );
  res.status(201).json({ success: true, submission });
});

export const listSubmissions = asyncHandler(async (req, res) => {
  const assignment = await Assignment.findById(req.params.id);
  if (!assignment) throw new AppError('Không tìm thấy bài tập.', 404);
  await assertCanManage(assignment.course, req.user);
  const submissions = await Submission.find({ assignment: assignment._id })
    .populate('student', 'name email avatarColor')
    .sort({ submittedAt: -1 });
  res.json({ success: true, assignment, submissions });
});

export const gradeSubmission = asyncHandler(async (req, res) => {
  const submission = await Submission.findById(req.params.id).populate('assignment');
  if (!submission) throw new AppError('Không tìm thấy bài nộp.', 404);
  await assertCanManage(submission.assignment.course, req.user);
  const score = Number(req.body.score);
  if (!Number.isFinite(score) || score < 0 || score > submission.assignment.maxScore) {
    throw new AppError(`Điểm phải từ 0 đến ${submission.assignment.maxScore}.`, 400);
  }
  submission.score = score;
  submission.feedback = req.body.feedback || '';
  submission.gradedBy = req.user._id;
  submission.gradedAt = new Date();
  await submission.save();
  res.json({ success: true, submission });
});

export const deleteAssignment = asyncHandler(async (req, res) => {
  const assignment = await Assignment.findById(req.params.id);
  if (!assignment) throw new AppError('Không tìm thấy bài tập.', 404);
  await assertCanManage(assignment.course, req.user);
  await Promise.all([Submission.deleteMany({ assignment: assignment._id }), assignment.deleteOne()]);
  res.json({ success: true, message: 'Đã xóa bài tập.' });
});
