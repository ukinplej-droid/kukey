// Конфигуратор: расцветки, размеры, предпросмотр 2D/3D
// Цены демонстрационные — замените на свои
const options = {
  sizes:    [['60%', 5900], ['75%', 7400], ['TKL', 8200]],
  switches: [['Линейные', 0], ['Тактильные', 300], ['Кликающие', 500]],
  cases:    [['Чёрный', '#1d1d1f', 0], ['Белый', '#e9e9e6', 0], ['Синий', '#2f4a7a', 600], ['Алюминий', '#9ca1a8', 2500]],
  caps:     [['Белые', '#f4f4f1', '#222', 0], ['Чёрные', '#2b2b2e', '#eee', 0], ['Мятные', '#bfe8d6', '#173d30', 900], ['Розовые', '#f6c5d3', '#4a1c2b', 900], ['Ретро', '#c3d1dc', '#e8401f', 1200], ['Galaxy Black', '#14151a', '#e6e6ee', 1500]]
};
// Расцветки из нескольких цветов: модификаторы, надписи на них, акцент, фон 3D-сцены
const extra = {
  'Ретро': { mod: '#2e394b', modlg: '#ff5a36', kacc: '#ff4b2b', scene: '#ff4b2b' },
  'Galaxy Black': { mod: '#101116', modlg: '#e6e6ee', kacc: '#8b7bff', scene: '#23242f' } // блёстки рисуются в style.css (класс .galaxy)
};
// Высота кейкапов по рядам (снизу вверх профиль «чашей»), в долях ширины клавиши
const profile = [.5, .46, .38, .34, .38, .42];
const chosen = { sizes: 0, switches: 0, cases: 0, caps: 0 };

// [код клавиши, подпись, ширина]
const k = (code, label, w = 1) => [code, label, w];
const letters = s => [...s].map(c => k('Key' + c, c));
const main = [
  [k('Escape','Esc'), ...[...'1234567890'].map(d => k('Digit'+d, d)), k('Minus','-'), k('Equal','='), k('Backspace','⌫',2)],
  [k('Tab','Tab',1.5), ...letters('QWERTYUIOP'), k('BracketLeft','['), k('BracketRight',']'), k('Backslash','\\',1.5)],
  [k('CapsLock','Caps',1.75), ...letters('ASDFGHJKL'), k('Semicolon',';'), k('Quote',"'"), k('Enter','Enter',2.25)],
  [k('ShiftLeft','Shift',2.25), ...letters('ZXCVBNM'), k('Comma',','), k('Period','.'), k('Slash','/'), k('ShiftRight','Shift',2.75)],
  [k('ControlLeft','Ctrl',1.25), k('MetaLeft','Win',1.25), k('AltLeft','Alt',1.25), k('Space','',6.25), k('AltRight','Alt',1.25), k('MetaRight','Fn',1.25), k('ContextMenu','Menu',1.25), k('ControlRight','Ctrl',1.25)]
];
const fRow = [k('Escape','Esc'), ...Array.from({length:12}, (_,i) => k('F'+(i+1), 'F'+(i+1)))];

function layout(size) {
  if (size === '60%') return main;
  const rows = main.map(r => [...r]);
  rows[0][0] = k('Backquote','`');
  if (size === '75%') {
    rows[3][11] = k('ShiftRight','Shift',1.75);
    rows[3].push(k('ArrowUp','↑'));
    rows[4] = [...main[4].slice(0,4), k('AltRight','Alt'), k('MetaRight','Fn'), k('ControlRight','Ctrl'), k('ArrowLeft','←'), k('ArrowDown','↓'), k('ArrowRight','→')];
    ['Home','PageUp','PageDown','End'].forEach((c,i) => rows[i].push(k(c, ['Home','PgUp','PgDn','End'][i])));
    return [[...fRow, k('PrintScreen','Prt'), k('Insert','Ins'), k('Delete','Del')], ...rows];
  }
  const gap = k('', '', .25), empty = k('', '', 1);
  const side = [
    [k('Insert','Ins'), k('Home','Home'), k('PageUp','PgUp')],
    [k('Delete','Del'), k('End','End'), k('PageDown','PgDn')],
    [empty, empty, empty],
    [empty, k('ArrowUp','↑'), empty],
    [k('ArrowLeft','←'), k('ArrowDown','↓'), k('ArrowRight','→')]
  ];
  const top = [...fRow, k('','',2), gap, k('PrintScreen','Prt'), k('ScrollLock','Scr'), k('Pause','Pau')];
  return [top, ...rows.map((r,i) => [...r, gap, ...side[i]])];
}

