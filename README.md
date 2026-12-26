# Ôn Thi Lý Thuyết GPLX Các Hạng (250 & 600 Câu CSGT 2025)

🌐 **Live Demo Public (24/7):** [https://harilowji.github.io/onthi-gplx/](https://harilowji.github.io/onthi-gplx/)

Ứng dụng Web ôn thi sát hạch lý thuyết & thực hành Giấy phép lái xe tất cả các hạng (A1, A, B1, B, C1, C, D1, D2, D / E) theo bộ 250 câu (Mô tô) và 600 câu (Ô tô) mới nhất của Cục CSGT – Bộ Công an (Công văn 2262/CSGT-P5 & QĐ 2560/QĐ-C08-P5, áp dụng từ 01/06/2025).

## Hỗ trợ đầy đủ 9 hạng GPLX

| Nhóm hạng | Bộ câu hỏi | Số câu / Thời gian thi | Điểm đạt |
| :--- | :---: | :---: | :---: |
| **A1** (Mô tô ≤ 125cc) | 250 câu (20 điểm liệt) | 25 câu / 19 phút | **21 / 25** |
| **A, B1** (Mô tô > 125cc, 3 bánh) | 250 câu (20 điểm liệt) | 25 câu / 19 phút | **23 / 25** |
| **B** (Ô tô ≤ 8 chỗ, tải ≤ 3,5T) | 600 câu (60 điểm liệt) | 30 câu / 20 phút | **27 / 30** |
| **C1** (Tải 3,5T – 7,5T) | 600 câu (60 điểm liệt) | 35 câu / 22 phút | **32 / 35** |
| **C** (Tải > 7,5T) | 600 câu (60 điểm liệt) | 40 câu / 24 phút | **36 / 40** |
| **D1, D2, D / E** (Chở người & kéo rơ-moóc) | 600 câu (60 điểm liệt) | 45 câu / 26 phút | **41 / 45** |

## Tính năng nổi bật

- **Chọn hạng GPLX tức thì:** Chuyển đổi giữa A1, A, B1, B, C1, C, D1, D2, D ngay trên Trang chủ; tự động lưu riêng tiến độ ôn tập cho bộ 250 câu & 600 câu.
- **Học tập theo chủ đề:** Lọc theo toàn bộ 250/600 câu, 20/60 câu điểm liệt, từng chương, câu có hình ảnh và tìm kiếm nhanh.
- **Thi thử chuẩn CSGT:** Đề ngẫu nhiên chuẩn ma trận & 14–20 bộ đề cố định cho từng hạng, chấm điểm liệt tự động.
- **Hay sai / Đang sai / Đánh dấu:** Tự động cập nhật, gỡ khỏi `Đang sai` khi trả lời đúng lại, xếp hạng theo số lần sai.
- **Thư viện Biển báo (QCVN 41:2024):** 95 biển báo & vạch kẻ đường chia 6 nhóm (`P, W, R, I, S, V`), xem chi tiết & nhảy tới câu hỏi liên quan.
- **Tổng hợp kiến thức & Thực hành Sa hình:** Mốc số phải nhớ, sa hình 5 bước, 4 bài thi thực hành mô tô & bảng trừ điểm.
- **Kết quả & Thống kê:** Chỉ số sẵn sàng thi, biểu đồ điểm Recharts, tỷ lệ đúng theo từng chương và xem lại lịch sử thi thử.
- **Giao diện Sáng / Tối (Light & Dark Mode):** Chuyển đổi tức thì và lưu tự động trong `localStorage`.

## Phím tắt toàn cục

- `[1-4]`: Chọn đáp án A / B / C / D
- `[← / →]` hoặc `[A / D]`: Chuyển câu trước / sau
- `[Z]`: Phóng to ảnh minh họa (100%–250%)
- `[B]`: Đánh dấu (Bookmark) câu hỏi
- `[R]`: Làm lại câu hiện tại (trong chế độ Học tập)
- `[Enter]`: Câu tiếp theo / Nộp bài

## Cài đặt & Chạy Local

```powershell
cd onthi-gplx
npm install
npm run dev
```

Kiểm tra typecheck, unit test và build bản sản xuất (`dist/`):

```powershell
npm run typecheck
npm test
npm run build
```
