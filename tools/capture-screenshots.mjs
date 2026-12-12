import { chromium } from 'playwright-core';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'docs', 'screenshots');
const browser = await chromium.launch({
  headless: true,
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
});
const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });

async function shot(name) {
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(output, name), fullPage: true });
}
async function login(email, password) {
  await page.goto('http://localhost:5173/login', { waitUntil: 'networkidle' });
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="password"]').fill(password);
  await Promise.all([
    page.waitForURL('http://localhost:5173/'),
    page.getByRole('button', { name: /Đăng nhập/i }).click(),
  ]);
  await page.waitForLoadState('networkidle');
}
async function logout() {
  await page.evaluate(() => { localStorage.clear(); });
}

await page.goto('http://localhost:5173/login', { waitUntil: 'networkidle' });
await shot('01-dang-nhap.png');

await login('student@lophoc.vn', 'Student@123');
await shot('02-tong-quan-sinh-vien.png');
await page.goto('http://localhost:5173/courses', { waitUntil: 'networkidle' });
await shot('03-danh-sach-khoa-hoc.png');
await page.locator('.course-card').first().getByRole('link').click();
await page.waitForLoadState('networkidle');
await shot('04-chi-tiet-lop-hoc.png');

await logout();
await login('teacher@lophoc.vn', 'Teacher@123');
await page.goto('http://localhost:5173/courses', { waitUntil: 'networkidle' });
await page.locator('.course-card').first().getByRole('link').click();
await page.waitForLoadState('networkidle');
await page.getByRole('button', { name: /Bài tập/i }).click();
await shot('05-giang-vien-quan-ly-bai-tap.png');

await logout();
await login('admin@lophoc.vn', 'Admin@123');
await page.goto('http://localhost:5173/admin/users', { waitUntil: 'networkidle' });
await shot('06-quan-tri-nguoi-dung.png');

await browser.close();
if (errors.length) {
  console.error('Browser errors:', [...new Set(errors)]);
  process.exitCode = 1;
} else {
  console.log('Captured 6 screenshots without browser errors.');
}
