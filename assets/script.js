const root = document.documentElement;
const $$ = (s) => [...document.querySelectorAll(s)];
const store = {
  get: (k) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch {}
  },
};
let lang = store.get("lang") === "id" ? "id" : "en";
const t = (en, id) => (lang === "id" ? id : en);
const press = (attr, value) =>
  $$(`[data-${attr}]`).forEach((b) => b.setAttribute("aria-pressed", b.dataset[attr] === value));

/* Theme: '' = auto */
function setMode(mode) {
  if (mode === "light" || mode === "dark") root.dataset.mode = mode;
  else delete root.dataset.mode;
  store.set("theme", mode || "system");
  press("m", root.dataset.mode || "");
}

/* Language */
function setLang(next) {
  lang = next;
  root.lang = next;
  store.set("lang", next);
  $$("[data-id]").forEach((el) => {
    el.dataset.en ??= el.textContent;
    el.textContent = t(el.dataset.en, el.dataset.id);
  });
  press("l", next);
}

$$("[data-m]").forEach((b) => (b.onclick = () => setMode(b.dataset.m)));
$$("[data-l]").forEach((b) => (b.onclick = () => setLang(b.dataset.l)));
setMode(root.dataset.mode || "");
setLang(lang);

/* Sidebar navigation */
const links = $$("nav a");
const target = (a) => document.querySelector(a.getAttribute("href"));
links.forEach(
  (a) =>
    (a.onclick = (e) => {
      e.preventDefault();
      target(a).scrollIntoView();
    }),
);
function spy() {
  let current = links.filter((a) => target(a).getBoundingClientRect().top < innerHeight * 0.35).pop() || links[0];
  if (innerHeight + scrollY >= root.scrollHeight - 4) current = links.at(-1);
  links.forEach((a) => (a === current ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
}
addEventListener("scroll", spy, { passive: true });
addEventListener("resize", spy);
spy();

/* Copy with popup */
const toast = document.getElementById("toast");
let toastTimer;
$$("[data-copy]").forEach((button) => {
  button.onclick = async () => {
    const value = button.dataset.copy;
    const isMail = value.includes("@");
    const name = isMail ? "Email" : button.closest(".r").querySelector("b").textContent;
    let ok = true;
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      ok = false;
    }

    const title = document.createElement("strong");
    const detail = document.createElement("span");
    title.textContent = !ok
      ? t("Copy failed, copy manually", "Gagal menyalin, salin manual")
      : "✓ " + (isMail ? t("Email copied", "Email disalin") : t(`${name} address copied`, `Alamat ${name} disalin`));
    detail.textContent = value;
    toast.replaceChildren(title, detail);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.replaceChildren(), ok ? 3000 : 8000);

    if (!ok) return;
    clearTimeout(button.timer);
    button.textContent = t("✓ Copied", "✓ Disalin");
    button.classList.add("done");
    button.timer = setTimeout(() => {
      button.textContent = t("Copy", "Salin");
      button.classList.remove("done");
    }, 1800);
  };
});

document.getElementById("yr").textContent = new Date().getFullYear();
