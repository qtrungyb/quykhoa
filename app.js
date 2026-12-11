(function () {
  const AUTH_DOMAIN = "quykhoa.com";
  const DB_ACCOUNTS_PATH = "quy_khoa_kham_benh/accounts";
  const DB_USERS_PATH = "quy_khoa_kham_benh/users";
  const getActiveAccountUid = () => viewingUid || (currentUser ? currentUser.uid : "");
  const getTxPath = () => `${DB_ACCOUNTS_PATH}/${getActiveAccountUid()}/transactions`;
  const getPresetsPath = () => `${DB_ACCOUNTS_PATH}/${currentUser.uid}/presets`;
  const getPrefsPath = () => `${DB_ACCOUNTS_PATH}/${currentUser.uid}/prefs`;
  const getLockedMonthsPath = () => `${DB_ACCOUNTS_PATH}/${getActiveAccountUid()}/lockedMonths`;
  const MAX_RECEIPTS = 3;
  const ROLE_LABELS = {
    admin: "Admin",
    treasurer: "Thủ quỹ",
    member: "Thành viên"
  };

  const DEFAULT_PRESETS = {
    amounts: [50000, 100000, 200000, 500000, 1000000, 2000000],
    income: [
      "Đóng quỹ tháng",
      "Tiền thưởng / Bồi dưỡng",
      "Ủng hộ / Tài trợ",
      "Tồn chuyển sang",
      "Thu khác"
    ],
    expense: [
      "Liên hoan / Ăn uống",
      "Hiếu / Hỷ",
      "Thăm hỏi / Ốm đau",
      "Hoa quả / Lễ Tết",
      "Nước uống / Trà bánh",
      "Vật tư / Văn phòng",
      "Chi khác"
    ]
  };

  const TAB_TITLES = {
    overview: "TỔNG QUAN",
    income: "KHOẢN THU",
    expense: "KHOẢN CHI",
    more: "THÊM"
  };

  const THEME_META = {
    medical: { name: "Tối giản", c1: "#0f766e", c2: "#0d9488" },
    fintech: { name: "Hiện đại", c1: "#1e1b4b", c2: "#4338ca" },
    glass:   { name: "Nhẹ nhàng", c1: "#0284c7", c2: "#14b8a6" },
    ledger:  { name: "Cổ điển", c1: "#14532d", c2: "#166534" }
  };

  const CARD_THEMES = [
    { id: "auto",     name: "Theo phong cách chung", desc: "Tự khớp màu giao diện", c1: null, c2: null },
    { id: "emerald",  name: "Ngọc lục bảo",          desc: "Xanh ngọc sâu tươi mới", c1: "#065f46", c2: "#10b981" },
    { id: "ocean",    name: "Đại dương sâu",         desc: "Xanh navy chuyển lam",   c1: "#0f172a", c2: "#0284c7" },
    { id: "sunset",   name: "Hoàng hôn San hô",      desc: "Cam ấm rực rỡ",          c1: "#be123c", c2: "#f59e0b" },
    { id: "carbon",   name: "Carbon Đen Vàng",       desc: "Tối giản sang trọng",    c1: "#0f172a", c2: "#334155" },
    { id: "lavender", name: "Tím Oải hương",         desc: "Tím đậm ánh hồng",       c1: "#3b0764", c2: "#9333ea" },
    { id: "ruby",     name: "Đỏ Đô Sang trọng",      desc: "Đỏ rượu nổi bật",        c1: "#7f1d1d", c2: "#e11d48" },
    { id: "aurora",   name: "Cực quang",             desc: "Đa sắc xanh tím",        c1: "#0e7490", c2: "#7c3aed" }
  ];

  const PLUS_SVG = '<svg viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>';
  const MINUS_SVG = '<svg viewBox="0 0 24 24"><line x1="5" y1="12" x2="19" y2="12"/></svg>';
  const EYE_OPEN_SVG = '<svg viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
  const EYE_OFF_SVG  = '<svg viewBox="0 0 24 24"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';
  const RECEIPT_ICON_SVG = '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>';
  const EDIT_SVG = '<svg viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>';
  const TRASH_SVG = '<svg viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>';
  const LOCK_SVG = '<svg viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';
  let fb = null;
  let allTx = [];
  let allUsers = [];
  let loaded = false;
  let presets = cloneDefaultPresets();
  let unsubs = [];
  let usersUnsub = null;
  let txUnsub = null;
  let lockedUnsub = null;
  let lockedMonths = {};
  let viewingUid = null;
  // Trạng thái tài khoản
  let authMode = "login"; // "login" | "register"
  let currentUser = null;
  let currentProfile = null; // { uid, username, email, displayName, role }

  const pad2 = (n) => String(n).padStart(2, "0");
  const toIsoDate = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const currentMonthStr = () => {
    const d = new Date();
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}`;
  };

  let activeTab = "overview";
  let selectedMonth = currentMonthStr();
  let pickerYear = Number(selectedMonth.split("-")[0]);
  let galleryMonth = currentMonthStr();
  let imgReportMonth = currentMonthStr();
  let textReportMonth = currentMonthStr();
  let searchIn = "";
  let searchOut = "";
  let modalType = "income";
  let presetManageType = "income";
  let selectedCategory = "";
  let currentReceiptList = [];
  let lightboxImages = [];
  let lightboxIndex = 0;
  let profileAvatarDraft = "";
  let currentDetailTx = null;
  let pendingDeleteTx = null;
  let hideMoney = false;
  let isShowingBack = false;
  let flipTimer = null;
  let suppressClickUntil = 0;
  let lastCanvasBlob = null;
  let lastCanvasDataUrl = "";
  let currentTextReport = "";
  const animFrames = new WeakMap();
  let lastHeroVals = { balance: null, income: null, expense: null };
  const $ = (id) => document.getElementById(id);

  function cloneDefaultPresets() {
    return {
      amounts: [...DEFAULT_PRESETS.amounts],
      income: [...DEFAULT_PRESETS.income],
      expense: [...DEFAULT_PRESETS.expense]
    };
  }

  /* ===== PHÂN QUYỀN (ROLE) ===== */
  const getRole = () => (currentProfile && currentProfile.role) || "member";
  const isAdmin = () => getRole() === "admin";
  const canManage = () => ["admin", "treasurer"].includes(getRole());
  const isInspecting = () => Boolean(viewingUid && currentUser && viewingUid !== currentUser.uid);
  const canEditTx = () => canManage() && !isInspecting();
  const getViewingUser = () => (isInspecting() ? allUsers.find((u) => u.uid === viewingUid) : null);
  const isMonthLocked = (ym = selectedMonth) => Boolean(lockedMonths && lockedMonths[ym]);
  const canEditMonth = (ym = selectedMonth) => canEditTx() && !isMonthLocked(ym);
  /* ===== ĐỊNH DẠNG ===== */
  const fmtMoney = (n) => new Intl.NumberFormat("vi-VN").format(Math.round(n || 0)) + " ₫";
  const fmtSigned = (n) => (n > 0 ? "+" : n < 0 ? "-" : "") + fmtMoney(Math.abs(n));
  const showMoney = (n) => (hideMoney ? "•••••• ₫" : fmtMoney(n));
  const showSigned = (n) => (hideMoney ? "•••••• ₫" : fmtSigned(n));

  function fmtShortAmount(n) {
    if (n >= 1000000) {
      const m = n / 1000000;
      return (Number.isInteger(m) ? m : Number(m.toFixed(2))) + "tr";
    }
    if (n >= 1000) {
      const k = n / 1000;
      return (Number.isInteger(k) ? k : Number(k.toFixed(1))) + "k";
    }
    return n + "đ";
  }

  const fmtShortDate = (iso) => {
    if (!iso || iso.length < 10) return "";
    const [, m, d] = iso.split("-");
    return `${d}/${m}`;
  };

  function fmtFullDate(iso) {
    if (!iso || iso.length < 10) return "Không rõ";
    const [y, m, d] = iso.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    const days = ["Chủ nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];
    return `${days[dt.getDay()]}, ${pad2(d)}/${pad2(m)}/${y}`;
  }

  function formatDayHeading(iso) {
    if (!iso || iso.length < 10) return "Không rõ ngày";
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    if (iso === toIsoDate(today)) return "Hôm nay";
    if (iso === toIsoDate(yesterday)) return "Hôm qua";

    const [y, m, d] = iso.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    const days = ["CN", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];
    return `${days[dt.getDay()]}, ${pad2(d)}/${pad2(m)}`;
  }

  function stepMonthString(ym, delta) {
    const [y, m] = ym.split("-").map(Number);
    const d = new Date(y, m - 1 + delta, 1);
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}`;
  }
  function getNameInitial(name) {
    const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
    const lastWord = parts.length ? parts[parts.length - 1] : "A";
    return lastWord.charAt(0).toUpperCase();
  }

  function renderAvatarEl(el, name, avatarUrl) {
    if (!el) return;
    if (avatarUrl) {
      el.innerHTML = `<img src="${avatarUrl}" alt="Avatar" />`;
    } else {
      el.textContent = getNameInitial(name);
    }
  }
  const esc = (str) =>
    String(str || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function parseDigits(val) {
    return Number(String(val || "").replace(/[^\d]/g, "")) || 0;
  }
  /* ===== ĐỌC DANH SÁCH ẢNH HÓA ĐƠN (TƯƠNG THÍCH DỮ LIỆU CŨ & MỚI) ===== */
  function getTxReceipts(tx) {
    if (!tx) return [];
    if (Array.isArray(tx.receipts)) return tx.receipts.filter(Boolean);
    if (tx.receipt) return [tx.receipt];
    return [];
  }

  /* ===== TÍNH NHẨM TRỰC TIẾP TRONG Ô SỐ TIỀN ===== */
  const CALC_OP_REGEX = /[+\-−*×/÷xX]/;

  function hasMathOperator(str) {
    return CALC_OP_REGEX.test(String(str || ""));
  }

  function evaluateAmountExpr(raw) {
    const cleaned = String(raw || "")
      .replace(/\./g, "")
      .replace(/\s+/g, "")
      .replace(/[×xX]/g, "*")
      .replace(/÷/g, "/")
      .replace(/−/g, "-");

    const tokens = cleaned.match(/\d+|[+\-*/]/g);
    if (!tokens || !tokens.length) return null;

    // Bỏ phép tính còn dang dở ở cuối khi đang gõ
    const expr = [...tokens];
    while (expr.length && /^[+\-*/]$/.test(expr[expr.length - 1])) expr.pop();
    if (!expr.length || /^[+\-*/]$/.test(expr[0])) return null;

    // Bước 1: nhân / chia trước
    const stack = [Number(expr[0])];
    for (let i = 1; i < expr.length; i += 2) {
      const op = expr[i];
      const next = Number(expr[i + 1]);
      if (!Number.isFinite(next)) return null;
      if (op === "*") {
        stack[stack.length - 1] *= next;
      } else if (op === "/") {
        if (next === 0) return null;
        stack[stack.length - 1] /= next;
      } else {
        stack.push(op, next);
      }
    }

    // Bước 2: cộng / trừ
    let res = stack[0];
    for (let i = 1; i < stack.length; i += 2) {
      res = stack[i] === "+" ? res + stack[i + 1] : res - stack[i + 1];
    }
    if (!Number.isFinite(res)) return null;
    return Math.round(res);
  }

  function formatAmountExpr(raw) {
    const cleaned = String(raw || "")
      .replace(/\./g, "")
      .replace(/[×xX*]/g, "×")
      .replace(/[/÷]/g, "÷")
      .replace(/[-−]/g, "−")
      .replace(/[^\d+−×÷]/g, "");

    const tokens = cleaned.match(/\d+|[+−×÷]/g);
    if (!tokens) return "";

    const norm = [];
    for (const tk of tokens) {
      const isOp = /^[+−×÷]$/.test(tk);
      if (isOp) {
        if (!norm.length) continue;
        if (/^[+−×÷]$/.test(norm[norm.length - 1])) {
          norm[norm.length - 1] = tk; // Đổi phép tính cuối nếu bấm liên tiếp
        } else {
          norm.push(tk);
        }
      } else {
        norm.push(new Intl.NumberFormat("vi-VN").format(Number(tk)));
      }
    }

    let out = "";
    norm.forEach((tk, idx) => {
      if (idx === 0) out += tk;
      else if (/^[+−×÷]$/.test(tk)) out += ` ${tk}`;
      else out += ` ${tk}`;
    });
    return out;
  }

  function updateCalcPreview() {
    const preview = $("calcPreview");
    if (!preview) return;
    const raw = $("txAmount").value;
    if (!hasMathOperator(raw)) {
      preview.classList.add("hidden");
      return;
    }
    const val = evaluateAmountExpr(raw);
    if (val === null) {
      preview.textContent = "Phép tính lỗi";
      preview.classList.remove("hidden");
    } else if (val < 0) {
      preview.textContent = "Kết quả âm";
      preview.classList.remove("hidden");
    } else {
      preview.textContent = `= ${fmtMoney(val)}`;
      preview.classList.remove("hidden");
    }
  }

  function commitAmountCalc(silent = false) {
    const inp = $("txAmount");
    const raw = inp.value;
    if (!hasMathOperator(raw)) {
      updateCalcPreview();
      return true;
    }
    const val = evaluateAmountExpr(raw);
    if (val === null || val <= 0) {
      if (!silent) showToast("Phép tính không hợp lệ hoặc ≤ 0");
      return false;
    }
    inp.value = new Intl.NumberFormat("vi-VN").format(val);
    updateCalcPreview();
    syncAmountChips();
    return true;
  }

  function insertCalcOp(op) {
    const inp = $("txAmount");
    const cur = inp.value.trim();
    if (!cur) {
      inp.focus();
      return;
    }
    inp.value = formatAmountExpr(cur + op);
    updateCalcPreview();
    syncAmountChips();
    inp.focus();
  }
  /* ===== HIỆU ỨNG SỐ NHẢY MƯỢT ===== */
  function cancelNumberAnim(el) {
    if (!el) return;
    const rafId = animFrames.get(el);
    if (rafId) {
      cancelAnimationFrame(rafId);
      animFrames.delete(el);
    }
  }

  function animateNumber(el, fromVal, toVal, formatter, duration = 280) {
    if (!el) return;
    cancelNumberAnim(el);
    if (hideMoney || fromVal === null || fromVal === toVal) {
      el.textContent = formatter(toVal);
      return;
    }
    const startTime = performance.now();
    const diff = toVal - fromVal;

    const tick = (now) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3); // Ease-out mượt
      const current = Math.round(fromVal + diff * eased);
      el.textContent = formatter(current);
      if (progress < 1) {
        animFrames.set(el, requestAnimationFrame(tick));
      } else {
        el.textContent = formatter(toVal);
        animFrames.delete(el);
      }
    };
    animFrames.set(el, requestAnimationFrame(tick));
  }
  function showToast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove("show"), 2500);
  }

  /* ===== XÁC THỰC FIREBASE AUTH (TỰ GHÉP @quykhoa.com) ===== */
  function normalizeAuthEmail(raw) {
    const clean = String(raw || "").trim().toLowerCase();
    if (!clean) return "";
    return clean.includes("@") ? clean : `${clean}@${AUTH_DOMAIN}`;
  }

  function extractShortUsername(email) {
    const s = String(email || "").toLowerCase();
    return s.endsWith(`@${AUTH_DOMAIN}`) ? s.slice(0, -(AUTH_DOMAIN.length + 1)) : s;
  }

  function translateAuthError(code) {
    switch (code) {
      case "auth/invalid-credential":
      case "auth/wrong-password":
      case "auth/user-not-found":
        return "Sai tên đăng nhập hoặc mật khẩu.";
      case "auth/email-already-in-use":
        return "Tên đăng nhập này đã được đăng ký.";
      case "auth/weak-password":
        return "Mật khẩu cần tối thiểu 6 ký tự.";
      case "auth/invalid-email":
        return "Tên đăng nhập chứa ký tự không hợp lệ.";
      case "auth/operation-not-allowed":
        return "Chưa bật Email/Password trong Firebase Authentication.";
      case "auth/network-request-failed":
        return "Lỗi kết nối mạng. Vui lòng thử lại.";
      case "auth/too-many-requests":
        return "Thử sai quá nhiều lần. Vui lòng đợi lát rồi thử lại.";
      default:
        return "Không thể xác thực tài khoản. Vui lòng thử lại.";
    }
  }

  function setAuthMode(mode) {
    authMode = mode;
    const isReg = mode === "register";
    $("authSwitchText").textContent = isReg ? "Đã có tài khoản?" : "Chưa có tài khoản?";
    $("btnToggleAuthMode").textContent = isReg ? "Đăng nhập" : "Đăng ký";
    $("authNameField").classList.toggle("hidden", !isReg);
    $("authConfirmField").classList.toggle("hidden", !isReg);
    $("authDisplayName").required = isReg;
    $("authPasswordConfirm").required = isReg;
    $("btnAuthSubmit").textContent = isReg ? "Tạo tài khoản" : "Đăng nhập";
    $("authPassword").autocomplete = isReg ? "new-password" : "current-password";
    hideAuthError();
  }

  function showAuthError(msg) {
    $("authError").textContent = msg;
    $("authError").classList.remove("hidden");
  }

  function hideAuthError() {
    $("authError").classList.add("hidden");
    $("authError").textContent = "";
  }

  async function ensureUserProfile(user, explicitName = "") {
    const userRef = fb.ref(fb.db, `${DB_USERS_PATH}/${user.uid}`);
    const snap = await fb.get(userRef);
    if (snap.exists()) {
      return { uid: user.uid, ...snap.val() };
    }

    const username = extractShortUsername(user.email);
    const displayName = (explicitName || user.displayName || username).trim();
    const profile = {
      username,
      email: user.email || `${username}@${AUTH_DOMAIN}`,
      displayName,
      role: "treasurer",
      createdAt: Date.now()
    };
    await fb.set(userRef, profile);
    return { uid: user.uid, ...profile };
  }

  async function handleAuthSubmit(e) {
    e.preventDefault();
    if (!fb) return showAuthError("Chưa kết nối được Firebase.");
    hideAuthError();

    const rawUser = $("authUsername").value.trim();
    const password = $("authPassword").value;
    const email = normalizeAuthEmail(rawUser);

    if (!rawUser || /\s/.test(rawUser)) {
      return showAuthError("Tên đăng nhập không được chứa khoảng trắng.");
    }
    if (password.length < 6) {
      return showAuthError("Mật khẩu cần tối thiểu 6 ký tự.");
    }

    const btn = $("btnAuthSubmit");
    btn.disabled = true;
    btn.textContent = authMode === "register" ? "Đang tạo tài khoản..." : "Đang đăng nhập...";

    try {
      if (authMode === "register") {
        const displayName = $("authDisplayName").value.trim();
        const confirmPw = $("authPasswordConfirm").value;
        if (!displayName) {
          showAuthError("Vui lòng nhập họ và tên.");
          return;
        }
        if (password !== confirmPw) {
          showAuthError("Mật khẩu nhập lại chưa khớp.");
          return;
        }
        const cred = await fb.createUserWithEmailAndPassword(fb.auth, email, password);
        try {
          await fb.updateProfile(cred.user, { displayName });
        } catch {}
        const profile = await ensureUserProfile(cred.user, displayName);
        showToast(profile.role === "admin" ? "Đã tạo tài khoản Admin đầu tiên" : "Đăng ký thành công");
      } else {
        await fb.signInWithEmailAndPassword(fb.auth, email, password);
        showToast("Đăng nhập thành công");
      }
      $("authPassword").value = "";
      $("authPasswordConfirm").value = "";
    } catch (err) {
      console.error(err);
      showAuthError(translateAuthError(err && err.code));
    } finally {
      btn.disabled = false;
      btn.textContent = authMode === "register" ? "Tạo tài khoản" : "Đăng nhập";
    }
  }

  function detachDataListeners() {
    if (usersUnsub) {
      try { usersUnsub(); } catch {}
      usersUnsub = null;
    }
	if (txUnsub) {
      try { txUnsub(); } catch {}
      txUnsub = null;
    }
	if (lockedUnsub) {
      try { lockedUnsub(); } catch {}
      lockedUnsub = null;
    }
	while (unsubs.length) {
      const fn = unsubs.pop();
      try { fn(); } catch {}
    }
  }

  function applyRolePermissionsUI() {
    const role = getRole();
    const prof = currentProfile || {};
    const displayName = prof.displayName || prof.username || "Người dùng";

    renderAvatarEl($("accountAvatar"), displayName, prof.avatar);
    renderAvatarEl($("headerAvatar"), displayName, prof.avatar);
    $("accountName").textContent = displayName;
    $("accountUsername").textContent = prof.username ? `@${prof.username}` : (prof.email || "");

    const badge = $("accountRoleBadge");
    badge.textContent = ROLE_LABELS[role] || "Thành viên";
    badge.className = `role-badge role-${role}`;

    $("adminBlock").classList.toggle("hidden", !isAdmin());
    $("btnOpenPresetsModal").classList.toggle("hidden", !canManage());
    $("reportBlock").classList.toggle("hidden", !canManage());
	$("btnHeroReport").classList.toggle("hidden", !canManage());
    updateFabForTab();
  }
  function syncAdminUsersListener() {
    if (!fb || !currentUser || !isAdmin()) {
      if (usersUnsub) {
        try { usersUnsub(); } catch {}
        usersUnsub = null;
      }
      allUsers = [];
      return;
    }
    if (usersUnsub) return;

    usersUnsub = fb.onValue(fb.ref(fb.db, DB_USERS_PATH), (snap) => {
      const raw = snap.val() || {};
      allUsers = Object.entries(raw)
        .map(([uid, val]) => ({ uid, ...val }))
        .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
      $("usersCountMeta").textContent = `${allUsers.length} tài khoản đã đăng ký`;
      const treasurers = allUsers.filter((u) => u.role === "treasurer");
      if ($("inspectCountMeta")) {
        $("inspectCountMeta").textContent = treasurers.length
          ? `${treasurers.length} tài khoản Thủ quỹ`
          : "Chưa có tài khoản Thủ quỹ nào";
      }
      if ($("usersModal").classList.contains("open")) renderUsersList();
      if ($("inspectModal") && $("inspectModal").classList.contains("open")) renderInspectList();
      if (typeof updateInspectUI === "function") updateInspectUI();
    });
  }
  async function onSignedIn(user) {
    $("authSplash").classList.add("hidden");
	currentUser = user;
    $("authScreen").classList.add("hidden");
    $("appRoot").classList.remove("hidden");

    try {
      currentProfile = await ensureUserProfile(user);
    } catch (err) {
      console.error(err);
      currentProfile = {
        uid: user.uid,
        username: extractShortUsername(user.email),
        email: user.email,
        displayName: user.displayName || extractShortUsername(user.email),
        role: "member"
      };
    }

    applyRolePermissionsUI();
    detachDataListeners();
	viewingUid = null;
	lockedMonths = {};
    updateLockUI();
    updateInspectUI();
	allTx = [];
    presets = cloneDefaultPresets();
    loaded = false;
	lastHeroVals = { balance: null, income: null, expense: null };
    // Lắng nghe quyền của chính mình (cập nhật realtime nếu Admin đổi quyền)
    unsubs.push(
      fb.onValue(fb.ref(fb.db, `${DB_USERS_PATH}/${user.uid}`), (snap) => {
        if (snap.exists()) {
          currentProfile = { uid: user.uid, ...snap.val() };
          if (!isAdmin() && viewingUid) stopInspecting(false);
		  applyRolePermissionsUI();
		  syncAdminUsersListener();
          render();
        }
      })
    );

    syncAdminUsersListener();
    // Lắng nghe giao dịch theo tài khoản đang xem
    attachTxListener();

    // Lắng nghe gợi ý hạng mục & mức tiền
    unsubs.push(
      fb.onValue(fb.ref(fb.db, getPresetsPath()), (snap) => {
        presets = normalizePresets(snap.val());
        renderFormPresets();
        if ($("presetsModal").classList.contains("open")) renderManagePresets();
        render();
      })
    );
	// Lắng nghe giao diện & phong cách riêng của tài khoản đang đăng nhập
    unsubs.push(
      fb.onValue(fb.ref(fb.db, getPrefsPath()), (snap) => {
        const p = snap.val() || {};
        applyTheme(p.theme || "medical", false);
        applyCardTheme(p.card || "auto", false);
        applyMode(p.mode || "light", false);
      })
    );
  }

  function onSignedOut() {
    detachDataListeners();
    currentUser = null;
    currentProfile = null;
    allTx = [];
    allUsers = [];
    loaded = false;
	viewingUid = null;
	lockedMonths = {};
	updateLockUI();
    updateInspectUI();
	lastHeroVals = { balance: null, income: null, expense: null };
    closeAllModals();
    localStorage.removeItem("qk_theme");
    localStorage.removeItem("qk_card_theme");
    localStorage.removeItem("qk_mode");
    localStorage.removeItem("qk_hide");
    hideMoney = false;
    $("btnToggleEye").innerHTML = EYE_OPEN_SVG;
    applyTheme("medical", false);
    applyCardTheme("auto", false);
    applyMode("light", false);
	$("appRoot").classList.add("hidden");
    $("authSplash").classList.add("hidden");
	$("authScreen").classList.remove("hidden");
  }
  function closeAvatarMenu() {
    const dd = $("avatarDropdown");
    const btn = $("headerAvatar");
    if (!dd || !btn) return;
    dd.classList.remove("open");
    dd.setAttribute("aria-hidden", "true");
    btn.setAttribute("aria-expanded", "false");
  }

  function toggleAvatarMenu() {
    const dd = $("avatarDropdown");
    const btn = $("headerAvatar");
    if (!dd || !btn) return;
    const isOpen = dd.classList.toggle("open");
    dd.setAttribute("aria-hidden", String(!isOpen));
    btn.setAttribute("aria-expanded", String(isOpen));
  }
  function closeAllModals() {
    document.querySelectorAll(".modal-backdrop.open").forEach((m) => {
      m.classList.remove("open");
      m.setAttribute("aria-hidden", "true");
    });
	closeAvatarMenu();
    closeLightbox();
  }

  /* ===== QUẢN LÝ PHÂN QUYỀN TÀI KHOẢN (ADMIN) ===== */
  function renderUsersList() {
    if (!allUsers.length) {
      $("usersList").innerHTML = '<div class="empty-state">Chưa có tài khoản nào</div>';
      return;
    }

    const adminCount = allUsers.filter((u) => u.role === "admin").length;

    $("usersList").innerHTML = allUsers
      .map((u) => {
        const isSelf = currentUser && u.uid === currentUser.uid;
        const lockSelfDemote = isSelf && u.role === "admin" && adminCount <= 1;
        return `
          <div class="user-row">
            <div class="user-row-info">
              <strong>${esc(u.displayName || u.username)}${isSelf ? " (Bạn)" : ""}</strong>
              <small>${esc(u.username || extractShortUsername(u.email))} · ${esc(ROLE_LABELS[u.role] || "Thành viên")}</small>
            </div>
            <select class="role-select" data-user-role="${esc(u.uid)}" ${lockSelfDemote ? "disabled title='Cần ít nhất 1 Admin'" : ""}>
              <option value="admin" ${u.role === "admin" ? "selected" : ""}>Admin</option>
              <option value="treasurer" ${u.role === "treasurer" ? "selected" : ""}>Thủ quỹ</option>
              <option value="member" ${u.role === "member" ? "selected" : ""}>Thành viên</option>
            </select>
          </div>
        `;
      })
      .join("");
  }
  /* ===== ADMIN XEM SỔ THU / CHI CỦA THỦ QUỸ ===== */
  function attachTxListener() {
    if (txUnsub) {
      try { txUnsub(); } catch {}
      txUnsub = null;
    }
    if (!fb || !currentUser) return;
	if (lockedUnsub) {
      try { lockedUnsub(); } catch {}
      lockedUnsub = null;
    }
    lockedMonths = {};
    lockedUnsub = fb.onValue(fb.ref(fb.db, getLockedMonthsPath()), (snap) => {
      lockedMonths = snap.val() || {};
      updateLockUI();
      if ($("monthPickerModal").classList.contains("open")) renderMonthPicker();
      if (loaded) render();
    });
    allTx = [];
    loaded = false;
    txUnsub = fb.onValue(
      fb.ref(fb.db, getTxPath()),
      (snap) => {
        const raw = snap.val() || {};
        allTx = Object.entries(raw).map(([id, val]) => ({ id, ...val }));
        loaded = true;
        render();
      },
      (err) => {
        console.error(err);
        showToast("Mất kết nối dữ liệu Firebase");
      }
    );
  }
  /* ===== KHÓA / MỞ KHÓA SỔ THÁNG ===== */
  function updateLockUI() {
    const locked = isMonthLocked(selectedMonth);
    const [y, m] = selectedMonth.split("-");
    const labelMonth = `T${Number(m)}/${y}`;

    if ($("monthLockIco")) {
      $("monthLockIco").classList.toggle("hidden", !locked);
    }
    if ($("lockedBanner")) {
      $("lockedBanner").classList.toggle("hidden", !locked || activeTab === "more");
      $("lockedBannerText").textContent = `Tháng ${Number(m)}/${y} đã khóa sổ (chỉ xem)`;
    }
    if ($("btnUnlockBanner")) {
      $("btnUnlockBanner").classList.toggle("hidden", !canEditTx());
    }
    if ($("btnToggleLockMenu")) {
      $("btnToggleLockMenu").classList.toggle("hidden", !canEditTx());
      $("lockMenuTitle").textContent = locked ? `Mở khóa sổ ${labelMonth}` : `Khóa sổ tháng ${labelMonth}`;
      $("lockMenuMeta").textContent = locked
        ? "Đang khóa — bấm để mở khóa chỉnh sửa lại"
        : "Chống sửa/xóa nhầm tháng đã chốt báo cáo";
    }
    updateFabForTab();
  }

  async function toggleMonthLock(ym = selectedMonth) {
    if (!fb || !canEditTx()) return showToast("Bạn không có quyền khóa sổ");
    const locked = isMonthLocked(ym);
    const [y, m] = ym.split("-");
    try {
      const ref = fb.ref(fb.db, `${getLockedMonthsPath()}/${ym}`);
      if (locked) {
        await fb.remove(ref);
        showToast(`Đã mở khóa sổ Tháng ${Number(m)}/${y}`);
      } else {
        await fb.set(ref, true);
        closeAllSwipes();
        showToast(`Đã khóa sổ Tháng ${Number(m)}/${y}`);
      }
    } catch (err) {
      console.error(err);
      showToast("Không thể thay đổi trạng thái khóa sổ");
    }
  }
  function updateInspectUI() {
    const banner = $("inspectBanner");
    if (!banner) return;
    if (isInspecting()) {
      const target = getViewingUser();
      const name = target ? (target.displayName || target.username) : "Thủ quỹ";
      $("inspectTargetName").textContent = name;
      banner.classList.remove("hidden");
    } else {
      banner.classList.add("hidden");
    }
    updateFabForTab();
  }

  function startInspecting(uid) {
    if (!isAdmin() || !uid) return;
    viewingUid = uid;
    closeAllSwipes();
    closeInspectModal();
    updateInspectUI();
    attachTxListener();
    switchTab("overview");
    const target = getViewingUser();
    showToast(`Đang xem sổ của ${target ? (target.displayName || target.username) : "Thủ quỹ"}`);
  }

  function stopInspecting(notify = true) {
    if (!viewingUid) return;
    viewingUid = null;
    closeAllSwipes();
    updateInspectUI();
    attachTxListener();
    if (notify) showToast("Đã quay lại sổ quỹ của bạn");
  }

  function openInspectModal() {
    if (!isAdmin()) return;
    renderInspectList();
    $("inspectModal").classList.add("open");
    $("inspectModal").setAttribute("aria-hidden", "false");
  }

  function closeInspectModal() {
    $("inspectModal").classList.remove("open");
    $("inspectModal").setAttribute("aria-hidden", "true");
  }

  function renderInspectList() {
    const treasurers = allUsers.filter((u) => u.role === "treasurer");
    if (!treasurers.length) {
      $("inspectList").innerHTML = `
        <div class="empty-state">
          <div class="empty-title">Chưa có tài khoản Thủ quỹ</div>
          <div class="empty-sub">Vào mục Quản lý phân quyền tài khoản để cấp quyền Thủ quỹ cho thành viên</div>
        </div>
      `;
      return;
    }

    const backRow = isInspecting()
      ? `<button type="button" class="inspect-user-btn" data-inspect-uid="__self__">
           <div class="inspect-avatar">↩</div>
           <div class="user-row-info">
             <strong>Quay lại sổ quỹ của tôi</strong>
             <small>Thoát chế độ xem Thủ quỹ</small>
           </div>
         </button>`
      : "";

    const rows = treasurers
      .map((u) => {
        const name = u.displayName || u.username || "Thủ quỹ";
        const avatarHtml = u.avatar
          ? `<img src="${u.avatar}" alt="${esc(name)}" />`
          : esc(getNameInitial(name));
        const active = viewingUid === u.uid;
        return `
          <button type="button" class="inspect-user-btn ${active ? "active" : ""}" data-inspect-uid="${esc(u.uid)}">
            <div class="inspect-avatar">${avatarHtml}</div>
            <div class="user-row-info">
              <strong>${esc(name)}</strong>
              <small>@${esc(u.username || extractShortUsername(u.email))}</small>
            </div>
            <span class="role-badge role-treasurer">${active ? "Đang xem" : "Xem sổ ›"}</span>
          </button>
        `;
      })
      .join("");

    $("inspectList").innerHTML = backRow + rows;
  }
  async function updateUserRole(uid, newRole) {
    if (!isAdmin() || !fb) return;
    if (!["admin", "treasurer", "member"].includes(newRole)) return;

    const adminCount = allUsers.filter((u) => u.role === "admin").length;
    const target = allUsers.find((u) => u.uid === uid);
    if (target && target.role === "admin" && newRole !== "admin" && adminCount <= 1) {
      showToast("Phải giữ lại ít nhất 1 Admin");
      renderUsersList();
      return;
    }

    try {
      await fb.update(fb.ref(fb.db, `${DB_USERS_PATH}/${uid}`), { role: newRole });
      showToast(`Đã đổi quyền thành ${ROLE_LABELS[newRole]}`);
    } catch (err) {
      console.error(err);
      showToast("Không thể cập nhật quyền");
    }
  }

  /* ===== GIAO DIỆN, CHỦ ĐỀ THẺ, DARK MODE & ẨN SỐ TIỀN ===== */
  function saveUserPrefsToFirebase(partial) {
    if (!fb || !currentUser) return;
    fb.update(fb.ref(fb.db, getPrefsPath()), partial).catch((err) => {
      console.error("Lỗi lưu giao diện lên Firebase:", err);
    });
  }

  function updateMetaThemeColor() {
    const meta = $("metaThemeColor");
    if (!meta) return;
    const mode = document.documentElement.getAttribute("data-mode");
    if (mode === "dark") {
      meta.setAttribute("content", "#0b1115");
      return;
    }
    const theme = document.documentElement.getAttribute("data-theme") || "medical";
    const lightBg = {
      medical: "#f4f7f7",
      fintech: "#f5f6fa",
      glass: "#e0f2fe",
      ledger: "#f7f3eb"
    };
    meta.setAttribute("content", lightBg[theme] || "#f4f7f7");
  }

  function loadPrefs() {
    applyTheme(localStorage.getItem("qk_theme") || "medical", false);
    applyCardTheme(localStorage.getItem("qk_card_theme") || "auto", false);
    applyMode(localStorage.getItem("qk_mode") || "light", false);
    hideMoney = localStorage.getItem("qk_hide") === "1";
    $("btnToggleEye").innerHTML = hideMoney ? EYE_OFF_SVG : EYE_OPEN_SVG;
  }

  function applyTheme(theme, save = true) {
    const valid = THEME_META[theme] ? theme : "medical";
    document.documentElement.setAttribute("data-theme", valid);
    localStorage.setItem("qk_theme", valid);
    $("currentThemeName").textContent = THEME_META[valid].name;
    document.querySelectorAll("[data-theme-pick]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.themePick === valid);
    });
    renderCardThemeGrid();
    updateMetaThemeColor();
    if (save) saveUserPrefsToFirebase({ theme: valid });
  }

  function applyCardTheme(cardId, save = true) {
    const found = CARD_THEMES.find((c) => c.id === cardId) || CARD_THEMES[0];
    document.documentElement.setAttribute("data-card", found.id);
    localStorage.setItem("qk_card_theme", found.id);
    $("currentCardThemeName").textContent = found.name;
    renderCardThemeGrid();
    if (save) saveUserPrefsToFirebase({ card: found.id });
  }

  function getActiveCardGradientColors() {
    const cardId = document.documentElement.getAttribute("data-card") || "auto";
    const found = CARD_THEMES.find((c) => c.id === cardId);
    if (found && found.c1 && found.c2) return { c1: found.c1, c2: found.c2 };
    const theme = document.documentElement.getAttribute("data-theme") || "medical";
    const pal = THEME_META[theme] || THEME_META.medical;
    return { c1: pal.c1, c2: pal.c2 };
  }

  function renderCardThemeGrid() {
    const curCard = document.documentElement.getAttribute("data-card") || "auto";
    const curAppTheme = THEME_META[document.documentElement.getAttribute("data-theme") || "medical"] || THEME_META.medical;
    $("cardThemeGrid").innerHTML = CARD_THEMES.map((c) => {
      const c1 = c.c1 || curAppTheme.c1;
      const c2 = c.c2 || curAppTheme.c2;
      return `
        <button type="button" class="card-pick ${curCard === c.id ? "active" : ""}" data-card-pick="${c.id}">
          <div class="card-swatch" style="background:linear-gradient(135deg, ${c1}, ${c2})">
            <span>QUỸ KHOA</span>
            <div class="card-swatch-line"></div>
          </div>
          <strong>${esc(c.name)}</strong>
          <small>${esc(c.desc)}</small>
        </button>
      `;
    }).join("");
  }

  function applyMode(mode, save = true) {
    const valid = mode === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-mode", valid);
    localStorage.setItem("qk_mode", valid);
    $("darkToggle").checked = valid === "dark";
    updateMetaThemeColor();
    if (save) saveUserPrefsToFirebase({ mode: valid });
  }

  function setHideMoney(val) {
    hideMoney = Boolean(val);
    localStorage.setItem("qk_hide", hideMoney ? "1" : "0");
    $("btnToggleEye").innerHTML = hideMoney ? EYE_OFF_SVG : EYE_OPEN_SVG;
    render();
  }

  /* ===== LẬT THẺ SẮC NÉT ===== */
  function flipHeroCard(toBack) {
    if (toBack === isShowingBack) return;
    const scene = $("heroScene");
    const flipper = $("heroFlipper");
    clearTimeout(flipTimer);

    if (toBack) {
      scene.classList.remove("show-back");
      flipper.classList.add("no-anim");
      flipper.classList.remove("flipped");
      scene.classList.add("is-flipping");
      void flipper.offsetWidth;

      flipper.classList.remove("no-anim");
      flipper.classList.add("flipped");
      isShowingBack = true;

      flipTimer = setTimeout(() => {
        scene.classList.add("show-back");
        scene.classList.remove("is-flipping");
        flipper.classList.remove("flipped");
      }, 470);
    } else {
      flipper.classList.add("no-anim", "flipped");
      scene.classList.remove("show-back");
      scene.classList.add("is-flipping");
      void flipper.offsetWidth;

      flipper.classList.remove("no-anim", "flipped");
      isShowingBack = false;

      flipTimer = setTimeout(() => {
        scene.classList.remove("is-flipping");
      }, 470);
    }
  }

  /* ===== CHUYỂN TAB, TIÊU ĐỀ VIẾT HOA & FAB ===== */
  function updateFabForTab() {
    const fab = $("fabAdd");
    fab.classList.remove("hidden", "fab-in", "fab-out");
    if (activeTab === "more" || !canEditMonth(selectedMonth)) {
      fab.classList.add("hidden");
    } else if (activeTab === "expense") {
      fab.classList.add("fab-out");
      fab.innerHTML = MINUS_SVG;
      fab.setAttribute("aria-label", "Thêm khoản chi");
      fab.title = "Thêm khoản chi";
    } else if (activeTab === "income") {
      fab.classList.add("fab-in");
      fab.innerHTML = PLUS_SVG;
      fab.setAttribute("aria-label", "Thêm khoản thu");
      fab.title = "Thêm khoản thu";
    } else {
      fab.innerHTML = PLUS_SVG;
      fab.setAttribute("aria-label", "Thêm giao dịch");
      fab.title = "Thêm giao dịch";
    }
  }

  function switchTab(tab) {
    activeTab = tab;
    closeAllSwipes();
	showDock();
	closeAvatarMenu();
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
    $(`tab-${tab}`).classList.add("active");

    $("pageTitle").textContent = TAB_TITLES[tab] || "TỔNG QUAN";
	$("topbar").setAttribute("data-tab", tab);
    $("monthBar").classList.toggle("hidden", tab === "more");
	$("avatarMenuWrap").classList.toggle("hidden", tab !== "overview");
    updateLockUI();
	updateFabForTab();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function shiftMonth(delta, animateSwipe = false) {
    selectedMonth = stepMonthString(selectedMonth, delta);
    if (animateSwipe) {
      const scene = $("heroScene");
      const cls = delta > 0 ? "swipe-left" : "swipe-right";
      scene.classList.remove("swipe-left", "swipe-right");
      void scene.offsetWidth;
      scene.classList.add(cls);
    }
    render();
  }
  /* ===== HỘP THOẠI CHỌN THÁNG / NĂM ===== */
  function openMonthPickerModal() {
    pickerYear = Number(selectedMonth.split("-")[0]) || new Date().getFullYear();
    renderMonthPicker();
    $("monthPickerModal").classList.add("open");
    $("monthPickerModal").setAttribute("aria-hidden", "false");
  }

  function closeMonthPickerModal() {
    $("monthPickerModal").classList.remove("open");
    $("monthPickerModal").setAttribute("aria-hidden", "true");
  }

  function renderMonthPicker() {
    $("pickerYearLabel").textContent = pickerYear;
    const todayYm = currentMonthStr();

    // Đánh dấu chấm nhỏ cho những tháng có giao dịch trong năm đang xem
    const monthsWithData = new Set(
      allTx
        .map((t) => (t.date || "").slice(0, 7))
        .filter((ym) => ym.startsWith(`${pickerYear}-`))
    );

    let html = "";
    for (let m = 1; m <= 12; m++) {
      const ym = `${pickerYear}-${pad2(m)}`;
      const isSelected = ym === selectedMonth;
      const isToday = ym === todayYm;
      const hasData = monthsWithData.has(ym);
      const locked = isMonthLocked(ym);
      html += `
        <button type="button" class="mp-item ${isSelected ? "active" : ""} ${isToday ? "is-today" : ""}" data-pick-month="${ym}">
          ${locked ? `<span class="mp-lock-ico">${LOCK_SVG}</span>` : ""}
          Tháng ${m}
          ${hasData ? '<span class="mp-dot"></span>' : ""}
        </button>
      `;
    }
    $("monthPickerGrid").innerHTML = html;
	const lockBtn = $("btnPickerToggleLock");
    if (lockBtn) {
      lockBtn.classList.toggle("hidden", !canEditTx());
      const [sy, sm] = selectedMonth.split("-");
      const isSelLocked = isMonthLocked(selectedMonth);
      lockBtn.textContent = isSelLocked ? `Mở khóa T${Number(sm)}/${sy}` : `Khóa T${Number(sm)}/${sy}`;
    }
  }
  /* ===== TÍNH TOÁN DỮ LIỆU ===== */
  function getMonthData(targetMonth = selectedMonth) {
    let opening = 0;
    let monthIn = 0;
    let monthOut = 0;
    const monthList = [];

    for (const tx of allTx) {
      const m = (tx.date || "").slice(0, 7);
      const amt = Number(tx.amount) || 0;
      const delta = tx.type === "income" ? amt : -amt;

      if (m < targetMonth) {
        opening += delta;
      } else if (m === targetMonth) {
        if (tx.type === "income") monthIn += amt;
        else monthOut += amt;
        monthList.push(tx);
      }
    }

    monthList.sort((a, b) => (b.date || "").localeCompare(a.date || "") || (b.createdAt || 0) - (a.createdAt || 0));
    const net = monthIn - monthOut;
    const closing = opening + net;
    return { opening, monthIn, monthOut, net, closing, monthList };
  }

  function getLast6MonthsTrend() {
    const [sy, sm] = selectedMonth.split("-").map(Number);
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(sy, sm - 1 - i, 1);
      const key = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}`;
      months.push({ key, label: `T${d.getMonth() + 1}`, inAmt: 0, outAmt: 0 });
    }
    const map = Object.fromEntries(months.map((m) => [m.key, m]));
    for (const tx of allTx) {
      const k = (tx.date || "").slice(0, 7);
      if (!map[k]) continue;
      const amt = Number(tx.amount) || 0;
      if (tx.type === "income") map[k].inAmt += amt;
      else map[k].outAmt += amt;
    }
    return months;
  }

  /* ===== RENDER GIAO DỊCH ===== */
  function renderTxItem(tx, hideDate = false) {
    const isIn = tx.type === "income";
    const arrow = isIn
      ? '<svg viewBox="0 0 24 24"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>'
      : '<svg viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>';

    const catTag = tx.category && tx.category !== tx.title ? tx.category : "";
    const metaParts = hideDate ? [catTag, tx.note] : [fmtShortDate(tx.date), catTag, tx.note];
    const meta = metaParts.filter(Boolean).join(" · ");

    const receipts = getTxReceipts(tx);
    const receiptBtn = receipts.length
      ? `<button type="button" class="tx-receipt-btn" data-view-receipt="${esc(tx.id)}" title="Xem ảnh hóa đơn" aria-label="Xem ảnh hóa đơn">${RECEIPT_ICON_SVG}${receipts.length > 1 ? `<span class="tx-receipt-count">${receipts.length}</span>` : ""}</button>`
      : "";

    const actionsHtml = canEditMonth((tx.date || "").slice(0, 7))
      ? `<div class="tx-swipe-actions">
           <button type="button" class="swipe-btn swipe-edit" data-swipe-edit="${esc(tx.id)}">${EDIT_SVG}<span>Sửa</span></button>
           <button type="button" class="swipe-btn swipe-del" data-swipe-del="${esc(tx.id)}">${TRASH_SVG}<span>Xóa</span></button>
         </div>`
      : "";

    return `
      <div class="tx-swipe-wrap" data-swipe-id="${esc(tx.id)}">
        ${actionsHtml}
        <div class="tx-item" role="button" tabindex="0" data-detail-id="${esc(tx.id)}">
          <div class="tx-ico ${isIn ? "in" : "out"}">${arrow}</div>
          <div class="tx-body">
            <div class="tx-title">${esc(tx.title)}</div>
            ${meta ? `<div class="tx-meta">${esc(meta)}</div>` : ""}
          </div>
          <div class="tx-right">
            ${receiptBtn}
            <div class="tx-amt ${isIn ? "in" : "out"}">${hideMoney ? "•••••• ₫" : (isIn ? "+" : "-") + fmtMoney(tx.amount)}</div>
          </div>
        </div>
      </div>
    `;
  }
  function renderEmptyState(kind, isSearching = false) {
    if (isSearching) {
      return `
        <div class="empty-state">
          <div class="empty-ico">
            <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </div>
          <div class="empty-title">Không tìm thấy kết quả</div>
          <div class="empty-sub">Thử đổi từ khóa tìm kiếm hoặc kiểm tra tháng khác</div>
        </div>
      `;
    }

    const cfg = {
      overview: {
        cls: "",
        ico: '<svg viewBox="0 0 24 24"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/></svg>',
        title: "Chưa có giao dịch tháng này",
        sub: "Mọi khoản thu chi của tháng sẽ hiển thị gọn gàng tại đây",
        cta: "Ghi khoản đầu tiên",
        ctaIcon: PLUS_SVG,
        addType: "income"
      },
      income: {
        cls: "in",
        ico: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><polyline points="8 12 12 8 16 12"/><line x1="12" y1="16" x2="12" y2="8"/></svg>',
        title: "Chưa có khoản thu nào",
        sub: "Ghi lại tiền đóng quỹ, bồi dưỡng hoặc tài trợ trong tháng",
        cta: "Ghi khoản thu",
        ctaIcon: PLUS_SVG,
        addType: "income"
      },
      expense: {
        cls: "out",
        ico: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><polyline points="16 12 12 16 8 12"/><line x1="12" y1="8" x2="12" y2="16"/></svg>',
        title: "Chưa có khoản chi nào",
        sub: "Ghi lại các khoản chi tiêu và đính kèm ảnh hóa đơn nếu có",
        cta: "Ghi khoản chi",
        ctaIcon: MINUS_SVG,
        addType: "expense"
      }
    }[kind];

    const btnHtml = canEditMonth(selectedMonth)
      ? `<button type="button" class="empty-cta ${cfg.cls}" data-empty-add="${cfg.addType}">${cfg.ctaIcon}<span>${cfg.cta}</span></button>`
      : "";

    return `
      <div class="empty-state">
        <div class="empty-ico ${cfg.cls}">${cfg.ico}</div>
        <div class="empty-title">${cfg.title}</div>
        <div class="empty-sub">${cfg.sub}</div>
        ${btnHtml}
      </div>
    `;
  }
  function renderGroupedOverview(monthList) {
    if (!monthList.length) {
      return renderEmptyState("overview");
    }

    const groups = new Map();
    for (const tx of monthList) {
      const key = tx.date || "unknown";
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(tx);
    }

    let html = "";
    for (const [dateKey, items] of groups.entries()) {
      const dayNet = items.reduce((sum, t) => sum + (t.type === "income" ? Number(t.amount) || 0 : -(Number(t.amount) || 0)), 0);
      html += `
        <div class="day-group">
          <div class="day-header">
            <span>${esc(formatDayHeading(dateKey))}</span>
            <span class="day-net">${showSigned(dayNet)}</span>
          </div>
          ${items.map((tx) => renderTxItem(tx, true)).join("")}
        </div>
      `;
    }
    return html;
  }

  function renderMiniChart(monthList) {
    const trend = getLast6MonthsTrend();
    const maxVal = Math.max(1, ...trend.flatMap((m) => [m.inAmt, m.outAmt]));

    $("miniChart").innerHTML = trend
      .map((m) => {
        const hIn = m.inAmt > 0 ? Math.max(8, Math.round((m.inAmt / maxVal) * 100)) : 3;
        const hOut = m.outAmt > 0 ? Math.max(8, Math.round((m.outAmt / maxVal) * 100)) : 3;
        const isCur = m.key === selectedMonth;
        return `
          <div class="mc-col ${isCur ? "current" : ""}">
            <div class="mc-bars">
              <div class="mc-bar in" style="height:${hIn}%"></div>
              <div class="mc-bar out" style="height:${hOut}%"></div>
            </div>
            <span class="mc-label">${m.label}</span>
          </div>
        `;
      })
      .join("");

    const expMap = {};
    for (const tx of monthList) {
      if (tx.type !== "expense") continue;
      const k = tx.category || tx.title || "Chi khác";
      expMap[k] = (expMap[k] || 0) + (Number(tx.amount) || 0);
    }
    const top = Object.entries(expMap).sort((a, b) => b[1] - a[1])[0];
    $("topExpenseText").textContent = top
      ? `Chi nhiều nhất: ${top[0]} (${showMoney(top[1])})`
      : "Chưa có khoản chi trong tháng này";
  }

  function filterByQuery(list, query) {
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (tx) =>
        (tx.title || "").toLowerCase().includes(q) ||
        (tx.category || "").toLowerCase().includes(q) ||
        (tx.note || "").toLowerCase().includes(q)
    );
  }

  function render() {
    const [y, m] = selectedMonth.split("-");
    $("monthLabel").textContent = `T${Number(m)}/${y}`;
	updateLockUI();

    if (!loaded) return;

    const { opening, monthIn, monthOut, net, closing, monthList } = getMonthData();

    $("heroLabel").textContent = selectedMonth === currentMonthStr() ? "Tổng quỹ" : `Tổng quỹ T${Number(m)}/${y}`;
    if (hideMoney) {
      cancelNumberAnim($("heroBalance"));
      cancelNumberAnim($("heroIncome"));
      cancelNumberAnim($("heroExpense"));
      $("heroBalance").textContent = "•••••• ₫";
      $("heroIncome").textContent = "•••••• ₫";
      $("heroExpense").textContent = "•••••• ₫";
    } else {
      animateNumber($("heroBalance"), lastHeroVals.balance, closing, fmtMoney);
      animateNumber($("heroIncome"), lastHeroVals.income, monthIn, fmtMoney);
      animateNumber($("heroExpense"), lastHeroVals.expense, monthOut, fmtMoney);
    }
    lastHeroVals = { balance: closing, income: monthIn, expense: monthOut };
    $("heroOpening").textContent = showMoney(opening);
    $("heroNet").textContent = showSigned(net);

    const ratio = monthIn > 0 ? Math.min(100, Math.round((monthOut / monthIn) * 100)) : monthOut > 0 ? 100 : 0;
    $("ratioBarFill").style.width = `${ratio}%`;

    renderMiniChart(monthList);

    $("overviewCount").textContent = `${monthList.length} mục`;
    $("overviewList").innerHTML = renderGroupedOverview(monthList);

    const allIn = monthList.filter((t) => t.type === "income");
    const filteredIn = filterByQuery(allIn, searchIn);
    $("incomeTabCount").textContent = `${allIn.length} mục`;
    $("incomeTabTotal").textContent = showMoney(monthIn);
    $("incomeList").innerHTML = filteredIn.length
      ? filteredIn.map((tx) => renderTxItem(tx, false)).join("")
      : renderEmptyState("income", Boolean(searchIn.trim()));

    const allOut = monthList.filter((t) => t.type === "expense");
    const filteredOut = filterByQuery(allOut, searchOut);
    $("expenseTabCount").textContent = `${allOut.length} mục`;
    $("expenseTabTotal").textContent = showMoney(monthOut);
    $("expenseList").innerHTML = filteredOut.length
      ? filteredOut.map((tx) => renderTxItem(tx, false)).join("")
      : renderEmptyState("expense", Boolean(searchOut.trim()));

    const totalReceipts = allTx.reduce((sum, t) => sum + getTxReceipts(t).length, 0);
    $("gallerySummary").textContent = totalReceipts
      ? `Hiện có ${totalReceipts} ảnh hóa đơn đã lưu`
      : "Chưa có ảnh hóa đơn nào";
    $("presetsSummary").textContent = `${presets.amounts.length} mức tiền · ${presets.income.length + presets.expense.length} hạng mục`;

    if ($("galleryModal").classList.contains("open")) renderGallery();
    if ($("imgModal").classList.contains("open")) renderSummaryImage(imgReportMonth);
    if ($("textReportModal").classList.contains("open")) renderTextReport(textReportMonth);
  }

  /* ===== VUỐT SANG TRÁI TRÊN GIAO DỊCH (CLIP CHÍNH XÁC KHÔNG LỘ NỀN) ===== */
  function closeAllSwipes(exceptWrap = null) {
    document.querySelectorAll(".tx-swipe-wrap.swiped").forEach((el) => {
      if (el !== exceptWrap) {
        el.classList.remove("swiped");
        el.style.removeProperty("--reveal");
      }
    });
  }

  function bindSwipeToReveal() {
    let activeWrap = null;
    let activeItem = null;
    let startX = 0;
    let startY = 0;
    let baseOffset = 0;
    let lastX = 0;
    let mode = null;

    document.addEventListener("touchstart", (e) => {
      if (!canEditMonth(selectedMonth)) return;
      const wrap = e.target.closest(".tx-swipe-wrap");
      if (!wrap) {
        if (!e.target.closest(".swipe-btn")) closeAllSwipes();
        return;
      }
      if (e.target.closest(".swipe-btn")) return;

      closeAllSwipes(wrap);
      activeWrap = wrap;
      activeItem = wrap.querySelector(".tx-item");
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      baseOffset = wrap.classList.contains("swiped") ? -132 : 0;
      lastX = baseOffset;
      mode = null;
    }, { passive: true });

    document.addEventListener("touchmove", (e) => {
      if (!activeWrap || !activeItem) return;
      const dx = e.touches[0].clientX - startX;
      const dy = e.touches[0].clientY - startY;

      if (!mode) {
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
          mode = "v";
          return;
        }
        if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.15) {
          mode = "h";
          activeWrap.classList.add("dragging");
        } else {
          return;
        }
      }
      if (mode !== "h") return;

      let nextX = baseOffset + dx;
      if (nextX > 0) nextX = 0;
      if (nextX < -140) nextX = -140;
      lastX = nextX;
      activeItem.style.transform = `translateX(${nextX}px)`;
      activeWrap.style.setProperty("--reveal", `${Math.min(132, Math.max(0, Math.round(-nextX)))}px`);
    }, { passive: true });

    const finishSwipe = () => {
      if (!activeWrap || !activeItem) return;
      if (mode === "h") {
        activeWrap.classList.remove("dragging");
        activeItem.style.transform = "";
        activeWrap.style.removeProperty("--reveal");
        activeWrap.classList.toggle("swiped", lastX < -52);
        suppressClickUntil = Date.now() + 260;
      }
      activeWrap = null;
      activeItem = null;
      mode = null;
    };

    document.addEventListener("touchend", finishSwipe, { passive: true });
    document.addEventListener("touchcancel", finishSwipe, { passive: true });
  }

  /* ===== POPUP XEM CHI TIẾT GIAO DỊCH ===== */
  function openDetailModal(tx) {
    currentDetailTx = tx;
    const isIn = tx.type === "income";

    $("detailBadge").className = `detail-badge ${isIn ? "in" : "out"}`;
    $("detailBadge").textContent = isIn ? "Khoản thu" : "Khoản chi";

    $("detailAmount").className = `detail-amount ${isIn ? "in" : "out"}`;
    $("detailAmount").textContent = hideMoney ? "•••••• ₫" : (isIn ? "+" : "-") + fmtMoney(tx.amount);
    $("detailTitle").textContent = tx.title || "";
    $("detailDate").textContent = fmtFullDate(tx.date);

    $("detailCatRow").classList.toggle("hidden", !tx.category);
    if (tx.category) $("detailCategory").textContent = tx.category;

    $("detailNoteRow").classList.toggle("hidden", !tx.note);
    if (tx.note) $("detailNote").textContent = tx.note;

    $("detailAuthorRow").classList.toggle("hidden", !tx.createdByName);
    if (tx.createdByName) $("detailAuthor").textContent = tx.createdByName;

    const receipts = getTxReceipts(tx);
    if (receipts.length) {
      const grid = $("detailReceiptGrid");
      grid.className = `detail-receipt-grid count-${Math.min(3, receipts.length)}`;
      grid.innerHTML = receipts
        .map((src, i) => `<img src="${src}" alt="Ảnh hóa đơn ${i + 1}" data-detail-img="${i}" />`)
        .join("");
      $("detailReceiptBox").classList.remove("hidden");
    } else {
      $("detailReceiptGrid").innerHTML = "";
      $("detailReceiptBox").classList.add("hidden");
    }

    $("detailActions").classList.toggle("hidden", !canEditMonth((tx.date || "").slice(0, 7)));
    $("detailModal").classList.add("open");
    $("detailModal").setAttribute("aria-hidden", "false");
  }

  function closeDetailModal() {
    $("detailModal").classList.remove("open");
    $("detailModal").setAttribute("aria-hidden", "true");
    currentDetailTx = null;
  }

  /* ===== XÁC NHẬN XÓA ===== */
  function openConfirmDelete(tx) {
    if (!canEditMonth((tx.date || "").slice(0, 7))) return showToast("Tháng này đã khóa sổ");
    pendingDeleteTx = tx;
    const sign = tx.type === "income" ? "+" : "-";
    $("confirmDesc").textContent = `"${tx.title}" (${sign}${fmtMoney(tx.amount)}) sẽ bị xóa khỏi quỹ khoa.`;
    $("confirmModal").classList.add("open");
    $("confirmModal").setAttribute("aria-hidden", "false");
  }

  function closeConfirmDelete() {
    $("confirmModal").classList.remove("open");
    $("confirmModal").setAttribute("aria-hidden", "true");
    pendingDeleteTx = null;
  }

  async function confirmDeleteTransaction() {
    if (!pendingDeleteTx || !fb || !canEditMonth((pendingDeleteTx.date || "").slice(0, 7))) return showToast("Tháng này đã khóa sổ");
    const id = pendingDeleteTx.id;
    try {
      await fb.remove(fb.ref(fb.db, `${getTxPath()}/${id}`));
      closeConfirmDelete();
      closeDetailModal();
      closeModal();
      showToast("Đã xóa giao dịch");
    } catch (err) {
      console.error(err);
      showToast("Không thể xóa giao dịch");
    }
  }

  /* ===== TÙY CHỈNH HẠNG MỤC & MỨC TIỀN GỢI Ý ===== */
  function normalizePresets(raw) {
    const base = cloneDefaultPresets();
    if (!raw || typeof raw !== "object") return base;
    const amounts = Array.isArray(raw.amounts)
      ? [...new Set(raw.amounts.map(Number).filter((n) => n > 0))].sort((a, b) => a - b)
      : base.amounts;
    const income = Array.isArray(raw.income)
      ? raw.income.map((s) => String(s || "").trim()).filter(Boolean)
      : base.income;
    const expense = Array.isArray(raw.expense)
      ? raw.expense.map((s) => String(s || "").trim()).filter(Boolean)
      : base.expense;
    return { amounts, income, expense };
  }

  async function persistPresets() {
    if (!fb || !canManage()) return showToast("Bạn không có quyền chỉnh sửa");
    try {
      await fb.set(fb.ref(fb.db, getPresetsPath()), presets);
      renderFormPresets();
      renderManagePresets();
      render();
    } catch (err) {
      console.error(err);
      showToast("Lỗi đồng bộ gợi ý");
    }
  }

  function renderFormPresets() {
    $("amountChips").innerHTML = presets.amounts
      .map((amt) => `<button type="button" class="chip" data-amount="${amt}">${esc(fmtShortAmount(amt))}</button>`)
      .join("");
    syncAmountChips();
    renderCategoryChips();
  }

  function renderManagePresets() {
    $("manageAmountChips").innerHTML = presets.amounts.length
      ? presets.amounts
          .map(
            (amt) =>
              `<button type="button" class="chip" data-del-amt="${amt}">${esc(fmtShortAmount(amt))}<span class="chip-x">×</span></button>`
          )
          .join("")
      : '<small style="color:var(--muted)">Chưa có mức tiền nào</small>';

    const list = presets[presetManageType] || [];
    $("manageCategoryChips").innerHTML = list.length
      ? list
          .map(
            (cat, idx) =>
              `<button type="button" class="chip" data-del-cat="${idx}">${esc(cat)}<span class="chip-x">×</span></button>`
          )
          .join("")
      : '<small style="color:var(--muted)">Chưa có hạng mục nào</small>';
  }

  /* ===== KHO ẢNH HÓA ĐƠN THEO THÁNG ===== */
  function openGalleryModal() {
    galleryMonth = selectedMonth;
    renderGallery();
    $("galleryModal").classList.add("open");
    $("galleryModal").setAttribute("aria-hidden", "false");
  }

  function closeGalleryModal() {
    $("galleryModal").classList.remove("open");
    $("galleryModal").setAttribute("aria-hidden", "true");
  }

  function renderGallery() {
    const [y, m] = galleryMonth.split("-");
    $("galleryMonthLabel").textContent = `Tháng ${Number(m)}/${y}`;

    const items = allTx
      .filter((t) => getTxReceipts(t).length > 0 && (t.date || "").slice(0, 7) === galleryMonth)
      .sort((a, b) => (b.date || "").localeCompare(a.date || "") || (b.createdAt || 0) - (a.createdAt || 0));

    if (!items.length) {
      $("galleryGrid").innerHTML = '<div class="empty-state" style="grid-column:1/-1">Không có ảnh hóa đơn trong tháng này</div>';
      return;
    }

    $("galleryGrid").innerHTML = items
      .map((tx) => {
        const isIn = tx.type === "income";
        const receipts = getTxReceipts(tx);
        return `
          <button type="button" class="gallery-card" data-gallery-tx="${esc(tx.id)}">
            <div class="gallery-img-wrap">
              <img src="${receipts[0]}" alt="${esc(tx.title)}" loading="lazy" />
              ${receipts.length > 1 ? `<span class="gallery-multi-badge">${receipts.length} ảnh</span>` : ""}
            </div>
            <div class="gallery-info">
              <div class="gallery-title">${esc(tx.title)}</div>
              <div class="gallery-sub">
                <span>${fmtShortDate(tx.date)}</span>
                <b class="${isIn ? "in" : "out"}">${hideMoney ? "••••" : (isIn ? "+" : "-") + fmtMoney(tx.amount)}</b>
              </div>
            </div>
          </button>
        `;
      })
      .join("");
  }

  /* ===== XUẤT ẢNH TÓM TẮT (CÓ CHỌN THÁNG) ===== */
  function drawRoundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function truncateText(ctx, text, maxWidth) {
    if (ctx.measureText(text).width <= maxWidth) return text;
    let s = text;
    while (s.length > 1 && ctx.measureText(s + "…").width > maxWidth) s = s.slice(0, -1);
    return s + "…";
  }

  function openSummaryImageModal() {
    imgReportMonth = selectedMonth;
    renderSummaryImage(imgReportMonth);
    $("imgModal").classList.add("open");
    $("imgModal").setAttribute("aria-hidden", "false");
  }

  function closeImgModal() {
    $("imgModal").classList.remove("open");
    $("imgModal").setAttribute("aria-hidden", "true");
  }

  function renderSummaryImage(targetMonth) {
    const [y, m] = targetMonth.split("-");
    $("imgMonthLabel").textContent = `Tháng ${Number(m)}/${y}`;

    const { opening, monthIn, monthOut, net, closing, monthList } = getMonthData(targetMonth);
    const pal = getActiveCardGradientColors();

    const MAX_ITEMS = 12;
    const shown = monthList.slice(0, MAX_ITEMS);
    const extraCount = Math.max(0, monthList.length - MAX_ITEMS);

    const W = 440;
    const rowH = 44;
    const listAreaH = shown.length ? shown.length * rowH + (extraCount ? 30 : 0) : 56;
    const H = 290 + listAreaH + 46;
    const scale = 2;

    const canvas = document.createElement("canvas");
    canvas.width = W * scale;
    canvas.height = H * scale;
    const ctx = canvas.getContext("2d");
    ctx.scale(scale, scale);

    ctx.fillStyle = "#f4f7f7";
    ctx.fillRect(0, 0, W, H);

    const grad = ctx.createLinearGradient(20, 20, W - 20, 220);
    grad.addColorStop(0, pal.c1);
    grad.addColorStop(1, pal.c2);
    drawRoundRect(ctx, 20, 20, W - 40, 212, 22);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.fillStyle = "rgba(255,255,255,0.88)";
    ctx.font = "600 13px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
    ctx.fillText("QUỸ KHOA KHÁM BỆNH", 40, 48);
    ctx.textAlign = "right";
    ctx.fillText(`Tháng ${Number(m)}/${y}`, W - 40, 48);

    ctx.textAlign = "left";
    ctx.fillStyle = "rgba(255,255,255,0.8)";
    ctx.font = "500 12.5px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
    ctx.fillText("TỔNG QUỸ CUỐI KỲ", 40, 78);

    ctx.fillStyle = "#ffffff";
    ctx.font = "700 30px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
    ctx.fillText(fmtMoney(closing), 40, 114);

    drawRoundRect(ctx, 40, 130, W - 80, 56, 14);
    ctx.fillStyle = "rgba(255,255,255,0.14)";
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.fillRect(W / 2, 142, 1, 32);

    ctx.fillStyle = "#86efac";
    ctx.font = "600 11.5px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
    ctx.fillText("● TỔNG THU", 54, 150);
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 15.5px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
    ctx.fillText("+" + fmtMoney(monthIn), 54, 173);

    ctx.fillStyle = "#fda4af";
    ctx.font = "600 11.5px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
    ctx.fillText("● TỔNG CHI", W / 2 + 16, 150);
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 15.5px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
    ctx.fillText("-" + fmtMoney(monthOut), W / 2 + 16, 173);

    ctx.fillStyle = "rgba(255,255,255,0.88)";
    ctx.font = "500 12px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
    ctx.fillText(`Đầu kỳ: ${fmtMoney(opening)}`, 40, 212);
    ctx.textAlign = "right";
    ctx.fillText(`Tháng này: ${fmtSigned(net)}`, W - 40, 212);

    ctx.textAlign = "left";
    ctx.fillStyle = "#64748b";
    ctx.font = "700 12.5px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
    ctx.fillText(`CHI TIẾT TRONG THÁNG (${monthList.length} MỤC)`, 24, 260);

    drawRoundRect(ctx, 20, 272, W - 40, listAreaH + 10, 18);
    ctx.fillStyle = "#ffffff";
    ctx.fill();

    if (!shown.length) {
      ctx.fillStyle = "#94a3b8";
      ctx.font = "500 13.5px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Chưa có giao dịch phát sinh trong tháng", W / 2, 308);
    } else {
      shown.forEach((tx, idx) => {
        const yTop = 278 + idx * rowH;
        const isIn = tx.type === "income";

        if (idx > 0) {
          ctx.fillStyle = "#f1f5f9";
          ctx.fillRect(36, yTop, W - 72, 1);
        }

        ctx.beginPath();
        ctx.arc(42, yTop + 22, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = isIn ? "#16a34a" : "#e11d48";
        ctx.fill();

        const amtText = (isIn ? "+" : "-") + fmtMoney(tx.amount);
        ctx.textAlign = "right";
        ctx.fillStyle = isIn ? "#16a34a" : "#e11d48";
        ctx.font = "700 13.5px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
        ctx.fillText(amtText, W - 36, yTop + 26);

        const amtW = ctx.measureText(amtText).width;
        const maxTitleW = W - 108 - amtW;

        ctx.textAlign = "left";
        ctx.fillStyle = "#0f172a";
        ctx.font = "600 13.5px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
        ctx.fillText(truncateText(ctx, tx.title || "", maxTitleW), 56, yTop + 19);

        ctx.fillStyle = "#64748b";
        ctx.font = "400 11.5px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
        const sub = [fmtShortDate(tx.date), tx.note].filter(Boolean).join(" · ");
        ctx.fillText(truncateText(ctx, sub, maxTitleW), 56, yTop + 35);
      });

      if (extraCount > 0) {
        ctx.textAlign = "center";
        ctx.fillStyle = "#64748b";
        ctx.font = "600 12px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
        ctx.fillText(`... và ${extraCount} giao dịch khác`, W / 2, 278 + shown.length * rowH + 18);
      }
    }

    const nowDt = new Date();
    const stamp = `Cập nhật ${pad2(nowDt.getHours())}:${pad2(nowDt.getMinutes())} · ${pad2(nowDt.getDate())}/${pad2(nowDt.getMonth() + 1)}/${nowDt.getFullYear()}`;
    ctx.textAlign = "center";
    ctx.fillStyle = "#94a3b8";
    ctx.font = "500 11.5px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
    ctx.fillText(stamp, W / 2, H - 16);

    lastCanvasDataUrl = canvas.toDataURL("image/png");
    $("summaryPreviewImg").src = lastCanvasDataUrl;
    canvas.toBlob((blob) => { lastCanvasBlob = blob; }, "image/png");
  }

  function downloadSummaryImage() {
    if (!lastCanvasDataUrl) return;
    const a = document.createElement("a");
    a.href = lastCanvasDataUrl;
    a.download = `quy-khoa-kham-benh-${imgReportMonth}.png`;
    a.click();
    showToast("Đã tải ảnh tóm tắt");
  }

  async function shareSummaryImage() {
    if (!lastCanvasBlob) return downloadSummaryImage();
    const file = new File([lastCanvasBlob], `quy-khoa-${imgReportMonth}.png`, { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ title: `Quỹ Khoa Khám Bệnh ${imgReportMonth}`, files: [file] });
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }
    downloadSummaryImage();
    showToast("Đã tải ảnh về máy để gửi Zalo");
  }

  /* ===== BÁO CÁO DẠNG CHỮ (CHỌN THÁNG + XEM TRƯỚC + SAO CHÉP) ===== */
  function buildZaloTextReport(targetMonth) {
    const [y, m] = targetMonth.split("-");
    const { opening, monthIn, monthOut, net, closing, monthList } = getMonthData(targetMonth);
    const ins = monthList.filter((t) => t.type === "income");
    const outs = monthList.filter((t) => t.type === "expense");

    const lines = [
      `📊 QUỸ KHOA KHÁM BỆNH - THÁNG ${Number(m)}/${y}`,
      `• Tồn đầu kỳ: ${fmtMoney(opening)}`,
      `• Tổng thu: +${fmtMoney(monthIn)}`,
      `• Tổng chi: -${fmtMoney(monthOut)}`,
      `• Chênh lệch: ${fmtSigned(net)}`,
      `👉 TỔNG QUỸ: ${fmtMoney(closing)}`
    ];

    if (ins.length) {
      lines.push("", "🟢 KHOẢN THU:");
      ins.forEach((t, i) => lines.push(`${i + 1}. ${fmtShortDate(t.date)} - ${t.title}: +${fmtMoney(t.amount)}${t.note ? ` (${t.note})` : ""}`));
    }
    if (outs.length) {
      lines.push("", "🔴 KHOẢN CHI:");
      outs.forEach((t, i) => lines.push(`${i + 1}. ${fmtShortDate(t.date)} - ${t.title}: -${fmtMoney(t.amount)}${t.note ? ` (${t.note})` : ""}`));
    }
    if (!ins.length && !outs.length) {
      lines.push("", "(Chưa có giao dịch phát sinh trong tháng này)");
    }
    return lines.join("\n");
  }

  function openTextReportModal() {
    textReportMonth = selectedMonth;
    renderTextReport(textReportMonth);
    $("textReportModal").classList.add("open");
    $("textReportModal").setAttribute("aria-hidden", "false");
  }

  function closeTextReportModal() {
    $("textReportModal").classList.remove("open");
    $("textReportModal").setAttribute("aria-hidden", "true");
  }

  function renderTextReport(targetMonth) {
    const [y, m] = targetMonth.split("-");
    $("textMonthLabel").textContent = `Tháng ${Number(m)}/${y}`;
    currentTextReport = buildZaloTextReport(targetMonth);
    $("textReportPreview").textContent = currentTextReport;
  }

  function copyTextSafe(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast("Đã sao chép báo cáo Zalo"),
        () => fallbackCopy(text)
      );
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast("Đã sao chép báo cáo Zalo");
    } catch {
      showToast("Không thể tự sao chép");
    }
    document.body.removeChild(ta);
  }

  async function shareTextReport() {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Quỹ Khoa Khám Bệnh ${textReportMonth}`,
          text: currentTextReport
        });
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }
    copyTextSafe(currentTextReport);
  }

  /* ===== XỬ LÝ ẢNH HÓA ĐƠN & LIGHTBOX ===== */
  function compressReceiptImage(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        const MAX_DIM = 900;
        let { width, height } = img;
        if (width > MAX_DIM || height > MAX_DIM) {
          if (width >= height) {
            height = Math.round((height * MAX_DIM) / width);
            width = MAX_DIM;
          } else {
            width = Math.round((width * MAX_DIM) / height);
            height = MAX_DIM;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.68));
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error("Không đọc được ảnh"));
      };
      img.src = url;
    });
  }

  function updateReceiptFormUI() {
    const grid = $("receiptGrid");
    const count = currentReceiptList.length;

    if ($("receiptCountHint")) {
      $("receiptCountHint").textContent = `(${count}/${MAX_RECEIPTS} ảnh)`;
    }

    if (count > 0) {
      grid.innerHTML = currentReceiptList
        .map(
          (src, idx) => `
            <div class="receipt-thumb-card">
              <img src="${src}" alt="Ảnh hóa đơn ${idx + 1}" data-zoom-receipt="${idx}" />
              <button type="button" class="receipt-thumb-del" data-rm-receipt="${idx}" aria-label="Gỡ ảnh">×</button>
            </div>
          `
        )
        .join("");
      grid.classList.remove("hidden");
    } else {
      grid.innerHTML = "";
      grid.classList.add("hidden");
    }

    $("btnPickReceipt").classList.toggle("hidden", count >= MAX_RECEIPTS);
    $("receiptPickLabel").textContent = count > 0
      ? `Thêm ảnh hóa đơn (${count}/${MAX_RECEIPTS})`
      : "Chọn hoặc chụp ảnh hóa đơn";
  }

  function renderLightbox() {
    if (!lightboxImages.length) return;
    $("lightboxImg").src = lightboxImages[lightboxIndex];
    const multi = lightboxImages.length > 1;
    $("btnLightboxPrev").classList.toggle("hidden", !multi);
    $("btnLightboxNext").classList.toggle("hidden", !multi);
    $("lightboxCounter").classList.toggle("hidden", !multi);
    if (multi) {
      $("lightboxCounter").textContent = `${lightboxIndex + 1} / ${lightboxImages.length}`;
    }
  }

  function stepLightbox(delta) {
    if (lightboxImages.length <= 1) return;
    lightboxIndex = (lightboxIndex + delta + lightboxImages.length) % lightboxImages.length;
    renderLightbox();
  }

  function openLightbox(srcOrList, title = "Ảnh hóa đơn", sub = "", startIdx = 0) {
    const list = Array.isArray(srcOrList) ? srcOrList.filter(Boolean) : (srcOrList ? [srcOrList] : []);
    if (!list.length) return;
    lightboxImages = list;
    lightboxIndex = Math.max(0, Math.min(startIdx, list.length - 1));
    $("lightboxTitle").textContent = title;
    $("lightboxSub").textContent = sub;
    renderLightbox();
    $("receiptLightbox").classList.add("open");
    $("receiptLightbox").setAttribute("aria-hidden", "false");
  }

  function closeLightbox() {
    $("receiptLightbox").classList.remove("open");
    $("receiptLightbox").setAttribute("aria-hidden", "true");
    lightboxImages = [];
    lightboxIndex = 0;
  }
  /* ===== CẬP NHẬT HỌ TÊN & ẢNH ĐẠI DIỆN AVATAR ===== */
  function compressAvatarImage(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        const SIZE = 240;
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;

        const canvas = document.createElement("canvas");
        canvas.width = SIZE;
        canvas.height = SIZE;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, SIZE, SIZE);
        ctx.drawImage(img, sx, sy, side, side, 0, 0, SIZE, SIZE);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error("Không đọc được ảnh"));
      };
      img.src = url;
    });
  }

  function refreshProfileAvatarPreview() {
    const name = $("profileDisplayName").value.trim() || (currentProfile && currentProfile.username) || "A";
    renderAvatarEl($("profileAvatarPreview"), name, profileAvatarDraft);
    $("btnRemoveAvatar").classList.toggle("hidden", !profileAvatarDraft);
  }

  function openProfileModal() {
    if (!currentProfile) return;
    $("avatarFileInput").value = "";
    $("profileDisplayName").value = currentProfile.displayName || currentProfile.username || "";
    profileAvatarDraft = currentProfile.avatar || "";
    refreshProfileAvatarPreview();
    $("profileModal").classList.add("open");
    $("profileModal").setAttribute("aria-hidden", "false");
  }

  function closeProfileModal() {
    $("profileModal").classList.remove("open");
    $("profileModal").setAttribute("aria-hidden", "true");
  }

  async function saveProfile(e) {
    e.preventDefault();
    if (!fb || !currentUser) return;
    const displayName = $("profileDisplayName").value.trim();
    if (!displayName) return showToast("Vui lòng nhập họ và tên");

    const btn = $("btnSaveProfile");
    btn.disabled = true;
    btn.textContent = "Đang lưu...";
    try {
      await fb.update(fb.ref(fb.db, `${DB_USERS_PATH}/${currentUser.uid}`), {
        displayName,
        avatar: profileAvatarDraft || null
      });
      try {
        await fb.updateProfile(currentUser, { displayName });
      } catch {}
      closeProfileModal();
      showToast("Đã cập nhật hồ sơ");
    } catch (err) {
      console.error(err);
      showToast("Lỗi khi lưu hồ sơ");
    } finally {
      btn.disabled = false;
      btn.textContent = "Lưu thay đổi";
    }
  }
  /* ===== ĐỔI MẬT KHẨU ===== */
  function showChangePwError(msg) {
    $("changePwError").textContent = msg;
    $("changePwError").classList.remove("hidden");
  }

  function hideChangePwError() {
    $("changePwError").textContent = "";
    $("changePwError").classList.add("hidden");
  }

  function openChangePwModal() {
    $("oldPassword").value = "";
    $("newPassword").value = "";
    $("confirmNewPassword").value = "";
    hideChangePwError();
    $("changePwModal").classList.add("open");
    $("changePwModal").setAttribute("aria-hidden", "false");
    setTimeout(() => $("oldPassword").focus(), 120);
  }

  function closeChangePwModal() {
    $("changePwModal").classList.remove("open");
    $("changePwModal").setAttribute("aria-hidden", "true");
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    if (!fb || !currentUser) return;
    hideChangePwError();

    const oldPw = $("oldPassword").value;
    const newPw = $("newPassword").value;
    const confirmPw = $("confirmNewPassword").value;

    if (!oldPw) return showChangePwError("Vui lòng nhập mật khẩu hiện tại.");
    if (newPw.length < 6) return showChangePwError("Mật khẩu mới cần tối thiểu 6 ký tự.");
    if (newPw !== confirmPw) return showChangePwError("Mật khẩu nhập lại chưa khớp.");
    if (newPw === oldPw) return showChangePwError("Mật khẩu mới phải khác mật khẩu hiện tại.");

    const btn = $("btnSaveChangePw");
    btn.disabled = true;
    btn.textContent = "Đang cập nhật...";

    try {
      const cred = fb.EmailAuthProvider.credential(currentUser.email, oldPw);
      await fb.reauthenticateWithCredential(currentUser, cred);
      await fb.updatePassword(currentUser, newPw);
      closeChangePwModal();
      showToast("Đổi mật khẩu thành công");
    } catch (err) {
      console.error(err);
      const code = err && err.code;
      if (code === "auth/invalid-credential" || code === "auth/wrong-password") {
        showChangePwError("Mật khẩu hiện tại không đúng.");
      } else if (code === "auth/weak-password") {
        showChangePwError("Mật khẩu mới quá yếu (cần tối thiểu 6 ký tự).");
      } else if (code === "auth/too-many-requests") {
        showChangePwError("Thử sai quá nhiều lần. Vui lòng đợi lát rồi thử lại.");
      } else if (code === "auth/network-request-failed") {
        showChangePwError("Lỗi kết nối mạng. Vui lòng thử lại.");
      } else {
        showChangePwError("Không thể đổi mật khẩu. Vui lòng thử lại.");
      }
    } finally {
      btn.disabled = false;
      btn.textContent = "Cập nhật mật khẩu";
    }
  }
  /* ===== MODAL THÊM / SỬA GIAO DỊCH ===== */
  function syncAmountChips() {
    const raw = $("txAmount").value;
    const current = hasMathOperator(raw) ? 0 : parseDigits(raw);
    $("amountChips").querySelectorAll(".chip").forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.amount) === current);
    });
  }

  function renderCategoryChips() {
    const list = presets[modalType] || [];
    $("categoryChips").innerHTML = list
      .map(
        (cat) =>
          `<button type="button" class="chip ${selectedCategory === cat ? "active" : ""}" data-cat="${esc(cat)}">${esc(cat)}</button>`
      )
      .join("");
  }

  function setModalType(type) {
    modalType = type;
    $("typeIn").className = "type-opt" + (type === "income" ? " active-in" : "");
    $("typeOut").className = "type-opt" + (type === "expense" ? " active-out" : "");
    if (!(presets[type] || []).includes(selectedCategory)) {
      selectedCategory = "";
    }
    renderCategoryChips();
  }

  function defaultDateForMonth() {
    if (selectedMonth === currentMonthStr()) return toIsoDate(new Date());
    return `${selectedMonth}-01`;
  }

  function openModal(type = "income", editTx = null) {
    if (!canEditTx()) return showToast(isInspecting() ? "Đang ở chế độ chỉ xem sổ Thủ quỹ" : "Tài khoản chỉ có quyền xem");
    const targetYm = editTx ? (editTx.date || "").slice(0, 7) : selectedMonth;
    if (isMonthLocked(targetYm)) return showToast("Tháng này đã khóa sổ, hãy mở khóa trước");
	$("receiptFileInput").value = "";
    renderFormPresets();

    if (editTx) {
      $("modalTitle").textContent = "Chỉnh sửa giao dịch";
      $("txId").value = editTx.id;
      selectedCategory = editTx.category || "";
      setModalType(editTx.type);
      currentReceiptList = [...getTxReceipts(editTx)];
      $("txAmount").value = new Intl.NumberFormat("vi-VN").format(editTx.amount || 0);
      $("txTitle").value = editTx.title || "";
      $("txDate").value = editTx.date || defaultDateForMonth();
      $("txNote").value = editTx.note || "";
    } else {
      $("modalTitle").textContent = type === "income" ? "Ghi khoản thu" : "Ghi khoản chi";
      $("txId").value = "";
      selectedCategory = "";
      currentReceiptList = [];
      setModalType(type);
      $("txAmount").value = "";
      $("txTitle").value = "";
      $("txDate").value = defaultDateForMonth();
      $("txNote").value = "";
    }

    syncAmountChips();
	updateCalcPreview();
    updateReceiptFormUI();
    $("txModal").classList.add("open");
    $("txModal").setAttribute("aria-hidden", "false");
    if (!editTx) setTimeout(() => $("txAmount").focus(), 120);
  }

  function closeModal() {
    $("txModal").classList.remove("open");
    $("txModal").setAttribute("aria-hidden", "true");
  }

  async function saveTransaction(e) {
    e.preventDefault();
    if (!fb || !canEditTx()) return showToast("Bạn không có quyền thực hiện");
	if (!commitAmountCalc(false)) return;
    const amount = parseDigits($("txAmount").value);
    const title = $("txTitle").value.trim();
    const date = $("txDate").value;
    const note = $("txNote").value.trim();
    const id = $("txId").value;

    if (amount <= 0) return showToast("Nhập số tiền lớn hơn 0");
    if (!title) return showToast("Vui lòng nhập nội dung");
    const targetMonth = (date || "").slice(0, 7);
    if (isMonthLocked(targetMonth)) {
      return showToast("Tháng này đã khóa sổ, không thể lưu giao dịch");
    }
    if (id) {
      const oldTx = allTx.find((t) => t.id === id);
      if (oldTx && isMonthLocked((oldTx.date || "").slice(0, 7))) {
        return showToast("Giao dịch thuộc tháng đã khóa sổ");
      }
    }
    const authorName = (currentProfile && (currentProfile.displayName || currentProfile.username)) || "";
    const payload = {
      type: modalType,
      amount,
      category: selectedCategory || "",
      title,
      date,
      note,
      receipt: null,
      receipts: currentReceiptList.length ? [...currentReceiptList] : null,
      updatedAt: Date.now(),
      updatedByUid: currentUser ? currentUser.uid : ""
    };

    try {
      if (id) {
        await fb.update(fb.ref(fb.db, `${getTxPath()}/${id}`), payload);
        showToast("Đã cập nhật");
      } else {
        payload.createdAt = Date.now();
        payload.createdByUid = currentUser ? currentUser.uid : "";
        payload.createdByName = authorName;
        const newRef = fb.push(fb.ref(fb.db, getTxPath()));
        await fb.set(newRef, payload);
        showToast("Đã lưu lên quỹ khoa");
      }
      selectedMonth = date.slice(0, 7);
      closeModal();
    } catch (err) {
      console.error(err);
      showToast("Lỗi lưu dữ liệu");
    }
  }

  /* ===== VUỐT NGANG ĐỔI THÁNG TRÊN THẺ ===== */
  function bindHeroSwipe() {
    const scene = $("heroScene");
    let startX = 0;
    let startY = 0;

    scene.addEventListener("touchstart", (e) => {
      if (!e.touches || !e.touches.length) return;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    }, { passive: true });

    scene.addEventListener("touchend", (e) => {
      if (!e.changedTouches || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.35) {
        shiftMonth(dx < 0 ? 1 : -1, true);
      }
    }, { passive: true });
  }

  /* ===== GẮN SỰ KIỆN ===== */
  function bindBackdropClose(modalId, closeFn) {
    $(modalId).addEventListener("click", (e) => {
      if (e.target === $(modalId)) closeFn();
    });
  }
  /* ===== TỰ ẨN DOCK KHI CUỘN XUỐNG, HIỆN KHI CUỘN LÊN ===== */
  let lastScrollY = 0;

  function showDock() {
    const root = $("appRoot");
    if (root) root.classList.remove("dock-hidden");
    lastScrollY = window.scrollY || 0;
  }

  function bindDockAutoHide() {
    let ticking = false;
    window.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = Math.max(0, window.scrollY || 0);
        const root = $("appRoot");
        if (root && !root.classList.contains("hidden") && !document.querySelector(".modal-backdrop.open")) {
          const delta = y - lastScrollY;
          if (y <= 24) {
            root.classList.remove("dock-hidden");
          } else if (delta > 10 && y > 72) {
            root.classList.add("dock-hidden");
          } else if (delta < -10) {
            root.classList.remove("dock-hidden");
          }
        }
        lastScrollY = y;
        ticking = false;
      });
    }, { passive: true });
  }
  function bindEvents() {
    // Đăng nhập / Đăng ký
    $("btnToggleAuthMode").addEventListener("click", () => {
      setAuthMode(authMode === "login" ? "register" : "login");
    });
    $("headerAvatar").addEventListener("click", (e) => {
      e.stopPropagation();
      toggleAvatarMenu();
    });
    document.addEventListener("click", (e) => {
      if (!e.target.closest("#avatarMenuWrap")) closeAvatarMenu();
    });
    $("authForm").addEventListener("submit", handleAuthSubmit);
    // Bật/tắt xem mật khẩu ở màn hình đăng nhập
    $("btnToggleAuthPw").addEventListener("click", () => {
      const inp = $("authPassword");
      const show = inp.type === "password";
      inp.type = show ? "text" : "password";
      $("btnToggleAuthPw").innerHTML = show ? EYE_OFF_SVG : EYE_OPEN_SVG;
    });

    // Hồ sơ cá nhân (Đổi họ tên & ảnh đại diện)
    $("accountAvatar").addEventListener("click", openProfileModal);
    $("btnCloseProfileModal").addEventListener("click", closeProfileModal);
    bindBackdropClose("profileModal", closeProfileModal);
    $("profileDisplayName").addEventListener("input", refreshProfileAvatarPreview);
    $("btnPickAvatar").addEventListener("click", () => $("avatarFileInput").click());
    $("btnRemoveAvatar").addEventListener("click", () => {
      profileAvatarDraft = "";
      $("avatarFileInput").value = "";
      refreshProfileAvatarPreview();
    });
    $("avatarFileInput").addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        profileAvatarDraft = await compressAvatarImage(file);
        refreshProfileAvatarPreview();
      } catch (err) {
        console.error(err);
        showToast("Không đọc được file ảnh");
      }
    });
    $("profileForm").addEventListener("submit", saveProfile);
	// Đổi mật khẩu
    $("btnOpenChangePwModal").addEventListener("click", openChangePwModal);
    $("btnCloseChangePw").addEventListener("click", closeChangePwModal);
    bindBackdropClose("changePwModal", closeChangePwModal);
    $("changePwForm").addEventListener("submit", handleChangePassword);
    // Đăng xuất (dùng chung cho tab Thêm & menu Avatar)
    const handleLogout = async () => {
      closeAvatarMenu();
      if (!fb) return;
      try {
        await fb.signOut(fb.auth);
        showToast("Đã đăng xuất");
      } catch (err) {
        console.error(err);
        showToast("Lỗi khi đăng xuất");
      }
    };
    $("btnLogout").addEventListener("click", handleLogout);
    $("btnDropLogout").addEventListener("click", handleLogout);

    // Quản lý phân quyền tài khoản (Admin)
    $("btnOpenUsersModal").addEventListener("click", () => {
      if (!isAdmin()) return;
      renderUsersList();
      $("usersModal").classList.add("open");
      $("usersModal").setAttribute("aria-hidden", "false");
    });
    const closeUsersModal = () => {
      $("usersModal").classList.remove("open");
      $("usersModal").setAttribute("aria-hidden", "true");
    };
    $("btnCloseUsersModal").addEventListener("click", closeUsersModal);
    bindBackdropClose("usersModal", closeUsersModal);
	// Admin xem sổ thu/chi của Thủ quỹ
    $("btnOpenInspectModal").addEventListener("click", openInspectModal);
    $("btnCloseInspectModal").addEventListener("click", closeInspectModal);
    bindBackdropClose("inspectModal", closeInspectModal);
    $("btnExitInspect").addEventListener("click", () => stopInspecting(true));
    $("inspectList").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-inspect-uid]");
      if (!btn) return;
      const uid = btn.dataset.inspectUid;
      if (uid === "__self__") {
        closeInspectModal();
        stopInspecting(true);
      } else {
        startInspecting(uid);
      }
    });
    $("usersList").addEventListener("change", (e) => {
      const sel = e.target.closest("[data-user-role]");
      if (!sel) return;
      updateUserRole(sel.dataset.userRole, sel.value);
    });

    // Thanh chọn tháng
    $("btnPrevMonth").addEventListener("click", () => shiftMonth(-1));
    $("btnNextMonth").addEventListener("click", () => shiftMonth(1));
    $("monthLabel").addEventListener("click", openMonthPickerModal);
    $("btnCloseMonthPicker").addEventListener("click", closeMonthPickerModal);
    bindBackdropClose("monthPickerModal", closeMonthPickerModal);
    $("btnPickerPrevYear").addEventListener("click", () => {
      pickerYear -= 1;
      renderMonthPicker();
    });
    $("btnPickerNextYear").addEventListener("click", () => {
      pickerYear += 1;
      renderMonthPicker();
    });
    $("monthPickerGrid").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-pick-month]");
      if (!btn) return;
      selectedMonth = btn.dataset.pickMonth;
      closeMonthPickerModal();
      render();
    });
    $("btnPickerToday").addEventListener("click", () => {
      selectedMonth = currentMonthStr();
      closeMonthPickerModal();
      render();
    });
	if ($("btnPickerToggleLock")) {
      $("btnPickerToggleLock").addEventListener("click", () => toggleMonthLock(selectedMonth));
    }
    if ($("btnUnlockBanner")) {
      $("btnUnlockBanner").addEventListener("click", () => toggleMonthLock(selectedMonth));
    }
    if ($("btnToggleLockMenu")) {
      $("btnToggleLockMenu").addEventListener("click", () => toggleMonthLock(selectedMonth));
    }
    // Thẻ Tổng quỹ
    $("btnToggleEye").addEventListener("click", () => setHideMoney(!hideMoney));
    $("btnFlipToBack").addEventListener("click", () => flipHeroCard(true));
    $("btnFlipToFront").addEventListener("click", () => flipHeroCard(false));
	const closeReportChoice = () => {
      $("reportChoiceModal").classList.remove("open");
      $("reportChoiceModal").setAttribute("aria-hidden", "true");
    };
    $("btnHeroReport").addEventListener("click", () => {
      $("reportChoiceModal").classList.add("open");
      $("reportChoiceModal").setAttribute("aria-hidden", "false");
    });
    $("btnCloseReportChoice").addEventListener("click", closeReportChoice);
    bindBackdropClose("reportChoiceModal", closeReportChoice);
    $("btnChoiceImg").addEventListener("click", () => {
      closeReportChoice();
      openSummaryImageModal();
    });
    $("btnChoiceText").addEventListener("click", () => {
      closeReportChoice();
      openTextReportModal();
    });
    $("btnStatIn").addEventListener("click", () => switchTab("income"));
    $("btnStatOut").addEventListener("click", () => switchTab("expense"));
    bindHeroSwipe();
    bindSwipeToReveal();
	bindDockAutoHide();
	// Chặn menu ngữ cảnh khi nhấn giữ lâu trên điện thoại (trừ ô nhập liệu & khung báo cáo chữ)
    document.addEventListener("contextmenu", (e) => {
      if (e.target.closest("input, textarea, .text-preview-box")) return;
      e.preventDefault();
    });
    // Chặn chụm 2 ngón phóng to nhầm trên iOS
    document.addEventListener("gesturestart", (e) => e.preventDefault());
    // Nút nổi (+ / -)
    $("fabAdd").addEventListener("click", () => {
      openModal(activeTab === "expense" ? "expense" : "income");
    });

    // Tab THÊM: Phong cách trang trí
    $("btnOpenThemeModal").addEventListener("click", () => {
	  closeAvatarMenu();
      $("themeModal").classList.add("open");
      $("themeModal").setAttribute("aria-hidden", "false");
    });
    const closeThemeModal = () => {
      $("themeModal").classList.remove("open");
      $("themeModal").setAttribute("aria-hidden", "true");
    };
    $("btnCloseThemeModal").addEventListener("click", closeThemeModal);
    bindBackdropClose("themeModal", closeThemeModal);
    document.querySelectorAll("[data-theme-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        applyTheme(btn.dataset.themePick);
        closeThemeModal();
        showToast(`Đã chọn: ${THEME_META[btn.dataset.themePick].name}`);
      });
    });

    // Tab THÊM: Giao diện thẻ Tổng quỹ
    $("btnOpenCardThemeModal").addEventListener("click", () => {
	  closeAvatarMenu();
      renderCardThemeGrid();
      $("cardThemeModal").classList.add("open");
      $("cardThemeModal").setAttribute("aria-hidden", "false");
    });
    const closeCardThemeModal = () => {
      $("cardThemeModal").classList.remove("open");
      $("cardThemeModal").setAttribute("aria-hidden", "true");
    };
    $("btnCloseCardThemeModal").addEventListener("click", closeCardThemeModal);
    bindBackdropClose("cardThemeModal", closeCardThemeModal);
    $("cardThemeGrid").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-card-pick]");
      if (!btn) return;
      applyCardTheme(btn.dataset.cardPick);
      closeCardThemeModal();
      const chosen = CARD_THEMES.find((c) => c.id === btn.dataset.cardPick);
      if (chosen) showToast(`Thẻ: ${chosen.name}`);
    });

    // Dark Mode
    $("darkToggle").addEventListener("change", (e) => applyMode(e.target.checked ? "dark" : "light"));

    // Tab THÊM: Tùy chỉnh Hạng mục & Mức tiền gợi ý
    $("btnOpenPresetsModal").addEventListener("click", () => {
      renderManagePresets();
      $("presetsModal").classList.add("open");
      $("presetsModal").setAttribute("aria-hidden", "false");
    });
    const closePresetsModal = () => {
      $("presetsModal").classList.remove("open");
      $("presetsModal").setAttribute("aria-hidden", "true");
    };
    $("btnClosePresetsModal").addEventListener("click", closePresetsModal);
    bindBackdropClose("presetsModal", closePresetsModal);

    $("newPresetAmount").addEventListener("input", (e) => {
      const num = parseDigits(e.target.value);
      e.target.value = num ? new Intl.NumberFormat("vi-VN").format(num) : "";
    });
    $("btnAddPresetAmount").addEventListener("click", () => {
      const val = parseDigits($("newPresetAmount").value);
      if (val <= 0) return showToast("Nhập số tiền hợp lệ");
      if (presets.amounts.includes(val)) return showToast("Mức tiền này đã có");
      presets.amounts = [...presets.amounts, val].sort((a, b) => a - b);
      $("newPresetAmount").value = "";
      persistPresets();
      showToast("Đã thêm mức tiền gợi ý");
    });
    $("manageAmountChips").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-del-amt]");
      if (!btn) return;
      const target = Number(btn.dataset.delAmt);
      presets.amounts = presets.amounts.filter((n) => n !== target);
      persistPresets();
    });

    $("presetCatTypeToggle").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-ptype]");
      if (!btn) return;
      presetManageType = btn.dataset.ptype;
      $("presetCatTypeToggle").querySelectorAll("button").forEach((b) => b.classList.toggle("active", b === btn));
      renderManagePresets();
    });
    $("btnAddPresetCat").addEventListener("click", () => {
      const name = $("newPresetCat").value.trim();
      if (!name) return showToast("Nhập tên hạng mục");
      const list = presets[presetManageType] || [];
      if (list.some((c) => c.toLowerCase() === name.toLowerCase())) return showToast("Hạng mục đã tồn tại");
      presets[presetManageType] = [...list, name];
      $("newPresetCat").value = "";
      persistPresets();
      showToast("Đã thêm hạng mục");
    });
    $("manageCategoryChips").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-del-cat]");
      if (!btn) return;
      const idx = Number(btn.dataset.delCat);
      presets[presetManageType] = (presets[presetManageType] || []).filter((_, i) => i !== idx);
      persistPresets();
    });
    $("btnResetPresets").addEventListener("click", () => {
      presets = cloneDefaultPresets();
      persistPresets();
      showToast("Đã khôi phục mặc định");
    });

    // Tab THÊM: Kho ảnh hóa đơn theo tháng
    $("btnOpenGalleryModal").addEventListener("click", openGalleryModal);
    $("btnCloseGalleryModal").addEventListener("click", closeGalleryModal);
    bindBackdropClose("galleryModal", closeGalleryModal);
    $("btnGalleryPrev").addEventListener("click", () => {
      galleryMonth = stepMonthString(galleryMonth, -1);
      renderGallery();
    });
    $("btnGalleryNext").addEventListener("click", () => {
      galleryMonth = stepMonthString(galleryMonth, 1);
      renderGallery();
    });
    $("galleryGrid").addEventListener("click", (e) => {
      const card = e.target.closest("[data-gallery-tx]");
      if (!card) return;
      const tx = allTx.find((t) => t.id === card.dataset.galleryTx);
      const imgs = getTxReceipts(tx);
      if (tx && imgs.length) {
        const sub = `${fmtShortDate(tx.date)} · ${tx.type === "income" ? "+" : "-"}${fmtMoney(tx.amount)}`;
        openLightbox(imgs, tx.title || "Ảnh hóa đơn", sub, 0);
      }
    });

    // Tab THÊM: Xuất ảnh tóm tắt (có chọn tháng)
    $("btnImgFull").addEventListener("click", openSummaryImageModal);
    $("btnCloseImgModal").addEventListener("click", closeImgModal);
    bindBackdropClose("imgModal", closeImgModal);
    $("btnImgPrev").addEventListener("click", () => {
      imgReportMonth = stepMonthString(imgReportMonth, -1);
      renderSummaryImage(imgReportMonth);
    });
    $("btnImgNext").addEventListener("click", () => {
      imgReportMonth = stepMonthString(imgReportMonth, 1);
      renderSummaryImage(imgReportMonth);
    });
    $("btnDownloadImg").addEventListener("click", downloadSummaryImage);
    $("btnShareImg").addEventListener("click", shareSummaryImage);

    // Tab THÊM: Báo cáo dạng chữ (có chọn tháng & xem trước)
    $("btnZaloFull").addEventListener("click", openTextReportModal);
    $("btnCloseTextModal").addEventListener("click", closeTextReportModal);
    bindBackdropClose("textReportModal", closeTextReportModal);
    $("btnTextPrev").addEventListener("click", () => {
      textReportMonth = stepMonthString(textReportMonth, -1);
      renderTextReport(textReportMonth);
    });
    $("btnTextNext").addEventListener("click", () => {
      textReportMonth = stepMonthString(textReportMonth, 1);
      renderTextReport(textReportMonth);
    });
    $("btnCopyTextReport").addEventListener("click", () => copyTextSafe(currentTextReport));
    $("btnShareTextReport").addEventListener("click", shareTextReport);

    // Điều hướng 4 tab
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });

    $("searchIncome").addEventListener("input", (e) => { searchIn = e.target.value; render(); });
    $("searchExpense").addEventListener("input", (e) => { searchOut = e.target.value; render(); });

    // Click giao dịch: mở Detail / xem ảnh hóa đơn / nút vuốt Sửa-Xóa
    document.addEventListener("click", (e) => {
      if (Date.now() < suppressClickUntil) return;
	  const emptyAddBtn = e.target.closest("[data-empty-add]");
      if (emptyAddBtn) {
        openModal(emptyAddBtn.dataset.emptyAdd);
        return;
      }
      const swipeEdit = e.target.closest("[data-swipe-edit]");
      if (swipeEdit) {
        closeAllSwipes();
        const tx = allTx.find((t) => t.id === swipeEdit.dataset.swipeEdit);
        if (tx) openModal(tx.type, tx);
        return;
      }

      const swipeDel = e.target.closest("[data-swipe-del]");
      if (swipeDel) {
        closeAllSwipes();
        const tx = allTx.find((t) => t.id === swipeDel.dataset.swipeDel);
        if (tx) openConfirmDelete(tx);
        return;
      }

      const viewBtn = e.target.closest("[data-view-receipt]");
      if (viewBtn) {
        e.stopPropagation();
        const tx = allTx.find((t) => t.id === viewBtn.dataset.viewReceipt);
        const imgs = getTxReceipts(tx);
        if (tx && imgs.length) {
          openLightbox(imgs, tx.title || "Ảnh hóa đơn", fmtShortDate(tx.date), 0);
        }
        return;
      }

      const row = e.target.closest("[data-detail-id]");
      if (row) {
        const wrap = row.closest(".tx-swipe-wrap");
        if (wrap && wrap.classList.contains("swiped")) {
          wrap.classList.remove("swiped");
          return;
        }
        const found = allTx.find((t) => t.id === row.dataset.detailId);
        if (found) openDetailModal(found);
      }
    });

    // Popup xem chi tiết
    $("btnCloseDetail").addEventListener("click", closeDetailModal);
    bindBackdropClose("detailModal", closeDetailModal);
    $("detailReceiptGrid").addEventListener("click", (e) => {
      const img = e.target.closest("[data-detail-img]");
      if (!img || !currentDetailTx) return;
      const imgs = getTxReceipts(currentDetailTx);
      openLightbox(imgs, currentDetailTx.title || "Ảnh hóa đơn", fmtFullDate(currentDetailTx.date), Number(img.dataset.detailImg) || 0);
    });
    $("btnDetailEdit").addEventListener("click", () => {
      const tx = currentDetailTx;
      if (!tx) return;
      closeDetailModal();
      openModal(tx.type, tx);
    });
    $("btnDetailDelete").addEventListener("click", () => {
      if (currentDetailTx) openConfirmDelete(currentDetailTx);
    });

    // Xác nhận xóa
    $("btnCancelConfirm").addEventListener("click", closeConfirmDelete);
    bindBackdropClose("confirmModal", closeConfirmDelete);
    $("btnOkConfirm").addEventListener("click", confirmDeleteTransaction);

    // Đính kèm / xem / gỡ nhiều ảnh hóa đơn trong form (tối đa 3 ảnh)
    $("btnPickReceipt").addEventListener("click", () => $("receiptFileInput").click());
    $("receiptGrid").addEventListener("click", (e) => {
      const rmBtn = e.target.closest("[data-rm-receipt]");
      if (rmBtn) {
        const idx = Number(rmBtn.dataset.rmReceipt);
        currentReceiptList.splice(idx, 1);
        updateReceiptFormUI();
        return;
      }
      const zoomImg = e.target.closest("[data-zoom-receipt]");
      if (zoomImg) {
        openLightbox(currentReceiptList, $("txTitle").value || "Ảnh hóa đơn", "", Number(zoomImg.dataset.zoomReceipt) || 0);
      }
    });

    $("receiptFileInput").addEventListener("change", async (e) => {
      const files = Array.from((e.target.files || []));
      if (!files.length) return;
      const slotsLeft = MAX_RECEIPTS - currentReceiptList.length;
      if (slotsLeft <= 0) {
        showToast(`Chỉ đính kèm tối đa ${MAX_RECEIPTS} ảnh`);
        e.target.value = "";
        return;
      }
      const selectedFiles = files.slice(0, slotsLeft);
      if (files.length > slotsLeft) {
        showToast(`Chỉ chọn thêm tối đa ${slotsLeft} ảnh nữa`);
      }

      $("receiptPickLabel").textContent = "Đang xử lý ảnh...";
      try {
        for (const file of selectedFiles) {
          const dataUrl = await compressReceiptImage(file);
          currentReceiptList.push(dataUrl);
        }
        updateReceiptFormUI();
        showToast(`Đã đính kèm ${selectedFiles.length} ảnh hóa đơn`);
      } catch (err) {
        console.error(err);
        showToast("Không đọc được file ảnh");
      } finally {
        e.target.value = "";
        updateReceiptFormUI();
      }
    });

    // Chuyển ảnh trước / sau trong Lightbox
    $("btnLightboxPrev").addEventListener("click", (e) => { e.stopPropagation(); stepLightbox(-1); });
    $("btnLightboxNext").addEventListener("click", (e) => { e.stopPropagation(); stepLightbox(1); });

    // Lightbox đóng
    $("btnCloseLightbox").addEventListener("click", closeLightbox);
    $("receiptLightbox").addEventListener("click", (e) => {
      if (e.target === $("receiptLightbox") || e.target.classList.contains("lightbox-body")) closeLightbox();
    });

    // Chip gợi ý số tiền: nếu đang gõ phép tính (kết thúc bằng +, -, ×, ÷) thì nối thêm vào sau
    $("amountChips").addEventListener("click", (e) => {
      const btn = e.target.closest(".chip");
      if (!btn) return;
      const val = Number(btn.dataset.amount) || 0;
      const cur = $("txAmount").value.trim();
      if (/[+−×÷]$/.test(cur)) {
        $("txAmount").value = formatAmountExpr(cur + String(val));
      } else {
        $("txAmount").value = new Intl.NumberFormat("vi-VN").format(val);
      }
      updateCalcPreview();
      syncAmountChips();
    });

    $("categoryChips").addEventListener("click", (e) => {
      const btn = e.target.closest(".chip");
      if (!btn) return;
      const cat = btn.dataset.cat;
      selectedCategory = selectedCategory === cat ? "" : cat;
      renderCategoryChips();

      const allPresetNames = [...(presets.income || []), ...(presets.expense || [])];
      const curTitle = $("txTitle").value.trim();
      if (selectedCategory && (!curTitle || allPresetNames.includes(curTitle))) {
        $("txTitle").value = selectedCategory;
      }
    });

    // Modal thêm/sửa
    $("btnCloseModal").addEventListener("click", closeModal);
    bindBackdropClose("txModal", closeModal);
    $("typeIn").addEventListener("click", () => setModalType("income"));
    $("typeOut").addEventListener("click", () => setModalType("expense"));
    $("txForm").addEventListener("submit", saveTransaction);

    // Tính nhẩm trực tiếp trong ô Số tiền
    $("txAmount").addEventListener("input", (e) => {
      const raw = e.target.value;
      if (raw.includes("=")) {
        e.target.value = raw.replace(/=/g, "");
        commitAmountCalc(false);
        return;
      }
      e.target.value = formatAmountExpr(raw);
      updateCalcPreview();
      syncAmountChips();
    });
    $("txAmount").addEventListener("keydown", (e) => {
      if (e.key === "Enter" && hasMathOperator($("txAmount").value)) {
        e.preventDefault();
        commitAmountCalc(false);
      }
    });
    $("txAmount").addEventListener("blur", () => {
      if (hasMathOperator($("txAmount").value)) commitAmountCalc(true);
    });
    $("calcBar").addEventListener("click", (e) => {
      const opBtn = e.target.closest("[data-calc-op]");
      if (opBtn) {
        insertCalcOp(opBtn.dataset.calcOp);
        return;
      }
      if (e.target.closest("#btnCalcEq") || e.target.closest("#calcPreview")) {
        commitAmountCalc(false);
      }
    });
  }

  /* ===== KHỞI CHẠY ===== */
  window.KhoaApp = {
    init(firebaseTools) {
      fb = firebaseTools;
      loadPrefs();
      setAuthMode("login");
      bindEvents();
      updateFabForTab();
      renderFormPresets();

      fb.onAuthStateChanged(fb.auth, (user) => {
        if (user) {
          onSignedIn(user);
        } else {
          onSignedOut();
        }
      });
    },
    showError(msg) {
      $("authSplash").classList.add("hidden");
      $("authScreen").classList.remove("hidden");
      loadPrefs();
      setAuthMode("login");
      bindEvents();
      showAuthError(msg);
      showToast(msg);
    }
  };
})();