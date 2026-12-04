# Bokin Suno Tool

Công cụ hỗ trợ làm cover trên Suno AI.

## Lời Đồng Âm

Đổi lời bài hát **tiếng Anh** hoặc **tiếng Việt** để Suno vẫn hát như cũ, nhưng chữ không còn trùng nguyên văn với
bản lời có sẵn trên mạng, nên bộ lọc lời bài hát của Suno khó nhận ra. Có hai cách, dùng riêng hoặc cùng lúc:

- **Viết theo âm:** đổi chính tả mà giữ cách đọc.
- **Thêm khoảng trống:** tách các từ nhiều âm tiết bằng khoảng trống, dấu gạch nối giữa hai từ cũng thành khoảng
  trống (one-horse → one horse).

| Lời gốc | Lời cho Suno | Cách đổi, mức đổi |
| --- | --- | --- |
| How precious did that grace appear | How **preshus** did that **grayce** appear | Viết theo âm, Vừa |
| Silent night, holy night | **Sylent knight**, **wholly knight** | Viết theo âm, Mạnh |
| In a one-horse open sleigh | In a one horse **o pen** sleigh | Thêm khoảng trống, Mạnh |
| A sleighing song tonight! | A **sleigh ing** song **to night**! | Thêm khoảng trống, Mạnh |
| Dashing through the snow | **Dash ing thru thuh snoe** | Cả hai, Rất mạnh |
| Công cha như núi Thái Sơn | **Kông** cha như núi Thái **Sơnn** | Tiếng Việt, mọi giọng |
| Công cha như núi Thái Sơn | **Kông tra** như núi Thái **Xơn** | Tiếng Việt, Suno hát giọng Bắc |
| Một lòng thờ mẹ kính cha | **Mộtt lòngg thờơ mẹe kínhh tra** | Tiếng Việt, giọng Bắc, Rất mạnh |
| Bước xuống vườn cà hái nụ tầm xuân | Bước xuống **dườn kà** hái nụ **tầmm** xuân | Tiếng Việt, Suno hát giọng Nam |

> Chỉ dùng cho bài **đã hết bản quyền** (Public Domain) hoặc lời do chính bạn viết. Đổi chữ để qua bộ lọc có thể
> trái điều khoản sử dụng của Suno. Lưu ý: lời Việt hoặc bản soạn mới của một bài cũ có thể vẫn còn bản quyền.

### Mở trang

- **Trên Claude:** https://claude.ai/artifact/EQoBSTcU3A4SiS4ygvMUfC (chỉ chủ tài khoản mở được, trừ khi được chia sẻ).
- **Trên máy:** tải repo về (nút **Code → Download ZIP**), giải nén, mở `loi-dong-am/index.html` bằng Chrome hoặc
  Edge. Không cần cài gì, không cần mạng (không có mạng thì chữ hiện bằng phông của máy).

### Cách dùng

1. Dán lời gốc vào ô **Lời gốc**. Các thẻ như `[Verse]`, `[Chorus]` được giữ nguyên, cả khi nằm cùng dòng với lời.
   Chọn một bài mẫu thì lời của bạn không mất: bấm **Lấy lại lời của bạn**.
2. Chọn **Cách đổi**: **Viết theo âm**, **Thêm khoảng trống** hoặc **Cả hai** (mỗi từ dùng cách nào có được).
   Thêm khoảng trống chỉ tách được từ có hai âm tiết trở lên; bài nhiều từ một âm tiết thì chọn **Cả hai**.
3. Chọn **Mức đổi**:
   - **Nhẹ**: còn tối đa 4 từ gốc liền nhau.
   - **Vừa** (nên dùng trước): còn tối đa 2 từ gốc liền nhau.
   - **Mạnh**: đổi mọi từ đổi được.
   - **Rất mạnh**: đổi thêm cả từ nhỏ (the → thuh, a → uh), chồng hai cách lên một từ (tonight → to nite) và thêm
     chữ thừa vào từ đã viết theo âm (love → luvv). Gần như mọi từ đều đổi; nghe lại bản Suno hát kỹ hơn.
4. Từ màu đỏ là từ đã đổi, từ gốc hiện nhỏ phía trên. Bấm vào một từ để chọn cách viết khác, trả về từ gốc
   hoặc tự gõ. Từ bạn đã chọn được giữ khi đổi mức, khi bấm **Tạo bản khác**, khi sửa các dòng khác và khi mở lại
   trang.
