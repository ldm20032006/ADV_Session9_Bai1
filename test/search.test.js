const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.join(__dirname, '..');
const APP = path.join(ROOT, 'src', 'app.js');

function runSearchCli(args) {
  const r = spawnSync(process.execPath, [APP, 'search', ...args], {
    encoding: 'utf8',
    env: { ...process.env, TODAY: '2026-12-18' },
  });
  return {
    code: r.status,
    stdout: String(r.stdout || '').trim(),
    stderr: String(r.stderr || '').trim(),
  };
}

test('search: tìm theo chủ đề không dấu chữ thường', () => {
  const r = runSearchCli(['mang']);
  assert.strictEqual(r.code, 0);
  assert.strictEqual(r.stdout, 'S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3 (còn sách)');
});

test('search: tìm theo tác giả có chữ đ không dấu', () => {
  const r = runSearchCli(['do hoang']);
  assert.strictEqual(r.code, 0);
  assert.strictEqual(r.stdout, 'S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1 (còn sách)');
});

test('search: hiển thị hết sách khi số bản còn bằng 0', () => {
  const r = runSearchCli(['giai thuat']);
  assert.strictEqual(r.code, 0);
  assert.strictEqual(r.stdout, 'S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1 (hết sách)');
});

test('search: thông báo khi không có kết quả', () => {
  const r = runSearchCli(['python']);
  assert.strictEqual(r.code, 0);
  assert.strictEqual(r.stdout, 'Không tìm thấy sách phù hợp với từ khóa "python"');
});

test('search: thiếu từ khóa báo lỗi cách dùng', () => {
  const r = runSearchCli([]);
  assert.strictEqual(r.code, 1);
  assert.strictEqual(r.stderr, 'Cách dùng: node src/app.js search <từ khóa>');
});
