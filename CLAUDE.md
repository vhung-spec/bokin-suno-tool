# Bokin Suno Tool: ghi chú cho mỗi phiên làm việc

Đọc trước: `README.md`. Hệ thống Bokin (quy tắc chung) nằm ở repo `vhung-spec/bokin-image-to-video-loop`:
`docs/tong-quan-he-thong.md`.

## Repo
- `loi-dong-am/` trang **Lời Đồng Âm**: đổi lời tiếng Anh hoặc tiếng Việt để dán vào Suno, hai cách: viết theo âm và
  thêm khoảng trống (tách âm tiết, chỉ tiếng Anh). Bốn mức: Nhẹ, Vừa, Mạnh, Rất mạnh (`max`: thêm từ nhỏ `SMALL` và
  chồng hai cách lên một từ `stacked`, chỉ ở mức này). Chạy hoàn toàn trên trình duyệt, mở thẳng từ ổ đĩa, không máy
  chủ. `engine.js` (danh sách viết theo âm, từ đồng âm, quy tắc chính tả, tách âm tiết, nhận ngôn ngữ từng từ, chọn từ
  cần đổi), `hyphen-en-us.js` (bộ quy tắc tách chữ TeX, giữ nguyên dòng bản quyền), `more-words.js` (~3.700 từ, tự tạo
  bằng `tools/more-words.py`: cách viết được espeak-ng kiểm đọc giống hệt; không sửa tay, cách viết sai thì đưa từ vào
  `NO_MORE` của engine.js hay sửa tool), `extra-words.js` (chữ thừa tiếng Anh, chủ yêu cầu 03/12/2026: nhân đôi phụ âm
  cuối, `extraLetter` của engine.js và `extra_letter` của `tools/extra-words.py` cùng một luật, sửa cả hai rồi chạy lại
  tool; chỉ từ và cách viết trong `yes` (20.000 từ, espeak-ng đọc giống, từ dài hơn một âm tiết thì âm tiết cuối là âm
  nhấn), từ chưa thử thì không (tomb → tombb); `extra-2` (cách viết khác + chữ thừa) chỉ ở Rất mạnh; `DOUBLE` của quy
  tắc cũng qua `extraLetter`; từ người nghe ra là sai thì thêm vào `REVIEWED` của tool), `split-words.js` (cách
  "space": `tools/split-words.py` so cách tách theo chính tả, `rawSyllables`, với espeak-ng: nhiều mảnh hơn số âm tiết
  nghe được thì `no`, mảnh đầu mở mà espeak-ng đọc nguyên âm ngắn có nhấn thì `closed`, cắt sau phụ âm: wom en, fath
  er, hoặc `no` khi cắt thế đổi cách đọc: ve ry, pre cious; sửa cách tách thì chạy lại tool), `tieng-viet.js` (âm tiết
  tiếng Việt: phân tích, cách viết khác), `index.html` (giao diện, nạp các file trên theo thứ tự đó).
- Rà soát 04/12/2026 (chủ: "tối ưu hoá lại 1 lần nữa, rà soát và sửa các lỗi"): thẻ `[...]` trong dòng giữ nguyên
  (`TAG`), từ phải bắt đầu bằng chữ cái (`WORD`: dấu sau emoji không là từ); bài tiếng Anh có dòng chứa âm tiết tiếng
  Việt có dấu thì dòng đó đọc từng từ; cụm giữa hai dấu câu chỉ gồm từ không chắc mà có từ của `EN_HINTS` (my, day, go,
  no, I…) là tiếng Anh; dòng toàn chữ hoa thì cách viết mới cũng hoa (`caps`), tên viết kiểu McDonald, iPhone không
  đổi; mỗi từ có `id` (chữ của dòng, lần thứ mấy dòng đó, chỗ trong dòng) và `plan` lấy số ngẫu nhiên theo id
  (`luck`): sửa một dòng không làm đổi các dòng khác; `p.fixed` là lựa chọn của người (trang giữ trong localStorage
  `picks`, qua đổi mức, Tạo bản khác, mở lại trang); Tạo bản khác không đổi cách viết sang cách cuối cùng
  (`LAST_RESORT`); `plan`, `stats` không còn bậc hai (3.000 dòng: vài chục ms).
