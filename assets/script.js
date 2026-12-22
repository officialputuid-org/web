(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ── i18n (EN / ID) ─────────────────────────────────────────── */
  const I18N = {
    en: { share: "Share", fromBali: "from Bali", code: "Code", social: "Social", openSocial: "Open Social", referral: "Referral", dSible: "Free mobile AI mining", dAmb: "My Sible ambassador page", dLong: "Daily LONG token mining", dProx: "Proxy service", dAge: "Telegram account age rewards", dAgent: "Free AI API key", appearance: "Appearance",
          primary: "Primary", email: "Email", copy: "Copy", light: "Light", auto: "Auto", dark: "Dark",
          madeWith: "Made with", inBali: "in Bali, Indonesia", openLink: "open link", theme: "theme", language: "language",
          sharePage: "Share this page", shareVia: "Share via…", copyLink: "Copy link", close: "Close",
          linkCopied: "Link copied", emailCopied: "Email copied", longPress: "Long-press to copy",
          roles: ["Tech enthusiast", "Android developer", "Open source contributor", "Web3 explorer"] },
    id: { share: "Bagikan", fromBali: "dari Bali", code: "Kode", social: "Sosial", openSocial: "Sosial Terbuka", referral: "Referral", dSible: "Mining AI gratis di HP", dAmb: "Halaman ambassador Sible saya", dLong: "Mining token LONG harian", dProx: "Layanan proxy", dAge: "Reward dari umur akun Telegram", dAgent: "API key AI gratis", appearance: "Tampilan",
          primary: "Utama", email: "Email", copy: "Salin", light: "Terang", auto: "Otomatis", dark: "Gelap",
          madeWith: "Dibuat dengan", inBali: "di Bali, Indonesia", openLink: "buka tautan", theme: "tema", language: "bahasa",
          sharePage: "Bagikan halaman ini", shareVia: "Bagikan lewat…", copyLink: "Salin tautan", close: "Tutup",
          linkCopied: "Tautan disalin", emailCopied: "Email disalin", longPress: "Tekan lama untuk menyalin",
          roles: ["Penggemar teknologi", "Developer Android", "Kontributor open source", "Penjelajah Web3"] },
  };
  const urlLang = new URLSearchParams(location.search).get("lang");
  let savedLang = null;
  try { savedLang = localStorage.getItem("lang"); } catch {}
  let lang = (urlLang === "id" || urlLang === "en") ? urlLang
    : (savedLang || ((navigator.language || "en").toLowerCase().startsWith("id") ? "id" : "en"));
  const t = (k) => (I18N[lang] || I18N.en)[k];
  const applyLang = () => {
    root.lang = lang;
    $$("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n) ?? el.textContent; });
    $("#langBtn").textContent = lang === "en" ? "ID" : "EN";
    $("#langBtn").setAttribute("aria-label", lang === "en" ? "Ganti ke Bahasa Indonesia" : "Switch to English");
  };
  $("#langBtn").addEventListener("click", () => {
    lang = lang === "en" ? "id" : "en";
    try { localStorage.setItem("lang", lang); } catch {}
    applyLang();
  });
  applyLang();

  /* ── Theme: segmented control (light / auto / dark) ─────────── */
  const systemDark = matchMedia("(prefers-color-scheme: dark)");
  const seg = $("#seg");
  const segBtns = $$("button", seg);
  const order = ["light", "system", "dark"];
  const applyTheme = () => {
    const t = root.dataset.theme || "system";
    const dark = t === "dark" || (t === "system" && systemDark.matches);
    root.classList.toggle("is-dark", dark);
    seg.style.setProperty("--i", order.indexOf(t));
    segBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.theme === t)));
    $('meta[name="theme-color"]:not([media])')?.setAttribute("content", dark ? "#000000" : "#f2f2f7");
  };
  segBtns.forEach((b) => b.addEventListener("click", () => {
    root.dataset.theme = b.dataset.theme;
    try { b.dataset.theme === "system" ? localStorage.removeItem("theme") : localStorage.setItem("theme", b.dataset.theme); } catch {}
    applyTheme();
    if (navigator.vibrate) navigator.vibrate(8);
  }));
  systemDark.addEventListener("change", applyTheme);
  applyTheme();

  /* ── Toast ──────────────────────────────────────────────────── */
  const toastEl = $("#toast");
  let toastTimer;
  const toast = (msg) => {
    toastEl.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 12l5 5L20 7"/></svg>';
    toastEl.append(msg);
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 1800);
  };

  /* ── Copy email ─────────────────────────────────────────────── */
  $$(".copy-btn").forEach((btn) => btn.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(btn.dataset.copy); toast(t("emailCopied")); if (navigator.vibrate) navigator.vibrate(10); }
    catch { toast(t("longPress")); }
  }));

  /* ── Share sheet (QR + copy + native share when safe) ────────── */
  const sheet = $("#sheet"), backdrop = $("#sheetBackdrop"), qrImg = $("#qrImg");
  // Always share the canonical public URL (not file:// or a preview/mirror URL)
  const pageUrl = ($('link[rel="canonical"]') || {}).href || (location.origin + location.pathname);
  const shareData = { title: document.title, text: "officialputuid — I Putu Jaya Adi Pranata", url: pageUrl };
  // navigator.share() inside an iframe without the "web-share" permission policy
  // crashes some Chrome builds (RESULT_CODE_KILLED_BAD_MESSAGE) → only offer it when safe.
  let canNativeShare = false;
  try {
    canNativeShare = window.self === window.top && window.isSecureContext &&
      typeof navigator.share === "function" &&
      (typeof navigator.canShare !== "function" || navigator.canShare(shareData));
  } catch { canNativeShare = false; }
  $("#nativeShare").hidden = !canNativeShare;
  $("#sheetUrl").textContent = pageUrl.replace(/^https?:\/\//, "");
  const openSheet = () => {
    if (!qrImg.src) qrImg.src = "https://api.qrserver.com/v1/create-qr-code/?size=400x400&margin=0&data=" + encodeURIComponent(pageUrl);
    sheet.classList.add("open"); backdrop.classList.add("open");
    setTimeout(() => $("#closeSheet").focus({ preventScroll: true }), 50);
  };
  const closeSheet = () => {
    if (!sheet.classList.contains("open")) return;
    sheet.classList.remove("open"); backdrop.classList.remove("open");
    $("#shareBtn").focus({ preventScroll: true });
  };
  $("#shareBtn").addEventListener("click", openSheet);
  backdrop.addEventListener("click", closeSheet);
  $("#closeSheet").addEventListener("click", closeSheet);
  $("#nativeShare").addEventListener("click", async () => { try { await navigator.share(shareData); closeSheet(); } catch {} });
  $("#copyLink").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(pageUrl); toast(t("linkCopied")); closeSheet(); } catch { toast(pageUrl); }
  });
  addEventListener("keydown", (e) => { if (e.key === "Escape") closeSheet(); });

  /* ── Bali clock (WITA, UTC+8) + year ────────────────────────── */
  const clock = $("#clock");
  const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Makassar", hour: "2-digit", minute: "2-digit" });
  const tick = () => { clock.textContent = fmt.format(new Date()); };
  tick(); setInterval(tick, 15000);
  $("#year").textContent = new Date().getFullYear();

  /* ── Typewriter bio ─────────────────────────────────────────── */
  if (!reduceMotion) {
    const typed = $("#typed");
    let i = 0, pos = typed.textContent.length, deleting = true;
    const step = () => {
      const roles = t("roles");
      const word = roles[i % roles.length];
      pos += deleting ? -1 : 1;
      typed.textContent = word.slice(0, pos);
      let delay = deleting ? 40 : 75;
      if (!deleting && pos === word.length) { delay = 2400; deleting = true; }
      else if (deleting && pos === 0) { deleting = false; i = (i + 1) % roles.length; delay = 250; }
      setTimeout(step, delay);
    };
    setTimeout(step, 2800);
  }

  /* ── iOS-style press feedback for touch (so :active isn't flaky) ─ */
  $$(".row").forEach((row) => {
    row.addEventListener("touchstart", () => row.classList.add("pressed"), { passive: true });
    ["touchend", "touchcancel"].forEach((ev) => row.addEventListener(ev, () => setTimeout(() => row.classList.remove("pressed"), 120), { passive: true }));
  });

  /* ── Keyboard: 1-9, 0, - open links, T cycles theme ───────────── */
  addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key.toLowerCase() === "l") $("#langBtn").click();
    if (e.key.toLowerCase() === "t") {
      const next = order[(order.indexOf(root.dataset.theme || "system") + 1) % order.length];
      segBtns.find((b) => b.dataset.theme === next)?.click();
    }
    const n = "1234567890-".indexOf(e.key);
    if (n >= 0) $$("a.row")[n]?.click();
  });
})();