5. Bấm **Chép lời**, rồi dán vào ô Lyrics ở chế độ Custom của Suno.
6. Suno vẫn báo bản quyền: chọn **Mạnh** rồi **Rất mạnh**, đổi sang **Cả hai** hoặc bấm **Tạo bản khác**, rồi thử
   lại.
7. Nghe bản Suno hát. Từ nào hát sai: bấm vào từ đó, chọn cách viết khác và đánh dấu **Ghi nhớ**. Từ đó được thêm vào
   **Từ điển riêng** (lưu trên trình duyệt) và lần sau tự dùng.

Ô **Đoạn trùng dài nhất** cho biết số từ gốc liền nhau còn giữ nguyên: càng ngắn càng khó bị nhận ra. Nút
**Đọc thử** dùng giọng máy của trình duyệt, chỉ để tham khảo, Suno có thể đọc khác.

### Lời tiếng Việt

Trang tự nhận lời tiếng Việt (ô **Ngôn ngữ lời**: Tự nhận, Tiếng Anh, Tiếng Việt). Từ tiếng Anh lẫn trong lời Việt
("…, baby oh my love", "Mẹ ơi, my my my", "No no no") vẫn được đổi theo cách tiếng Anh, và một đoạn tiếng Việt trong
bài tiếng Anh được đổi theo cách tiếng Việt.

Tiếng Việt chỉ có vài chữ viết được hai cách mà **mọi giọng đọc giống nhau**:

- d và gi: giờ → dờ, dài → giài, gì → dì.
- i và y sau phụ âm: lý → lí, kỳ → kì, quý → quí.
- c → k, g → gh, ng → ngh (không đúng chính tả, nhưng đọc như nhau): con → kon, ngày → nghày.
- y đầu từ → i: yêu → iêu. ph → f: phải → fải.
- Dấu đặt kiểu cũ hay kiểu mới: hòa → hoà, thủy → thuỷ.

Nên bài tiếng Việt đổi được ít chữ hơn bài tiếng Anh. Ô **Suno hát giọng** đổi thêm những chữ giọng Suno hát đọc
giống nhau; trang đặt sẵn **Giọng Bắc** (Suno của Bokin hát giọng Bắc):

- **Giọng Bắc**: s và x, tr và ch, r với d và gi (sông → xông, trời → chời, rồi → dồi).
- **Giọng Nam**: v với d và gi, dấu hỏi và dấu ngã (vì → dì, nghĩ → nghỉ).

**Chữ thừa:** chữ không có cách viết nào khác thì được nhân đôi chữ cái cuối (con → conn, một → mộtt). Ở mức
**Rất mạnh**, chữ vừa đổi cách viết vừa thêm chữ thừa (chồng → trồngg), còn chữ kết thúc bằng nguyên âm thì kéo dài
chữ cuối (là → làa, mới → mớii, ít chắc hơn): mọi chữ đều đổi. Nghe lại bản Suno hát, chữ nào hát lạ thì bấm vào để
chọn cách khác.

Chọn sai giọng thì Suno sẽ hát sai chữ; chưa chắc thì để **Chưa rõ**. Cách **Thêm khoảng trống** chỉ dùng cho tiếng
Anh (tiếng Việt vốn đã viết mỗi âm tiết một chữ).

### Từ điển riêng

Mỗi dòng một từ, dạng `word = cách viết`, ví dụ `lord = lawrd`. Từ có trong danh sách luôn được đổi theo cách bạn
ghi. Ghi `word = word` (giống hệt từ gốc) để không bao giờ đổi từ đó.

### Cách hoạt động

Mỗi từ được xét theo thứ tự:

1. **Từ điển riêng** của bạn.
2. **Từ đồng âm** (từ thật, đọc y hệt): night → knight, peace → piece, I → Eye. Suno hát từ thật chuẩn nhất, nhưng
   nghĩa thay đổi. Tắt bằng ô *Dùng từ đồng âm*.
3. **Danh sách viết theo âm** hơn 300 từ hay gặp trong lời hát: love → luv, heart → hart, enough → enuff.
4. **Danh sách tự tạo** cho khoảng 3.700 từ tiếng Anh thông dụng (`loi-dong-am/more-words.js`): mỗi cách viết được
   máy đọc espeak-ng kiểm là đọc giống hệt từ gốc.
