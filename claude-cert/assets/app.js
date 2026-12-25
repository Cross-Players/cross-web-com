/* Claude Cert Prep — Cross Tech Edu. Unofficial study aid, not affiliated with Anthropic.
   Vanilla JS single-page app. All progress is stored in this browser (localStorage). */
(function () {
  'use strict';

  // ---------- i18n ----------
  var UI = {
    appName: ['Ôn thi chứng chỉ Claude', 'Claude Cert Prep'],
    appTag: ['bởi Cross Tech Edu', 'by Cross Tech Edu'],
    bilingual: ['Song ngữ', 'Bilingual'],
    disclaimer: ['Trang ôn tập không chính thức, không liên kết với Anthropic. Câu hỏi do Cross Tech Edu tự soạn từ tài liệu công khai và exam guide được công bố, không phải đề thi thật.',
      'Unofficial study aid, not affiliated with Anthropic. Questions are written by Cross Tech Edu from public documentation and the published exam guides; they are not real exam questions.'],
    backSite: ['Về trang Cross Tech Edu', 'Cross Tech Edu home'],
    settings: ['Cài đặt', 'Settings'],
    heroKicker: ['Ôn thi chứng chỉ Claude của Anthropic', "Prep for Anthropic's Claude certifications"],
    heroTitle: ['Hiểu sâu để <span>thi đậu</span>, không chỉ học thuộc', 'Understand deeply to <span>pass</span>, not just memorise'],
    heroLead: ['Tóm tắt kiến thức theo từng task của exam guide, flashcard, luyện tập theo domain và đề thi thử bấm giờ. Mỗi câu đều có giải thích vì sao đúng, vì sao từng phương án sai.',
      'Notes for every task statement in the exam guide, flashcards, domain practice and timed mock exams. Every question explains why the answer is right and why each other option is wrong.'],
    hello: ['Chào', 'Hi'],
    startArch: ['Bắt đầu với Architect Foundations', 'Start with Architect Foundations'],
    continueLearning: ['Học tiếp', 'Continue'],
    exams: ['Các chứng chỉ', 'Certifications'],
    deep: ['Ôn chuyên sâu', 'In-depth'],
    basic: ['Ôn cơ bản', 'Essentials'],
    questions: ['câu hỏi', 'questions'],
    cards: ['flashcard', 'flashcards'],
    tasksN: ['task', 'tasks'],
    open: ['Mở', 'Open'],
    yourProgress: ['Tiến độ của bạn', 'Your progress'],
    answered: ['Đã làm', 'Answered'],
    accuracy: ['Tỉ lệ đúng', 'Accuracy'],
    streak: ['Chuỗi ngày học', 'Day streak'],
    today: ['Hôm nay', 'Today'],
    days: ['ngày', 'days'],
    examIn: ['Còn {n} ngày đến ngày thi', '{n} days until your exam'],
    setExamDate: ['Đặt ngày thi để mình nhắc tiến độ', 'Set your exam date to track your pace'],
    weakest: ['Nên ôn tiếp', 'Focus next'],
    weakHint: ['Domain bạn đang yếu nhất hoặc chưa luyện nhiều', 'Your weakest or least-practised domain'],
    smartPractice: ['Luyện thông minh', 'Smart practice'],
    smartDesc: ['10 câu ưu tiên domain yếu, câu chưa làm và câu từng sai', '10 questions weighted to weak domains, new and missed questions'],
    learn: ['Học lý thuyết', 'Study notes'],
    learnDesc: ['Tóm tắt từng task, ý chính, bẫy thường gặp, mẹo làm bài', 'Every task: summary, key points, pitfalls, exam tips'],
    flash: ['Flashcard', 'Flashcards'],
    flashDesc: ['Ôn nhanh khái niệm, lật thẻ, đánh dấu đã nhớ', 'Quick concept review, flip and mark what you know'],
    practice: ['Luyện tập', 'Practice'],
    practiceDesc: ['Chọn domain hoặc scenario, xem giải thích ngay', 'Pick domains or scenarios, see explanations instantly'],
    mock: ['Thi thử', 'Mock exam'],
    mockDescDeep: ['60 câu, 4 scenario ngẫu nhiên, 120 phút, chấm điểm như thi thật', '60 questions, 4 random scenarios, 120 minutes, scored like the real exam'],
    mockDescBasic: ['Đề bấm giờ, chấm điểm theo domain', 'Timed test, scored by domain'],
    review: ['Ôn câu sai & đã lưu', 'Missed & saved'],
    reviewDesc: ['Làm lại câu từng sai và câu bạn đánh dấu', 'Redo questions you missed or bookmarked'],
    glossary: ['Thuật ngữ', 'Glossary'],
    glossaryDesc: ['30 thuật ngữ cần nắm', '30 terms to know'],
    history: ['Lịch sử thi thử', 'Mock history'],
    domains: ['Các domain', 'Domains'],
    weight: ['Tỉ trọng', 'Weight'],
    format: ['Hình thức', 'Format'],
    audience: ['Dành cho', 'Who it is for'],
    fee: ['Lệ phí', 'Fee'],
    source: ['Nguồn', 'Source'],
    notPractised: ['chưa luyện', 'not practised'],
    scenarios: ['Scenario', 'Scenarios'],
    home: ['Trang chủ', 'Home'],
    keyPoints: ['Ý chính', 'Key points'],
    pitfalls: ['Bẫy thường gặp', 'Common traps'],
    dgSource: ['Sơ đồ do Cross Tech Edu vẽ lại dựa trên:', 'Diagram drawn by Cross Tech Edu, based on:'],
    example: ['Ví dụ', 'Example'],
    examTip: ['Mẹo làm bài', 'Exam tip'],
    markLearned: ['Đã học', 'Learned'],
    practiceThis: ['Luyện câu của task này', 'Practise this task'],
    practiceDomain: ['Luyện domain này', 'Practise this domain'],
    all: ['Tất cả', 'All'],
    byDomain: ['Theo domain', 'By domain'],
    byScenario: ['Theo scenario', 'By scenario'],
    count: ['Số câu', 'Questions'],
    difficulty: ['Độ khó', 'Difficulty'],
    easy: ['Dễ', 'Easy'], medium: ['Vừa', 'Medium'], hard: ['Khó', 'Hard'],
    onlyNew: ['Chỉ câu chưa làm', 'Only new questions'],
    showExplain: ['Hiện giải thích ngay sau mỗi câu', 'Show explanation right after each question'],
    start: ['Bắt đầu', 'Start'],
    available: ['câu phù hợp', 'matching questions'],
    noMatch: ['Không có câu nào khớp bộ lọc.', 'No questions match these filters.'],
    question: ['Câu', 'Question'],
    of: ['/', 'of'],
    chooseN: ['Chọn {n} đáp án', 'Choose {n}'],
    chooseOne: ['Chọn 1 đáp án', 'Choose 1'],
    check: ['Kiểm tra', 'Check'],
    next: ['Câu tiếp', 'Next'],
    prev: ['Câu trước', 'Previous'],
    finish: ['Xem kết quả', 'See results'],
    correct: ['Chính xác', 'Correct'],
    incorrect: ['Chưa đúng', 'Not quite'],
    answerIs: ['Đáp án đúng', 'Correct answer'],
    why: ['Vì sao', 'Why'],
    optNotes: ['Phân tích từng phương án', 'Option by option'],
    takeaway: ['Ghi nhớ', 'Takeaway'],
    readMore: ['Đọc thêm', 'Read more'],
    bookmark: ['Lưu câu', 'Save'], bookmarked: ['Đã lưu', 'Saved'],
    flag: ['Đánh dấu xem lại', 'Flag for review'], flagged: ['Đã đánh dấu', 'Flagged'],
    submitExam: ['Nộp bài', 'Submit exam'],
    confirmSubmit: ['Nộp bài bây giờ? Bạn còn {n} câu chưa trả lời.', 'Submit now? {n} questions are unanswered.'],
    confirmSubmit0: ['Nộp bài bây giờ?', 'Submit the exam now?'],
    timeUp: ['Hết giờ, bài đã được nộp.', 'Time is up, your exam was submitted.'],
    resumeMock: ['Bạn có bài thi thử đang làm dở', 'You have a mock exam in progress'],
    resume: ['Làm tiếp', 'Resume'],
    discard: ['Bỏ bài này', 'Discard'],
    mockRules: ['Quy tắc bài thi thử', 'Mock exam rules'],
    mockRulesDeep: ['Giống cấu trúc đề thật: 4 scenario được bốc ngẫu nhiên từ 6, mỗi scenario 15 câu. Không hiện đáp án cho đến khi nộp bài. Câu chọn nhiều đáp án phải đúng hết mới được tính điểm.',
      'Mirrors the real structure: 4 scenarios drawn at random from 6, 15 questions each. Answers stay hidden until you submit. Multiple-response items score only if every pick is right.'],
    mockRulesBasic: ['Không hiện đáp án cho đến khi nộp bài. Mỗi đề lấy ngẫu nhiên từ ngân hàng câu, giống số câu và thời gian của đề thật.', 'Answers stay hidden until you submit. Each attempt draws at random from the question bank, with the same item count and time as the real exam.'],
    minutes: ['phút', 'minutes'],
    scaled: ['Điểm quy đổi (ước tính)', 'Scaled score (estimate)'],
    scaledNote: ['Ước tính tuyến tính từ % câu đúng lên thang 100–1.000; ngưỡng đạt của đề thật là 720. Anthropic không công bố cách quy đổi chính xác.',
      'Linear estimate from percent correct onto 100–1,000; the real pass mark is 720. Anthropic does not publish the exact conversion.'],
    pass: ['Đạt', 'Pass'], fail: ['Chưa đạt', 'Not yet'],
    byDomainResult: ['Kết quả theo domain', 'Results by domain'],
    reviewAnswers: ['Xem lại từng câu', 'Review each question'],
    onlyWrong: ['Chỉ câu sai', 'Only wrong'],
    retry: ['Làm đề mới', 'New attempt'],
    backToExam: ['Về trang chứng chỉ', 'Back to certification'],
    timeUsed: ['Thời gian', 'Time used'],
    score: ['Điểm', 'Score'],
    date: ['Ngày', 'Date'],
    noHistory: ['Chưa có bài thi thử nào.', 'No mock exams yet.'],
    noReview: ['Chưa có câu sai hay câu đã lưu. Làm vài câu luyện tập trước nhé.', 'Nothing missed or saved yet. Try some practice first.'],
    missed: ['Câu từng sai', 'Missed'],
    saved: ['Câu đã lưu', 'Saved'],
    practiceMissed: ['Luyện lại câu sai', 'Practise missed'],
    practiceSaved: ['Luyện câu đã lưu', 'Practise saved'],
    flip: ['Bấm để lật thẻ', 'Tap to flip'],
    knowIt: ['Nhớ rồi', 'I know it'],
    again: ['Chưa nhớ', 'Not yet'],
    cardsDone: ['Bạn đã xem hết bộ thẻ này.', "You've been through this deck."],
    restart: ['Xem lại từ đầu', 'Start over'],
    onlyUnknown: ['Chỉ thẻ chưa nhớ', 'Only cards not yet known'],
    known: ['đã nhớ', 'known'],
    settingsTitle: ['Cài đặt & cá nhân hoá', 'Settings & personalisation'],
    yourName: ['Tên của bạn', 'Your name'],
    examDate: ['Ngày thi dự kiến', 'Planned exam date'],
    dailyGoal: ['Mục tiêu mỗi ngày (số câu)', 'Daily goal (questions)'],
    language: ['Ngôn ngữ chính', 'Main language'],
    theme: ['Giao diện', 'Theme'],
    themeAuto: ['Theo hệ thống', 'System'], themeLight: ['Sáng', 'Light'], themeDark: ['Tối', 'Dark'],
    explainMode: ['Giải thích trong luyện tập', 'Explanations in practice'],
    explainNow: ['Hiện ngay', 'Show instantly'], explainEnd: ['Hiện ở cuối', 'Show at the end'],
    biDesc: ['Hiện cả hai ngôn ngữ cùng lúc, tiện học thuật ngữ tiếng Anh vì đề thật chỉ có tiếng Anh.', 'Show both languages together. Handy because the real exam is English only.'],
    data: ['Dữ liệu học tập', 'Study data'],
    dataDesc: ['Tiến độ chỉ lưu trên trình duyệt này. Bạn có thể xuất ra file để chuyển sang máy khác.', 'Progress lives only in this browser. Export it to move to another device.'],
    exportData: ['Xuất tiến độ', 'Export progress'],
    importData: ['Nhập tiến độ', 'Import progress'],
    resetData: ['Xoá toàn bộ tiến độ', 'Reset all progress'],
    confirmReset: ['Xoá toàn bộ tiến độ trên trình duyệt này? Không thể hoàn tác.', 'Delete all progress in this browser? This cannot be undone.'],
    savedToast: ['Đã lưu', 'Saved'],
    imported: ['Đã nhập tiến độ', 'Progress imported'],
    importFail: ['File không hợp lệ', 'Invalid file'],
    goalToday: ['Mục tiêu hôm nay', "Today's goal"],
    shortcuts: ['Phím tắt: A–E chọn đáp án, Enter kiểm tra / câu tiếp, ← → chuyển câu, F đánh dấu.', 'Shortcuts: A–E pick, Enter check / next, ← → move, F flag.'],
    unofficial: ['Không chính thức', 'Unofficial'],
    learnedN: ['đã học', 'learned'],
    sessionDone: ['Hoàn thành phiên luyện tập', 'Practice session complete'],
    practiceAgain: ['Luyện tiếp', 'Practise more'],
    unanswered: ['Chưa trả lời', 'Unanswered'],
    yourAnswer: ['Bạn chọn', 'You chose'],
    navigator: ['Danh sách câu', 'Question list'],
    recommend: ['Gợi ý cho bạn', 'Suggested for you'],
    recStart: ['Bắt đầu bằng phần lý thuyết Domain 1, rồi làm 10 câu luyện thông minh.', 'Start with the Domain 1 notes, then do 10 smart-practice questions.'],
    recWeak: ['Domain {d} đang thấp nhất ({p}%). Đọc lại phần lý thuyết rồi luyện riêng domain này.', 'Domain {d} is your lowest ({p}%). Re-read its notes, then practise it on its own.'],
    recMock: ['Bạn đã luyện khá đều. Thử một đề thi thử đầy đủ để kiểm tra sức bền và quản lý thời gian.', "You've practised broadly. Try a full mock exam to test stamina and pacing."],
    recReady: ['Điểm thi thử gần nhất đã qua ngưỡng. Tiếp tục ôn câu sai để giữ phong độ.', 'Your latest mock is above the pass mark. Keep reviewing missed questions.'],
    scenarioLabel: ['Tình huống', 'Scenario'],
    multi: ['Nhiều đáp án', 'Multiple response'],
    task: ['Task', 'Task'],
    domain: ['Domain', 'Domain'],
    loadingFail: ['Không tải được dữ liệu. Thử tải lại trang.', 'Could not load data. Please reload.'],
    notFound: ['Không tìm thấy trang này.', 'Page not found.'],
    examStructure: ['Cấu trúc đề', 'Exam structure'],
    officialGuide: ['Exam guide chính thức', 'Official exam guide'],
    progressLearn: ['Lý thuyết', 'Notes'],
    progressQ: ['Ngân hàng câu', 'Question bank'],
    bestMock: ['Thi thử tốt nhất', 'Best mock'],
    none: ['Chưa có', 'None yet'],
    allTasks: ['Tất cả task', 'All tasks'],
    lessonsN: ['bài', 'lessons'],
    hoursN: ['giờ học', 'study hours'],
    examLine: ['Đề thi {q} câu · {m} phút · {f}', 'Exam: {q} questions · {m} min · {f}'],
    goStudy: ['Vào học', 'Start studying'],
    visits: ['lượt ghé thăm', 'visits'],
    gateTitle: ['Đăng nhập để bắt đầu học', 'Sign in to start studying'],
    gateLead: ['Đăng nhập bằng email để lưu tiến độ học và học tiếp trên mọi thiết bị. Không cần mật khẩu: mình gửi mã 6 số vào email của bạn.', 'Sign in with your email to save your progress and continue on any device. No password: we email you a 6-digit code.'],
    gateLeadEmail: ['Nhập email để lưu tiến độ học và học tiếp trên mọi thiết bị. Không cần mật khẩu.', 'Enter your email to save your progress and continue on any device. No password needed.'],
    continueBtn: ['Vào học', 'Start studying'],
    email: ['Email', 'Email'],
    emailPh: ['ban@vidu.com', 'you@example.com'],
    consent: ['Tôi đồng ý nhận email về tài liệu ôn thi, khoá học và ưu đãi từ Cross Tech Edu. Có thể huỷ bất cứ lúc nào.', 'I agree to receive emails about study material, courses and offers from Cross Tech Edu. You can unsubscribe at any time.'],
    privacy: ['Email được dùng để đăng nhập và đồng bộ tiến độ. Chỉ khi bạn tick ô trên, Cross Tech Edu mới gửi email tin tức, ưu đãi.', 'Your email is used to sign in and sync progress. Cross Tech Edu sends news and offers only if you tick the box above.'],
    sendCode: ['Gửi mã đăng nhập', 'Email me a code'],
    codeSent: ['Mã đã được gửi tới {e}. Kiểm tra cả hộp thư Spam / Quảng cáo.', 'We sent a code to {e}. Check your spam or promotions folder too.'],
    code: ['Mã 6 số', '6-digit code'],
    signIn: ['Đăng nhập', 'Sign in'],
    changeEmail: ['Đổi email', 'Use another email'],
    resend: ['Gửi lại mã', 'Resend code'],
    resendIn: ['Gửi lại sau {n}s', 'Resend in {n}s'],
    errBadEmail: ['Email chưa đúng định dạng.', 'That email address looks wrong.'],
    errWait: ['Vừa gửi mã rồi, đợi khoảng 1 phút rồi thử lại nhé.', 'A code was just sent. Wait about a minute and try again.'],
    errTooMany: ['Thử quá nhiều lần. Vui lòng thử lại sau.', 'Too many attempts. Please try again later.'],
    errWrong: ['Mã chưa đúng. Còn {n} lần thử.', 'Wrong code. {n} tries left.'],
    errExpired: ['Mã đã hết hạn hoặc sai quá nhiều lần. Gửi lại mã mới nhé.', 'The code expired or had too many wrong tries. Request a new one.'],
    errServer: ['Máy chủ đang bận, thử lại sau ít phút.', 'The server is busy, try again in a few minutes.'],
    welcome: ['Đã đăng nhập, tiến độ đã được đồng bộ', 'Signed in, progress synced'],
    gateLeadGoogle: ['Đăng nhập bằng tài khoản Google để lưu tiến độ học và học tiếp trên mọi thiết bị.', 'Sign in with your Google account to save your progress and continue on any device.'],
    privacyGoogle: ['Trang chỉ lấy email và tên từ tài khoản Google để đăng nhập và đồng bộ tiến độ. Chỉ khi bạn tick ô trên, Cross Tech Edu mới gửi email tin tức, ưu đãi.', 'Only your email and name are taken from Google, to sign you in and sync progress. Cross Tech Edu sends news and offers only if you tick the box above.'],
    signingIn: ['Đang đăng nhập…', 'Signing in…'],
    signInBtn: ['Đăng nhập', 'Sign in'],
    accountBtn: ['Tài khoản', 'Account'],
    privacyLink: ['Chính sách bảo mật', 'Privacy policy'],
    reviewsTitle: ['Đánh giá', 'Reviews'],
    reviewsN: ['{n} đánh giá', '{n} reviews'],
    starsN: ['{n} sao', '{n} stars'],
    noReviews: ['Chưa có đánh giá', 'No reviews yet'],
    beFirst: ['Chưa có đánh giá nào. Bạn có thể là người đầu tiên.', 'No reviews yet. You could be the first.'],
    onlyLearners: ['Chỉ học viên đã đăng nhập mới viết được đánh giá.', 'Only signed-in learners can write a review.'],
    writeReview: ['Viết đánh giá', 'Write a review'],
    editReview: ['Sửa đánh giá của bạn', 'Edit your review'],
    yourRating: ['Bạn chấm mấy sao?', 'Your rating'],
    reviewPh: ['Chia sẻ trải nghiệm: phần nào hữu ích, phần nào cần cải thiện (không bắt buộc)', 'Share what helped and what could be better (optional)'],
    sendReview: ['Gửi đánh giá', 'Post review'],
    cancel: ['Huỷ', 'Cancel'],
    pickStars: ['Chọn số sao trước nhé.', 'Pick a star rating first.'],
    reviewThanks: ['Cảm ơn bạn đã đánh giá!', 'Thanks for your review!'],
    yourReviewTag: ['Đánh giá của bạn', 'Your review'],
    showMore: ['Xem thêm', 'Show more'],
    askTitle: ['Bạn thấy khoá ôn {x} thế nào?', 'How is the {x} prep going for you?'],
    askLead: ['Đánh giá của bạn giúp người học sau chọn tài liệu, và giúp mình biết cần cải thiện gì.', 'Your review helps other learners and tells us what to improve.'],
    later: ['Để sau', 'Later'],
    fbAsk: ['Bài này có dễ hiểu không?', 'Was this lesson clear?'],
    fbYes: ['Dễ hiểu', 'Clear'],
    fbNo: ['Chưa rõ', 'Not clear'],
    fbPh: ['Phần nào chưa rõ hoặc nên bổ sung? Góp ý hiển thị công khai dưới bài học, kèm tên rút gọn của bạn.', 'What was unclear or missing? Your note is shown publicly under the lesson with your short name.'],
    fbNotes: ['Góp ý ({n})', 'Notes ({n})'],
    fbWrite: ['Viết góp ý', 'Write a note'],
    fbEdit: ['Sửa góp ý của bạn', 'Edit your note'],
    yourNote: ['Góp ý của bạn', 'Your note'],
    fbSend: ['Gửi góp ý', 'Send feedback'],
    fbThanks: ['Cảm ơn góp ý của bạn!', 'Thanks for the feedback!'],
    errGoogle: ['Không đăng nhập được bằng Google, bạn thử lại nhé.', 'Google sign-in did not work, please try again.'],
    errGoogleLoad: ['Không tải được nút đăng nhập Google. Kiểm tra kết nối mạng hoặc tắt trình chặn quảng cáo, rồi tải lại trang.', 'The Google sign-in button did not load. Check your connection or turn off your ad blocker, then reload the page.'],
    account: ['Tài khoản', 'Account'],
    signedInAs: ['Đăng nhập với', 'Signed in as'],
    lastSync: ['Đồng bộ lần cuối', 'Last synced'],
    syncNow: ['Đồng bộ ngay', 'Sync now'],
    signOut: ['Đăng xuất', 'Sign out'],
    synced: ['Đã đồng bộ', 'Synced'],
    syncFail: ['Chưa đồng bộ được, sẽ thử lại', "Couldn't sync, will retry"],
    signedOutNote: ['Đăng xuất sẽ xoá tiến độ trên trình duyệt này (bản trên máy chủ vẫn còn).', 'Signing out clears progress in this browser (your server copy stays).'],
    notSignedIn: ['Chưa đăng nhập. Tiến độ chỉ lưu trên trình duyệt này.', 'Not signed in. Progress is stored in this browser only.']
  };

  // ---------- State ----------
  var LS = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  var settings = Object.assign({ lang: 'vi', bi: false, theme: 'auto', explain: 'now', name: '', examDate: '', goal: 20 }, LS.get('cc.settings', {}));
  // progress: { q: {id: {s:seen,c:correct,l:lastCorrect(bool),t:lastTs,w:wrongCount}}, bm: {id:1}, learned:{taskKey:1}, cards:{id:1}, days:{'YYYY-MM-DD':n}, mocks:[...] }
  var prog = Object.assign({ q: {}, bm: {}, learned: {}, cards: {}, days: {}, mocks: [] }, LS.get('cc.progress', {}));
  function saveSettings() { LS.set('cc.settings', settings); }
  function saveProg() { LS.set('cc.progress', prog); schedulePush(); }

  // ---------- backend (visits, sign-in, sync) ----------
  var API = '/api/cc/';
  var cfg = { counter: false, auth: false, mode: 'email' };
  var acct = LS.get('cc.account', null); // {token, email, marketing, syncedAt}
  function api(action, opts) {
    opts = opts || {};
    var hdr = { 'Content-Type': 'application/json' };
    if (acct && acct.token) hdr.Authorization = 'Bearer ' + acct.token;
    var ctl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, opts.timeout || 10000);
    return fetch(API + '?a=' + action, { method: opts.method || 'GET', headers: hdr, body: opts.body ? JSON.stringify(opts.body) : undefined, signal: ctl ? ctl.signal : undefined, cache: 'no-store' })
      .then(function (r) { clearTimeout(timer); return r.json().catch(function () { return {}; }).then(function (j) { j._status = r.status; return j; }); });
  }
  function emptyProg() { return { q: {}, bm: {}, learned: {}, cards: {}, days: {}, mocks: [] }; }
  function mergeProg(a, b) {
    a = Object.assign(emptyProg(), a || {}); b = Object.assign(emptyProg(), b || {});
    var o = emptyProg();
    Object.keys(a.q).concat(Object.keys(b.q)).forEach(function (id) {
      var x = a.q[id], y = b.q[id];
      o.q[id] = !x ? y : !y ? x : (x.s !== y.s ? (x.s > y.s ? x : y) : ((x.t || 0) >= (y.t || 0) ? x : y));
    });
    ['bm', 'learned', 'cards'].forEach(function (k) { o[k] = Object.assign({}, b[k], a[k]); });
    Object.keys(a.days).concat(Object.keys(b.days)).forEach(function (d) { o.days[d] = Math.max(a.days[d] || 0, b.days[d] || 0); });
    var seen = {};
    o.mocks = a.mocks.concat(b.mocks).filter(function (m) { if (!m || seen[m.id]) return false; seen[m.id] = 1; return true; }).sort(function (x, y) { return x.at - y.at; }).slice(-30);
    return o;
  }
  var pushTimer = null, pushing = false;
  function schedulePush() { if (!acct || !acct.token) return; clearTimeout(pushTimer); pushTimer = setTimeout(pushProgress, 2500); }
  function pushProgress() {
    if (!acct || !acct.token || pushing) return Promise.resolve(false);
    pushing = true;
    return api('progress', { method: 'PUT', body: { progress: prog } }).then(function (j) {
      pushing = false;
      if (j._status === 401) { sessionLost(); return false; }
      if (j.ok) { acct.syncedAt = Date.now(); LS.set('cc.account', acct); return true; }
      return false;
    }, function () { pushing = false; return false; });
  }
  function pullProgress() {
    if (!acct || !acct.token) return Promise.resolve();
    return api('progress').then(function (j) {
      if (j._status === 401) { sessionLost(); return; }
      if (j._status === 200) { prog = mergeProg(prog, j.progress); LS.set('cc.progress', prog); return pushProgress(); }
    }, function () {});
  }
  function sessionLost() { acct = null; localStorage.removeItem('cc.account'); applyAcct(); if (needGate()) route(); }
  function applyAcct() {
    var b = document.getElementById('acctBtn'); if (!b) return;
    if (!cfg.auth) { b.hidden = true; return; }
    b.hidden = false;
    if (acct && acct.email) { b.textContent = acct.email.charAt(0).toUpperCase(); b.title = u('accountBtn') + ': ' + acct.email; b.setAttribute('aria-label', u('accountBtn')); b.className = 'acct-btn on'; }
    else { b.textContent = u('signInBtn'); b.title = u('signInBtn'); b.setAttribute('aria-label', u('signInBtn')); b.className = 'acct-btn'; }
  }
  function signedOut() { try { if (window.google && google.accounts && google.accounts.id) google.accounts.id.disableAutoSelect(); } catch (e) {} acct = null; localStorage.removeItem('cc.account'); prog = emptyProg(); LS.set('cc.progress', prog); }
  function countVisit() {
    var sid = localStorage.getItem('cc.sid');
    if (!sid) { sid = (Date.now().toString(36) + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2)).slice(0, 24); localStorage.setItem('cc.sid', sid); }
    api('visit', { method: 'POST', body: { sid: sid }, timeout: 6000 }).then(function (j) {
      if (typeof j.visits !== 'number') return;
      var el = document.getElementById('visits'); if (!el) return;
      el.dataset.n = j.visits; renderVisits(); el.hidden = false;
    }, function () {});
  }
  function renderVisits() {
    var el = document.getElementById('visits'); if (!el || !el.dataset.n) return;
    el.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/></svg><b>' + Number(el.dataset.n).toLocaleString(lang() === 'vi' ? 'vi-VN' : 'en-US') + '</b> ' + esc(u('visits'));
  }
  function needGate() { return cfg.auth && !(acct && acct.token); }
  // ---------- ratings & reviews ----------
  function starsHtml(v, cls) {
    var h = '<span class="stars ' + (cls || '') + '" aria-label="' + v + '/5">';
    for (var i = 1; i <= 5; i++) h += '<i class="' + (v >= i - 0.25 ? 'on' : v >= i - 0.75 ? 'half' : '') + '">★</i>';
    return h + '</span>';
  }
  function num1(v) { return (Math.round(v * 10) / 10).toFixed(1).replace('.', lang() === 'vi' ? ',' : '.'); }
  function ratingLine(slug) {
    var r = DATA.ratings && DATA.ratings[slug];
    if (!r) return '';
    if (!r.count) return '<div class="rating-line muted small">' + starsHtml(0, 'sm') + ' ' + esc(u('noReviews')) + '</div>';
    return '<div class="rating-line">' + starsHtml(r.avg, 'sm') + ' <b>' + num1(r.avg) + '</b> <span class="muted small">(' + esc(u('reviewsN', { n: r.count })) + ')</span></div>';
  }
  function loadRatings() {
    if (!cfg.auth) return Promise.resolve();
    return api('ratings', { timeout: 6000 }).then(function (j) { if (j.ratings) { DATA.ratings = j.ratings; if (current.rerender === viewHome) viewHome(); } }, function () {});
  }
  function dateStr(iso) { var d = new Date(iso); return isNaN(d) ? '' : String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear(); }
  function initials(name) { var w = String(name || '?').replace(/\./g, '').trim().split(/\s+/); return ((w[0] || '?').charAt(0) + (w.length > 1 ? w[w.length - 1].charAt(0) : '')).toUpperCase(); }
  function avatarHue(name) { var x = 0; for (var i = 0; i < name.length; i++) x = (x * 31 + name.charCodeAt(i)) % 360; return x; }
  function reviewsSection(meta) { return '<section class="card reviews" id="revBox" data-exam="' + esc(meta.slug) + '"><h2>' + esc(u('reviewsTitle')) + '</h2><div class="loading"><div class="spinner"></div></div></section>'; }
  function fillReviews(meta, openForm) {
    var box = document.getElementById('revBox'); if (!box) return;
    if (!cfg.auth) { box.remove(); return; }
    api('reviews&exam=' + encodeURIComponent(meta.slug), { timeout: 8000 }).then(function (j) {
      box = document.getElementById('revBox'); if (!box || !j.summary) return;
      DATA.myReview = DATA.myReview || {}; DATA.myReview[meta.slug] = j.mine || null;
      DATA.ratings = DATA.ratings || {}; DATA.ratings[meta.slug] = { avg: j.summary.avg, count: j.summary.count };
      var sm = j.summary, max = Math.max(1, sm.dist[1], sm.dist[2], sm.dist[3], sm.dist[4], sm.dist[5]);
      var h = '<h2>' + esc(u('reviewsTitle')) + '</h2><div class="rev-sum"><div class="rev-big"><b>' + (sm.count ? num1(sm.avg) : '–') + '</b>' + starsHtml(sm.avg) + '<span class="muted">' + esc(u('reviewsN', { n: sm.count })) + '</span></div><div class="rev-bars">';
      for (var st = 5; st >= 1; st--) h += '<div class="rev-bar"><span>' + esc(u('starsN', { n: st })) + '</span><div class="bar gold"><i style="width:' + Math.round(sm.dist[st] * 100 / max) + '%"></i></div><b>' + sm.dist[st] + '</b></div>';
      h += '</div></div><div class="spread rev-actions"><p class="muted small" style="margin:0">' + esc(u('onlyLearners')) + '</p>' + (acct && acct.token ? '<button class="btn primary sm" id="revWrite">' + esc(u(j.mine ? 'editReview' : 'writeReview')) + '</button>' : '') + '</div><div id="revForm"></div>';
      if (!sm.count) h += '<p class="t2" style="margin-top:14px">' + esc(u('beFirst')) + '</p>';
      h += '<div class="rev-list">' + j.items.map(function (r, i) {
        var nm = r.name || '?', hue = avatarHue(nm);
        return '<div class="rev-item' + (i >= 8 ? ' more' : '') + '"><span class="avatar" style="--h:' + hue + '">' + esc(initials(nm)) + '</span><div><div class="rev-head"><b>' + esc(nm) + '</b>' + starsHtml(r.rating, 'sm') + '<span class="muted small">' + dateStr(r.at) + '</span>' + (r.mine ? '<span class="pill gray">' + esc(u('yourReviewTag')) + '</span>' : '') + '</div>' + (r.text ? '<p class="rev-text">' + esc(r.text).replace(/\n/g, '<br>') + '</p>' : '') + '</div></div>';
      }).join('') + '</div>';
      if (j.items.length > 8) h += '<button class="btn ghost sm" id="revMore">' + esc(u('showMore')) + '</button>';
      box.innerHTML = h;
      var wb = document.getElementById('revWrite'); if (wb) wb.onclick = function () { reviewForm(meta, document.getElementById('revForm'), j.mine); };
      var mb = document.getElementById('revMore'); if (mb) mb.onclick = function () { box.classList.add('show-all'); mb.remove(); };
      if (openForm && acct && acct.token) { reviewForm(meta, document.getElementById('revForm'), j.mine, openForm); box.scrollIntoView({ behavior: 'smooth' }); }
    }, function () { box.innerHTML = '<h2>' + esc(u('reviewsTitle')) + '</h2><p class="muted">' + esc(u('errServer')) + '</p>'; });
  }
  function reviewForm(meta, el, mine, preset, onDone) {
    if (!el) return;
    var rating = typeof preset === 'number' ? preset : (mine ? mine.rating : 0);
    var h = '<div class="rev-form"><div class="label">' + esc(u('yourRating')) + '</div><div class="star-pick" role="radiogroup">';
    for (var i = 1; i <= 5; i++) h += '<button type="button" role="radio" aria-label="' + i + '" data-star="' + i + '"' + (i <= rating ? ' class="on"' : '') + '>★</button>';
    h += '</div><textarea id="revText" rows="4" maxlength="1000" placeholder="' + esc(u('reviewPh')) + '">' + esc(mine ? mine.text : '') + '</textarea><p class="gate-err" id="revErr" hidden></p><div class="row"><button class="btn primary sm" id="revSend">' + esc(u('sendReview')) + '</button><button class="btn ghost sm" id="revCancel">' + esc(u('cancel')) + '</button></div></div>';
    el.innerHTML = h;
    var btns = el.querySelectorAll('[data-star]');
    function paint(v) { btns.forEach(function (b) { b.classList.toggle('on', Number(b.dataset.star) <= v); }); }
    btns.forEach(function (b) { b.onclick = function () { rating = Number(b.dataset.star); paint(rating); }; b.onmouseenter = function () { paint(Number(b.dataset.star)); }; b.onmouseleave = function () { paint(rating); }; });
    el.querySelector('#revCancel').onclick = function () { el.innerHTML = ''; if (onDone) onDone(false); };
    el.querySelector('#revSend').onclick = function () {
      var err = el.querySelector('#revErr');
      if (!rating) { err.textContent = u('pickStars'); err.hidden = false; return; }
      var sb = el.querySelector('#revSend'); sb.disabled = true;
      api('review', { method: 'POST', body: { exam: meta.slug, rating: rating, text: el.querySelector('#revText').value } }).then(function (j) {
        sb.disabled = false;
        if (j.ok) { localStorage.setItem('cc.reviewed.' + meta.slug, '1'); toast(u('reviewThanks')); el.innerHTML = ''; if (onDone) onDone(true); else fillReviews(meta); loadRatings(); return; }
        if (j._status === 401) { sessionLost(); return; }
        err.textContent = j.error === 'too_many' ? u('errTooMany') : u('errServer'); err.hidden = false;
      }, function () { sb.disabled = false; err.textContent = u('errServer'); err.hidden = false; });
    };
  }
  // Ask for a review at a natural moment: after a finished mock exam, or after a practice session once
  // the learner has answered at least 30 questions of this exam. Snooze 7 days after "Later", ask at most 3 times.
  function askCard(meta, exam, afterMock) {
    if (!cfg.auth || !acct || !acct.token) return '';
    if (localStorage.getItem('cc.reviewed.' + meta.slug)) return '';
    if (DATA.myReview && DATA.myReview[meta.slug]) return '';
    var ask = LS.get('cc.revAsk.' + meta.slug, { n: 0, until: 0 });
    if (ask.n >= 3 || Date.now() < ask.until) return '';
    var answered = exam.questions.filter(function (q) { return prog.q[q.id]; }).length;
    if (!afterMock && answered < 30) return '';
    var h = '<div class="card ask-card" id="askCard"><div class="spread" style="align-items:flex-start"><div class="stack" style="gap:6px"><h3 style="margin:0">' + esc(u('askTitle', { x: pick(meta.short) })) + '</h3><p class="t2 small" style="margin:0">' + esc(u('askLead')) + '</p></div><button class="btn ghost sm" id="askLater">' + esc(u('later')) + '</button></div><div class="star-pick big" id="askStars">';
    for (var i = 1; i <= 5; i++) h += '<button type="button" data-ask="' + i + '" aria-label="' + i + '">★</button>';
    return h + '</div><div id="askForm"></div></div>';
  }
  function bindAsk(meta) {
    var c = document.getElementById('askCard'); if (!c) return;
    api('reviews&exam=' + encodeURIComponent(meta.slug), { timeout: 6000 }).then(function (j) { if (j && j.mine) { DATA.myReview = DATA.myReview || {}; DATA.myReview[meta.slug] = j.mine; localStorage.setItem('cc.reviewed.' + meta.slug, '1'); var cc = document.getElementById('askCard'); if (cc && !cc.querySelector('.rev-form')) cc.remove(); } }, function () {});
    var ask = LS.get('cc.revAsk.' + meta.slug, { n: 0, until: 0 }); ask.n++; ask.until = Date.now() + 2 * 864e5; LS.set('cc.revAsk.' + meta.slug, ask);
    document.getElementById('askLater').onclick = function () { ask.until = Date.now() + 7 * 864e5; LS.set('cc.revAsk.' + meta.slug, ask); c.remove(); };
    c.querySelectorAll('[data-ask]').forEach(function (b) {
      b.onclick = function () {
        document.getElementById('askStars').remove();
        reviewForm(meta, document.getElementById('askForm'), null, Number(b.dataset.ask), function (ok) { if (ok) c.innerHTML = '<p style="margin:0"><b>' + esc(u('reviewThanks')) + '</b></p>'; else c.remove(); });
      };
    });
  }
  function fbBlock(meta, lesson) {
    if (!cfg.auth) return '';
    return '<div class="fb" data-fb="' + esc(lesson) + '"></div>';
  }
  // Lesson feedback is public: counts, and notes with a short name, under each lesson. One entry per learner per lesson; sending again replaces it.
  function bindFb(meta) {
    var boxes = main.querySelectorAll('.fb[data-fb]');
    if (!boxes.length) return;
    var FB = {};
    function draw(box) {
      var lesson = box.dataset.fb, L = FB[lesson] || { up: 0, down: 0, notes: [], mine: null }, mine = L.mine;
      var signed = !!(acct && acct.token);
      var h = '<div class="fb-row"><span class="small t2">' + esc(u('fbAsk')) + '</span>' +
        '<button class="btn sm ghost fb-v' + (mine && mine.helpful === 1 ? ' on' : '') + '" data-fbv="1"' + (signed ? '' : ' disabled') + '>👍 ' + esc(u('fbYes')) + ' <b>' + L.up + '</b></button>' +
        '<button class="btn sm ghost fb-v' + (mine && mine.helpful === 0 ? ' on' : '') + '" data-fbv="0"' + (signed ? '' : ' disabled') + '>👎 ' + esc(u('fbNo')) + ' <b>' + L.down + '</b></button>';
      if (L.notes.length) h += '<button class="btn sm ghost fb-toggle" aria-expanded="false">' + esc(u('fbNotes', { n: L.notes.length })) + '</button>';
      if (signed) h += '<button class="btn sm ghost fb-write">' + esc(u(mine && mine.text ? 'fbEdit' : 'fbWrite')) + '</button>';
      h += '</div><div class="fb-form" hidden></div>';
      if (L.notes.length) h += '<div class="fb-notes" hidden>' + L.notes.map(function (r) {
        var nm = r.name || '?';
        return '<div class="fb-note"><span class="avatar sm" style="--h:' + avatarHue(nm) + '">' + esc(initials(nm)) + '</span><div><div class="rev-head"><b>' + esc(nm) + '</b><span>' + (r.helpful === 1 ? '👍' : r.helpful === 0 ? '👎' : '') + '</span><span class="muted small">' + dateStr(r.at) + '</span>' + (r.mine ? '<span class="pill gray">' + esc(u('yourNote')) + '</span>' : '') + '</div><p class="rev-text">' + esc(r.text).replace(/\n/g, '<br>') + '</p></div></div>';
      }).join('') + '</div>';
      box.innerHTML = h;
      var form = box.querySelector('.fb-form');
      function send(helpful, text, openAfter) {
        return api('feedback', { method: 'POST', body: { exam: meta.slug, lesson: lesson, helpful: helpful, text: text } }).then(function (j) {
          if (j.ok) {
            var old = L.mine;
            if (old && old.helpful === 1) L.up--; else if (old && old.helpful === 0) L.down--;
            if (helpful === true) L.up++; else if (helpful === false) L.down++;
            L.notes = L.notes.filter(function (n) { return !n.mine; });
            L.mine = j.item; if (j.item.text) L.notes.unshift(j.item);
            FB[lesson] = L; draw(box);
            if (openAfter) box.querySelector('.fb-write').click();
            if (text && !openAfter) { toast(u('fbThanks')); var nb = box.querySelector('.fb-notes'), tg = box.querySelector('.fb-toggle'); if (nb) { nb.hidden = false; tg.setAttribute('aria-expanded', 'true'); } }
          } else if (j._status === 401) sessionLost();
          else toast(j.error === 'too_many' ? u('errTooMany') : u('errServer'));
        }, function () { toast(u('errServer')); });
      }
      function openForm(helpful) {
        form.hidden = false;
        form.innerHTML = '<textarea rows="2" maxlength="1000" placeholder="' + esc(u('fbPh')) + '">' + esc(mine && mine.text ? mine.text : '') + '</textarea><div class="row"><button class="btn sm primary">' + esc(u('fbSend')) + '</button><button class="btn sm ghost">' + esc(u('cancel')) + '</button></div>';
        var bs = form.querySelectorAll('button');
        bs[0].onclick = function () { send(helpful, form.querySelector('textarea').value); };
        bs[1].onclick = function () { form.hidden = true; form.innerHTML = ''; };
        try { form.querySelector('textarea').focus(); } catch (e) {}
      }
      box.querySelectorAll('[data-fbv]').forEach(function (b) {
        b.onclick = function () {
          var helpful = b.dataset.fbv === '1';
          send(helpful, mine && mine.text ? mine.text : '', !helpful);
        };
      });
      var wr = box.querySelector('.fb-write'); if (wr) wr.onclick = function () { var m = L.mine; openForm(m ? (m.helpful === 1 ? true : m.helpful === 0 ? false : null) : null); };
      var tg = box.querySelector('.fb-toggle'); if (tg) tg.onclick = function () { var nb = box.querySelector('.fb-notes'); nb.hidden = !nb.hidden; tg.setAttribute('aria-expanded', String(!nb.hidden)); };
    }
    api('lesson_feedback&exam=' + encodeURIComponent(meta.slug), { timeout: 8000 }).then(function (j) { FB = j.lessons || {}; boxes.forEach(draw); }, function () { boxes.forEach(draw); });
  }

  var DATA = { exams: null, byExam: {} };
  var main = document.getElementById('main');

  // ---------- helpers ----------
  function lang() { return settings.lang; }
  function other() { return settings.lang === 'vi' ? 'en' : 'vi'; }
  function u(k, vars) {
    var v = UI[k]; if (!v) return k; var s = v[lang() === 'vi' ? 0 : 1];
    if (vars) Object.keys(vars).forEach(function (x) { s = s.replace('{' + x + '}', vars[x]); });
    return s;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fmt(s) { // escape, then `code`
    return esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\n/g, '<br>');
  }
  function pick(o) { if (!o) return ''; if (typeof o === 'string') return o; return o[lang()] || o.en || o.vi || ''; }
  function T(o, tag) { // bilingual-aware rich text
    if (!o) return '';
    if (typeof o === 'string') return fmt(o);
    var p = fmt(o[lang()] || o.en || o.vi || '');
    if (settings.bi && o[other()] && o[other()] !== o[lang()]) {
      p += '<span class="alt" lang="' + other() + '">' + fmt(o[other()]) + '</span>';
    }
    return p;
  }
  function P(o) { return fmt(pick(o)); } // primary only
  function todayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pct(a, b) { return b ? Math.round(a * 100 / b) : 0; }
  function toast(msg) { var t = document.getElementById('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove('on'); }, 1800); }
  function dc(id) { return 'var(--d' + (((id - 1) % 8) + 1) + ')'; }
  function svg(name) {
    var p = {
      book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
      cards: '<rect x="3" y="6" width="14" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M7 3h11a3 3 0 0 1 3 3v11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
      target: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>',
      clock: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
      redo: '<path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5M4 4v4.5h4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
      spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
      list: '<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
      chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
      flag: '<path d="M5 21V4h11l-1.5 4L16 12H5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
      star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
      starf: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
      bookmark: '<path d="M6 3.5h12v17l-6-4-6 4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
      arrowR: '<path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
      arrowL: '<path d="M19 12H5M11 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
    }[name] || '';
    return '<svg viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>';
  }

  // ---------- data ----------
  function fetchJSON(url) { return fetch(url, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function loadExams() { return DATA.exams ? Promise.resolve(DATA.exams) : fetchJSON('data/exams.json?v=' + Date.now().toString().slice(0, 7)).then(function (d) { DATA.exams = d.exams; return d.exams; }); }
  function loadExam(slug) {
    if (DATA.byExam[slug]) return Promise.resolve(DATA.byExam[slug]);
    return fetchJSON('data/' + slug + '.json?v=' + Date.now().toString().slice(0, 7)).then(function (d) {
      d.qById = {}; d.questions.forEach(function (q) { q.exam = slug; d.qById[q.id] = q; });
      DATA.byExam[slug] = d; return d;
    });
  }
  function examMeta(slug) { return (DATA.exams || []).filter(function (e) { return e.slug === slug; })[0]; }

  // ---------- progress logic ----------
  function record(q, ok) {
    var r = prog.q[q.id] || { s: 0, c: 0, w: 0 };
    r.s++; if (ok) r.c++; else r.w++; r.l = ok; r.t = Date.now();
    prog.q[q.id] = r;
    var k = todayKey(); prog.days[k] = (prog.days[k] || 0) + 1;
    saveProg();
  }
  function domainStats(exam) {
    var out = {};
    exam.questions.forEach(function (q) {
      var d = out[q.domain] || (out[q.domain] = { total: 0, seen: 0, att: 0, cor: 0 });
      d.total++; var r = prog.q[q.id]; if (r) { d.seen++; d.att += r.s; d.cor += r.c; }
    });
    return out;
  }
  function examStats(exam) {
    var seen = 0, att = 0, cor = 0;
    exam.questions.forEach(function (q) { var r = prog.q[q.id]; if (r) { seen++; att += r.s; cor += r.c; } });
    return { seen: seen, total: exam.questions.length, acc: att ? Math.round(cor * 100 / att) : null };
  }
  function streak() {
    var n = 0, d = new Date();
    if (!prog.days[todayKey(d)]) d.setDate(d.getDate() - 1);
    while (prog.days[todayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function weakestDomain(exam, meta) {
    var st = domainStats(exam), best = null;
    meta.domains.forEach(function (d) {
      var s = st[d.id] || { att: 0, cor: 0, seen: 0, total: 0 };
      var acc = s.att ? s.cor / s.att : null;
      // score: lower = weaker. Unpractised domains rank by weight so the heaviest comes first.
      var score = s.att < 3 ? -1 - (d.weight || 0) / 100 : acc;
      if (!best || score < best.score) best = { id: d.id, score: score, acc: acc, s: s, d: d };
    });
    return best;
  }
  function smartPick(exam, meta, n) {
    var st = domainStats(exam);
    var now = Date.now();
    var scored = exam.questions.map(function (q) {
      var r = prog.q[q.id]; var s = st[q.domain]; var dacc = s && s.att ? s.cor / s.att : 0.5;
      var w = 1 + (1 - dacc) * 2; // weak domain boost
      if (!r) w += 2; // unseen
      else if (r.l === false) w += 3 + Math.min(r.w, 3); // last wrong
      else w *= Math.min(1, (now - r.t) / (3 * 864e5)) * 0.6 + 0.1; // recently right → less likely
      return { q: q, k: Math.pow(Math.random(), 1 / w) };
    });
    scored.sort(function (a, b) { return b.k - a.k; });
    return scored.slice(0, n).map(function (x) { return x.q; });
  }
  function missedList(exam) { return exam.questions.filter(function (q) { var r = prog.q[q.id]; return r && r.l === false; }); }
  function savedList(exam) { return exam.questions.filter(function (q) { return prog.bm[q.id]; }); }
  function scaledScore(p) { return Math.round(100 + 9 * p); }

  // ---------- chrome ----------
  function applyChrome() {
    applyAcct();
    document.documentElement.lang = lang();
    document.documentElement.dataset.theme = settings.theme;
    document.querySelectorAll('[data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === lang())); });
    var bi = document.getElementById('biToggle'); bi.setAttribute('aria-pressed', String(!!settings.bi));
    document.querySelectorAll('[data-i18n]').forEach(function (el) { el.textContent = u(el.dataset.i18n); });
    renderVisits();
  }
  document.querySelectorAll('[data-lang]').forEach(function (b) {
    b.addEventListener('click', function () { settings.lang = b.dataset.lang; saveSettings(); applyChrome(); rerender(); });
  });
  document.getElementById('acctBtn').addEventListener('click', function () { if (acct && acct.token) { location.hash = '#/settings'; } else { location.hash = '#/'; route(); } });
  document.getElementById('biToggle').addEventListener('click', function () { settings.bi = !settings.bi; saveSettings(); applyChrome(); rerender(); });
  document.getElementById('themeToggle').addEventListener('click', function () {
    var isDark = settings.theme === 'dark' || (settings.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
    settings.theme = isDark ? 'light' : 'dark'; saveSettings(); applyChrome();
  });

  // ---------- router ----------
  var current = { cleanup: null, rerender: null };
  function route() {
    applyAcct();
    if (current.cleanup) { try { current.cleanup(); } catch (e) {} }
    current = { cleanup: null, rerender: null };
    var h = (location.hash || '#/').slice(1).split('?')[0];
    var parts = h.split('/').filter(Boolean);
    var q = parseQuery();
    if (needGate()) return viewGate();
    loadExams().then(function () {
      if (!parts.length) return viewHome();
      if (parts[0] === 'settings') return viewSettings();
      if (parts[0] === 'exam' && parts[1] && examMeta(parts[1])) {
        var slug = parts[1];
        return loadExam(slug).then(function (exam) {
          var meta = examMeta(slug), sub = parts[2] || '';
          if (!sub) return viewExam(meta, exam);
          if (sub === 'learn') return viewLearn(meta, exam, parts[3]);
          if (sub === 'cards') return viewCards(meta, exam, q);
          if (sub === 'practice') return viewPracticeSetup(meta, exam, q);
          if (sub === 'mock') return viewMock(meta, exam);
          if (sub === 'review') return viewReview(meta, exam);
          if (sub === 'glossary') return viewGlossary(meta, exam);
          if (sub === 'history') return viewHistory(meta, exam);
          if (sub === 'result') return viewResult(meta, exam, parts[3]);
          return notFound();
        });
      }
      notFound();
    }).catch(function (e) { console.error(e); main.innerHTML = '<div class="empty"><div class="big">⚠️</div><p>' + esc(u('loadingFail')) + '</p></div>'; });
  }
  function parseQuery() { var s = (location.hash.split('?')[1] || ''); var o = {}; s.split('&').forEach(function (kv) { if (!kv) return; var p = kv.split('='); o[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || ''); }); return o; }
  function rerender() { if (current.rerender) current.rerender(); else route(); }
  function render(html) { main.innerHTML = html; window.scrollTo(0, 0); }
  function notFound() { render('<div class="empty"><div class="big">🧭</div><p>' + esc(u('notFound')) + '</p><a class="btn" href="#/">' + esc(u('home')) + '</a></div>'); }
  window.addEventListener('hashchange', route);

  function crumbs(items) {
    return '<nav class="crumbs" aria-label="Breadcrumb">' + items.map(function (it, i) {
      return (i ? ' › ' : '') + (it[1] ? '<a href="' + it[1] + '">' + esc(it[0]) + '</a>' : '<span>' + esc(it[0]) + '</span>');
    }).join('') + '</nav>';
  }

  // ---------- HOME ----------
  function viewHome() {
    current.rerender = viewHome;
    var exams = DATA.exams;
    var deep = examMeta('ccar-f');
    var name = settings.name ? esc(settings.name) : '';
    var days = settings.examDate ? Math.ceil((new Date(settings.examDate + 'T00:00:00') - new Date(todayKey() + 'T00:00:00')) / 864e5) : null;
    var todayN = prog.days[todayKey()] || 0;
    var h = '';
    h += '<section class="hero"><div class="stack">';
    h += '<span class="pill">' + esc(u('heroKicker')) + ' · ' + esc(u('unofficial')) + '</span>';
    h += '<h1>' + (name ? esc(u('hello')) + ' ' + name + '! ' : '') + u('heroTitle') + '</h1>';
    h += '<p class="lead">' + esc(u('heroLead')) + '</p>';
    h += '<div class="row"><a class="btn primary" href="#/exam/ccar-f">' + svg('arrowR') + esc(u('startArch')) + '</a>';
    h += '<a class="btn" href="#/exam/ccar-f/practice?smart=1">' + svg('spark') + esc(u('smartPractice')) + '</a></div>';
    h += '</div></section>';

    // personal strip
    h += '<section class="grid g4" style="margin-top:18px">';
    h += '<div class="card"><div class="stat"><b>' + streak() + '</b><span>' + esc(u('streak')) + ' (' + esc(u('days')) + ')</span></div></div>';
    h += '<div class="card"><div class="stat"><b>' + todayN + '<small class="muted" style="font-size:.9rem;font-weight:600"> / ' + (settings.goal || 20) + '</small></b><span>' + esc(u('goalToday')) + '</span></div><div class="bar" style="margin-top:8px"><i style="width:' + Math.min(100, pct(todayN, settings.goal || 20)) + '%"></i></div></div>';
    h += '<div class="card"><div class="stat"><b>' + (days !== null ? Math.max(days, 0) : '—') + '</b><span>' + (days !== null ? esc(u('examIn', { n: Math.max(days, 0) })) : '<a href="#/settings">' + esc(u('setExamDate')) + '</a>') + '</span></div></div>';
    var best = bestMock('ccar-f');
    h += '<div class="card"><div class="stat"><b>' + (best ? best.scaled : '—') + '</b><span>' + esc(u('bestMock')) + ' · Architect F.</span></div></div>';
    h += '</section>';

    h += '<h2 style="margin-top:30px">' + esc(u('exams')) + '</h2><section class="grid g2">';
    exams.forEach(function (e) {
      var ex = DATA.byExam[e.slug];
      var isDeep = e.depth === 'deep';
      h += '<a class="card link exam-card' + (isDeep ? ' featured' : '') + '" href="#/exam/' + e.slug + '">';
      h += '<div class="spread"><span class="code">' + e.num + ' · ' + esc(e.code) + '</span><span class="pill ' + (isDeep ? '' : 'gray') + '">' + esc(u(isDeep ? 'deep' : 'basic')) + '</span></div>';
      h += '<h3>' + P(e.name) + '</h3>' + ratingLine(e.slug);
      h += '<p class="t2 small" style="margin:0">' + P(e.format) + '</p>';
      if (ex) { var s = examStats(ex); if (s.seen) h += '<div class="bar" style="margin-top:4px" title="' + s.seen + '/' + s.total + '"><i style="width:' + pct(s.seen, s.total) + '%"></i></div>'; }
      h += cardFoot(e);
      h += '</a>';
    });
    h += '</section>';
    render(h);
    // lazy-load question counts for cards
    exams.forEach(function (e) { if (!DATA.byExam[e.slug]) loadExam(e.slug).then(function () { if (current.rerender === viewHome && !viewHome._p) { viewHome._p = 1; setTimeout(function () { viewHome._p = 0; if (current.rerender === viewHome) viewHome(); }, 300); } }).catch(function () {}); });
  }
  function cardFoot(e) {
    var st = e.stats || {};
    var h = '<div class="card-foot"><div class="facts">';
    h += '<span>' + svg('bookmark') + '<b>' + (st.lessons || e.domains.length) + '</b> ' + esc(u('lessonsN')) + '</span>';
    h += '<span>' + svg('clock') + '<b>~' + (st.hours || 1) + '</b> ' + esc(u('hoursN')) + '</span>';
    h += '<span>' + svg('list') + '<b>' + e.domains.length + '</b> domain</span>';
    h += '<span>' + svg('target') + '<b>' + (st.questions || 0) + '</b> ' + esc(u('questions')) + '</span>';
    h += '</div><div class="spread foot-row"><span class="muted small">' + esc(u('examLine', { q: st.examItems || '', m: st.examMinutes || 120, f: e.fee })) + '</span><span class="go">' + esc(u('goStudy')) + ' ' + svg('arrowR') + '</span></div></div>';
    return h;
  }
  function bestMock(slug) { var m = prog.mocks.filter(function (x) { return x.exam === slug; }); if (!m.length) return null; return m.reduce(function (a, b) { return b.scaled > a.scaled ? b : a; }); }

  // ---------- EXAM OVERVIEW ----------
  function viewExam(meta, exam) {
    current.rerender = function () { viewExam(meta, exam); };
    var st = domainStats(exam), es = examStats(exam), isDeep = meta.depth === 'deep';
    var taskTotal = 0, taskLearned = 0;
    (exam.domains || []).forEach(function (d) { (d.tasks || []).forEach(function (t) { taskTotal++; if (prog.learned[meta.slug + ':' + t.id]) taskLearned++; }); });
    if (!isDeep) exam.domains.forEach(function (d) { taskTotal++; if (prog.learned[meta.slug + ':d' + d.id]) taskLearned++; });
    var h = crumbs([[u('home'), '#/'], [pick(meta.short)]]);
    var pending = LS.get('cc.mock.' + meta.slug, null);
    if (pending) h += '<div class="card" style="margin-bottom:16px;border-color:var(--warn)"><div class="spread"><b>⏳ ' + esc(u('resumeMock')) + '</b><div class="row"><a class="btn primary sm" href="#/exam/' + meta.slug + '/mock">' + esc(u('resume')) + '</a></div></div></div>';
    h += '<section class="hero"><div class="spread" style="align-items:flex-start"><div class="stack" style="flex:1;min-width:260px">';
    h += '<div class="row"><span class="pill">' + esc(meta.code) + '</span><span class="pill ' + (isDeep ? '' : 'gray') + '">' + esc(u(isDeep ? 'deep' : 'basic')) + '</span></div>';
    h += '<h1 style="margin:0">' + P(meta.name) + '</h1>' + ratingLine(meta.slug);
    h += '<p class="lead" style="margin:0">' + T(meta.format) + '</p>';
    h += '<div class="facts">' + (function (st) { return '<span>' + svg('bookmark') + '<b>' + (st.lessons || meta.domains.length) + '</b> ' + esc(u('lessonsN')) + '</span><span>' + svg('clock') + '<b>~' + (st.hours || 1) + '</b> ' + esc(u('hoursN')) + '</span><span>' + svg('list') + '<b>' + meta.domains.length + '</b> domain</span><span>' + svg('target') + '<b>' + exam.questions.length + '</b> ' + esc(u('questions')) + '</span>'; })(meta.stats || {}) + '</div>';
    h += '</div>';
    h += '<div class="row" style="gap:18px">' + ring(es.acc === null ? 0 : es.acc, es.acc === null ? '—' : es.acc + '%', u('accuracy')) + ring(pct(es.seen, es.total), es.seen + '/' + es.total, u('progressQ'), 'var(--info)') + '</div>';
    h += '</div></section>';

    // recommendation
    h += '<div class="card" style="margin-top:16px"><div class="tile"><div class="ic">' + svg('spark') + '</div><div><h3>' + esc(u('recommend')) + '</h3><p>' + esc(recommendation(meta, exam)) + '</p></div></div></div>';

    // actions
    var base = '#/exam/' + meta.slug;
    h += '<section class="grid g3" style="margin-top:16px">';
    h += actionTile(base + '/learn', 'book', u('learn'), u('learnDesc') + ' · ' + taskLearned + '/' + taskTotal + ' ' + u('learnedN'));
    if (exam.flashcards) h += actionTile(base + '/cards', 'cards', u('flash'), u('flashDesc') + ' · ' + exam.flashcards.length + ' ' + u('cards'));
    h += actionTile(base + '/practice?smart=1', 'spark', u('smartPractice'), u('smartDesc'));
    h += actionTile(base + '/practice', 'target', u('practice'), u('practiceDesc'));
    h += actionTile(base + '/mock', 'clock', u('mock'), isDeep ? u('mockDescDeep') : u('mockDescBasic') + ' · ' + meta.mock.count + ' ' + u('questions') + ', ' + meta.mock.minutes + ' ' + u('minutes'));
    h += actionTile(base + '/review', 'redo', u('review'), u('reviewDesc') + ' · ' + missedList(exam).length + ' / ' + savedList(exam).length);
    if (exam.glossary) h += actionTile(base + '/glossary', 'list', u('glossary'), u('glossaryDesc'));
    h += actionTile(base + '/history', 'chart', u('history'), (prog.mocks.filter(function (m) { return m.exam === meta.slug; }).length) + ' ' + (lang() === 'vi' ? 'lần' : 'attempts'));
    h += '</section>';

    // domains
    h += '<section class="grid g2" style="margin-top:16px"><div class="card"><h2>' + esc(u('domains')) + '</h2>';
    meta.domains.forEach(function (d) {
      var s = st[d.id] || { att: 0, cor: 0, seen: 0, total: 0 };
      var acc = s.att ? Math.round(s.cor * 100 / s.att) : null;
      h += '<div class="drow"><span class="dbadge" style="--dc:' + dc(d.id) + '">D' + d.id + '</span><div><div class="dname">' + T(d.title) + '<small>' + (d.weight != null ? d.weight + '% · ' : '') + s.seen + '/' + s.total + ' ' + esc(u('questions')) + '</small></div>';
      h += '<div class="bar ' + (acc === null ? '' : acc >= 72 ? 'ok' : acc >= 50 ? 'warn' : 'bad') + '" style="margin-top:6px"><i style="width:' + (acc || 0) + '%"></i></div></div>';
      h += '<a class="dpct" href="' + base + '/practice?domain=' + d.id + '" title="' + esc(u('practiceDomain')) + '">' + (acc === null ? '<span class="muted small">' + esc(u('notPractised')) + '</span>' : acc + '%') + '</a></div>';
    });
    h += '</div><div class="card"><h2>' + esc(u('examStructure')) + '</h2>';
    h += '<p><b>' + esc(u('audience')) + ':</b> ' + T(meta.audience) + '</p>';
    h += '<p><b>' + esc(u('fee')) + ':</b> ' + esc(meta.fee) + '</p>';
    if (exam.scenarios) {
      h += '<p style="margin-bottom:6px"><b>' + esc(u('scenarios')) + ':</b></p>';
      exam.scenarios.forEach(function (s, i) {
        h += '<details class="acc"><summary><span class="pill gray">S' + (i + 1) + '</span> ' + P(s.title) + '</summary><div><p class="t2 small">' + T(s.desc) + '</p><p class="tiny muted">' + s.domains.map(function (x) { return 'D' + x; }).join(' · ') + '</p><a class="btn sm" href="' + base + '/practice?scenario=' + s.id + '">' + esc(u('practice')) + '</a></div></details>';
      });
    }
    h += '<p class="small muted" style="margin-top:14px"><b>' + esc(u('source')) + ':</b> ' + T(meta.sourceNote) + '</p>';
    h += '</div></section>';
    render(h);
  }
  function ring(p, label, sub, color) { return '<div class="ring" style="--p:' + p + (color ? ';--c:' + color : '') + '"><div><b>' + esc(label) + '</b><small>' + esc(sub) + '</small></div></div>'; }
  function actionTile(href, icon, title, desc) { return '<a class="card link tile" href="' + href + '"><div class="ic">' + svg(icon) + '</div><div><h3>' + esc(title) + '</h3><p>' + esc(desc) + '</p></div></a>'; }
  function recommendation(meta, exam) {
    var es = examStats(exam);
    var last = prog.mocks.filter(function (m) { return m.exam === meta.slug; }).slice(-1)[0];
    if (es.seen < 5) return meta.depth === 'deep' ? u('recStart') : (lang() === 'vi' ? 'Đọc nhanh phần lý thuyết từng domain, rồi làm 10 câu luyện thông minh.' : 'Skim the domain notes, then do 10 smart-practice questions.');
    var w = weakestDomain(exam, meta);
    if (last && last.scaled >= 720 && (!w || w.acc === null || w.acc >= 0.7)) return u('recReady');
    if (w && w.acc !== null && w.acc < 0.72) return u('recWeak', { d: w.id + ' (' + pick(w.d.title) + ')', p: Math.round(w.acc * 100) });
    if (w && w.acc === null) return u('recWeak', { d: w.id + ' (' + pick(w.d.title) + ')', p: 0 }).replace('(0%)', '(' + u('notPractised') + ')');
    return u('recMock');
  }

  // ---------- LEARN ----------
  function viewLearn(meta, exam, focus) {
    current.rerender = function () { viewLearn(meta, exam, focus); };
    var base = '#/exam/' + meta.slug, isDeep = meta.depth === 'deep';
    var h = crumbs([[u('home'), '#/'], [pick(meta.short), base], [u('learn')]]);
    h += '<div class="notes-layout"><aside class="toc" aria-label="Contents">';
    exam.domains.forEach(function (d) {
      h += '<a href="' + base + '/learn/d' + d.id + '" data-jump="d' + d.id + '" class="' + (focus === 'd' + d.id ? 'on' : '') + '"><span class="sw" style="--dc:' + dc(d.id) + '"></span>D' + d.id + ' · ' + esc(shortTitle(pick(d.title))) + '</a>';
    });
    h += '</aside><div class="stack">';
    exam.domains.forEach(function (d) {
      h += '<section class="card" id="d' + d.id + '"><div class="spread"><div class="row"><span class="dbadge" style="--dc:' + dc(d.id) + '">D' + d.id + '</span><h2 style="margin:0">' + T(d.title) + '</h2></div>' + (d.weight != null ? '<span class="pill gray">' + esc(u('weight')) + ' ' + d.weight + '%</span>' : '') + '</div>';
      if (d.intro) h += '<p class="t2" style="margin-top:12px">' + T(d.intro) + '</p>';
      if (!isDeep) {
        h += '<p style="margin-top:12px">' + T(d.summary) + '</p>';
        if (d.diagram) h += figure(d.diagram);
        h += '<div class="callout key"><div class="label">' + esc(u('keyPoints')) + '</div><ul>' + (d.keyPoints || []).map(function (k) { return '<li>' + T(k) + '</li>'; }).join('') + '</ul></div>';
        (d.details || []).forEach(function (para) { h += '<p class="detail-para" style="margin-top:14px">' + T(para) + '</p>'; });
        if (d.pitfalls && d.pitfalls.length) h += '<div class="block callout pit"><div class="label">⚠ ' + esc(u('pitfalls')) + '</div><ul>' + d.pitfalls.map(function (k) { return '<li>' + T(k) + '</li>'; }).join('') + '</ul></div>';
        if (d.example) h += '<div class="block callout ex"><div class="label">' + esc(u('example')) + '</div>' + T(d.example) + '</div>';
        if (d.examTip) h += '<div class="block callout tip"><div class="label">🎯 ' + esc(u('examTip')) + '</div>' + T(d.examTip) + '</div>';
        h += '<div class="row" style="margin-top:12px">' + learnedBox(meta.slug + ':d' + d.id) + '<a class="btn sm" href="' + base + '/practice?domain=' + d.id + '">' + esc(u('practiceDomain')) + '</a></div>' + fbBlock(meta, 'd' + d.id);
      }
      (d.tasks || []).forEach(function (t) {
        var n = exam.questions.filter(function (q) { return q.task === t.id; }).length;
        h += '<article class="task" id="t' + t.id.replace('.', '-') + '" style="margin-top:22px;padding-top:18px;border-top:1px solid var(--border)">';
        h += '<h3><span class="tid">' + esc(t.id) + '</span><span>' + T(t.title) + '</span></h3>';
        h += '<p>' + T(t.summary) + '</p>';
        if (t.diagram) h += figure(t.diagram);
        h += '<div class="block callout key"><div class="label">' + esc(u('keyPoints')) + '</div><ul>' + t.keyPoints.map(function (k) { return '<li>' + T(k) + '</li>'; }).join('') + '</ul></div>';
        h += '<div class="block callout pit"><div class="label">⚠ ' + esc(u('pitfalls')) + '</div><ul>' + t.pitfalls.map(function (k) { return '<li>' + T(k) + '</li>'; }).join('') + '</ul></div>';
        if (t.example) h += '<div class="block callout ex"><div class="label">' + esc(u('example')) + '</div>' + T(t.example) + '</div>';
        if (t.examTip) h += '<div class="block callout tip"><div class="label">🎯 ' + esc(u('examTip')) + '</div>' + T(t.examTip) + '</div>';
        h += '<div class="row" style="margin-top:12px">' + learnedBox(meta.slug + ':' + t.id) + (n ? '<a class="btn sm" href="' + base + '/practice?task=' + t.id + '">' + esc(u('practiceThis')) + ' (' + n + ')</a>' : '') + '</div>' + fbBlock(meta, t.id);
        h += '</article>';
      });
      if (isDeep) h += '<div style="margin-top:18px"><a class="btn" href="' + base + '/practice?domain=' + d.id + '">' + svg('target') + esc(u('practiceDomain')) + '</a></div>';
      h += '</section>';
    });
    h += reviewsSection(meta) + '</div></div>';
    render(h); bindFb(meta); fillReviews(meta);
    main.querySelectorAll('input[data-learn]').forEach(function (cb) {
      cb.addEventListener('change', function () { if (cb.checked) prog.learned[cb.dataset.learn] = 1; else delete prog.learned[cb.dataset.learn]; saveProg(); });
    });
    main.querySelectorAll('[data-jump]').forEach(function (a) {
      a.addEventListener('click', function (ev) { ev.preventDefault(); var el = document.getElementById(a.dataset.jump); if (el) el.scrollIntoView({ behavior: 'smooth' }); main.querySelectorAll('[data-jump]').forEach(function (x) { x.classList.toggle('on', x === a); }); history.replaceState(null, '', a.getAttribute('href')); });
    });
    if (focus) { var el = document.getElementById(focus); if (el) setTimeout(function () { el.scrollIntoView(); }, 30); }
  }
  function figure(dg) {
    var src = dg.source || {};
    return '<figure class="dg-fig">' + dg.svg + '<figcaption>' + T(dg.caption) + '<span class="dg-src">' + esc(u('dgSource')) + ' <a href="' + esc(src.url) + '" target="_blank" rel="noopener">' + esc(src.label) + '</a></span></figcaption></figure>';
  }
  function shortTitle(s) { return s.length > 34 ? s.slice(0, 32) + '…' : s; }
  function learnedBox(key) { return '<label class="learned"><input type="checkbox" data-learn="' + esc(key) + '"' + (prog.learned[key] ? ' checked' : '') + '> ' + esc(u('markLearned')) + '</label>'; }

  // ---------- FLASHCARDS ----------
  function viewCards(meta, exam, q) {
    var base = '#/exam/' + meta.slug;
    var dom = q.domain ? +q.domain : 0, onlyUnknown = q.unknown === '1';
    var deck = exam.flashcards.filter(function (c) { return (!dom || c.domain === dom) && (!onlyUnknown || !prog.cards[c.id]); });
    deck = shuffle(deck);
    var i = 0, flipped = false;
    function draw() {
      current.rerender = draw;
      var h = crumbs([[u('home'), '#/'], [pick(meta.short), base], [u('flash')]]);
      h += '<div class="spread" style="margin-bottom:14px"><div class="choices">';
      h += '<a class="choice" aria-pressed="' + (!dom) + '" href="' + base + '/cards' + (onlyUnknown ? '?unknown=1' : '') + '">' + esc(u('all')) + '</a>';
      meta.domains.forEach(function (d) { h += '<a class="choice" aria-pressed="' + (dom === d.id) + '" href="' + base + '/cards?domain=' + d.id + (onlyUnknown ? '&unknown=1' : '') + '">D' + d.id + '</a>'; });
      h += '</div><label class="switch small"><input type="checkbox" id="onlyUnknown"' + (onlyUnknown ? ' checked' : '') + '> ' + esc(u('onlyUnknown')) + '</label></div>';
      var knownN = exam.flashcards.filter(function (c) { return prog.cards[c.id]; }).length;
      h += '<p class="muted small">' + knownN + '/' + exam.flashcards.length + ' ' + esc(u('known')) + '</p>';
      if (i >= deck.length) {
        h += '<div class="card empty"><div class="big">🎉</div><p>' + esc(u('cardsDone')) + '</p><button class="btn primary" id="restart">' + esc(u('restart')) + '</button></div>';
        render(h);
        document.getElementById('restart').onclick = function () { deck = shuffle(deck); i = 0; draw(); };
      } else {
        var c = deck[i];
        h += '<div class="fc-wrap"><div class="spread small muted" style="margin-bottom:8px"><span>' + (i + 1) + ' / ' + deck.length + '</span><span>D' + c.domain + (c.task ? ' · ' + esc(c.task) : '') + '</span></div>';
        h += '<div class="fc' + (flipped ? ' flip' : '') + '" id="fc" tabindex="0" role="button" aria-label="' + esc(u('flip')) + '"><div class="face front"><div class="big">' + T(c.front) + '</div><span class="hint">' + esc(u('flip')) + ' ↻</span></div><div class="face back"><div class="big">' + T(c.back) + '</div></div></div>';
        h += '<div class="row" style="justify-content:center;margin-top:18px"><button class="btn" id="again">' + esc(u('again')) + '</button><button class="btn primary" id="know">' + esc(u('knowIt')) + ' ✓</button></div></div>';
        render(h);
        var fc = document.getElementById('fc');
        fc.onclick = function () { flipped = !flipped; fc.classList.toggle('flip', flipped); };
        fc.onkeydown = function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); fc.click(); } };
        document.getElementById('know').onclick = function () { prog.cards[c.id] = 1; saveProg(); i++; flipped = false; draw(); };
        document.getElementById('again').onclick = function () { delete prog.cards[c.id]; saveProg(); deck.push(c); i++; flipped = false; draw(); };
      }
      document.getElementById('onlyUnknown').onchange = function (e) { location.hash = base + '/cards?' + (dom ? 'domain=' + dom + '&' : '') + (e.target.checked ? 'unknown=1' : ''); };
    }
    draw();
  }

  // ---------- PRACTICE SETUP ----------
  function viewPracticeSetup(meta, exam, q) {
    var base = '#/exam/' + meta.slug;
    // direct-start modes
    if (q.smart) return runQuiz(meta, exam, smartPick(exam, meta, 10), { mode: 'practice', title: u('smartPractice') });
    if (q.task) return runQuiz(meta, exam, shuffle(exam.questions.filter(function (x) { return x.task === q.task; })), { mode: 'practice', title: u('task') + ' ' + q.task });
    if (q.ids) { var ids = q.ids.split(','); return runQuiz(meta, exam, ids.map(function (id) { return exam.qById[id]; }).filter(Boolean), { mode: 'practice', title: q.title || u('practice') }); }
    var f = { domains: q.domain ? [+q.domain] : [], scenarios: q.scenario ? [q.scenario] : [], diff: [], count: 10, onlyNew: false };
    function matches() {
      return exam.questions.filter(function (x) {
        return (!f.domains.length || f.domains.indexOf(x.domain) >= 0) && (!f.scenarios.length || f.scenarios.indexOf(x.scenario) >= 0) && (!f.diff.length || f.diff.indexOf(x.difficulty) >= 0) && (!f.onlyNew || !prog.q[x.id]);
      });
    }
    function draw() {
      current.rerender = draw;
      var m = matches();
      var h = crumbs([[u('home'), '#/'], [pick(meta.short), base], [u('practice')]]);
      h += '<div class="card stack"><h1>' + esc(u('practice')) + '</h1>';
      h += '<div class="field"><span class="lab">' + esc(u('byDomain')) + '</span><div class="choices">' + meta.domains.map(function (d) { return '<button type="button" class="choice" data-d="' + d.id + '" aria-pressed="' + (f.domains.indexOf(d.id) >= 0) + '" title="' + esc(pick(d.title)) + '">D' + d.id + ' · ' + esc(shortTitle(pick(d.title))) + '</button>'; }).join('') + '</div></div>';
      if (exam.scenarios) h += '<div class="field"><span class="lab">' + esc(u('byScenario')) + '</span><div class="choices">' + exam.scenarios.map(function (s, i) { return '<button type="button" class="choice" data-s="' + s.id + '" aria-pressed="' + (f.scenarios.indexOf(s.id) >= 0) + '">S' + (i + 1) + ' · ' + esc(pick(s.title)) + '</button>'; }).join('') + '</div></div>';
      h += '<div class="field"><span class="lab">' + esc(u('difficulty')) + '</span><div class="choices">' + [1, 2, 3].map(function (x) { return '<button type="button" class="choice" data-f="' + x + '" aria-pressed="' + (f.diff.indexOf(x) >= 0) + '">' + esc(u(['easy', 'medium', 'hard'][x - 1])) + '</button>'; }).join('') + '</div></div>';
      h += '<div class="field"><span class="lab">' + esc(u('count')) + '</span><div class="choices">' + [5, 10, 20, 30, 0].map(function (n) { return '<button type="button" class="choice" data-n="' + n + '" aria-pressed="' + (f.count === n) + '">' + (n || esc(u('all'))) + '</button>'; }).join('') + '</div></div>';
      h += '<label class="switch"><input type="checkbox" id="onlyNew"' + (f.onlyNew ? ' checked' : '') + '> ' + esc(u('onlyNew')) + '</label>';
      h += '<label class="switch"><input type="checkbox" id="expl"' + (settings.explain === 'now' ? ' checked' : '') + '> ' + esc(u('showExplain')) + '</label>';
      h += '<div class="spread"><span class="muted">' + m.length + ' ' + esc(u('available')) + '</span><button class="btn primary" id="go"' + (m.length ? '' : ' disabled') + '>' + svg('arrowR') + esc(u('start')) + '</button></div>';
      h += '</div>';
      render(h);
      main.querySelectorAll('[data-d]').forEach(function (b) { b.onclick = function () { toggle(f.domains, +b.dataset.d); draw(); }; });
      main.querySelectorAll('[data-s]').forEach(function (b) { b.onclick = function () { toggle(f.scenarios, b.dataset.s); draw(); }; });
      main.querySelectorAll('[data-f]').forEach(function (b) { b.onclick = function () { toggle(f.diff, +b.dataset.f); draw(); }; });
      main.querySelectorAll('[data-n]').forEach(function (b) { b.onclick = function () { f.count = +b.dataset.n; draw(); }; });
      document.getElementById('onlyNew').onchange = function (e) { f.onlyNew = e.target.checked; draw(); };
      document.getElementById('expl').onchange = function (e) { settings.explain = e.target.checked ? 'now' : 'end'; saveSettings(); };
      document.getElementById('go').onclick = function () { var list = shuffle(matches()); if (f.count) list = list.slice(0, f.count); runQuiz(meta, exam, list, { mode: 'practice', title: u('practice') }); };
    }
    draw();
  }
  function toggle(arr, v) { var i = arr.indexOf(v); if (i >= 0) arr.splice(i, 1); else arr.push(v); }

  // ---------- QUIZ ENGINE (practice + mock) ----------
  // state: {qs:[ids], i, ans:{id:[...]}, checked:{id:true}, flags:{}, start, deadline, mode}
  function runQuiz(meta, exam, list, opts, restored) {
    if (!list.length && !restored) { render('<div class="empty card"><div class="big">🗂️</div><p>' + esc(u('noMatch')) + '</p><a class="btn" href="#/exam/' + meta.slug + '/practice">' + esc(u('practice')) + '</a></div>'); return; }
    var mock = opts.mode === 'mock';
    var S = restored || { qs: list.map(function (x) { return x.id; }), i: 0, ans: {}, checked: {}, flags: {}, start: Date.now(), mode: opts.mode, title: opts.title, opt: {} };
    if (mock && !S.deadline) S.deadline = S.start + meta.mock.minutes * 60000;
    // shuffle option display order once per session (keeps ids)
    S.qs.forEach(function (id) { if (!S.opt[id]) { var q = exam.qById[id]; S.opt[id] = shuffle(q.options.map(function (o) { return o.id; })); } });
    var instant = !mock && settings.explain === 'now';
    var timerInt = null;
    function persist() { if (mock) LS.set('cc.mock.' + meta.slug, S); }
    persist();
    function qAt(i) { return exam.qById[S.qs[i]]; }
    function isRight(q, a) { a = (a || []).slice().sort(); var b = q.answer.slice().sort(); return a.length === b.length && a.every(function (x, i) { return x === b[i]; }); }
    function letterMap(id) { var m = {}; S.opt[id].forEach(function (oid, i) { m[oid] = 'ABCDEFG'[i]; }); return m; }

    function draw() {
      current.rerender = draw;
      var q = qAt(S.i), id = q.id, sel = S.ans[id] || [], checked = !!S.checked[id], multi = q.select > 1;
      var lm = letterMap(id);
      var sc = exam.scenarios ? exam.scenarios.filter(function (s) { return s.id === q.scenario; })[0] : null;
      var done = Object.keys(S.ans).filter(function (k) { return (S.ans[k] || []).length; }).length;
      var h = '<div class="quiz-top"><div class="qprog"><div class="spread small"><b>' + esc(S.title || '') + '</b><span class="muted">' + esc(u('question')) + ' ' + (S.i + 1) + ' ' + esc(u('of')) + ' ' + S.qs.length + '</span></div><div class="bar" style="margin-top:6px"><i style="width:' + pct(mock ? done : S.i + (checked ? 1 : 0), S.qs.length) + '%"></i></div></div>';
      if (mock) h += '<span class="timer" id="timer">--:--</span>';
      h += '</div>';
      h += '<div class="card">';
      if (sc) h += '<div class="scenario-box"><b>' + esc(u('scenarioLabel')) + ': ' + P(sc.title) + '</b><br>' + T(sc.desc) + '</div>';
      h += '<div class="qmeta"><span class="pill" style="background:color-mix(in srgb,' + dc(q.domain) + ' 15%,transparent);color:' + dc(q.domain) + ';border-color:transparent">D' + q.domain + (q.task ? ' · ' + esc(q.task) : '') + '</span>';
      if (!mock) h += '<span class="pill gray">' + esc(u(['easy', 'medium', 'hard'][(q.difficulty || 2) - 1])) + '</span>';
      h += '<span class="pill ' + (multi ? 'warn' : 'gray') + '">' + esc(multi ? u('chooseN', { n: q.select }) : u('chooseOne')) + '</span></div>';
      h += '<div class="qstem">' + T(q.stem) + '</div>';
      h += '<div class="opts" role="' + (multi ? 'group' : 'radiogroup') + '">';
      S.opt[id].forEach(function (oid) {
        var o = q.options.filter(function (x) { return x.id === oid; })[0];
        var isSel = sel.indexOf(oid) >= 0, isAns = q.answer.indexOf(oid) >= 0;
        var cls = 'opt' + (multi ? ' multi' : '');
        var mark = '';
        if (checked) { if (isAns) { cls += ' right'; mark = '✓'; } else if (isSel) { cls += ' wrong'; mark = '✗'; } else cls += ' dim'; }
        else if (isSel) cls += ' sel';
        h += '<button type="button" class="' + cls + '" data-o="' + oid + '"' + (checked ? ' disabled' : '') + ' role="' + (multi ? 'checkbox' : 'radio') + '" aria-checked="' + isSel + '"><span class="k">' + lm[oid] + '</span><span>' + T(o.text) + '</span><span class="mark">' + mark + '</span>';
        if (checked && q.optionNotes && q.optionNotes[oid]) h += '<span class="note">' + T(q.optionNotes[oid]) + '</span>';
        h += '</button>';
      });
      h += '</div>';
      if (checked) h += explainBlock(q, sel, lm);
      h += '<div class="quiz-actions"><div class="row">';
      h += '<button class="btn ghost sm" id="bm" aria-pressed="' + !!prog.bm[id] + '">' + svg(prog.bm[id] ? 'starf' : 'star') + esc(u(prog.bm[id] ? 'bookmarked' : 'bookmark')) + '</button>';
      if (mock) h += '<button class="btn ghost sm" id="flagb" aria-pressed="' + !!S.flags[id] + '">' + svg('flag') + esc(u(S.flags[id] ? 'flagged' : 'flag')) + '</button>';
      h += '</div><div class="row">';
      if (S.i > 0) h += '<button class="btn" id="prev">' + svg('arrowL') + esc(u('prev')) + '</button>';
      if (!mock && instant && !checked) h += '<button class="btn primary" id="check"' + (sel.length === q.select ? '' : ' disabled') + '>' + esc(u('check')) + '</button>';
      else if (S.i < S.qs.length - 1) h += '<button class="btn primary" id="next"' + (!mock && !instant && sel.length !== q.select ? ' disabled' : '') + '>' + esc(u('next')) + svg('arrowR') + '</button>';
      else h += mock ? '<button class="btn primary" id="submit">' + esc(u('submitExam')) + '</button>' : '<button class="btn primary" id="finish"' + (!instant && sel.length !== q.select ? ' disabled' : '') + '>' + esc(u('finish')) + '</button>';
      h += '</div></div>';
      h += '</div>';
      if (mock) {
        h += '<div class="card" style="margin-top:16px"><div class="spread"><h3 style="margin:0">' + esc(u('navigator')) + '</h3><button class="btn sm" id="submit2">' + esc(u('submitExam')) + '</button></div><div class="nav-grid" style="margin-top:12px">';
        S.qs.forEach(function (qid, k) { h += '<button type="button" data-go="' + k + '" class="' + ((S.ans[qid] || []).length ? 'ans' : '') + (S.flags[qid] ? ' flag' : '') + (k === S.i ? ' cur' : '') + '">' + (k + 1) + '</button>'; });
        h += '</div></div>';
      }
      h += '<p class="tiny muted" style="margin-top:12px">' + esc(u('shortcuts')) + '</p>';
      main.innerHTML = h;
      bind();
      if (mock) tick();
    }
    function bind() {
      var q = qAt(S.i), id = q.id;
      main.querySelectorAll('[data-o]').forEach(function (b) { b.onclick = function () { choose(b.dataset.o); }; });
      on('bm', function () { if (prog.bm[id]) delete prog.bm[id]; else prog.bm[id] = 1; saveProg(); draw(); });
      on('flagb', function () { S.flags[id] = !S.flags[id]; persist(); draw(); });
      on('prev', function () { go(S.i - 1); });
      on('next', function () { if (!mock && !instant) commit(qAt(S.i)); go(S.i + 1); });
      on('check', function () { commit(q); draw(); });
      on('finish', function () { if (!instant) commit(q); finishPractice(); });
      on('submit', submitMock); on('submit2', submitMock);
      main.querySelectorAll('[data-go]').forEach(function (b) { b.onclick = function () { go(+b.dataset.go); }; });
    }
    function on(id, fn) { var el = document.getElementById(id); if (el) el.onclick = fn; }
    function choose(oid) {
      var q = qAt(S.i), id = q.id; if (S.checked[id]) return;
      var sel = (S.ans[id] || []).slice();
      if (q.select > 1) { var k = sel.indexOf(oid); if (k >= 0) sel.splice(k, 1); else if (sel.length < q.select) sel.push(oid); else { sel.shift(); sel.push(oid); } }
      else sel = [oid];
      S.ans[id] = sel; persist(); draw();
    }
    function commit(q) { if (S.checked[q.id]) return; S.checked[q.id] = true; record(q, isRight(q, S.ans[q.id])); }
    function go(i) { if (i < 0 || i >= S.qs.length) return; S.i = i; persist(); draw(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    function tick() {
      clearInterval(timerInt);
      var el = document.getElementById('timer');
      function upd() {
        var left = Math.max(0, S.deadline - Date.now());
        var m = Math.floor(left / 60000), s = Math.floor(left / 1000) % 60;
        if (el) { el.textContent = m + ':' + String(s).padStart(2, '0'); el.classList.toggle('low', left < 5 * 60000); }
        if (left <= 0) { clearInterval(timerInt); toast(u('timeUp')); finalizeMock(); }
      }
      upd(); timerInt = setInterval(upd, 1000);
    }
    function submitMock() {
      var un = S.qs.filter(function (id) { return !(S.ans[id] || []).length; }).length;
      if (!confirm(un ? u('confirmSubmit', { n: un }) : u('confirmSubmit0'))) return;
      finalizeMock();
    }
    function finalizeMock() {
      clearInterval(timerInt);
      var res = { id: 'm' + Date.now(), exam: meta.slug, at: Date.now(), dur: Math.min(Date.now(), S.deadline) - S.start, qs: S.qs, ans: S.ans, opt: S.opt, dom: {} };
      var cor = 0;
      S.qs.forEach(function (id) {
        var q = exam.qById[id], ok = isRight(q, S.ans[id]);
        if (ok) cor++;
        var d = res.dom[q.domain] || (res.dom[q.domain] = [0, 0]); d[1]++; if (ok) d[0]++;
        if ((S.ans[id] || []).length) record(q, ok);
      });
      res.correct = cor; res.total = S.qs.length; res.pct = pct(cor, S.qs.length); res.scaled = scaledScore(res.pct);
      prog.mocks.push(res); if (prog.mocks.length > 30) prog.mocks = prog.mocks.slice(-30); saveProg();
      localStorage.removeItem('cc.mock.' + meta.slug);
      location.hash = '#/exam/' + meta.slug + '/result/' + res.id;
    }
    function finishPractice() {
      var rows = S.qs.map(function (id) { return { q: exam.qById[id], ok: isRight(exam.qById[id], S.ans[id]) }; });
      var cor = rows.filter(function (r) { return r.ok; }).length;
      current.rerender = finishPractice;
      var h = '<div class="card"><div class="result-hero">' + ring(pct(cor, rows.length), cor + '/' + rows.length, u('correct'), pct(cor, rows.length) >= 72 ? 'var(--ok)' : 'var(--warn)') + '<div class="stack" style="flex:1"><h2 style="margin:0">' + esc(u('sessionDone')) + '</h2><p class="t2">' + esc(recommendation(meta, exam)) + '</p><div class="row"><a class="btn primary" href="#/exam/' + meta.slug + '/practice?smart=1&r=' + Date.now() + '">' + esc(u('practiceAgain')) + '</a><a class="btn" href="#/exam/' + meta.slug + '">' + esc(u('backToExam')) + '</a></div></div></div></div>';
      h += askCard(meta, exam, false);
      h += '<div class="card" style="margin-top:16px"><h3>' + esc(u('reviewAnswers')) + '</h3>' + rows.map(function (r, k) { return reviewItem(r.q, S.ans[r.q.id] || [], letterMap(r.q.id), k); }).join('') + '</div>';
      render(h); bindReviewItems(); bindAsk(meta);
    }
    function keys(e) {
      if (e.target && /input|textarea|select/i.test(e.target.tagName)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      var q = qAt(S.i); if (!q) return;
      var k = e.key.toUpperCase();
      var idx = 'ABCDE'.indexOf(k); if (idx < 0 && /^[1-5]$/.test(e.key)) idx = +e.key - 1;
      if (idx >= 0 && S.opt[q.id][idx]) { e.preventDefault(); choose(S.opt[q.id][idx]); return; }
      if (e.key === 'Enter') { var b = document.getElementById('check') || document.getElementById('next') || document.getElementById('finish'); if (b && !b.disabled) { e.preventDefault(); b.click(); } }
      else if (e.key === 'ArrowRight') { if (mock || S.checked[q.id] || !instant) { var n = document.getElementById('next'); if (n && !n.disabled) n.click(); } }
      else if (e.key === 'ArrowLeft') go(S.i - 1);
      else if (k === 'F' && mock) { S.flags[q.id] = !S.flags[q.id]; persist(); draw(); }
    }
    document.addEventListener('keydown', keys);
    current.cleanup = function () { document.removeEventListener('keydown', keys); clearInterval(timerInt); };
    window.scrollTo(0, 0);
    draw();
  }

  function explainBlock(q, sel, lm) {
    var ok = (function () { var a = (sel || []).slice().sort(), b = q.answer.slice().sort(); return a.length === b.length && a.every(function (x, i) { return x === b[i]; }); })();
    var h = '<div class="explain ' + (ok ? 'good' : 'badx') + '"><h4>' + (ok ? '✅ ' + esc(u('correct')) : '❌ ' + esc(u('incorrect'))) + ' <span class="muted small" style="font-weight:600">· ' + esc(u('answerIs')) + ': ' + q.answer.map(function (a) { return lm[a]; }).sort().join(', ') + '</span></h4>';
    h += '<div>' + T(q.explanation) + '</div>';
    if (q.takeaway) h += '<div class="take">' + T(q.takeaway) + '</div>';
    if (q.refs && q.refs.length) h += '<div class="refs muted">' + esc(u('readMore')) + ': ' + q.refs.map(function (r) { return '<a href="' + esc(r.url) + '" target="_blank" rel="noopener">' + esc(r.label) + '</a>'; }).join(' · ') + '</div>';
    return h + '</div>';
  }
  function reviewItem(q, sel, lm, k) {
    var ok = (function () { var a = (sel || []).slice().sort(), b = q.answer.slice().sort(); return a.length === b.length && a.every(function (x, i) { return x === b[i]; }); })();
    var order = Object.keys(lm).sort(function (a, b) { return lm[a] < lm[b] ? -1 : 1; });
    var h = '<details class="acc" data-ok="' + ok + '"><summary><span class="pill ' + (ok ? 'ok' : (sel.length ? 'bad' : 'warn')) + '">' + (k + 1) + '</span><span class="small" style="font-weight:600">' + esc(pick(q.stem).slice(0, 110)) + (pick(q.stem).length > 110 ? '…' : '') + '</span></summary><div>';
    h += '<div class="qmeta"><span class="pill gray">D' + q.domain + (q.task ? ' · ' + esc(q.task) : '') + '</span>' + (sel.length ? '' : '<span class="pill warn">' + esc(u('unanswered')) + '</span>') + '</div>';
    h += '<div class="qstem">' + T(q.stem) + '</div><div class="opts">';
    order.forEach(function (oid) {
      var o = q.options.filter(function (x) { return x.id === oid; })[0];
      var isSel = sel.indexOf(oid) >= 0, isAns = q.answer.indexOf(oid) >= 0;
      var cls = 'opt' + (isAns ? ' right' : isSel ? ' wrong' : ' dim');
      h += '<div class="' + cls + '"><span class="k">' + lm[oid] + '</span><span>' + T(o.text) + '</span><span class="mark">' + (isAns ? '✓' : isSel ? '✗' : '') + '</span>' + (q.optionNotes && q.optionNotes[oid] ? '<span class="note">' + T(q.optionNotes[oid]) + '</span>' : '') + '</div>';
    });
    h += '</div>' + explainBlock(q, sel, lm) + '</div></details>';
    return h;
  }
  function bindReviewItems() {
    var cb = document.getElementById('onlyWrongCb');
    if (cb) cb.onchange = function () { main.querySelectorAll('details.acc[data-ok]').forEach(function (d) { d.classList.toggle('hide', cb.checked && d.dataset.ok === 'true'); }); };
  }

  // ---------- MOCK ----------
  function viewMock(meta, exam) {
    var base = '#/exam/' + meta.slug, isDeep = meta.depth === 'deep';
    var pending = LS.get('cc.mock.' + meta.slug, null);
    if (pending && pending.qs && pending.qs.every(function (id) { return exam.qById[id]; })) {
      if (Date.now() >= pending.deadline) { /* expired: finalize by running quiz which ticks & finalizes */ }
      return runQuiz(meta, exam, [], { mode: 'mock', title: u('mock') }, pending), void 0;
    }
    current.rerender = function () { viewMock(meta, exam); };
    var h = crumbs([[u('home'), '#/'], [pick(meta.short), base], [u('mock')]]);
    h += '<div class="card stack"><h1>' + esc(u('mock')) + '</h1>';
    h += '<div class="grid g3"><div class="card flat stat"><b>' + meta.mock.count + '</b><span>' + esc(u('questions')) + '</span></div><div class="card flat stat"><b>' + meta.mock.minutes + '</b><span>' + esc(u('minutes')) + '</span></div><div class="card flat stat"><b>720</b><span>' + esc(u('pass')) + ' / 1000</span></div></div>';
    h += '<h3>' + esc(u('mockRules')) + '</h3><p class="t2">' + esc(isDeep ? u('mockRulesDeep') : u('mockRulesBasic')) + '</p>';
    if (isDeep) h += '<p class="small muted">' + (lang() === 'vi' ? 'Ngân hàng hiện có ' + exam.questions.length + ' câu. Mỗi đề ưu tiên câu bạn chưa làm và câu từng sai, nên làm lại nhiều lần vẫn gặp câu mới.' : 'The bank holds ' + exam.questions.length + ' questions. Each attempt favours questions you have not seen or got wrong, so retakes keep bringing new ones.') + '</p>';
    h += '<div class="row"><button class="btn primary" id="startMock">' + svg('clock') + esc(u('start')) + '</button><a class="btn ghost" href="' + base + '/history">' + esc(u('history')) + '</a></div></div>';
    render(h);
    document.getElementById('startMock').onclick = function () {
      var list;
      if (isDeep && exam.scenarios) {
        var picks = shuffle(exam.scenarios).slice(0, meta.mock.scenarios);
        list = [];
        picks.forEach(function (s) {
          var pool = exam.questions.filter(function (q) { return q.scenario === s.id; });
          // prefer unseen / previously wrong
          pool = shuffle(pool).sort(function (a, b) { return prio(b) - prio(a); });
          list = list.concat(pool.slice(0, meta.mock.perScenario));
        });
      } else list = shuffle(exam.questions).slice(0, meta.mock.count);
      runQuiz(meta, exam, list, { mode: 'mock', title: u('mock') });
    };
    function prio(q) { var r = prog.q[q.id]; if (!r) return 2; if (r.l === false) return 1.5; return Math.random(); }
  }

  // ---------- RESULT ----------
  function viewResult(meta, exam, id) {
    var r = prog.mocks.filter(function (m) { return m.id === id; })[0];
    if (!r) return notFound();
    current.rerender = function () { viewResult(meta, exam, id); };
    var base = '#/exam/' + meta.slug, passed = r.scaled >= 720;
    var h = crumbs([[u('home'), '#/'], [pick(meta.short), base], [u('mock')]]);
    h += '<div class="card"><div class="result-hero">' + ring(Math.round((r.scaled - 100) / 9), String(r.scaled), u('scaled'), passed ? 'var(--ok)' : 'var(--bad)');
    h += '<div class="stack" style="flex:1;min-width:240px"><div class="row"><span class="pill ' + (passed ? 'ok' : 'bad') + '" style="font-size:.9rem">' + esc(u(passed ? 'pass' : 'fail')) + '</span><span class="muted">' + r.correct + '/' + r.total + ' (' + r.pct + '%) · ' + esc(u('timeUsed')) + ' ' + Math.round(r.dur / 60000) + ' ' + esc(u('minutes')) + '</span></div>';
    h += '<p class="small muted" style="margin:0">' + esc(u('scaledNote')) + '</p>';
    h += '<div class="row"><a class="btn primary" href="' + base + '/mock">' + esc(u('retry')) + '</a><a class="btn" href="' + base + '/practice?ids=' + r.qs.filter(function (q) { var e = exam.qById[q]; return e && !sameAns(e, r.ans[q]); }).join(',') + '&title=' + encodeURIComponent(u('practiceMissed')) + '">' + esc(u('practiceMissed')) + '</a><a class="btn ghost" href="' + base + '">' + esc(u('backToExam')) + '</a></div></div></div></div>';
    h += askCard(meta, exam, true);
    h += '<div class="card" style="margin-top:16px"><h3>' + esc(u('byDomainResult')) + '</h3>';
    meta.domains.forEach(function (d) {
      var x = r.dom[d.id]; if (!x) return; var p = pct(x[0], x[1]);
      h += '<div class="drow"><span class="dbadge" style="--dc:' + dc(d.id) + '">D' + d.id + '</span><div><div class="dname">' + T(d.title) + '<small>' + x[0] + '/' + x[1] + '</small></div><div class="bar ' + (p >= 72 ? 'ok' : p >= 50 ? 'warn' : 'bad') + '" style="margin-top:6px"><i style="width:' + p + '%"></i></div></div><a class="dpct" href="' + base + '/learn/d' + d.id + '">' + p + '%</a></div>';
    });
    h += '</div>';
    h += '<div class="card" style="margin-top:16px"><div class="spread"><h3 style="margin:0">' + esc(u('reviewAnswers')) + '</h3><label class="switch small"><input type="checkbox" id="onlyWrongCb"> ' + esc(u('onlyWrong')) + '</label></div><div style="margin-top:12px">';
    r.qs.forEach(function (qid, k) { var q = exam.qById[qid]; if (!q) return; var lm = {}; (r.opt[qid] || q.options.map(function (o) { return o.id; })).forEach(function (oid, i) { lm[oid] = 'ABCDEFG'[i]; }); h += reviewItem(q, r.ans[qid] || [], lm, k); });
    h += '</div></div>';
    render(h); bindReviewItems(); bindAsk(meta);
  }
  function sameAns(q, a) { a = (a || []).slice().sort(); var b = q.answer.slice().sort(); return a.length === b.length && a.every(function (x, i) { return x === b[i]; }); }

  // ---------- REVIEW ----------
  function viewReview(meta, exam) {
    current.rerender = function () { viewReview(meta, exam); };
    var base = '#/exam/' + meta.slug, miss = missedList(exam), sav = savedList(exam);
    var h = crumbs([[u('home'), '#/'], [pick(meta.short), base], [u('review')]]);
    h += '<h1>' + esc(u('review')) + '</h1>';
    if (!miss.length && !sav.length) { h += '<div class="card empty"><div class="big">📭</div><p>' + esc(u('noReview')) + '</p><a class="btn primary" href="' + base + '/practice?smart=1">' + esc(u('smartPractice')) + '</a></div>'; return render(h); }
    h += '<div class="grid g2">';
    h += listCard(u('missed'), miss, base + '/practice?ids=' + miss.map(function (q) { return q.id; }).join(',') + '&title=' + encodeURIComponent(u('practiceMissed')), u('practiceMissed'));
    h += listCard(u('saved'), sav, base + '/practice?ids=' + sav.map(function (q) { return q.id; }).join(',') + '&title=' + encodeURIComponent(u('practiceSaved')), u('practiceSaved'));
    h += '</div>';
    render(h);
    function listCard(title, arr, href, btn) {
      var s = '<div class="card"><div class="spread"><h3 style="margin:0">' + esc(title) + ' <span class="muted">(' + arr.length + ')</span></h3>' + (arr.length ? '<a class="btn primary sm" href="' + href + '">' + esc(btn) + '</a>' : '') + '</div><ul class="small" style="padding-left:1.1em;margin-top:12px">';
      arr.slice(0, 40).forEach(function (q) { s += '<li style="margin:.4em 0"><span class="pill gray">D' + q.domain + '</span> ' + esc(pick(q.stem).slice(0, 120)) + '…</li>'; });
      return s + '</ul></div>';
    }
  }

  // ---------- GLOSSARY ----------
  function viewGlossary(meta, exam) {
    current.rerender = function () { viewGlossary(meta, exam); };
    var base = '#/exam/' + meta.slug;
    var h = crumbs([[u('home'), '#/'], [pick(meta.short), base], [u('glossary')]]);
    h += '<div class="card"><h1>' + esc(u('glossary')) + '</h1><dl class="glossary">';
    exam.glossary.slice().sort(function (a, b) { return a.term.replace(/[^a-z]/gi, '').toLowerCase() < b.term.replace(/[^a-z]/gi, '').toLowerCase() ? -1 : 1; }).forEach(function (g) { h += '<dt>' + esc(g.term) + '</dt><dd>' + T(g.def) + '</dd>'; });
    h += '</dl></div>';
    render(h);
  }

  // ---------- HISTORY ----------
  function viewHistory(meta, exam) {
    current.rerender = function () { viewHistory(meta, exam); };
    var base = '#/exam/' + meta.slug, ms = prog.mocks.filter(function (m) { return m.exam === meta.slug; }).slice().reverse();
    var h = crumbs([[u('home'), '#/'], [pick(meta.short), base], [u('history')]]);
    h += '<div class="card"><h1>' + esc(u('history')) + '</h1>';
    if (!ms.length) h += '<div class="empty"><p>' + esc(u('noHistory')) + '</p><a class="btn primary" href="' + base + '/mock">' + esc(u('mock')) + '</a></div>';
    else {
      h += '<table class="simple"><thead><tr><th>' + esc(u('date')) + '</th><th>' + esc(u('score')) + '</th><th>%</th><th></th></tr></thead><tbody>';
      ms.forEach(function (m) { h += '<tr><td>' + new Date(m.at).toLocaleString(lang() === 'vi' ? 'vi-VN' : 'en-US', { dateStyle: 'medium', timeStyle: 'short' }) + '</td><td><b>' + m.scaled + '</b> <span class="pill ' + (m.scaled >= 720 ? 'ok' : 'bad') + '">' + esc(u(m.scaled >= 720 ? 'pass' : 'fail')) + '</span></td><td>' + m.correct + '/' + m.total + '</td><td><a class="btn sm" href="' + base + '/result/' + m.id + '">' + esc(u('reviewAnswers')) + '</a></td></tr>'; });
      h += '</tbody></table>';
    }
    h += '</div>';
    render(h);
  }

  // ---------- SETTINGS ----------
  function viewSettings() {
    current.rerender = viewSettings;
    var h = crumbs([[u('home'), '#/'], [u('settings')]]);
    h += '<div class="card stack" style="max-width:720px"><h1>' + esc(u('settingsTitle')) + '</h1>';
    h += '<div class="grid g2"><div class="field"><label for="sName">' + esc(u('yourName')) + '</label><input type="text" id="sName" maxlength="40" value="' + esc(settings.name) + '"></div>';
    h += '<div class="field"><label for="sDate">' + esc(u('examDate')) + '</label><input type="date" id="sDate" value="' + esc(settings.examDate) + '"></div>';
    h += '<div class="field"><label for="sGoal">' + esc(u('dailyGoal')) + '</label><input type="number" id="sGoal" min="5" max="200" step="5" value="' + (settings.goal || 20) + '"></div></div>';
    h += '<div class="field"><span class="lab">' + esc(u('language')) + '</span><div class="choices"><button class="choice" data-sl="vi" aria-pressed="' + (lang() === 'vi') + '">Tiếng Việt</button><button class="choice" data-sl="en" aria-pressed="' + (lang() === 'en') + '">English</button></div></div>';
    h += '<label class="switch"><input type="checkbox" id="sBi"' + (settings.bi ? ' checked' : '') + '> <span><b>' + esc(u('bilingual')) + '</b><br><span class="small muted">' + esc(u('biDesc')) + '</span></span></label>';
    h += '<div class="field"><span class="lab">' + esc(u('theme')) + '</span><div class="choices">' + ['auto', 'light', 'dark'].map(function (t) { return '<button class="choice" data-st="' + t + '" aria-pressed="' + (settings.theme === t) + '">' + esc(u('theme' + t[0].toUpperCase() + t.slice(1))) + '</button>'; }).join('') + '</div></div>';
    h += '<div class="field"><span class="lab">' + esc(u('explainMode')) + '</span><div class="choices"><button class="choice" data-se="now" aria-pressed="' + (settings.explain === 'now') + '">' + esc(u('explainNow')) + '</button><button class="choice" data-se="end" aria-pressed="' + (settings.explain === 'end') + '">' + esc(u('explainEnd')) + '</button></div></div>';
    h += '<hr style="border:0;border-top:1px solid var(--border);width:100%"><h3>' + esc(u('account')) + '</h3>';
    if (acct && acct.token) {
      h += '<p>' + esc(u('signedInAs')) + ' <b>' + esc(acct.email) + '</b><br><span class="small muted">' + esc(u('lastSync')) + ': ' + (acct.syncedAt ? new Date(acct.syncedAt).toLocaleString(lang() === 'vi' ? 'vi-VN' : 'en-US', { dateStyle: 'medium', timeStyle: 'short' }) : '—') + '</span></p>';
      h += '<div class="row"><button class="btn" id="syncNow">' + esc(u('syncNow')) + '</button><button class="btn danger" id="signOut">' + esc(u('signOut')) + '</button></div><p class="tiny muted">' + esc(u('signedOutNote')) + '</p>';
    } else h += '<p class="small muted">' + esc(u('notSignedIn')) + '</p>';
    h += '<hr style="border:0;border-top:1px solid var(--border);width:100%"><h3>' + esc(u('data')) + '</h3><p class="small muted">' + esc(u('dataDesc')) + '</p>';
    h += '<div class="row"><button class="btn" id="exp">' + esc(u('exportData')) + '</button><label class="btn" for="imp">' + esc(u('importData')) + '</label><input type="file" id="imp" accept="application/json" class="hide"><button class="btn danger" id="reset">' + esc(u('resetData')) + '</button></div>';
    h += '</div>';
    render(h);
    function sv() { saveSettings(); toast(u('savedToast')); }
    document.getElementById('sName').onchange = function (e) { settings.name = e.target.value.trim(); sv(); };
    document.getElementById('sDate').onchange = function (e) { settings.examDate = e.target.value; sv(); };
    document.getElementById('sGoal').onchange = function (e) { settings.goal = Math.max(5, Math.min(200, +e.target.value || 20)); sv(); };
    document.getElementById('sBi').onchange = function (e) { settings.bi = e.target.checked; sv(); applyChrome(); viewSettings(); };
    main.querySelectorAll('[data-sl]').forEach(function (b) { b.onclick = function () { settings.lang = b.dataset.sl; sv(); applyChrome(); viewSettings(); }; });
    main.querySelectorAll('[data-st]').forEach(function (b) { b.onclick = function () { settings.theme = b.dataset.st; sv(); applyChrome(); viewSettings(); }; });
    main.querySelectorAll('[data-se]').forEach(function (b) { b.onclick = function () { settings.explain = b.dataset.se; sv(); viewSettings(); }; });
    var sn = document.getElementById('syncNow');
    if (sn) sn.onclick = function () { sn.disabled = true; pullProgress().then(function () { toast(acct && acct.syncedAt ? u('synced') : u('syncFail')); viewSettings(); }); };
    var so = document.getElementById('signOut');
    if (so) so.onclick = function () {
      so.disabled = true;
      var finish = function () { signedOut(); location.hash = '#/'; route(); };
      pushProgress().then(function () { return api('logout', { method: 'POST' }); }).then(finish, finish);
    };
    document.getElementById('exp').onclick = function () {
      var blob = new Blob([JSON.stringify({ app: 'claude-cert-prep', v: 1, settings: settings, progress: prog })], { type: 'application/json' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'claude-cert-progress-' + todayKey() + '.json'; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    };
    document.getElementById('imp').onchange = function (e) {
      var f = e.target.files[0]; if (!f) return; var rd = new FileReader();
      rd.onload = function () { try { var d = JSON.parse(rd.result); if (d.app !== 'claude-cert-prep' || !d.progress) throw 0; prog = Object.assign({ q: {}, bm: {}, learned: {}, cards: {}, days: {}, mocks: [] }, d.progress); saveProg(); if (d.settings) { settings = Object.assign(settings, d.settings); saveSettings(); applyChrome(); } toast(u('imported')); viewSettings(); } catch (x) { toast(u('importFail')); } };
      rd.readAsText(f);
    };
    document.getElementById('reset').onclick = function () {
      if (!confirm(u('confirmReset'))) return;
      prog = { q: {}, bm: {}, learned: {}, cards: {}, days: {}, mocks: [] }; saveProg();
      Object.keys(localStorage).forEach(function (k) { if (k.indexOf('cc.mock.') === 0) localStorage.removeItem(k); });
      toast(u('savedToast'));
    };
  }

  // ---------- SIGN-IN GATE ----------
  function loadGsi() {
    if (window.google && google.accounts && google.accounts.id) return Promise.resolve();
    if (loadGsi.p) return loadGsi.p;
    loadGsi.p = new Promise(function (res, rej) {
      var sc = document.createElement('script'); sc.src = 'https://accounts.google.com/gsi/client'; sc.async = true;
      sc.onload = function () { (window.google && google.accounts) ? res() : rej(); }; sc.onerror = rej;
      document.head.appendChild(sc);
    });
    return loadGsi.p;
  }
  function viewGate() {
    var st = viewGate.st || (viewGate.st = { step: 'email', email: '', consent: false, err: '', info: '', until: 0, busy: false });
    current.rerender = viewGate;
    var h = '<div class="gate"><div class="card gate-card stack">';
    h += '<div class="logo big" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></div>';
    var G = cfg.mode === 'google' && cfg.googleClientId;
    h += '<h1>' + esc(u('gateTitle')) + '</h1><p class="t2">' + esc(u(G ? 'gateLeadGoogle' : cfg.mode === 'email' ? 'gateLeadEmail' : 'gateLead')) + '</p>';
    if (G) {
      h += '<div class="stack">';
      h += '<label class="switch small consent"><input type="checkbox" id="gC"' + (st.consent ? ' checked' : '') + '> <span>' + esc(u('consent')) + '</span></label>';
      if (st.err) h += '<p class="gate-err" role="alert">' + esc(st.err) + '</p>';
      h += st.busy ? '<p class="gate-info"><span class="spinner sm"></span> ' + esc(u('signingIn')) + '</p>' : '<div id="gBtn" class="gbtn"><span class="spinner sm"></span></div>';
      h += '<p class="tiny muted">' + esc(u('privacyGoogle')) + ' <a href="privacy/">' + esc(u('privacyLink')) + '</a></p></div>';
    } else if (st.step === 'email') {
      h += '<form id="gEmail" class="stack" novalidate><div class="field"><label for="gE">' + esc(u('email')) + '</label><input type="email" id="gE" autocomplete="email" inputmode="email" required placeholder="' + esc(u('emailPh')) + '" value="' + esc(st.email) + '"></div>';
      h += '<label class="switch small consent"><input type="checkbox" id="gC"' + (st.consent ? ' checked' : '') + '> <span>' + esc(u('consent')) + '</span></label>';
      if (st.err) h += '<p class="gate-err" role="alert">' + esc(st.err) + '</p>';
      h += '<button class="btn primary" type="submit"' + (st.busy ? ' disabled' : '') + '>' + (st.busy ? '<span class="spinner sm"></span>' : '') + esc(u(cfg.mode === 'email' ? 'continueBtn' : 'sendCode')) + '</button>';
      h += '<p class="tiny muted">' + esc(u('privacy')) + '</p></form>';
    } else {
      h += '<p class="gate-info">' + esc(u('codeSent', { e: st.email })) + '</p>';
      h += '<form id="gCode" class="stack" novalidate><div class="field"><label for="gK">' + esc(u('code')) + '</label><input type="text" id="gK" class="code-input" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]*" required></div>';
      if (st.err) h += '<p class="gate-err" role="alert">' + esc(st.err) + '</p>';
      h += '<button class="btn primary" type="submit"' + (st.busy ? ' disabled' : '') + '>' + (st.busy ? '<span class="spinner sm"></span>' : '') + esc(u('signIn')) + '</button>';
      var left = Math.max(0, Math.ceil((st.until - Date.now()) / 1000));
      h += '<div class="spread"><button type="button" class="btn ghost sm" id="gBack">' + esc(u('changeEmail')) + '</button><button type="button" class="btn ghost sm" id="gResend"' + (left ? ' disabled' : '') + '>' + esc(left ? u('resendIn', { n: left }) : u('resend')) + '</button></div></form>';
    }
    h += '</div></div>';
    render(h);
    function errText(j) {
      var e = j && j.error;
      return e === 'bad_email' ? u('errBadEmail') : e === 'wait' ? u('errWait') : e === 'too_many' ? u('errTooMany') : e === 'wrong_code' ? u('errWrong', { n: j.left }) : e === 'expired' ? u('errExpired') : u('errServer');
    }
    function start(email) {
      st.busy = true; st.err = ''; viewGate();
      return api('start', { method: 'POST', body: { email: email, consent: st.consent, lang: lang() } }).then(function (j) {
        st.busy = false;
        if (j.ok) { st.step = 'code'; st.until = Date.now() + 60000; tickResend(); }
        else st.err = errText(j);
        viewGate();
        var k = document.getElementById('gK'); if (k) k.focus();
      }, function () { st.busy = false; st.err = u('errServer'); viewGate(); });
    }
    function done(j) {
      acct = { token: j.token, email: j.email, marketing: !!j.marketing, syncedAt: 0 }; LS.set('cc.account', acct);
      viewGate.st = null; clearInterval(viewGate.ti);
      pullProgress().then(function () { toast(u('welcome')); route(); }, route);
    }
    function login(email) {
      st.busy = true; st.err = ''; viewGate();
      api('login', { method: 'POST', body: { email: email, consent: st.consent, lang: lang() } }).then(function (j) {
        st.busy = false;
        if (j.token) return done(j);
        if (j.error === 'code_required') { cfg.mode = 'code'; return start(email); }
        if (j.error === 'google_required') { location.reload(); return; }
        st.err = errText(j); viewGate();
      }, function () { st.busy = false; st.err = u('errServer'); viewGate(); });
    }
    function tickResend() { clearInterval(viewGate.ti); viewGate.ti = setInterval(function () { var b = document.getElementById('gResend'); if (!b) return clearInterval(viewGate.ti); var left = Math.max(0, Math.ceil((st.until - Date.now()) / 1000)); b.disabled = !!left; b.textContent = left ? u('resendIn', { n: left }) : u('resend'); if (!left) clearInterval(viewGate.ti); }, 1000); }
    if (G) {
      document.getElementById('gC').onchange = function (e) { st.consent = e.target.checked; };
      viewGate.onGoogle = function (r) {
        if (!r || !r.credential) return;
        st.busy = true; st.err = ''; viewGate();
        api('google', { method: 'POST', body: { credential: r.credential, consent: st.consent, lang: lang() }, timeout: 15000 }).then(function (j) {
          st.busy = false;
          if (j.token) return done(j);
          st.err = j.error === 'too_many' ? u('errTooMany') : u('errGoogle'); viewGate();
        }, function () { st.busy = false; st.err = u('errServer'); viewGate(); });
      };
      if (!st.busy) loadGsi().then(function () {
        if (viewGate.gInit !== cfg.googleClientId) {
          google.accounts.id.initialize({ client_id: cfg.googleClientId, callback: function (r) { if (viewGate.onGoogle) viewGate.onGoogle(r); }, ux_mode: 'popup', auto_select: false, cancel_on_tap_outside: true, use_fedcm_for_button: true });
          viewGate.gInit = cfg.googleClientId;
        }
        var el = document.getElementById('gBtn'); if (!el) return;
        el.innerHTML = '';
        var dark = settings.theme === 'dark' || (settings.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
        google.accounts.id.renderButton(el, { type: 'standard', theme: dark ? 'filled_blue' : 'outline', size: 'large', text: 'continue_with', shape: 'pill', logo_alignment: 'left', locale: lang() === 'en' ? 'en' : 'vi', width: Math.max(220, Math.min(380, el.clientWidth || 320)) });
      }, function () { if (!st.gErr) { st.gErr = true; st.err = u('errGoogleLoad'); viewGate(); } });
    }
    var fe = document.getElementById('gEmail');
    if (fe) {
      document.getElementById('gC').onchange = function (e) { st.consent = e.target.checked; };
      fe.onsubmit = function (ev) {
        ev.preventDefault();
        var email = document.getElementById('gE').value.trim().toLowerCase(); st.email = email;
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { st.err = u('errBadEmail'); return viewGate(); }
        if (cfg.mode === 'email') return login(email);
        start(email);
      };
      setTimeout(function () { var i = document.getElementById('gE'); if (i && !i.value) i.focus(); }, 30);
    }
    var fc = document.getElementById('gCode');
    if (fc) {
      document.getElementById('gBack').onclick = function () { st.step = 'email'; st.err = ''; viewGate(); };
      document.getElementById('gResend').onclick = function () { start(st.email); };
      var k = document.getElementById('gK');
      k.oninput = function () { k.value = k.value.replace(/\D/g, '').slice(0, 6); if (k.value.length === 6) fc.requestSubmit ? fc.requestSubmit() : fc.onsubmit(new Event('submit')); };
      fc.onsubmit = function (ev) {
        if (ev && ev.preventDefault) ev.preventDefault();
        var code = k.value.replace(/\D/g, ''); if (code.length !== 6 || st.busy) return;
        st.busy = true; st.err = '';
        var btn = fc.querySelector('button[type=submit]'); if (btn) btn.disabled = true;
        api('verify', { method: 'POST', body: { email: st.email, code: code } }).then(function (j) {
          st.busy = false;
          if (j.token) {
            acct = { token: j.token, email: j.email, marketing: !!j.marketing, syncedAt: 0 }; LS.set('cc.account', acct);
            viewGate.st = null; clearInterval(viewGate.ti);
            pullProgress().then(function () { toast(u('welcome')); route(); }, route);
          } else { st.err = errText(j); viewGate(); }
        }, function () { st.busy = false; st.err = u('errServer'); viewGate(); });
      };
    }
  }

  // ---------- boot ----------
  applyChrome();
  api('config', { timeout: 4000 }).then(function (c) { cfg.counter = !!c.counter; cfg.auth = !!c.auth; cfg.mode = c.mode || 'code'; cfg.googleClientId = c.googleClientId || ''; if (cfg.mode === 'google' && !cfg.googleClientId) cfg.mode = 'code'; }, function () {}).then(function () {
    loadRatings();
    if (cfg.counter) countVisit();
    if (cfg.auth && acct && acct.token) return pullProgress().then(route, route);
    route();
  });
  window.addEventListener('beforeunload', function () { if (pushTimer && acct && acct.token) { clearTimeout(pushTimer); try { fetch(API + '?a=progress', { method: 'PUT', keepalive: true, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + acct.token }, body: JSON.stringify({ progress: prog }) }); } catch (e) {} } });
})();
