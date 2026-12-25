'use strict';

const products = {
  ramen: {
    name: 'Рамен',
    price: 350,
    image: 'ramen-straight',
    text: 'При производстве рамена муку и яичные продукты соединяют с особым водным раствором солей и щёлочи. Благодаря ему лапша приобретает мягкую, эластичную текстуру, характерный оттенок и вкус. После замеса тесто тщательно раскатывают в пласты и нарезают на японском оборудовании с подобранной скоростью обработки.',
    serve: 'Для шою-рамена, мисо-рамена и острых супов.',
    preparation: 'Рекомендации по приготовлению: лапшу размораживать постепенно, не подогревая. Варить в большом количестве воды 1-3 минуты при умеренном кипении.'
  },
  udon: {
    name: 'Удон',
    price: 350,
    image: 'udon-folded',
    text: 'Удон изготавливают без использования яичных продуктов. Тесто замешивают из пшеничной муки, воды и соли, после чего последовательно раскатывают четыре раза для получения однородной структуры. Подготовленные пласты нарезают на японском оборудовании с тщательно подобранной скоростью.',
    serve: 'Для вока, лёгкого бульона с даси или карри.',
    preparation: 'Рекомендации по приготовлению: лапшу размораживать постепенно, не подогревая. Варить в большом количестве воды 4-6 минут при умеренном кипении, тщательно промыть холодной водой.'
  },
  soba: {
    name: 'Соба',
    price: 350,
    text: 'Тонкая лапша с характерным вкусом гречки. В холодной подаче её можно дополнить соусом цую, кунжутом и зелёным луком.',
    serve: 'Для холодных закусок, салатов и горячих супов.'
  },
  egg: {
    name: 'WOK-лапша',
    price: 350,
    text: 'Золотистая лапша с мягким вкусом. Подходит для домашнего куриного бульона и быстрой обжарки с овощами.',
    serve: 'Для супов, вока с курицей и блюд с морепродуктами.'
  }
};

const priceLabel = item => item.price.toLocaleString('ru-RU') + ' ₽';
const priceHTML = item => '<strong>' + priceLabel(item) + '</strong><span> / 1 кг</span>';
const touchInput = window.matchMedia('(hover: none), (pointer: coarse)');
let priceCard = null;

document.querySelectorAll('.noodle[data-product]').forEach(card => {
  const item = products[card.dataset.product];
  if (!item) return;
  const hint = document.createElement('span');
  hint.className = 'price-hint';
  hint.textContent = '₽';
  hint.title = 'Узнать цену';
  hint.setAttribute('aria-hidden', 'true');
  card.querySelector('.product-photo').append(hint);
  const popup = document.createElement('span');
  popup.className = 'price-popup';
  popup.setAttribute('aria-hidden', 'true');
  popup.innerHTML = priceHTML(item);
  card.append(popup);
  card.setAttribute('aria-label', item.name + ' — узнать цену и подробности');
});

function closePrice() {
  if (!priceCard) return;
  priceCard.classList.remove('price-open');
  priceCard.querySelector('.price-hint').textContent = '₽';
  priceCard.querySelector('.price-hint').title = 'Узнать цену';
  const item = products[priceCard.dataset.product];
  priceCard.setAttribute('aria-label', item.name + ' — узнать цену и подробности');
  priceCard = null;
}

function revealPrice(card) {
  closePrice();
  priceCard = card;
  const item = products[card.dataset.product];
  card.classList.add('price-open');
  card.querySelector('.price-hint').textContent = 'i';
  card.querySelector('.price-hint').title = 'Подробнее';
  card.setAttribute('aria-label', item.name + ', ' + priceLabel(item) + ' за 1 кг. Подробнее');
  const headerBottom = document.querySelector('.header').getBoundingClientRect().bottom;
  const cardTop = card.getBoundingClientRect().top;
  // Keep the price above the entire photo and clear of the sticky header.
  if (cardTop < headerBottom + 58) {
    window.scrollBy({ top: cardTop - headerBottom - 58, behavior: 'instant' });
  }
}

const byId = id => document.getElementById(id);
const menu = byId('menu');
const menuToggle = document.querySelector('.menu-toggle');
const details = byId('details');
const detail = byId('detail');
const inquiry = byId('inquiry');
const form = byId('request-form');
const draft = byId('draft');
const letter = byId('draft-text');
const statusLine = byId('copy-status');
const titles = { request: 'Оставить заявку', contact: 'Связаться с нами', partner: 'Стать партнёром' };
let inquiryType = 'request';

function openDialog(dialog) {
  const current = document.querySelector('dialog[open]');
  if (current && current !== dialog) current.close();
  if (!dialog.open) dialog.showModal();
  menuToggle.setAttribute('aria-expanded', String(dialog === menu));
  dialog.scrollTop = 0;
  dialog.querySelector('.close').focus({preventScroll:true});
}

