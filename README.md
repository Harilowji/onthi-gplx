# Ôn Thi Lý Thuyết GPLX Hạng A (250 Câu Hỏi Mới Nhất 2025)

🌐 **Live Demo Public (24/7):** [https://harilowji.github.io/onthi-gplx-hang-a/](https://harilowji.github.io/onthi-gplx-hang-a/)

Ứng dụng Web ôn thi sát hạch lý thuyết & thực hành Giấy phép lái xe **Hạng A** theo bộ **250 câu hỏi mới nhất** của Cục CSGT – Bộ Công an (**Công văn 2262/CSGT-P5** & **QĐ 2560/QĐ-C08-P5**, áp dụng từ 01/06/2025).

## Tính năng nổi bật

- **Trang chủ (Dashboard):** Theo dõi tiến độ `X / 250 câu`, `20 câu điểm liệt`, số câu đang sai và phím tắt nhanh.
- **Học tập theo chủ đề:** Lọc theo 250 câu, 20 câu điểm liệt, 5 chương (`100 / 10 / 15 / 90 / 35`), lọc câu có hình ảnh và tìm kiếm nhanh.
- **Thi thử Hạng A (25 câu / 19 phút):** Chuẩn ngưỡng đạt `>= 23/25` và không sai câu điểm liệt; gồm **Đề ngẫu nhiên** chuẩn ma trận CSGT và **14 Bộ đề cố định**.
- **Hay sai / Đang sai / Đánh dấu:** Tự động cập nhật, gỡ khỏi `Đang sai` khi trả lời đúng lại, xếp hạng theo số lần sai.
- **Thư viện Biển báo (QCVN 41:2024):** 95 biển báo & vạch kẻ đường chia 6 nhóm (`P, W, R, I, S, V`), xem chi tiết & nhảy tới câu hỏi liên quan.
- **Tổng hợp kiến thức:** Mốc số phải nhớ, quy tắc sa hình 5 bước, 20 câu điểm liệt, cặp biển báo dễ nhầm lẫn & thanh chỉnh cỡ chữ.
- **Thực hành Sa hình Hạng A (>125cc):** Sơ đồ kỹ thuật 4 bài thi liên hoàn (Hình số 8, Vạch thẳng, Ziczac, Gồ ghề) & bảng trừ điểm.
- **Kết quả & Thống kê:** Chỉ số sẵn sàng thi, biểu đồ điểm Recharts, tỷ lệ đúng theo 5 chương và xem lại lịch sử thi thử.
- **Giao diện Sáng / Tối (Light & Dark Mode):** Chuyển đổi tức thì và lưu tự động trong `localStorage`.

## Phím tắt toàn cục

- `[1-4]`: Chọn đáp án A / B / C / D
- `[← / →]` hoặc `[A / D]`: Chuyển câu trước / sau
- `[Z]`: Phóng to ảnh minh họa (100%–250%)
- `[B]`: Đánh dấu (Bookmark) câu hỏi
- `[Enter]`: Câu tiếp theo / Nộp bài

## Cài đặt & Chạy Local (Windows PowerShell)

```powershell
cd "D:\thi bằng lái xe"
npm install
npm run dev
```

Sau khi chạy, mở trình duyệt truy cập địa chỉ hiển thị trên terminal (mặc định `http://127.0.0.1:5173/`).

Để build bản sản xuất (`dist/`):

```powershell
cd "D:\thi bằng lái xe"
npm run build
```

## Cấu trúc dự án

- `src/`: Mã nguồn React + TypeScript + Tailwind CSS + Zustand.
- `src/data/`: `questions.json` (250 câu hỏi + 20 câu điểm liệt + giải thích & mẹo nhớ), `signs.json` (95 biển báo & vạch kẻ QCVN 41:2024).
- `public/images/`: 127 hình ảnh minh họa câu hỏi (`questions/q_{id}.png`) và 95 hình ảnh biển báo/vạch kẻ đường (`signs/`).
- `scripts/`: Pipeline Python trích xuất & kiểm định dữ liệu (`download_data.py`, `inspect_pdf.py`, `extract_questions.py`, `extract_signs.py`, `verify_data.py`).
- `.github/workflows/deploy.yml`: Tự động build & deploy lên GitHub Pages mỗi khi push nhánh `main`.
