# TalentLens – Hệ chuyên gia hỗ trợ tuyển dụng v2

## Chạy web

Khuyến nghị cài sẵn Node.js rồi chạy trong thư mục dự án:

```powershell
node server.js
```

Mở `http://127.0.0.1:8765` trên máy vừa chạy lệnh. Máy chủ chỉ lắng nghe tại máy đó. Ctrl+C để dừng. Có thể mở `index.html` trực tiếp, nhưng tải worker của OCR/PDF có thể bị hạn chế tùy trình duyệt. Cần Internet để tải thư viện OCR, dữ liệu ngôn ngữ và PDF.js từ CDN; nội dung CV được xử lý trong trình duyệt. CV và câu trả lời chỉ nằm trong bộ nhớ trang. Sau mỗi lần phân tích, Lịch sử tuyển dụng lưu tên, vị trí, thời điểm, điểm và dấu hiệu hồ sơ mẫu trong trình duyệt.

## Quy trình demo để nộp học phần

1. Trong **Yêu cầu nhân sự**, HR chọn vị trí đang tuyển (11 nhóm, gồm Tiếp viên hàng không), chỉnh yêu cầu và bấm **Áp dụng yêu cầu**.
2. Mở **Đánh giá hồ sơ**, chọn **Tải CV ảnh / PDF** (tối đa 5 MB, 5 trang) hoặc **HR nhập thông tin**.
3. Kiểm tra bản chép, sửa lỗi đọc nếu có, nhấn **Xác nhận nội dung và mở bộ câu hỏi**.
4. Xem bảng hồ sơ: tên khi có nhãn rõ trong CV, liên hệ, kinh nghiệm tự khai, nghề nhận diện, kỹ năng khớp và nhóm cần kiểm chứng.
5. Nếu nghề không khớp hoặc thiếu thông tin, HR đọc căn cứ rồi xác nhận tiếp tục hoặc đổi vị trí. Hệ thống không tự loại ứng viên.
6. Ứng viên trả lời ba câu HR đã chọn theo vị trí: chuyên môn, trách nhiệm, phối hợp.
7. Xem điểm, công thức, mở **Luật và bằng chứng đối chiếu**; có thể in báo cáo.

## Cấu hình yêu cầu tuyển dụng và nhập hồ sơ tay

HR có thể cấu hình tên đợt tuyển, kinh nghiệm tối thiểu, kỹ năng bắt buộc, kỹ năng ưu tiên và tên chứng chỉ cần xác minh. Mỗi dòng/dấu phẩy là một tiêu chí. Dùng `React | Vue` nếu một trong hai được chấp nhận. Các nhóm này do HR khai báo, hệ thống không tự hiểu từ đồng nghĩa chưa khai báo.

Yêu cầu áp dụng được giữ riêng cho từng nghề trong phiên làm việc (chưa lưu sau khi tải lại trang). Mỗi lần áp dụng tăng phiên bản; thay đổi sẽ xóa hiệu lực câu trả lời và điểm cũ, phải đánh giá lại trước khi giao kết quả. Bản nháp đang chỉnh chưa được dùng để chấm.

Luồng nhập tay gồm họ tên, chức danh gần nhất, kinh nghiệm, kỹ năng, chứng chỉ, thành tựu và liên hệ. Họ tên/kỹ năng cần có; các trường khác có thể bỏ trống nếu chưa biết. Ô kinh nghiệm trống khác với 0 năm. Dữ liệu HR nhập tay được ghi nguồn rõ ràng, không giả vờ OCR và không tự điền kỹ năng/chức danh từ yêu cầu tuyển. Hồ sơ nhập tay và CV đều đi qua cùng bộ luật và ba câu hỏi HR đã chọn.

Sau xác nhận hồ sơ, bảng **Đối chiếu yêu cầu HR** hiện trước điểm số:

| Trạng thái | Ý nghĩa |
|---|---|
| Có bằng chứng | Có từ/cụm từ phù hợp hoặc số năm tự khai đạt ngưỡng |
| Thấp hơn ngưỡng | Số năm kinh nghiệm được nêu rõ thấp hơn yêu cầu |
| Cần xác minh | Hồ sơ chưa cung cấp bằng chứng; không suy thành không có năng lực |

Chứng chỉ mới kiểm tra việc đề cập tên, chưa xác minh hiệu lực/điểm số/chứng chỉ thật. Các kỹ năng chưa xuất hiện cũng cần phỏng vấn, không tự động loại ứng viên.

