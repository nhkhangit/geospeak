# TÀI LIỆU ĐẶC TẢ YÊU CẦU DỰ ÁN (BRD) - DỰ ÁN GEOSPEAK

## 1. Tổng quan Dự án (Project Overview)

* **Tên ứng dụng:** **GeoSpeak**
* **Mục tiêu:** Ứng dụng học tiếng Anh thực chiến giúp người học phát triển toàn diện các kỹ năng (Từ vựng, Ngữ pháp, Nghe, Viết, Dịch, Nói) theo lộ trình hằng ngày (Daily Journey).
* **Triết lý vận hành:** Học theo chủ đề (Topics), mỗi chủ đề đi sâu xoay vòng qua 3 thì thời gian (**Quá khứ - Hiện tại - Tương lai**). Nội dung bài học được quản lý và cấu trúc chặt chẽ từ phía hệ thống, kết hợp AI đóng vai trò làm công cụ chấm điểm (Scoring Engine) sau khi người dùng nộp bài.

---

## 2. Phạm vi Tính năng & Các Module Lõi (Scope of Features)

Ứng dụng sẽ bao gồm 4 module lớn cốt lõi sau:

### Module 1: Quản lý Nội dung Bài học (Lesson Content Management - CMS)

Đây là module admin (hoặc hệ thống backend quản trị nội dung) cho phép **Tạo mới, Cập nhật và Chỉnh sửa** toàn bộ học liệu. Nội dung không để AI tự sinh ngẫu nhiên mà được kiểm soát chất lượng tuyệt đối:

* **Quản lý Chủ đề (Topics):** Thêm/Sửa/Xóa các chủ đề lớn (ví dụ: *New Beginning, Travel, Work,...*).
* **Cấu trúc 3 Thì (Tenses Sub-module):** Trong mỗi chủ đề, bắt buộc phải phân tách thành 3 nhánh bài học rõ rệt: *Hiện tại (Present), Quá khứ (Past), và Tương lai (Future)*.
* **Quản lý Học liệu Từng Ngày:** Mỗi bài học của một ngày (Daily Lesson) phải được cấu trúc nhập liệu thủ công đầy đủ các phần:
* *Từ vựng (Vocabulary):* Định nghĩa, phiên âm, từ loại, hình ảnh/sơ đồ tư duy đi kèm.
* *Mẫu câu (Grammar/Structures):* Định nghĩa cấu trúc (ví dụ: $S + V + O$), quy tắc chia động từ, ví dụ mẫu.
* *Bài văn mẫu/Hội thoại ngắn:* Đoạn văn hoặc đoạn hội thoại hoàn chỉnh bằng tiếng Anh dùng cho phần Nghe và Đọc.


* **Quản lý File Âm thanh (Audio Asset Management):** Hệ thống cho phép upload và quản lý các file âm thanh gốc (Listening Track) chất lượng cao cho bài văn mẫu/hội thoại do con người biên soạn (không dùng Text-to-Speech tự động của AI để đảm bảo ngữ điệu chuẩn).

### Module 2: Lộ trình & Quản lý Bài tập Cá nhân (Learning Path & Personal Assignment Module)

* **Hệ thống Lộ trình (Learning Path):** Thiết lập thứ tự các bài học theo ngày. Người dùng phải hoàn thành bài học ngày hôm nay mới được mở khóa (unlock) bài học ngày tiếp theo.
* **Quản lý Trạng thái Cá nhân (User Progress):** Lưu trữ lịch sử học tập, những chủ đề đã hoàn thành, số ngày liên tục học (Streak) để tạo động lực.
* **Quản lý Kho Bài tập Cá nhân:** Lưu trữ danh sách bài tập người dùng đã làm, các câu làm sai để phục vụ tính năng ôn tập sau này.

### Module 3: Luồng Thực hành Hằng Ngày (Daily Learning Flow - End User)

Mỗi ngày học, người dùng bắt buộc phải trải qua lần lượt **5 bước thực chiến không thể bỏ qua**:

| Bước | Tên Phần | Logic Thao tác trên UI/UX (Web & Mobile) |
| --- | --- | --- |
| **Bước 1** | **Vocabulary** | Hiển thị sơ đồ tư duy từ vựng, từ loại, phiên âm theo chủ đề của ngày. Người dùng bấm chọn từng từ để nghe phát âm mẫu. |
| **Bước 2** | **Grammar** | Hiển thị lý thuyết mẫu câu và quy tắc của thì tương ứng (Quá khứ/Hiện tại/Tương lai). |
| **Bước 3** | **Input (Nghe & Viết)** | Hệ thống phát file âm thanh (Listening Track) đã upload trong CMS. Người dùng nghe đoạn văn/hội thoại và phải gõ (type) lại chính xác văn bản tiếng Anh vào ô input. |
| **Bước 4** | **Practice (Dịch Việt - Anh)** | Hệ thống hiển thị các câu tiếng Việt mẫu. Người dùng tự dịch và gõ câu tiếng Anh hoàn chỉnh dựa trên cấu trúc ngữ pháp $S + V + O$ đã học ở Bước 2. |
| **Bước 5** | **Speaking (Đọc & Hội thoại)** | Ứng dụng hiển thị bài văn/đoạn hội thoại ngắn. Người dùng nhấn giữ nút Thu âm để đọc lại bài văn hoặc đóng vai một nhân vật trong hội thoại. |

