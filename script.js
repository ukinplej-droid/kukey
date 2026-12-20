const $ = id => document.getElementById(id);
const money = n => n.toLocaleString('ru-RU') + ' ₽';

// Корзина (хранится в sessionStorage, чтобы не пропадать при переходе между страницами)
let count = 0, sum = 0, timer;
try { [count, sum] = JSON.parse(sessionStorage.getItem('cart')) || [0, 0]; } catch {}
const showCart = () => { $('cartCount').textContent = count; $('cartSum').textContent = money(sum); };
showCart();
function addToCart(name, price) {
  count++; sum += price;
  try { sessionStorage.setItem('cart', JSON.stringify([count, sum])); } catch {}
  showCart();
  $('toast').textContent = `Добавлено в корзину: ${name}`;
  $('toast').classList.add('show');
  clearTimeout(timer);
  timer = setTimeout(() => $('toast').classList.remove('show'), 2000);
}

// «Блёстки» для мини-клавиатур: у каждой клавиши свой сдвиг узора и своя задержка мерцания
const rnd = n => Math.floor(Math.random() * n);
const sparkle = () => `class="g" style="--gx:${rnd(40)}px;--gy:${rnd(40)}px;--dl:-${(Math.random() * 3.4).toFixed(2)}s"`;

// Готовые сборки (только на главной). Последний параметр - кейкапы с блёстками
const builds = [
  ['KuKey Mini', '60%, линейные, белые кейкапы', 5900, '#1d1d1f', '#f4f4f1'],
  ['KuKey Mint', '75%, тактильные, мятные кейкапы', 8600, '#e9e9e6', '#8fd3b8'],
  ['KuKey Office', 'TKL, тактильные, чёрные кейкапы', 8500, '#9ca1a8', '#2b2b2e'],
  ['KuKey Click', '75%, кликающие, розовые кейкапы', 8800, '#2f4a7a', '#f6c5d3'],
  ['KuKey Galaxy', '75%, тактильные, кейкапы Galaxy Black с блёстками', 9900, '#1d1d1f', '#14151a', true]
];
if ($('cards')) builds.forEach(([name, text, price, c, key, glit]) => {
  const card = document.createElement('article');
  card.className = 'card';
  const keys = Array.from({ length: 40 }, () => glit ? `<i ${sparkle()}></i>` : '<i></i>').join('');
  card.innerHTML = `<div class="mini" style="--c:${c};--k:${key}">${keys}</div>
    <b>${name}</b><small>${text}</small>
    <footer><b>${money(price)}</b><button class="btn">В корзину</button></footer>`;
  card.querySelector('button').onclick = () => addToCart(name, price);
  $('cards').appendChild(card);
});

// Картинки на главной: мини-клавиатура в первом экране и панель Galaxy Black
if ($('heroBoard')) $('heroBoard').innerHTML = Array.from({ length: 48 }, (_, i) => {
  const r = Math.floor(i / 12), col = i % 12;
  if ([0, 11, 47].includes(i)) return '<i style="--k:#ff7a1a"></i>';
  if (r >= 1 && r <= 2 && col >= 4 && col <= 7) return `<i ${sparkle()}></i>`;
  return '<i></i>';
}).join('');
if ($('galaxyBoard')) $('galaxyBoard').innerHTML = Array.from({ length: 56 }, (_, i) =>
  i === 0 || i === 13 ? '<i style="--k:#8b7bff"></i>' : `<i ${sparkle()}></i>`).join('');

// Поиск по готовым сборкам. Со страницы конфигуратора Enter ведёт на главную
function filterBuilds(value) {
  const q = value.trim().toLowerCase();
  let found = 0;
  [...$('cards').children].forEach(c => {
    c.hidden = !c.textContent.toLowerCase().includes(q);
    c.style.display = c.hidden ? 'none' : '';
    if (!c.hidden) found++;
  });
  $('empty').hidden = found > 0;
}
$('search').oninput = e => { if ($('cards')) filterBuilds(e.target.value); };
$('search').onkeydown = e => {
  if (e.key !== 'Enter') return;
  if ($('cards')) $('builds').scrollIntoView();
  else location.href = 'index.html?q=' + encodeURIComponent(e.target.value) + '#builds';
};
const q0 = new URLSearchParams(location.search).get('q');
if (q0 && $('cards')) { $('search').value = q0; filterBuilds(q0); }

// Выпадающий каталог. Названия разделов и ссылки меняются здесь
const catalog = [
  ['Готовые клавиатуры', 'index.html#builds', ['60%', '75%', 'TKL']],
  ['Корпуса', 'index.html#parts', ['Пластиковые', 'Алюминиевые']],
  ['Платы (PCB)', 'index.html#parts', ['60%', '75%', 'TKL']],
  ['Переключатели', 'index.html#parts', ['Линейные', 'Тактильные', 'Кликающие']],
  ['Кейкапы', 'index.html#parts', ['Белые', 'Чёрные', 'Мятные', 'Розовые']],
  ['Стабилизаторы', 'index.html#parts', ['На плату', 'На пластину']],
  ['Кабели', 'index.html#parts', ['USB-C прямые', 'USB-C витые']]
];

function showCategory(i) {
  const [name, href, items] = catalog[i];
  [...$('catTabs').children].forEach((b, j) => b.setAttribute('aria-pressed', i === j));
  $('catBody').innerHTML = `<h3>${name}</h3><div>${items.map(t => `<a href="${href}">${t}</a>`).join('')}</div>`;
}
catalog.forEach(([name], i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = name;
  b.onclick = b.onmouseenter = b.onfocus = () => showCategory(i);
  $('catTabs').appendChild(b);
});
showCategory(0);

function toggleCatalog(open) {
  $('catalog').hidden = $('shade').hidden = !open;
  $('catalogBtn').setAttribute('aria-expanded', open);
  $('catalogBtn').textContent = open ? '✕ Каталог' : '☰ Каталог';
}
$('catalogBtn').onclick = () => toggleCatalog($('catalog').hidden);
$('shade').onclick = () => toggleCatalog(false);
$('catBody').onclick = e => { if (e.target.closest('a')) toggleCatalog(false); };
addEventListener('keydown', e => { if (e.key === 'Escape') toggleCatalog(false); });