## Ví dụ kiểm chứng trong phần nhập tay

Trong **HR nhập thông tin → Ví dụ để kiểm chứng luật**, chọn một trong 6 tình huống cho nghề đang tuyển: đáp ứng đầy đủ, thiếu kỹ năng bắt buộc, thiếu số năm kinh nghiệm, chưa khai kinh nghiệm, trái ngành và phủ định kỹ năng. Có 66 tổ hợp mẫu cho 11 nghề.

1. Bấm **Nạp yêu cầu & hồ sơ mẫu**. Nút này thay bộ yêu cầu đang áp dụng cho nghề đó và các ô nhập tay bằng dữ liệu giả lập; chưa tự chấm điểm.
2. Xem hoặc sửa các ô rồi bấm **Đối chiếu hồ sơ & mở câu hỏi**.
3. Bảng hiển thị 8 kỳ vọng gốc đặt sẵn, kết quả thực tế từ bộ luật và điểm khác biệt. Nếu sửa hồ sơ/yêu cầu, các kỳ vọng gốc được ghi rõ chỉ để tham khảo; khi chưa chạy lại thì bảng không hiển thị kết quả cũ.
4. Muốn kiểm tra điểm, dùng **Nạp 3 câu trả lời minh họa** rồi bấm **Phân tích ứng viên**. Với ca đáp ứng đầy đủ, đúng nguyên dữ liệu và câu trả lời mẫu thì kỳ vọng là 100/100 theo thang điểm minh họa. Các ca cần rà soát phải được HR xác nhận tiếp tục trước khi mở câu hỏi.
5. Ví dụ: đổi kinh nghiệm từ 3 xuống 1 năm rồi đối chiếu lại. Dòng kinh nghiệm phải chuyển từ có bằng chứng sang thấp hơn ngưỡng; sau khi trả lời và chấm lại, điểm phải giảm. Để trống số năm phải hiện cần xác minh, không kết luận 0 năm.

Mẫu dùng địa chỉ example.com và dữ liệu tự viết, không giả vờ quét ảnh hoặc sử dụng hồ sơ người thật. Các tên chứng chỉ minh họa chỉ để thử kiểm tra việc đề cập tên, không đại diện yêu cầu ngành đã được thẩm định. Dữ liệu đầu vào/kỳ vọng nằm ở `examples.js`; điểm và trạng thái vẫn được tính bởi `expert-engine.js`, không lấy kết quả đặt sẵn. Kết quả khớp các ca mẫu chỉ thể hiện tính nhất quán với luật hiện tại, không chứng minh độ chính xác trên người thật hoặc chất lượng OCR.

## Các luật mới để trình bày và mở rộng

- **JOB-Mn:** kỹ năng bắt buộc theo yêu cầu HR; khớp ít nhất một lựa chọn trong nhóm thì ghi bằng chứng. Thiếu bằng chứng tạo câu hỏi xác minh và yêu cầu HR rà soát.
- **JOB-Pn:** kỹ năng ưu tiên góp điểm nhưng chưa thấy không tự chặn phỏng vấn.
- **JOB-EXP:** đối chiếu số năm rõ ràng với ngưỡng HR. Nếu đặt 0 thì không yêu cầu kinh nghiệm. Không thấy số năm trả về chưa rõ, không suy từ tuổi.
- **JOB-Cn:** chứng chỉ cần kiểm chứng; thiếu tên trong hồ sơ gắn cờ để HR hỏi thêm.
- **Ưu tiên luật rà soát:** thiếu tiêu chí chính hoặc trái nghề vẫn hiện yêu cầu rà soát dù tổng điểm cao; HR có thể tiếp tục sau khi kiểm tra.
- **Truy vết theo phiên bản:** lưu số bản yêu cầu trên báo cáo; điều chỉnh yêu cầu buộc suy luận lại, tránh điểm cũ dùng với tiêu chí mới.

Đây là các tính năng mở rộng hợp lý của hệ chuyên gia. Chưa thể gọi chúng là tiêu chí bắt buộc của giảng viên khi chưa có tài liệu yêu cầu gốc.

Nút **Nạp ví dụ** dùng hồ sơ tự viết có nhãn rõ, không giả vờ quét tệp. Bản mẫu cũng phải được xác nhận. Trong **Ngân hàng câu hỏi**, HR chọn vị trí, thêm, sửa hoặc xóa câu hỏi và dùng **Chọn 3 câu** để gán câu cho ba phần chấm. Bộ câu hỏi lưu trên trình duyệt. Khi xác nhận hồ sơ, hệ thống chốt nội dung cho lượt đó. Xóa câu đang chọn cần chọn một câu thay thế.

