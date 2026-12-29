// Interface languages. Vietnamese is the source: the page and the scripts contain the
// Vietnamese text, and each row below gives its English and Korean versions.
window.DayMarkText = (() => {
  'use strict';
  const storageKey = 'dau-ngay:language:v1';
  const locales = {vi:'vi-VN', en:'en-US', ko:'ko-KR'};
  const plural = (n, word) => n + ' ' + word + (n === 1 ? '' : 's');
  const rows = [
    // Calendar
    ['Lịch đánh dấu ngày', 'Day marking calendar', '날짜 표시 달력'],
    ['Lịch được chia sẻ', 'Shared calendar', '공유된 달력'],
    ['· Chỉ xem', '· View only', '· 보기 전용'],
    ['Về lịch của tôi', 'Back to my calendar', '내 달력으로'],
    ['Thêm vào lịch của tôi', 'Add to my calendar', '내 달력에 추가'],
    ['Tháng trước', 'Previous month', '이전 달'],
    ['Hôm nay', 'Today', '오늘'],
    ['Tháng sau', 'Next month', '다음 달'],
    ['Màu đánh dấu', 'Marker color', '표시 색상'],
    ['Chọn màu', 'Choose a color', '색상 선택'],
    ['Thêm màu tùy chọn', 'Add a custom color', '사용자 색상 추가'],
    ['Thêm màu', 'Add color', '색상 추가'],
    ['Chọn màu, sau đó chọn ngày để thêm hoặc bỏ nhãn. Dùng phím mũi tên để di chuyển, phím cách để thêm hoặc bỏ nhãn, Shift và F10 để ghi chú. Bấm vào bong bóng để xem và sửa ghi chú.',
      'Choose a color, then choose a day to add or remove its label. Use the arrow keys to move, Space to add or remove the label, and Shift+F10 to write a note. Press a bubble to read and edit its notes.',
      '색상을 고른 다음 날짜를 선택해 라벨을 추가하거나 지우세요. 화살표 키로 이동하고, 스페이스 키로 라벨을 추가하거나 지우고, Shift+F10으로 메모를 쓰세요. 말풍선을 누르면 메모를 보고 수정할 수 있습니다.'],
    ['Lịch chỉ xem. Dùng phím mũi tên để di chuyển, phím cách để đọc ghi chú của ngày.',
      'View-only calendar. Use the arrow keys to move and Space to read the notes of a day.',
      '보기 전용 달력입니다. 화살표 키로 이동하고 스페이스 키로 메모를 읽으세요.'],
    ['Đã đánh dấu', 'Marked', '표시한 날'],
    ['{n} ngày', ({n}) => plural(n, 'day'), '{n}일'],
    ['{n} ghi chú', ({n}) => plural(n, 'note'), '메모 {n}개'],
    ['Nhấp chuột phải để ghi chú', 'Right-click a day to add a note', '날짜를 우클릭해 메모하기'],
    ['Nhấn giữ ngày để ghi chú', 'Hold a day to add a note', '날짜를 길게 눌러 메모하기'],
    ['Kiểu ghi chú', 'Note style', '메모 표시'],
    ['Chia sẻ lịch', 'Share calendar', '달력 공유'],
    ['Chia sẻ', 'Share', '공유'],
    ['Xóa dấu', 'Clear marks', '표시 지우기'],
    ['Hoàn tác', 'Undo', '되돌리기'],
    ['Khôi phục các dấu vừa xóa', 'Restore the marks you just cleared', '방금 지운 표시 되돌리기'],
    ['Xóa mọi dấu trong tháng, giữ lại ghi chú', 'Clear every mark in this month and keep the notes', '이번 달 표시를 모두 지우고 메모는 유지'],
    ['Trình duyệt không lưu được thay đổi. Hãy kiểm tra quyền lưu trữ và dung lượng trống trước khi tải lại.',
      'The browser could not save your changes. Check the storage permission and free space before you reload.',
      '브라우저가 변경 내용을 저장하지 못했습니다. 새로고침하기 전에 저장 권한과 남은 공간을 확인하세요.'],
    ['Không đọc được dữ liệu đã lưu nên lịch đang mở trống. Dữ liệu gốc sẽ được sao lưu trong trình duyệt trước khi lưu thay đổi mới.',
      'Your saved data could not be read, so the calendar is empty. The original data will be backed up in this browser before new changes are saved.',
      '저장된 데이터를 읽을 수 없어 빈 달력을 열었습니다. 새 변경 내용을 저장하기 전에 원본 데이터를 브라우저에 백업합니다.'],
    // Colors
    ['Xanh dương', 'Blue', '파랑'], ['Đỏ', 'Red', '빨강'], ['Xanh lá', 'Green', '초록'], ['Tím', 'Purple', '보라'],
    ['Hồng', 'Pink', '분홍'], ['Cam', 'Orange', '주황'], ['Vàng', 'Yellow', '노랑'], ['Xanh ngọc', 'Teal', '청록'],
    ['Xám đậm', 'Dark gray', '진회색'],
    ['Bấm để sửa nhãn', 'Click to edit the label', '눌러서 라벨 수정'],
    ['Chỉnh sửa nhãn', 'Edit label', '라벨 수정'],
    ['Đóng bảng màu', 'Close colors', '색상 창 닫기'],
    ['Mở bộ chọn màu', 'Open the color picker', '색상 선택기 열기'],
    ['Chọn màu bất kỳ', 'Pick any color', '원하는 색상 선택'],
    ['Nhập 6 chữ số thập lục phân, ví dụ #8754EF', 'Enter 6 hexadecimal digits, for example #8754EF', '16진수 6자리를 입력하세요. 예: #8754EF'],
    ['Màu gợi ý', 'Suggested colors', '추천 색상'],
    ['Tên nhãn', 'Label name', '라벨 이름'],
    ['Ví dụ: Sinh nhật, lịch họp…', 'For example: Birthday, meetings…', '예: 생일, 회의…'],
    ['Xóa màu', 'Delete color', '색상 삭제'],
    ['Hủy', 'Cancel', '취소'],
    ['Lưu', 'Save', '저장'],
    ['Xóa', 'Delete', '삭제'],
    ['Xóa màu này?', 'Delete this color?', '이 색상을 삭제할까요?'],
    ['Nhãn “{name}” sẽ bị gỡ khỏi {n} ngày. Các màu khác và ghi chú vẫn được giữ.',
      ({name, n}) => 'The label “' + name + '” will be removed from ' + plural(n, 'day') + '. Other colors and notes are kept.',
      '“{name}” 라벨이 {n}일에서 제거됩니다. 다른 색상과 메모는 유지됩니다.'],
    ['Nhãn “{name}” sẽ bị xóa khỏi bảng màu.', 'The label “{name}” will be deleted.', '“{name}” 라벨이 삭제됩니다.'],
    // Notes
    ['Ghi chú', 'Notes', '메모'],
    ['Đóng ghi chú', 'Close notes', '메모 닫기'],
    ['Nhãn của ngày', 'Labels of the day', '이날의 라벨'],
    ['Các ghi chú của ngày', 'Notes of the day', '이날의 메모'],
    ['Trình duyệt không lưu được ghi chú. Hãy sao chép nội dung trước khi tải lại.',
      'The browser could not save this note. Copy the text before you reload.',
      '브라우저가 메모를 저장하지 못했습니다. 새로고침하기 전에 내용을 복사하세요.'],
    ['Đang sửa ghi chú', 'Editing a note', '메모 수정 중'],
    ['Hủy sửa', 'Cancel edit', '수정 취소'],
    ['Nội dung ghi chú', 'Note text', '메모 내용'],
    ['Viết ghi chú…', 'Write a note…', '메모 쓰기…'],
    ['Gửi ghi chú', 'Add note', '메모 추가'],
    ['Lưu ghi chú', 'Save note', '메모 저장'],
    ['Chưa có ghi chú', 'No notes yet', '아직 메모가 없습니다'],
    ['Đã sửa', 'Edited', '수정됨'],
    ['Sửa ghi chú {n}', 'Edit note {n}', '메모 {n} 수정'],
    ['Xóa ghi chú {n}', 'Delete note {n}', '메모 {n} 삭제'],
    ['Xóa ghi chú?', 'Delete this note?', '메모를 삭제할까요?'],
    ['Đóng kiểu ghi chú', 'Close note style', '메모 표시 창 닫기'],
    ['Họp nhóm', 'Meeting', '팀 회의'], ['lúc 9 giờ', 'at 9 a.m.', '오전 9시'],
    ['Họp nhóm…', 'Meeting…', '팀 회의…'], ['Họp nh…', 'Meeti…', '팀 회…'],
    ['Đầy đủ', 'Full', '전체'], ['Hiện hết nội dung', 'Shows all the text', '내용을 모두 표시'],
    ['Một dòng', 'One line', '한 줄'], ['Bong bóng nhỏ, rút gọn', 'Small, shortened bubble', '짧게 줄인 작은 말풍선'],
    ['Dưới ngày', 'Under the day', '날짜 아래'], ['Không che ngày khác', 'Never covers other days', '다른 날짜를 가리지 않음'],
    ['Biểu tượng', 'Icon', '아이콘'], ['Ẩn nội dung', 'Hides the text', '내용 숨기기'],
    // Sharing
    ['Đóng chia sẻ', 'Close sharing', '공유 창 닫기'],
    ['Người có link xem được các ngày đã đánh dấu, tên nhãn và ghi chú được kèm theo tại thời điểm này. Link đã gửi không thu hồi được.',
      'Anyone with the link can see the marked days, the label names and any included notes as they are now. A link cannot be taken back once sent.',
      '링크가 있는 사람은 현재 표시된 날짜, 라벨 이름, 포함된 메모를 볼 수 있습니다. 보낸 링크는 취소할 수 없습니다.'],
    ['Nội dung chia sẻ', 'What to share', '공유할 내용'],
    ['Toàn bộ lịch', 'Whole calendar', '전체 달력'],
    ['Link chỉ xem', 'View-only link', '보기 전용 링크'],
    ['Gửi qua ứng dụng', 'Send with an app', '앱으로 보내기'],
    ['Sao chép link', 'Copy link', '링크 복사'],
    ['Đã sao chép', 'Copied', '복사됨'],
    ['Kèm ghi chú ({n})', 'Include notes ({n})', '메모 포함 ({n})'],
    ['Chưa có ngày nào được đánh dấu trong phần này.', 'No days are marked in this part yet.', '아직 표시한 날짜가 없습니다.'],
    ['Bạn đang chạy DayMark trên máy này nên người khác không mở được link. Hãy tạo link từ trang DayMark trên web.',
      'DayMark is running on this computer, so other people cannot open the link. Create the link from the DayMark website.',
      'DayMark가 이 컴퓨터에서 실행 중이라 다른 사람은 링크를 열 수 없습니다. DayMark 웹사이트에서 링크를 만드세요.'],
    ['Link khá dài ({n} ký tự), một số ứng dụng có thể cắt mất. Hãy thử bỏ ghi chú hoặc chỉ chia sẻ một tháng.',
      'The link is long ({n} characters) and some apps may cut it off. Try leaving out the notes or sharing only one month.',
      '링크가 깁니다({n}자). 일부 앱에서 잘릴 수 있으니 메모를 빼거나 한 달만 공유해 보세요.'],
    ['Trình duyệt chặn sao chép tự động. Link đã được chọn sẵn, hãy sao chép thủ công.',
      'The browser blocked copying. The link is selected, so you can copy it yourself.',
      '브라우저가 자동 복사를 막았습니다. 링크가 선택되어 있으니 직접 복사하세요.'],
    ['Lịch DayMark', 'DayMark calendar', 'DayMark 달력'],
    ['Không mở được link chia sẻ. Link có thể bị cắt mất một phần, hãy nhờ người gửi chia sẻ lại.',
      'The shared link could not be opened. Part of it may be missing, so ask the sender to share it again.',
      '공유 링크를 열 수 없습니다. 링크 일부가 잘렸을 수 있으니 보낸 사람에게 다시 요청하세요.'],
    ['Đã thêm {n} ngày vào lịch của bạn.', ({n}) => 'Added ' + plural(n, 'day') + ' to your calendar.', '내 달력에 {n}일을 추가했습니다.'],
    ['Lịch của bạn đã có sẵn các ngày này.', 'Your calendar already has these days.', '내 달력에 이미 있는 날짜입니다.'],
    // Tools menu, styles, background, screenshot
    ['Thông tin nhà phát triển', 'About the developer', '개발자 정보'],
    ['Đóng thông tin', 'Close developer info', '개발자 정보 닫기'],
    ['Tiện ích', 'Tools', '도구'],
    ['Đổi ảnh nền', 'Change background', '배경 바꾸기'],
    ['Đổi nền lịch', 'Change sheet background', '달력 배경 바꾸기'],
    ['Nền lịch', 'Sheet background', '달력 배경'],
    ['Đóng nền lịch', 'Close sheet background', '달력 배경 창 닫기'],
    ['Màu nền', 'Background color', '배경색'],
    ['Ảnh mờ dưới lịch', 'Faint photo under the calendar', '달력 아래 흐린 사진'],
    ['Bỏ ảnh', 'Remove photo', '사진 제거'],
    ['Độ đậm của ảnh', 'Photo strength', '사진 진하기'],
    ['Trình duyệt không lưu được ảnh cho lần sau.', 'The browser could not save the photo for next time.', '브라우저가 사진을 저장하지 못했습니다.'],
    ['Kem', 'Cream', '크림'], ['Hồng phấn', 'Blush', '연분홍'], ['Xanh da trời', 'Sky blue', '하늘색'], ['Bạc hà', 'Mint', '민트'],
    ['Oải hương', 'Lavender', '라벤더'], ['Xanh đêm', 'Midnight blue', '짙은 남색'], ['Than', 'Charcoal', '차콜'],
    ['Đổi mẫu lịch', 'Change calendar style', '달력 스타일 바꾸기'],
    ['Lịch âm', 'Lunar dates', '음력'],
    ['Ẩn', 'Off', '끄기'], ['Mùng 1', '1st only', '초하루만'], ['Mọi ngày', 'Every day', '매일'],
    ['Đầu tuần', 'Week starts', '주 시작'],
    ['CN', 'Sun', '일'], ['T2', 'Mon', '월'], ['Chủ nhật', 'Sunday', '일요일'], ['Thứ hai', 'Monday', '월요일'],
    ['Ngôn ngữ', 'Language', '언어'],
    ['Chụp ảnh lịch', 'Take a screenshot', '달력 이미지 복사'],
    ['Mẫu lịch', 'Calendar style', '달력 스타일'],
    ['Đóng mẫu lịch', 'Close calendar style', '달력 스타일 닫기'],
    ['Lò xo', 'Spiral', '스프링'], ['Khoanh bút', 'Pen circle', '펜 동그라미'],
    ['Tối giản', 'Minimal', '미니멀'], ['Chấm tròn', 'Solid dot', '둥근 점'],
    ['Vở kẻ', 'Notebook', '노트'], ['Bút dạ quang', 'Highlighter', '형광펜'],
    ['Đêm sao', 'Starry night', '별밤'], ['Vòng sáng', 'Glowing ring', '빛나는 고리'],
    ['Pixel', 'Pixel', '픽셀'], ['Khung vuông', 'Square frame', '네모 테두리'],
    ['Ngọt ngào', 'Sweet', '스위트'], ['Trái tim', 'Heart', '하트'],
    ['Về mặc định', 'Reset to default', '기본값으로'],
    ['Ảnh nền', 'Background', '배경 사진'],
    ['Đóng ảnh nền', 'Close background', '배경 사진 닫기'],
    ['Ảnh chỉ được lưu trong trình duyệt này.', 'The photo is stored only in this browser.', '사진은 이 브라우저에만 저장됩니다.'],
    ['Chọn ảnh', 'Choose a photo', '사진 선택'],
    ['Không mở được ảnh này. Hãy thử ảnh JPG, PNG hoặc WebP.', 'This photo could not be opened. Try a JPG, PNG or WebP image.', '이 사진을 열 수 없습니다. JPG, PNG 또는 WebP 이미지를 사용해 보세요.'],
    ['Đã đổi ảnh nền.', 'Background changed.', '배경을 바꿨습니다.'],
    ['Đã đổi ảnh nền, nhưng trình duyệt không lưu được cho lần sau.', 'Background changed, but the browser could not save it for next time.', '배경을 바꿨지만 브라우저에 저장하지 못했습니다.'],
    ['Đã dùng lại nền mặc định.', 'The default background is back.', '기본 배경으로 되돌렸습니다.'],
    ['Đã chép ảnh. Hãy dán vào nơi bạn muốn chia sẻ.', 'Image copied. Paste it wherever you want to share it.', '이미지를 복사했습니다. 공유할 곳에 붙여 넣으세요.'],
    ['Trình duyệt không cho chép ảnh nên ảnh được tải xuống.', 'The browser did not allow copying, so the image was downloaded.', '브라우저에서 복사할 수 없어 이미지를 다운로드했습니다.'],
    ['Không chụp được ảnh. Hãy tải lại trang rồi thử lại.', 'The screenshot failed. Reload the page and try again.', '이미지를 만들지 못했습니다. 페이지를 새로고침한 뒤 다시 시도하세요.']
  ];
  const table = new Map(rows.map(([vi, en, ko]) => [vi, {en, ko}]));
  const listeners = [];
  const bound = [];
  let language = 'vi';
  try {
    const saved = localStorage.getItem(storageKey);
    if (Object.hasOwn(locales, saved)) language = saved;
  } catch {
    // Vietnamese is used.
  }

  function t(source, values = {}) {
    const text = table.get(source)?.[language] ?? source;
    if (typeof text === 'function') return text(values);
    return text.replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match);
  }
  const format = (date, options) => new Intl.DateTimeFormat(locales[language], options).format(date);

  const viWeekdays = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
  // [long, short] names; the short one is for narrow screens.
  function month(date) {
    if (language === 'vi') return Array(2).fill('Tháng ' + (date.getMonth() + 1));
    return [format(date, {month:'long'}), format(date, {month:'short'})];
  }
  function weekday(index) {
    if (language === 'vi') return index ? ['Thứ ' + (index + 1), 'T' + (index + 1)] : ['CN', 'CN'];
    return Array(2).fill(format(new Date(2023, 0, 1 + index), {weekday:'short'}));
  }
  function monthYear(date) {
    if (language === 'vi') return 'Tháng ' + (date.getMonth() + 1) + ' năm ' + date.getFullYear();
    return format(date, {month:'long', year:'numeric'});
  }
  function fullDate(date) {
    if (language !== 'vi') return format(date, {weekday:'long', day:'numeric', month:'long', year:'numeric'});
    return viWeekdays[date.getDay()] + ', ngày ' + date.getDate() + ' tháng ' + (date.getMonth() + 1) + ' năm ' + date.getFullYear();
  }
  function lunarDate({day, month, leap, yearName}) {
    if (language === 'en') return 'Vietnamese lunar date: day ' + day + ' of ' + (leap ? 'leap ' : '') + 'month ' + month;
    if (language === 'ko') return '음력 ' + (leap ? '윤' : '') + month + '월 ' + day + '일';
    return 'âm lịch ' + day + ' tháng ' + month + (leap ? ' nhuận' : '') + ' năm ' + yearName;
  }
  function lunarShort({day, month, leap}) {
    if (language === 'en') return month + (leap ? 'L' : '') + '/' + day;
    if (language === 'ko') return (leap ? '윤' : '') + month + '/' + day;
    return day + '/' + month + (leap ? 'N' : '');
  }

  // Keeps an element's text or attribute in the current language.
  function bind(node, name, source) {
    const [, before, core, after] = /^(\s*)([^]*?)(\s*)$/.exec(source);
    const update = () => {
      const text = before + t(core) + after;
      if (name) node.setAttribute(name, text);
      else node.textContent = text;
    };
    bound.push(update);
    update();
  }
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  const found = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node.nodeType === Node.TEXT_NODE) found.push([node, null, node.data]);
    else for (const name of ['title', 'aria-label', 'placeholder']) {
      if (node.hasAttribute(name)) found.push([node, name, node.getAttribute(name)]);
    }
  }
  for (const [node, name, source] of found) if (table.has(source.trim())) bind(node, name, source);

  const buttons = [...document.querySelectorAll('#language button')];
  function sync() {
    document.documentElement.lang = language;
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.value === language));
  }
  for (const button of buttons) button.addEventListener('click', () => {
    if (button.value === language) return;
    language = button.value;
    try {
      localStorage.setItem(storageKey, language);
    } catch {
      // The choice still applies until the page is reloaded.
    }
    sync();
    for (const update of [...bound, ...listeners]) update();
  });
  sync();

  return {
    t, bind, month, weekday, monthYear, fullDate, lunarDate, lunarShort,
    get language() { return language; },
    get locale() { return locales[language]; },
    onChange:listener => listeners.push(listener)
  };
})();