- Tiếng Việt (chủ yêu cầu 03/12/2026): chỉ đổi chữ đọc giống hệt ở **mọi giọng** (d/gi, i/y sau h k l m qu s t, c→k,
  g→gh, ng→ngh, y→i đầu từ, ph→f, chỗ đặt dấu oa/oe/uy). Chữ chỉ một giọng đọc giống (s/x, tr/ch, r/d/gi của giọng
  Bắc; v/d/gi, hỏi/ngã của giọng Nam) chỉ đổi theo giọng Suno hát (ô "Suno hát giọng"; trang đặt sẵn giọng Bắc: chủ
  chốt 03/12/2026 "giọng bắc"; engine.js mặc định không giọng nào). Không bao giờ
  đổi n/ng cuối, l/n hay các chữ chỉ giống ở giọng địa phương khác. Từ không dấu (anh, em, con) theo từ chắc chắn gần
  nhất (`wordLanguages`; dấu câu làm xa thêm `BREAK`). Chữ thừa (chủ yêu cầu 03/12/2026, ví dụ "trồngg"): âm tiết
  có phụ âm cuối nhân đôi chữ cái cuối (`vn-extra`, mọi mức, chọn sau cùng), cộng với cách viết khác (`vn-extra-2`) chỉ
  ở Rất mạnh; âm tiết mở kéo dài nguyên âm cuối không dấu (`vn-long`: là → làa) chỉ ở Rất mạnh, xếp sau mọi cách khác. Sửa quy tắc âm tiết thì thử `isSyllable` trên vài nghìn từ
  tiếng Việt thông dụng (wordfreq `vi`): mọi âm tiết thật phải nhận.
- `tests/engine.test.js` bài thử bộ đổi chữ (Node), `tests/page.test.js` bài thử trang trong Chromium (Playwright).
- `tools/build-artifact.js` gộp trang thành `dist/loi-dong-am.html` để đăng lên Claude. Bản đang đăng:
  https://claude.ai/artifact/EQoBSTcU3A4SiS4ygvMUfC (sửa trang thì build lại rồi đăng vào đúng link này).
- `.github/workflows/test.yml` chạy bài thử trên Windows và Linux.
- Nhánh chính: `main`.
- Kiểm tra nhanh: `npm test`; trang: `npm run test:page`.

## Quy tắc
- Trả lời chủ dự án bằng **tiếng Việt**, đơn giản, từng bước. Mã và chú thích trong mã bằng tiếng Anh.
- Mỗi cách viết lại phải được hát **y như từ gốc**. Thêm từ hoặc quy tắc thì chạy quy tắc trên vài nghìn từ thông dụng,
  xem kết quả (espeak-ng `-v en-us --ipa` làm máy đọc, như `tools/more-words.py`), đưa từ bị đọc sai vào `NO_RULES`
  (hay `NO_MORE`) và vào bài thử "never offers a spelling that is sung differently".
- Tách âm tiết phải ra đúng ví dụ của chủ (bài thử *"space" splits syllables like the owner's example*): mỗi mảnh
  có nguyên âm, từ một âm tiết không tách.
- Trang luôn nhắc: chỉ dùng cho bài đã hết bản quyền (Public Domain) hoặc lời do chính chủ viết.
- Lời người dùng dán vào là không tin cậy: trang chỉ đưa vào DOM bằng `textContent`/text node, không `innerHTML`.
- Không tạo pull request nếu chủ không yêu cầu. Kiểm chứng trên Windows và Linux (CI) trước khi báo xong.

## Bokin Suno (tải nhạc, Python)
- Hướng dẫn: `TAI-NHAC-SUNO.md`. Tách ra từ `vhung-spec/bokin-upvideo-vps` (cùng cách làm với Bokin Up Video).
- `suno/` tool dòng lệnh tải các bài trong một workspace Suno về thư mục, **không dùng API**: Chrome thật
  (patchright), mỗi tài khoản Suno một hồ sơ Chrome đăng nhập tay một lần, dữ liệu ở `data/`. `bokin_suno.py` (các
  lệnh), `web.py` (các bước trên suno.com, mọi selector và chữ trên nút trong `SEL`), `folder.py` (tên file,
  `danh-sach.csv`).
- `tests/fake_suno.py` Suno giả lập, `tests/test_suno.py` bài thử đầu-cuối với Chrome thật.
- `cai-dat-windows.bat`, `cai-dat-linux.sh` cài đặt; `suno.bat`, `suno.sh` chạy lệnh; `requirements.txt`.
- `.github/workflows/suno.yml` chạy selftest và bài thử đầu-cuối trên Windows và Linux.
- Kiểm tra nhanh: `python suno/bokin_suno.py selftest`; e2e: `python tests/test_suno.py` (Linux: `xvfb-run -a`).
  Trên Linux, thư mục tạm phải có đường dẫn ngắn (Chrome không chạy với `--user-data-dir` quá dài).
- Không commit hồ sơ Chrome, cookie, mật khẩu, email thật, ID tài khoản thật, IP. Thư mục `data/` và nhạc tải về không
  bao giờ vào git. Nhắc chủ che tên tài khoản/email trong ảnh chụp màn hình.
- Chỉ tải qua nút Download của Suno (tính lượt tải như tải tay). Không lấy file bằng đường khác để né giới hạn lượt
  tải của gói, không bao giờ bấm Buy/Upgrade; hết lượt thì dừng.
- Ảnh lỗi: cửa sổ, menu và hộp thoại đang mở, nhãn các nút; không lưu cả trang (trang chứa dữ liệu tài khoản).
- Suno giả lập phải đi cùng `SEL`: sửa selector thì sửa cả Suno giả lập và bài thử.
- Chưa thử trên suno.com thật: máy chủ phiên làm việc không vào được suno.com; sửa `SEL` theo ảnh và file `.html` chủ
  gửi.