## Kiến trúc để giải thích với giảng viên

`Tệp → OCR/trích PDF → người dùng xác nhận → facts → luật đối chiếu → câu hỏi → luật chấm bằng chứng → điểm và giải thích → HR quyết định`

| Thành phần | Tệp / trách nhiệm |
|---|---|
| Cơ sở tri thức | `knowledge.js`: 11 nghề, chức danh Việt/Anh, nhóm kỹ năng, 110 câu hỏi riêng và tiêu chí chấm |
| Sự kiện đầu vào | Văn bản CV đã xác nhận, vị trí tuyển, ba câu trả lời |
| Bộ suy luận luật | `expert-engine.js`: nhận diện, đối chiếu và áp điều kiện IF–THEN; hàm thuần, kiểm thử độc lập |
| Giải thích | Mã luật FIT/CV/T/R/B, kết quả điều kiện và đoạn văn nguồn |
| Giao diện & nhập liệu | `app.js`, `index.html`, CSS; OCR ảnh và đọc PDF |
| Máy chủ cục bộ | `server.js`: chỉ phục vụ các tài sản giao diện được liệt kê |

Đây là hệ chuyên gia dựa trên luật và tri thức viết sẵn, chưa huấn luyện mô hình CV. OCR là bước nhập dữ liệu. Bộ suy luận hiện duyệt các điều kiện trực tiếp, không tuyên bố có chuỗi suy diễn nhiều tầng hoặc hiểu ngữ nghĩa như con người.

## Luật nhận diện và đối chiếu nghề

- Chuẩn hóa chữ hoa/thường, dấu tiếng Việt và chữ đ; so từ/ cụm từ có ranh giới. `JavaScript` không tự khớp `Java`, `GitHub` không khớp `Git`.
- Điểm xếp hạng nội bộ = 6 khi có chức danh được định nghĩa + 2 cho mỗi nhóm kỹ năng khác nhau. Điểm này chỉ để xếp hạng nghề, không phải phần trăm tin cậy.
- Không đủ 4 điểm: chưa xác định nghề. Hai nghề đứng đầu lệch dưới 2 điểm: trả về nhiều nhóm nghề cần xác nhận.
- `FIT-01`: có chức danh của vị trí, ít nhất hai nhóm kỹ năng mặc định phù hợp hoặc kỹ năng bắt buộc HR khai báo → có bằng chứng sơ bộ. Tiêu chí chính còn thiếu vẫn cần HR rà soát.
- `FIT-02`: chưa có bằng chứng đủ cho vị trí nhưng nhận diện rõ nghề khác → cần rà soát nghề/vị trí.
- `FIT-03`: dữ liệu chưa đủ để đối chiếu → cần bổ sung/HR xác nhận.
- Phủ định đơn giản như “chưa biết Python” được bỏ qua. Các câu phủ định phức tạp, OCR sai hoặc CV cố tình chèn từ khóa vẫn cần người kiểm chứng.

## Thang điểm đã chuẩn hóa

Mỗi thành phần đều về 0–100 trước khi nhân trọng số:

`Tổng = round(Điểm CV & chuyên môn × 0.50 + Điểm trách nhiệm × 0.27 + Điểm phối hợp × 0.23)`

| Thành phần CV & chuyên môn | Điểm tối đa | Cách tính minh họa |
|---|---:|---|
| CV-01: nhóm kỹ năng | 40 | Mặc định mỗi nhóm 10 điểm, tối đa 4 nhóm. Nếu HR cấu hình: bắt buộc 30 + ưu tiên 10, tính theo tỷ lệ tiêu chí có bằng chứng; nếu chỉ có một loại thì loại đó dùng đủ 40 điểm |
| CV-02: kinh nghiệm nêu rõ | 20 | Tỷ lệ số năm / ngưỡng HR × 20, tối đa 20; chưa rõ thì 0 và hỏi thêm. Nếu HR không yêu cầu kinh nghiệm, cấp đủ 20 điểm |
| CV-03: thành tựu | 20 | Có hành động và số liệu cùng dòng, ví dụ “Giảm 30% thời gian xử lý” |
| T-01 đến T-05: câu chuyên môn | 20 | Điểm câu 1 trên 100 × 20%; nếu thiếu thuật ngữ nghề thì giới hạn câu này 50/100 |