function showDetails(title, tag, body) {
  // All templates are internal. Personal contact information is only assigned to form values.
  detail.innerHTML = '<p class="tag">' + tag + '</p><h2 id="detail-title">' + title + '</h2>' + body;
  openDialog(details);
}

function showCatalog() {
  const rows = Object.entries(products).map(([id, item]) =>
    '<button class="catalog-row" type="button" data-product="' + id + '">' +
    '<img width="96" height="70" src="assets/art/' + (item.image || id) + '.webp" alt="">' +
    '<span><b>' + item.name + '</b><span class="catalog-price">' + priceHTML(item) + '</span>' + item.serve + '</span></button>'
  ).join('');
  showDetails('Японская лапша', 'Каталог продукции',
    '<div class="catalog-list">' + rows + '</div><button class="action" data-action="request">Уточнить условия поставки</button>');
}

function showProduct(id) {
  const item = products[id];
  if (!item) return;
  showDetails(item.name, 'Каталог продукции',
    '<div class="detail-price">' + priceHTML(item) + '</div>' +
    '<img class="bowl" src="assets/art/' + (item.image || id) + '.webp" alt="' + item.name + '">' +
    '<p>' + item.text + '</p><p>' + (item.preparation || item.serve) + '</p>' +
    '<button type="button" class="action" data-action="request" data-selection="' + id + '">Запросить условия поставки</button>' +
    '<button type="button" class="back" data-action="catalog">Весь каталог</button>');
}

function showProduction() {
  const features = document.querySelector('.benefits').cloneNode(true);
  showDetails('Японские технологии и контроль качества', 'Производство',
    '<img class="panorama" src="assets/art/pro-factory-real.webp" alt="Линия по производству лапши">' +
    '<p>Тесто раскатывают в пласты и нарезают на ровные нити. От толщины и ширины нарезки зависит, как лапша впитает бульон или соус.</p>' +
    features.outerHTML +
    '<button type="button" class="action" data-action="catalog">Посмотреть каталог</button>');
}

function showCompany() {
  showDetails('Ramen Dealers <span class="south-word">south</span>', 'О компании',
    '<img class="panorama" src="assets/art/pro-factory-real.webp" alt="Лапша на производственном оборудовании">' +
    '<p>Мы производим японскую лапшу для ресторанов, кафе, магазинов и домашней кухни. В нашем каталоге четыре вида лапши — от тонкой собы до плотного удона.</p>' +
    '<p>Для сотрудничества укажите в заявке ваш город, нужный вид лапши и объём поставки.</p>' +
    '<button type="button" class="action" data-action="partner">Стать партнёром</button>');
}

function showRequest(kind, selection) {
  inquiryType = kind;
  byId('inquiry-title').textContent = titles[kind];
  form.elements.product.value = ['ramen', 'udon', 'gyoza'].includes(selection) ? selection : 'all';
  form.hidden = false;
  draft.hidden = true;
  openDialog(inquiry);
}

document.addEventListener('click', event => {
  const trigger = event.target.closest('button, a, dialog');
  if (priceCard && trigger !== priceCard) closePrice();
  if (!trigger) return;
  if (trigger instanceof HTMLDialogElement) {
    const rect = trigger.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
      trigger.close();
    }
    return;
  }
  if (trigger.hasAttribute('data-dismiss')) return trigger.closest('dialog').close();
  if (trigger.matches('a[href^="#"]') && menu.open) menu.close();
  const { action, product, selection } = trigger.dataset;
  if (product) {
    if (trigger.matches('.noodle') && (event.pointerType === 'touch' || (touchInput.matches && event.detail > 0)) && priceCard !== trigger) {
      revealPrice(trigger);
      return;
    }
    closePrice();
    return showProduct(product);
  }
  if (action === 'menu') openDialog(menu);
  if (action === 'catalog') showCatalog();
  if (action === 'production') showProduction();
  if (action === 'company') showCompany();
  if (Object.hasOwn(titles, action)) showRequest(action, selection);
});

menu.addEventListener('close', () => menuToggle.setAttribute('aria-expanded', 'false'));


