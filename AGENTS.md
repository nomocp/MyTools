# Project Rules — MyTools

## Git Workflow
- Sau khi hoàn thành bất kỳ thay đổi, chỉnh sửa hoặc tính năng nào trong dự án (và đã kiểm tra ổn định), **tự động `git add`, `git commit` (với commit message ngắn gọn, rõ ràng) và `git push`** lên nhánh remote tương ứng mà không cần đợi người dùng nhắc.
- Chỉ stage các file liên quan đến thay đổi vừa làm; kiểm tra `git status` trước khi commit để tránh đẩy file rác hoặc file tạm.
