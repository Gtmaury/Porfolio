(function () {
  let lang = 'en';
  // localStorage throws when the browser blocks site data; the page must still work.
  try {
    if (localStorage.getItem('portfolio-lang') === 'es') lang = 'es';
  } catch {}

  const langBtn = document.getElementById('lang-btn');

  function setLang(next) {
    lang = next;
    try {
      localStorage.setItem('portfolio-lang', lang);
    } catch {}
    langBtn.textContent = lang === 'es' ? '🌐 EN' : '🌐 ES';
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-es]').forEach((el) => {
      el.textContent = el.getAttribute('data-' + lang);
    });
    document.querySelectorAll('[data-alt-es]').forEach((el) => {
      el.alt = el.getAttribute('data-alt-' + lang);
    });
  }

  function create(tag, className) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    return el;
  }

  function translated(tag, en, es, className) {
    const el = create(tag, className);
    el.dataset.en = en;
    el.dataset.es = es;
    el.textContent = lang === 'es' ? es : en;
    return el;
  }

  async function copyText(value) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {}
    const area = create('textarea', 'flr-clipboard-fallback');
    area.value = value;
    area.readOnly = true;
    document.body.appendChild(area);
    area.select();
    let copied = false;
    try {
      copied = document.execCommand('copy');
    } catch {}
    area.remove();
    return copied;
  }

  // The value is selected for manual copying when the clipboard is unavailable.
  function copyRow(value, buttonEn, buttonEs, lead) {
    const row = create('div', 'flr-field');
    const code = create('code', 'flr-value');
    code.textContent = value;
    const button = translated('button', buttonEn, buttonEs, 'flr-copy');
    button.type = 'button';
    const status = create('span', 'flr-status');
    status.setAttribute('role', 'status');

    let timer;
    button.addEventListener('click', async () => {
      const copied = await copyText(value);
      button.focus();
      clearTimeout(timer);
      status.dataset.en = copied ? 'Copied' : 'Select the text and copy it';
      status.dataset.es = copied ? 'Copiado' : 'Selecciona el texto y cópialo';
      status.textContent = status.dataset[lang];
      if (!copied) {
        code.hidden = false;
        window.getSelection().selectAllChildren(code);
        return;
      }
      timer = setTimeout(() => {
        delete status.dataset.en;
        delete status.dataset.es;
        status.textContent = '';
      }, 2500);
    });

    row.append(lead, code, button, status);
    return { row, code };
  }

  function renderSupport(mount) {
    const links = window.SUPPORT_LINKS || {};
    const value = (key) => String(links[key] || '').trim();
    const coffeeUrl = value('BUY_ME_A_COFFEE_URL');
    const payId = value('BINANCE_PAY_ID');
    const qrUrl = value('BINANCE_PAY_QR_URL');
    const qrImage = value('BINANCE_PAY_QR_IMAGE');
    const address = value('BINANCE_WALLET_ADDRESS');
    const network = value('BINANCE_WALLET_NETWORK');
    const hasBinance = payId || qrUrl || qrImage || address;
    if (!coffeeUrl && !hasBinance) return;

    const section = create('section', 'flr-support');
    section.id = 'support';
    section.appendChild(translated('h2', 'Support my work', 'Apoya mi trabajo'));

    if (coffeeUrl) {
      const card = create('div', 'flr-card');
      const link = create('a', 'btn-primary');
      link.href = coffeeUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'Buy Me a Coffee';
      card.appendChild(link);
      section.appendChild(card);
    }

    if (hasBinance) {
      const card = create('div', 'flr-card');
      card.appendChild(translated('h3', 'Donate in Binance', 'Donar con Binance'));
      const labelled = (en, es, text) =>
        copyRow(text, 'Copy', 'Copiar', translated('p', en, es, 'flr-field-label')).row;

      if (qrImage) {
        const img = create('img', 'flr-qr');
        img.src = qrImage;
        img.width = img.height = 200;
        img.dataset.altEn = 'Binance Pay QR code to send a donation';
        img.dataset.altEs = 'Código QR de Binance Pay para enviar una donación';
        card.appendChild(img);
      }
      if (qrUrl) {
        const link = translated('a', 'Open in Binance', 'Abrir en Binance', 'btn-primary');
        link.href = qrUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        const { row, code } = copyRow(qrUrl, 'Copy link', 'Copiar enlace', link);
        code.hidden = true;
        card.appendChild(row);
      }
      if (payId) card.appendChild(labelled('Binance Pay ID / Email', 'Binance Pay ID / Correo', payId));
      if (address) {
        card.appendChild(labelled(
          'Wallet address' + (network ? ' · Network: ' + network : ''),
          'Dirección de billetera' + (network ? ' · Red: ' + network : ''),
          address
        ));
      }
      section.appendChild(card);
    }

    mount.appendChild(section);
  }

  const mount = document.getElementById('support-mount');
  if (mount) renderSupport(mount);
  setLang(lang);
  langBtn.addEventListener('click', () => setLang(lang === 'es' ? 'en' : 'es'));

  const nav = document.querySelector('nav');
  const toggle = document.getElementById('nav-toggle');
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('nav-open');
    toggle.setAttribute('aria-expanded', String(open));
  });
})();
