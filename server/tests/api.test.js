import request from 'supertest';
import { beforeAll, afterAll, describe, expect, it } from 'vitest';
import app from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { seedDatabase } from '../src/seedData.js';

process.env.USE_MEMORY_DB = 'true';
process.env.JWT_SECRET = 'test-secret-key';

let studentToken;
let teacherToken;
let adminToken;
let courseId;

beforeAll(async () => {
  await connectDatabase();
  await seedDatabase({ reset: true });
  const accounts = [
    ['studentToken', 'student@lophoc.vn', 'Student@123'],
    ['teacherToken', 'teacher@lophoc.vn', 'Teacher@123'],
    ['adminToken', 'admin@lophoc.vn', 'Admin@123'],
  ];
  for (const [name, email, password] of accounts) {
    const response = await request(app).post('/api/auth/login').send({ email, password });
    if (name === 'studentToken') studentToken = response.body.token;
    if (name === 'teacherToken') teacherToken = response.body.token;
    if (name === 'adminToken') adminToken = response.body.token;
  }
  const courses = await request(app).get('/api/courses').set('Authorization', `Bearer ${studentToken}`);
  courseId = courses.body.courses.find((course) => !course.isEnrolled)._id;
}, 120000);

afterAll(async () => disconnectDatabase());

describe('Online Classroom API', () => {
  it('returns health status', async () => {
    const response = await request(app).get('/api/health');
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  it('registers a new account only as student', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: 'Sinh viên kiểm thử', email: 'test@lophoc.vn', password: '123456', role: 'admin',
    });
    expect(response.status).toBe(201);
    expect(response.body.user.role).toBe('student');
    expect(response.body.token).toBeTruthy();
  });

  it('blocks student from creating courses', async () => {
    const response = await request(app).post('/api/courses').set('Authorization', `Bearer ${studentToken}`).send({
      title: 'Unauthorized', code: 'NO-01', description: 'Not allowed', category: 'Test',
    });
    expect(response.status).toBe(403);
  });

  it('allows teacher to create a course', async () => {
    const response = await request(app).post('/api/courses').set('Authorization', `Bearer ${teacherToken}`).send({
      title: 'Kiểm thử phần mềm', code: 'TEST-01', description: 'Khóa học tạo trong automated test.', category: 'Công nghệ thông tin', status: 'open',
    });
    expect(response.status).toBe(201);
    expect(response.body.course.code).toBe('TEST-01');
  });

  it('allows student to enroll in an open course', async () => {
    const response = await request(app).post(`/api/courses/${courseId}/enroll`).set('Authorization', `Bearer ${studentToken}`);
    expect(response.status).toBe(201);
    expect(response.body.message).toMatch(/thành công/i);
  });

  it('returns admin statistics', async () => {
    const response = await request(app).get('/api/admin/stats').set('Authorization', `Bearer ${adminToken}`);
    expect(response.status).toBe(200);
    expect(response.body.stats.users).toBeGreaterThanOrEqual(4);
    expect(response.body.stats.courses).toBeGreaterThanOrEqual(3);
  });
});
