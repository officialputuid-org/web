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
let lang = store.get('lang') === 'id' ? 'id' : 'en';
const t = (en, id) => (lang === 'id' ? id : en);
const press = (attr, value) =>
  $$(`[data-${attr}]`).forEach((b) => b.setAttribute('aria-pressed', b.dataset[attr] === value));

/* Theme: '' = auto */
function setMode(mode) {
  if (mode === 'light' || mode === 'dark') root.dataset.mode = mode;
  else delete root.dataset.mode;
  store.set('theme', mode || 'system');
  press('m', root.dataset.mode || '');
}

/* Language */
function setLang(next) {
  lang = next;
  root.lang = next;
  store.set('lang', next);
  $$('[data-id]').forEach((el) => {
    el.dataset.en ??= el.textContent;
    el.textContent = t(el.dataset.en, el.dataset.id);
  });
  press('l', next);
}

$$('[data-m]').forEach((b) => (b.onclick = () => setMode(b.dataset.m)));
$$('[data-l]').forEach((b) => (b.onclick = () => setLang(b.dataset.l)));
setMode(root.dataset.mode || '');
setLang(lang);

/* Sidebar navigation */
const links = $$('nav a');
const target = (a) => document.querySelector(a.getAttribute('href'));
function spy() {
  let current = links.filter((a) => target(a).getBoundingClientRect().top < innerHeight * 0.35).pop() || links[0];
  if (innerHeight + scrollY >= root.scrollHeight - 4) current = links.at(-1);
  links.forEach((a) => (a === current ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
}
addEventListener('scroll', spy, { passive: true });
addEventListener('resize', spy);
spy();

/* Copy with popup */
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {}
  /* Fallback for in-app and older mobile browsers */
  const area = document.createElement('textarea');
  area.value = text;
  area.readOnly = true; // keeps the phone keyboard closed
  area.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
  document.body.append(area);
  area.select();
  area.setSelectionRange(0, text.length); // iOS
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {}
  area.remove();
  return ok;
}
const toast = document.getElementById('toast');
let toastTimer;
$$('[data-copy]').forEach((button) => {
  button.onclick = async () => {
    const value = button.dataset.copy;
    const isMail = value.includes('@');
    const name = isMail ? 'Email' : button.closest('.r').querySelector('b').textContent;
    const ok = await copyText(value);

    const title = document.createElement('strong');
    const detail = document.createElement('span');
    title.textContent = !ok
      ? t('Copy failed, copy manually', 'Gagal menyalin, salin manual')
      : '✓ ' + (isMail ? t('Email copied', 'Email disalin') : t(`${name} address copied`, `Alamat ${name} disalin`));
    detail.textContent = value;
    toast.replaceChildren(title, detail);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.replaceChildren(), ok ? 3000 : 8000);

    if (!ok) return;
    clearTimeout(button.timer);
    button.textContent = t('✓ Copied', '✓ Disalin');
    button.classList.add('done');
    button.timer = setTimeout(() => {
      button.textContent = t('Copy', 'Salin');
      button.classList.remove('done');
    }, 1800);
  };
});

document.getElementById('yr').textContent = new Date().getFullYear();

/* Deep links: #code, #social, #projects, #contact, #referral, #support, plus aliases */
const aliases = {
  refferral: 'referral',
  refferal: 'referral',
  referal: 'referral',
  project: 'projects',
  kode: 'code',
  sosial: 'social',
  kontak: 'contact',
  tentang: 'about',
};
function openHash() {
  const name = location.hash.slice(1).toLowerCase();
  const section = document.getElementById(aliases[name] || name);
  if (section) section.scrollIntoView();
}
addEventListener('hashchange', openHash);
addEventListener('load', openHash);

/* QR popup */
const qr = document.getElementById('qr');
$$('[data-qr]').forEach((button) => {
  button.onclick = () => {
    const card = button.closest('.r');
    qr.querySelector('strong').textContent = card.querySelector('b').textContent;
    qr.querySelector('code').textContent = card.querySelector('[data-copy]').dataset.copy;
    qr.querySelector('img').src = `assets/qr-${button.dataset.qr}.png`;
    qr.showModal();
  };
});
qr.onclick = (e) => { if (e.target === qr) qr.close(); };

/* Redirect popup for external links */
const go = document.getElementById('go');
const redirectDelay = matchMedia('(pointer: fine)').matches ? 2500 : 1500; // PC : phone (ms)
let goTimer;
$$('a[target="_blank"]').forEach((link) => {
  link.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    const name = link.querySelector('b')?.textContent || 'Telegram';
    go.querySelector('strong').textContent = t(`Opening ${name}…`, `Membuka ${name}…`);
    go.querySelector('code').textContent = link.href.replace(/^https?:\/\//, '');
    go.showModal();
    go.querySelector('.bar i').animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], redirectDelay);
    clearTimeout(goTimer);
    goTimer = setTimeout(() => {
      go.close();
      const tab = window.open(link.href, '_blank');
      if (tab) tab.opener = null;
      else location.href = link.href; // pop-up blocked: open in this tab
    }, redirectDelay);
  });
});
go.addEventListener('close', () => clearTimeout(goTimer));
