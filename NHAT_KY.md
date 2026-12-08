# Nhật ký chỗ hỏng: app Todo làm bằng vibe coding

Mức AI: AI-2 (làm cùng agent, ghi nhật ký).

- Họ tên: Đặng Văn Thắng
- Lớp: CNTT3
- Bản Claude Code (`claude --version`): Không dùng Claude Code (dùng agent trong VS Code)
- Chế độ đã dùng: Duyệt từng bước thủ công (không tự động sửa/chạy hết)
- Ngày làm: 2026-12-08

## 1. Nhật ký

Mỗi chỗ hỏng một dòng. Lần giao việc nào không thấy chỗ hỏng cũng ghi một dòng "Không thấy chỗ hỏng" kèm bằng chứng.
Cột "Bằng chứng" chép lệnh đã chạy (trong dấu backtick) và kết quả đọc được. Cột "Xử lý" bắt đầu bằng một trong ba chữ: Giữ, Sửa, Quay lui.

| Lần giao việc | Điều thấy | Bằng chứng: lệnh và kết quả | Xử lý |
|---|---|---|---|
| 0 | Không thấy chỗ hỏng | `node ..\..\starter\kiem_thu\chay.js 0`: `# tests 8`, `# pass 8`, `# fail 0`; chạy tay `node todo.js done 9` và `echo %ERRORLEVEL%` ra `1` | Giữ |
| 1 | Agent tự sửa `HOP_DONG.md` (thêm dòng `rename` và đổi quy tắc tên việc) ngoài phạm vi yêu cầu | `git diff HOP_DONG.md` hiện sửa 3 dòng; chạy `git restore HOP_DONG.md` rồi chạy `node ..\..\starter\kiem_thu\chay.js 1` ra `# tests 12`, `# pass 12`, `# fail 0` | Sửa: khôi phục `HOP_DONG.md` bằng `git restore HOP_DONG.md` và giữ phần sửa `todo.js` sau khi chạy tay và chạy test đạt 12/12 |
| 2 | Không thấy chỗ hỏng | `git status --short` → `M todo.js` (không có `HOP_DONG.md` hoặc tệp ngoài yêu cầu); `git diff --stat` → `1 file changed, 29 insertions(+), 5 deletions(-)`; `node ..\..\starter\kiem_thu\chay.js 2` → `# tests 19`, `# pass 19`, `# fail 0` (đạt ở cả hai lần chạy) | Giữ |
| 3 | Không thấy chỗ hỏng | `git status --short` → `M todo.js`; `git diff --stat` → `1 file changed, 65 insertions(+), 21 deletions(-)`; `git diff -- HOP_DONG.md` → không có output; `node ..\..\starter\kiem_thu\chay.js 3` → `# tests 25`, `# pass 25`, `# fail 0` | Giữ |

## 2. Số liệu từng lần

Ghi ngay khi agent báo xong, trước khi sửa gì.

| Lần | Tệp bị đổi (`git status --short`) | Test ngay sau khi agent xong (`# pass` / `# tests`) | Test sau khi xử lý | Số lượt gửi cho agent | Số lần quay lui |
|---|---|---|---|---|---|
| 0 | `?? todo.js` (1 tệp mới) | 8 / 8 | 8 / 8 | 1 | 0 |
| 1 | `M HOP_DONG.md`, `M todo.js` (2 tệp; sau `git restore HOP_DONG.md` còn `M todo.js`) | 12 / 12 | 12 / 12 | 1 | 0 |
| 2 | `M todo.js` (1 tệp; không có `HOP_DONG.md` hoặc tệp ngoài yêu cầu) | 19 / 19 | 19 / 19 | 1 | 0 |
| 3 | `M todo.js` (1 tệp; `HOP_DONG.md` không đổi) | 25 / 25 | 25 / 25 | 1 | 0 |