### Module 4: Hệ thống Chấm điểm & Đánh giá Tự động (AI Scoring Engine)

Hệ thống này chỉ kích hoạt **sau khi người dùng bấm nút Submit (Nộp bài tập)** ở các bước thực hành:

* **Chấm điểm phần Viết lại (Input):** So sánh chuỗi ký tự (String Matching) giữa bài làm của user và Text gốc của bài văn trong DB để chỉ ra lỗi chính tả cụ thể.
* **Chấm điểm phần Dịch (Practice):** Gửi câu dịch của user lên **OpenRouter (Free Models)** kèm theo Prompt kiểm tra ngữ pháp cấu trúc câu, check xem đã chia đúng thì (Quá khứ/Hiện tại/Tương lai) chưa và trả về lỗi sai kèm giải thích chi tiết.
* **Chấm điểm phần Nói (Speaking):** Sử dụng thư viện/API Speech-to-Text để chuyển giọng nói của user thành văn bản, sau đó đối chiếu độ chính xác với văn bản gốc để tính toán điểm số phát âm (Pronunciation Score).

---

## 3. Kiến trúc Luồng Hành động trên Ứng dụng (User Workflow)

```
[Chọn Bài học Ngày X] -> [Học Từ vựng & Ngữ pháp] 
                             |
                             v
                     [Nghe File Âm Thanh] -> [Gõ lại text tiếng Anh]
                             |
                             v
                     [Xem Câu Tiếng Việt] -> [Gõ Câu Dịch tiếng Anh]
                             |
                             v
                     [Bấm Thu Âm] -> [Đọc Bài Văn/Hội Thoại Tiếng Anh]
                             |
                             v
                     [BẤM SUBMIT BÀI TẬP] 
                             |
                             v
       [Hệ thống kích hoạt AI & Logic DB để Chấm Điểm] 
                             |
                             v
  [Trả về Kết Quả: Điểm số, Lỗi chính tả, Sửa ngữ pháp, Mở khóa bài mới]

```

---

## 4. Đặc tả Cơ sở Dữ liệu sơ bộ (Database Schema Overview)

* **Topics:** `topic_id`, `title`, `image_url`
* **Lessons:** `lesson_id`, `topic_id`, `tense` (ENUM: Past, Present, Future), `day_number`
* **Lesson_Vocabularies:** `vocab_id`, `lesson_id`, `word`, `ipa`, `meaning`, `audio_url`
* **Lesson_Grammars:** `grammar_id`, `lesson_id`, `structure_formula`, `explanation`
* **Lesson_Exercises:** `exercise_id`, `lesson_id`, `audio_script_en`, `audio_file_url` (File âm thanh hệ thống), `translation_pairs` (JSON chứa danh sách các câu [Tiếng Việt - Đáp án Tiếng Anh chuẩn])
* **User_Progress:** `progress_id`, `user_id`, `lesson_id`, `is_completed`, `updated_at`
* **User_Submissions:** `submission_id`, `user_id`, `lesson_id`, `typed_script` (bài nghe viết lại), `translated_answers` (JSON bài dịch của user), `recorded_audio_url` (file ghi âm của user), `scores` (JSON chứa điểm chi tiết các phần).

---

## 5. Yêu cầu UI/UX (Đa nền tảng Web & Mobile)

* **Giao diện phía Người dùng (User App):** Thiết kế theo dạng "Hành trình tuyến tính" (Linear Dashboard), hiển thị rõ tiến trình từ Bước 1 đến Bước 5 bằng các vòng tròn trạng thái (màu xám nếu chưa khóa, xanh nếu đã làm, đang sáng nếu đang học).
* **Trình phát âm thanh (Audio Player):** Giao diện phần Nghe phải có thanh tua, chỉnh tốc độ phát ($0.75x, 1x, 1.25x$).
* **Trình ghi âm (Audio Recorder):** Giao diện phần Nói phải hiển thị sóng âm (Waveform) khi người dùng đang nói để đảm bảo mic đang hoạt động ổn định.