Câu 2 đánh giá bốn nhóm bằng chứng (mỗi nhóm 25): nhận trách nhiệm, thông báo, phương án khắc phục, theo dõi/phòng ngừa. Câu 3: lắng nghe, trao đổi tôn trọng, dùng bằng chứng, phối hợp/thống nhất. Câu dưới 15 từ bị giới hạn 25 điểm vì thiếu ngữ cảnh. Dữ liệu thiếu tương ứng thiếu bằng chứng, không khẳng định ứng viên thiếu năng lực hoặc có tính cách xấu.

Thang điểm đạt được cả 0 và 100. Từ 75: có bằng chứng tốt để phỏng vấn sâu; 55–74: cần xác minh thêm; dưới 55: chưa đủ bằng chứng. Với hồ sơ trái nghề/chưa rõ hoặc chưa đáp ứng tiêu chí chính của HR, khuyến nghị rà soát luôn được ưu tiên dù điểm cao. Những ngưỡng này là tri thức minh họa chưa được hiệu chuẩn bằng dữ liệu HR thực tế; các nghề chưa có trọng số riêng theo cấp bậc.

## Đọc ảnh và PDF

- Ảnh được đặt trên nền trắng và điều chỉnh kích thước trước OCR Việt–Anh, tối đa cạnh 3.000px. Không bảo đảm xử lý đúng ảnh nghiêng, mờ hoặc bố cục nhiều cột.
- PDF đọc từng trang, tối đa 5 trang. Trang có đủ chữ sẽ trích trực tiếp; trang ít chữ được render và OCR. Không âm thầm chỉ đọc trang đầu.
- Trích PDF trực tiếp không có chỉ số chính xác, không hiển thị 100% giả. Chỉ số OCR do thư viện trả về không phải xác suất hồ sơ đúng.
- Luôn xem bản chép trước suy luận. Nếu đổi bản chép, vị trí hoặc tệp, điểm và câu trả lời cũ bị vô hiệu hóa. Kết quả của lượt OCR cũ không ghi đè lượt tải mới.

## Kiểm thử

```powershell
node --test tests/*.test.js
```

112 kiểm thử bao gồm 4 kiểm thử cho lịch sử và ngân hàng câu hỏi, cùng 66 tổ hợp ví dụ so với kỳ vọng đặt sẵn, 4 luồng UI mẫu/chỉnh dữ liệu và 38 kiểm thử về điểm 0/100 và mức giữa, ranh giới từ, phủ định, 11 nghề, tiếp viên hàng không, nghề chưa rõ/trái nghề, tên/tuổi/kinh nghiệm, bằng chứng nguồn; cùng các luồng UI giả lập, mở câu hỏi, xác nhận HR, đổi nghề/tệp, PDF hỗn hợp, giới hạn tệp, cấu hình tiêu chí bắt buộc/ưu tiên/chứng chỉ, thay đổi ngưỡng kinh nghiệm, các lựa chọn tương đương, hồ sơ nhập tay và phiên bản yêu cầu. Kiểm thử dùng dữ liệu tổng hợp; kiểm thử PDF/OCR điều phối dùng đối tượng giả lập, không đo độ chính xác OCR thực tế.

Lần kiểm tra này chưa xác minh được bằng trình duyệt tự động vì môi trường xem thử không truy cập được địa chỉ cục bộ. Trước khi nộp, cần chạy trên Chrome của máy, thử ít nhất một ảnh rõ, một ảnh mờ, một PDF có chữ và một PDF scan; kiểm tra cả font, worker CDN và bản chép. Chưa có tập CV gán nhãn bởi HR để công bố độ chính xác.

## Những phần cần bổ sung trước vận hành thật

Nhờ HR thẩm định/hiệu chuẩn luật, tiêu chí theo JD/cấp bậc; đánh giá trên tập CV được phép sử dụng; bổ sung lưu trữ, phân quyền, quản trị bộ câu hỏi và lịch sử phê duyệt. Không dùng thông tin bảo vệ như giới tính, tuổi, quê quán, hôn nhân hoặc khuôn mặt để chấm tuyển dụng. Đề tài có đủ các thành phần của nguyên mẫu hệ chuyên gia, nhưng chưa thể xác nhận đủ mọi tiêu chí của giảng viên khi chưa nhận được tài liệu yêu cầu gốc.