function drawKeyboard() {
  const rows = layout(options.sizes[chosen.sizes][0]);
  const board = $('keyboard');
  board.style.setProperty('--cols', Math.max(...rows.map(r => r.reduce((s,x) => s + x[2], 0))));
  board.innerHTML = '';
  rows.forEach((r, n) => {
    const row = document.createElement('div');
    row.className = 'row';
    const h = profile[n + profile.length - rows.length], t = .13;
    row.style.setProperty('--hk', h);
    row.style.setProperty('--lk', Math.hypot(h, t));
    row.style.setProperty('--a', Math.atan2(h, t) + 'rad');
    r.forEach(([code, label, w]) => {
      const key = document.createElement('div');
      key.className = 'key' + (code === 'Escape' || code === 'Enter' ? ' accent' : '');
      if (!/^(Key|Digit|Minus|Equal|Bracket|Backslash|Semicolon|Quote|Comma|Period|Slash)/.test(code)) key.classList.add('mod');
      key.style.setProperty('--w', w);
      key.dataset.code = code;
      // у каждой клавиши свои «блёстки»: сдвиг узора и момент мерцания
      key.style.setProperty('--gx', Math.floor(Math.random() * 40) + 'px');
      key.style.setProperty('--gy', Math.floor(Math.random() * 40) + 'px');
      key.style.setProperty('--dl', '-' + (Math.random() * 3.4).toFixed(2) + 's');
      if (code) key.appendChild(document.createElement('span')).textContent = label;
      if (code) key.insertAdjacentHTML('beforeend', '<i></i>'.repeat(4)); // боковые грани для 3D
      row.appendChild(key);
    });
    board.appendChild(row);
  });
  board.insertAdjacentHTML('beforeend', '<b></b>'.repeat(6)); // стенки, дно и бортик корпуса
}

const total = () => Object.keys(options).reduce((s, g) => s + options[g][chosen[g]].at(-1), 0);

function apply() {
  const root = document.documentElement.style;
  root.setProperty('--case', options.cases[chosen.cases][1]);
  root.setProperty('--cap', options.caps[chosen.caps][1]);
  root.setProperty('--legend', options.caps[chosen.caps][2]);
  const [name, cap, legend] = options.caps[chosen.caps];
  const x = extra[name] || { mod: cap, modlg: legend, kacc: '#ff7a1a', scene: '#f2f2f0' };
  Object.entries(x).forEach(([key, value]) => root.setProperty('--' + key, value));
  document.documentElement.classList.toggle('galaxy', name === 'Galaxy Black');
  $('price').textContent = money(total());
}

Object.entries(options).forEach(([group, list]) => {
  list.forEach((item, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    if (group === 'cases' || group === 'caps') {
      const mod = group === 'caps' && extra[item[0]]?.mod;
      if (item[0] === 'Galaxy Black') b.classList.add('gal');
      else b.style.background = mod ? `linear-gradient(135deg, ${item[1]} 50%, ${mod} 50%)` : item[1];
      b.title = item[0];
      b.setAttribute('aria-label', item[0]);
    } else b.textContent = item[0];
    b.setAttribute('aria-pressed', i === 0);
    b.onclick = () => {
      chosen[group] = i;
      [...$(group).children].forEach((x, j) => x.setAttribute('aria-pressed', i === j));
      if (group === 'sizes') drawKeyboard();
      apply();
    };
    $(group).appendChild(b);
  });
});


// Ссылка с главной: configurator.html?caps=galaxy сразу включает Galaxy Black
if (/caps=galaxy/.test(location.search)) $('caps').children[options.caps.findIndex(x => x[0] === 'Galaxy Black')].click();

$('addConfig').onclick = () => addToCart(`своя клавиатура ${options.sizes[chosen.sizes][0]}`, total());

// 2D / 3D и вращение
let rx = 50, rz = -20, drag = null;
// Меняем только transform самой клавиатуры и не чаще раза за кадр — так вращение меньше лагает
let frame = 0;
const turn = () => {
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    $('keyboard').style.transform = $('stage').classList.contains('is3d') ? `scale(.9) rotateX(${rx}deg) rotateZ(${rz}deg)` : '';
  });
};
const resetView = () => { rx = 50; rz = -20; turn(); };
function setView(is3d) {
  $('stage').classList.toggle('is3d', is3d);
  $('view3d').setAttribute('aria-pressed', is3d);
  $('view2d').setAttribute('aria-pressed', !is3d);
  $('hint').hidden = !is3d;
  drag = null;
  resetView();
}
$('view2d').onclick = () => setView(false);
$('view3d').onclick = () => setView(true);
$('stage').onpointerdown = e => {
  if (!$('stage').classList.contains('is3d')) return;
  drag = [e.clientX, e.clientY];
  $('stage').setPointerCapture(e.pointerId);
};
$('stage').onpointermove = e => {
  if (!drag) return;
  rz -= (e.clientX - drag[0]) * .4;
  rx = Math.min(75, Math.max(0, rx - (e.clientY - drag[1]) * .4));
  drag = [e.clientX, e.clientY];
  turn();
};
$('stage').onpointerup = $('stage').onpointercancel = () => drag = null;
$('stage').ondblclick = resetView;

// Подсветка клавиш при печати
const press = (e, on) => document.querySelectorAll(`.key[data-code="${e.code}"]`).forEach(x => x.classList.toggle('on', on));
addEventListener('keydown', e => { if (e.target.tagName !== 'INPUT') press(e, true); });
addEventListener('keyup', e => press(e, false));
addEventListener('blur', () => document.querySelectorAll('.key.on').forEach(x => x.classList.remove('on')));

drawKeyboard();
apply();