// Prepare a mailto draft locally; the visitor explicitly sends the message in their mail app.
form.elements.contact.addEventListener('input', event => event.target.setCustomValidity(''));
form.addEventListener('submit', event => {
  event.preventDefault();
  const contact = form.elements.contact.value.trim();
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/u;
  const phone = /^\+?[\d\s().-]+$/;
  const digits = contact.replace(/\D/g, '').length;
  if (!email.test(contact) && !(phone.test(contact) && digits >= 7 && digits <= 15)) {
    form.elements.contact.setCustomValidity('Укажите номер телефона или электронную почту.');
    form.elements.contact.reportValidity();
    return;
  }
  const product = form.elements.product.selectedOptions[0].textContent;
  const subject = inquiryType === 'partner' ? 'Предложение о сотрудничестве' : 'Запрос условий поставки';
  letter.value = [
    subject + ' — Ramen Dealers south', '',
    'Имя: ' + form.elements.person.value.trim(),
    'Контакт: ' + contact,
    'Продукция: ' + product, '',
    form.elements.message.value.trim()
  ].join('\n').trim();
  form.hidden = true;
  draft.hidden = false;
  byId('inquiry-title').textContent = 'Заявка готова';
  const mailLink = byId('mail-link');
  const address = 'Stasond86@mail.ru';
  const mailSubject = subject + ' — Ramen Dealers south';
  const mailUrl = 'mailto:' + address + '?subject=' + encodeURIComponent(mailSubject)
    + '&body=' + encodeURIComponent(letter.value.replace(/\r?\n/g, '\r\n'));
  mailLink.href = mailUrl;
  statusLine.textContent = 'Подтвердите отправку письма в почтовом приложении. Если оно не открылось, воспользуйтесь кнопкой ниже или скопируйте текст. Заявка ещё не отправлена.';
  inquiry.scrollTop = 0;
  mailLink.focus({preventScroll:true});
  mailLink.click();
});

byId('edit').addEventListener('click', () => {
  showRequest(inquiryType, form.elements.product.value);
  form.elements.person.focus();
});
byId('copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(letter.value);
    statusLine.textContent = 'Текст скопирован.';
  } catch {
    letter.focus();
    letter.select();
    statusLine.textContent = 'Текст выделен. Скопируйте его через меню устройства.';
  }
});
byId('save').addEventListener('click', () => {
  const file = new Blob(['\uFEFF', letter.value], {type:'text/plain;charset=UTF-8'});
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = 'Ramen-Dealers-request.txt';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
});

// Escape dismisses the mobile price preview without opening another panel.
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closePrice();
});

// Progressive, one-time entrance effects; content stays visible without script
// or when the visitor has requested reduced motion.
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.remove('reveal-wait');
      entry.target.classList.add('reveal-in');
      observer.unobserve(entry.target);
    });
  }, {threshold: 0.06});
  const targets = document.querySelectorAll('.advantages, .section-heading, .noodle, .production-copy, .terms-card, .terms-bottom, .partners-copy, .company, .footer');
  targets.forEach(el => {
    if (el.getBoundingClientRect().top < window.innerHeight - 30) return;
    el.classList.add('reveal-wait');
    observer.observe(el);
  });
}

// Keep the pinned header glass effect and the reading-progress line in sync.
const stickyHeader = document.querySelector('.header');
const scrollTopButton = document.querySelector('.scroll-top');
const siteFooter = document.querySelector('.footer');
scrollTopButton.addEventListener('click', () => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelector('.header .brand').focus({preventScroll:true});
  window.scrollTo({top:0, behavior:reduceMotion ? 'instant' : 'smooth'});
});
let headerFrame = 0;
function updateHeader() {
  headerFrame = 0;
  const scroller = document.scrollingElement || document.documentElement;
  const distance = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
  const position = Math.max(0, scroller.scrollTop);
  const progress = distance > 0 ? Math.min(1, position / distance) : 0;
  const footerOverlap = Math.max(0, window.innerHeight - siteFooter.getBoundingClientRect().top);
  stickyHeader.classList.toggle('is-scrolled', position > 8);
  stickyHeader.style.setProperty('--scroll-progress', String(progress));
  scrollTopButton.classList.toggle('is-visible', position > Math.min(520, scroller.clientHeight * .7));
  scrollTopButton.style.setProperty('--footer-overlap', footerOverlap + 'px');
}
function scheduleHeaderUpdate() {
  if (!headerFrame) headerFrame = requestAnimationFrame(updateHeader);
}
updateHeader();
window.addEventListener('scroll', scheduleHeaderUpdate, { passive: true });
window.addEventListener('resize', scheduleHeaderUpdate, { passive: true });
window.addEventListener('pageshow', scheduleHeaderUpdate);
if ('ResizeObserver' in window) {
  const headerResizeObserver = new ResizeObserver(scheduleHeaderUpdate);
  headerResizeObserver.observe(document.querySelector('.site'));
}


// Animate the steam only while the partner photograph is on screen.
const partnerSection = document.querySelector('.partners');
if (partnerSection) {
  if ('IntersectionObserver' in window) {
    const steamObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => entry.target.classList.toggle('steam-active', entry.isIntersecting));
    }, {threshold:0.05});
    steamObserver.observe(partnerSection);
  } else {
    partnerSection.classList.add('steam-active');
  }
}

// Draw every heading accent once, as it comes into view.
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const brushObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.remove('brush-pending');
      entry.target.classList.add('brush-drawn');
      brushObserver.unobserve(entry.target);
    }
  }, {threshold:0.15, rootMargin:'0px 0px -18px 0px'});
  document.querySelectorAll('.brush-line').forEach(line => {
    line.classList.add('brush-pending');
    brushObserver.observe(line);
  });
}
