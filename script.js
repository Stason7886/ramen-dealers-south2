'use strict';

const products = {
  ramen: {
    name: 'Рамен',
    text: 'Тонкая упругая лапша для насыщенного бульона. Классическое сочетание — ломтики мяса, маринованное яйцо, нори и зелёный лук.',
    serve: 'Для шою-рамена, мисо-рамена и острых супов.'
  },
  udon: {
    name: 'Удон',
    text: 'Толстая пшеничная лапша с мягкой текстурой. Хорошо сочетается с густыми соусами, хрустящими овощами и грибами.',
    serve: 'Для вока, лёгкого бульона с даси или карри.'
  },
  soba: {
    name: 'Соба',
    text: 'Тонкая лапша с характерным вкусом гречки. В холодной подаче её можно дополнить соусом цую, кунжутом и зелёным луком.',
    serve: 'Для холодных закусок, салатов и горячих супов.'
  },
  egg: {
    name: 'Яичная лапша',
    text: 'Золотистая лапша с мягким вкусом. Подходит для домашнего куриного бульона и быстрой обжарки с овощами.',
    serve: 'Для супов, вока с курицей и блюд с морепродуктами.'
  }
};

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
    '<img width="96" height="70" src="assets/art/' + id + '.webp" alt="">' +
    '<span><b>' + item.name + '</b>' + item.serve + '</span></button>'
  ).join('');
  showDetails('Японская лапша', 'Каталог продукции',
    '<div class="catalog-list">' + rows + '</div><button class="action" data-action="request">Уточнить условия поставки</button>');
}

function showProduct(id) {
  const item = products[id];
  if (!item) return;
  showDetails(item.name, 'Каталог продукции',
    '<img class="bowl" src="assets/art/' + id + '.webp" alt="' + item.name + '">' +
    '<p>' + item.text + '</p><p>' + item.serve + '</p>' +
    '<button type="button" class="action" data-action="request" data-selection="' + id + '">Запросить условия поставки</button>' +
    '<button type="button" class="back" data-action="catalog">Весь каталог</button>');
}

function showProduction() {
  const features = document.querySelector('.benefits').cloneNode(true);
  showDetails('Японские технологии и контроль качества', 'Производство',
    '<img class="panorama" src="assets/art/factory.webp" alt="Линия по производству лапши">' +
    '<p>Тесто раскатывают в пласты и нарезают на ровные нити. От толщины и ширины нарезки зависит, как лапша впитает бульон или соус.</p>' +
    features.outerHTML +
    '<button type="button" class="action" data-action="catalog">Посмотреть каталог</button>');
}

function showCompany() {
  showDetails('Ramen Dealers south', 'О компании',
    '<img class="panorama" src="assets/art/castle.webp" alt="Японский замок">' +
    '<p>Мы производим японскую лапшу для ресторанов, кафе, магазинов и домашней кухни. В нашем каталоге четыре вида лапши — от тонкой собы до плотного удона.</p>' +
    '<p>Для сотрудничества укажите в заявке ваш город, нужный вид лапши и объём поставки.</p>' +
    '<button type="button" class="action" data-action="partner">Стать партнёром</button>');
}

function showRequest(kind, selection) {
  inquiryType = kind;
  byId('inquiry-title').textContent = titles[kind];
  form.elements.product.value = selection || 'all';
  form.hidden = false;
  draft.hidden = true;
  openDialog(inquiry);
}

document.addEventListener('click', event => {
  const trigger = event.target.closest('button, a, dialog');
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
  if (product) return showProduct(product);
  if (action === 'menu') openDialog(menu);
  if (action === 'catalog') showCatalog();
  if (action === 'production') showProduction();
  if (action === 'company') showCompany();
  if (Object.hasOwn(titles, action)) showRequest(action, selection);
});

menu.addEventListener('close', () => menuToggle.setAttribute('aria-expanded', 'false'));
window.matchMedia('(min-width: 700px)').addEventListener('change', event => {
  if (event.matches && menu.open) menu.close();
});

// The request stays in the browser. No address or server endpoint has been set.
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
  statusLine.textContent = 'Текст можно скопировать или скачать. Заявка не отправлена.';
  inquiry.scrollTop = 0;
  byId('copy').focus({preventScroll:true});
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

// Background motion is optional. Text and controls are visible even without JS.
(() => {
  const hero = document.querySelector('.hero');
  const flowers = hero.querySelector('.sakura');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const positions = [[2,12,14,-2],[7,8,11,-8],[13,11,13,-6],[38,8,15,-9],[49,10,12,-3],[68,7,14,-1],[73,12,16,-11],[92,8,12,-7],[97,10,15,-4]];
  for (const [left,size,duration,delay] of positions) {
    const petal = document.createElement('i');
    petal.style.cssText = 'left:'+left+'%;--size:'+size+';--fall:'+duration+'s;--offset:'+delay+'s';
    flowers.append(petal);
  }
  let frame = 0;
  function parallax() {
    frame = 0;
    const bounds = hero.getBoundingClientRect();
    if (bounds.bottom < 0 || motion.matches) return;
    const distance = Math.max(0,-bounds.top);
    hero.style.setProperty('--depth', (distance * .087).toFixed(2)+'px');
  }
  function scroll() {
    if (!frame && !motion.matches) frame=requestAnimationFrame(parallax);
  }
  function syncMotion() {
    if (motion.matches) {
      window.removeEventListener('scroll',scroll);
      hero.style.removeProperty('--depth');
      document.querySelectorAll('.arriving').forEach(el=>el.classList.remove('arriving'));
    } else {
      window.addEventListener('scroll', scroll, {passive:true});
      scroll();
    }
  }
  syncMotion();
  motion.addEventListener('change',syncMotion);
  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    for (const {target,isIntersecting} of entries) {
      if (target === hero) {
        hero.classList.toggle('offscreen', !isIntersecting);
      } else if (isIntersecting) {
        observer.unobserve(target);
        if (!motion.matches && !target.matches(':focus-within')) {
          target.classList.add('arriving');
          target.addEventListener('animationend', () => target.classList.remove('arriving'), {once:true});
        }
      }
    }
  },{threshold:0.04});
  observer.observe(hero);
  document.querySelectorAll('.strip, .footer').forEach(el => observer.observe(el));
})();
