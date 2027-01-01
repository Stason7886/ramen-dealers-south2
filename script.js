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

function openDialog(dialog) {
  const current = document.querySelector('dialog[open]');
  if (current && current !== dialog) current.close();
  if (!dialog.open) dialog.showModal();
  menuToggle.setAttribute('aria-expanded', String(dialog === menu));
  dialog.scrollTop = 0;
  dialog.querySelector('.close').focus({preventScroll:true});
}

function showDetails(title, tag, body) {
  // All templates are internal.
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
    '<div class="catalog-list">' + rows + '</div><a class="action" href="#terms">Условия поставки</a>');
}

function showProduct(id) {
  const item = products[id];
  if (!item) return;
  showDetails(item.name, 'Каталог продукции',
    '<div class="detail-price">' + priceHTML(item) + '</div>' +
    '<img class="bowl" src="assets/art/' + (item.image || id) + '.webp" alt="' + item.name + '">' +
    '<p>' + item.text + '</p><p>' + (item.preparation || item.serve) + '</p>' +
    '<a class="action" href="#terms">Условия поставки</a>' +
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
    '<p>Мы производим японскую лапшу для ресторанов, кафе, магазинов и домашней кухни. Специализируемся на двух видах пшеничной лапши — рамене и удоне.</p>' +
    '<a class="action" href="#partners">Стать партнёром</a>');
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
  if (trigger.matches('a[href^="#"]')) document.querySelector('dialog[open]')?.close();
  const { action, product } = trigger.dataset;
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
});

menu.addEventListener('close', () => menuToggle.setAttribute('aria-expanded', 'false'));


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
const floatingChat = document.querySelector('.floating-chat');
const chatToggle = floatingChat.querySelector('.chat-toggle');
const chatLinks = document.querySelector('#chat-links');
document.querySelectorAll('.contact-channels a').forEach(link => chatLinks.append(link.cloneNode(true)));
function setChat(open) {
  chatToggle.setAttribute('aria-expanded', String(open));
  chatLinks.inert = !open;
}
chatToggle.addEventListener('click', () => setChat(chatLinks.inert));
document.addEventListener('click', e => {
  if (!chatLinks.inert && !chatToggle.contains(e.target)) setChat(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !chatLinks.inert) {
    setChat(false);
    chatToggle.focus({preventScroll:true});
  }
});
floatingChat.addEventListener('focusout', e => {
  if (e.relatedTarget && !floatingChat.contains(e.relatedTarget)) setChat(false);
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
  const visible = position > Math.min(520, scroller.clientHeight * .7);
  for (const control of [scrollTopButton, floatingChat]) {
    control.classList.toggle('is-visible', visible);
    control.style.setProperty('--footer-overlap', footerOverlap + 'px');
  }
  if (!visible && !chatLinks.inert) setChat(false);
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

const phoneCopy = document.querySelector('#copy-phone');
let copyTimer;
phoneCopy.addEventListener('click', async () => {
  const message = phoneCopy.querySelector('span');
  try {
    await navigator.clipboard.writeText('+79661114444');
    message.textContent = 'Номер скопирован';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(document.querySelector('.contact-phone a'));
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    message.textContent = 'Скопируйте выделенный номер';
  }
  clearTimeout(copyTimer);
  copyTimer = setTimeout(() => message.textContent = '', 2400);
});