5. **Quy tắc chính tả** giữ nguyên âm đọc: `ph` → `f`, `-ight` → `-ite`, `-tion` → `-shun`, `c` → `k`,
   `-y` → `-ee`… Các quy tắc đã được thử trên 4.000 từ tiếng Anh thông dụng nhất; từ nào bị đọc sai được loại ra.
6. **Chữ thừa**: nhân đôi phụ âm cuối (night → nightt, what → whatt), chỉ dùng khi từ không có cách nào khác; ở mức
   **Rất mạnh** thêm vào cả từ đã viết theo âm (love → luv → luvv). Chỉ thêm vào khoảng 3.000 từ và cách viết mà
   espeak-ng đã đọc thử là giống hệt (trong 20.000 từ thông dụng): từ đọc khác đi (her → herr, good → goodd,
   tomb → tombb) hay chưa thử thì không thêm; từ nhiều âm tiết chỉ thêm khi âm tiết cuối là âm nhấn (about → aboutt,
   không bao giờ after → afterr).

Cách **Thêm khoảng trống** tách âm tiết bằng bộ quy tắc tách chữ tiếng Anh của TeX (hyph-en-us, giữ nguyên bản
quyền trong `loi-dong-am/hyphen-en-us.js`), rồi tách thêm các âm tiết mở mà bộ quy tắc để dính (o pen, to night).
Từ một âm tiết (night, grace) không tách. Với 20.000 từ thông dụng, espeak-ng kiểm cách tách
(`loi-dong-am/split-words.js`): từ nghe ít âm tiết hơn (every, flower) hoặc từ có nguyên âm ngắn mà tách thành
"ve ry", "ma ny" thì không tách; "wo men", "e ver" thành "wom en", "ev er".

Sau đó trang chọn những từ cần đổi sao cho số từ gốc liền nhau không vượt quá mức đã chọn. Mỗi lần bấm
**Tạo bản khác**, trang chọn lại các từ và cách viết khác.

Các từ rất ngắn như *the, a, with, now* chỉ đổi ở mức **Rất mạnh**. Muốn đổi theo ý mình thì thêm vào Từ điển
riêng.

## Tải nhạc từ Suno (Bokin Suno)

Tải các bài trong một workspace Suno về máy, dạng **WAV** (hoặc MP3); chạy lại thì chỉ tải bài mới. Tool mở một
Chrome thật đã đăng nhập Suno và tải qua đúng nút **Download** của Suno. Chạy trên **Windows** hoặc **Linux**.

Cài đặt và cách dùng: [TAI-NHAC-SUNO.md](TAI-NHAC-SUNO.md).

## Cho người phát triển

```
loi-dong-am/engine.js       bộ đổi chữ (chạy trên trình duyệt và Node)
loi-dong-am/hyphen-en-us.js bộ quy tắc tách âm tiết tiếng Anh (TeX hyph-en-us)
loi-dong-am/more-words.js   cách viết theo âm của ~3.700 từ (tự tạo, đừng sửa tay)
loi-dong-am/extra-words.js  từ được thêm chữ thừa (tự tạo, đừng sửa tay)
loi-dong-am/split-words.js  từ không tách / tách chỗ khác khi thêm khoảng trống (tự tạo, đừng sửa tay)
loi-dong-am/tieng-viet.js   cách viết khác của âm tiết tiếng Việt
loi-dong-am/index.html      giao diện
tests/engine.test.js        bài thử bộ đổi chữ
tests/page.test.js          bài thử trang trong Chromium (Playwright)
tools/build-artifact.js     gộp trang thành một file để đăng lên Claude: dist/loi-dong-am.html
tools/more-words.py         tạo lại more-words.js (cần espeak-ng và gói Python wordfreq)
tools/extra-words.py        tạo lại extra-words.js (cần espeak-ng, wordfreq và Node)
tools/split-words.py        tạo lại split-words.js (cần espeak-ng, wordfreq và Node)
```

```
npm ci
npx playwright install chromium
npm test                 # bộ đổi chữ
npm run test:page        # trang
npm run build:artifact   # dist/loi-dong-am.html
```

GitHub Actions (`.github/workflows/test.yml`) chạy cả ba bước trên Windows và Linux mỗi lần push.
