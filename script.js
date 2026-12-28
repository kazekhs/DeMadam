// De'Madam landing page
// Menu dibaca dari index.html, jadi ganti nama, harga, atau foto cukup di sana.

const WHATSAPP = '6287788530147';
const OPEN_HOUR = 10;
const CLOSE_HOUR = 23;
const LAST_BOOKING = 22 * 60; // jam datang paling akhir, dalam menit

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const rupiah = (n) => 'Rp' + n.toLocaleString('id-ID');
const icon = (name) => `<svg class="icon"><use href="#i-${name}"/></svg>`;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Menu ---------- */

// Lebar foto di popup, dalam persen
const DETAIL_WIDTH = { iga: 104, tomyum: 94, omurice: 100, nasgor: 108, salad: 104, lumpia: 104, kopi: 56, lychee: 72 };

const menu = $$('.dish').map((el) => ({
  el,
  id: el.dataset.id,
  price: Number(el.dataset.price),
  name: $('h4', el).textContent.trim(),
  text: $('.dish-text', el).textContent.trim(),
  img: $('img', el),
}));
const findDish = (id) => menu.find((dish) => dish.id === id);

const cart = new Map(); // id menu -> jumlah

function setQty(id, qty, flyFrom) {
  const added = qty > (cart.get(id) || 0);
  if (qty > 0) cart.set(id, qty);
  else cart.delete(id);
  renderCart();
  if (added && flyFrom) fly(flyFrom);
}

function stepper(dish) {
  const box = document.createElement('div');
  box.className = 'stepper';
  box.setAttribute('role', 'group');
  box.setAttribute('aria-label', 'Jumlah ' + dish.name);
  box.innerHTML = `<button type="button" data-change="-1" aria-label="Kurangi">${icon('minus')}</button><output></output><button type="button" data-change="1" aria-label="Tambah lagi">${icon('plus')}</button>`;
  return box;
}

// Tombol + dan pengatur jumlah di tiap kartu
menu.forEach((dish) => {
  dish.add = document.createElement('button');
  dish.add.type = 'button';
  dish.add.className = 'add';
  dish.add.setAttribute('aria-label', 'Tambah ' + dish.name);
  dish.add.innerHTML = icon('plus') + '<span class="add-text">Tambah</span>';
  dish.add.addEventListener('click', () => {
    setQty(dish.id, 1, dish.img);
    $('[data-change="1"]', dish.stepper).focus({ preventScroll: true });
  });

  dish.stepper = stepper(dish);
  dish.stepper.addEventListener('click', (e) => {
    const button = e.target.closest('[data-change]');
    if (!button) return;
    const change = Number(button.dataset.change);
    setQty(dish.id, cart.get(dish.id) + change, change > 0 && dish.img);
    if (!cart.has(dish.id)) dish.add.focus({ preventScroll: true });
  });

  $('.dish-action', dish.el).append(dish.add, dish.stepper);
});

/* ---------- Pesanan ---------- */

const orderBar = $('#order-bar');
const orderList = $('#order-list');
let bookingInView = false;

const cartCount = () => [...cart.values()].reduce((sum, qty) => sum + qty, 0);
const cartTotal = () => [...cart].reduce((sum, [id, qty]) => sum + findDish(id).price * qty, 0);

function renderCart() {
  const count = cartCount();

  menu.forEach((dish) => {
    const qty = cart.get(dish.id) || 0;
    dish.add.hidden = qty > 0;
    dish.stepper.hidden = qty === 0;
    $('output', dish.stepper).value = qty;
  });

  $$('[data-count]').forEach((el) => { el.hidden = count === 0; el.textContent = count; });
  $$('[data-count-text]').forEach((el) => { el.textContent = count + ' pesanan'; });
  $$('[data-total]').forEach((el) => { el.textContent = rupiah(cartTotal()); });

  $('#order-empty').hidden = count > 0;
  $('#order').hidden = count === 0;
  renderOrderList();
  toggleOrderBar();
}

// Baris yang sudah ada dipertahankan supaya fokus keyboard tidak hilang saat jumlahnya diubah
function renderOrderList() {
  $$('.order-item', orderList).forEach((row) => { if (!cart.has(row.dataset.id)) row.remove(); });
  cart.forEach((qty, id) => {
    const dish = findDish(id);
    let row = $(`.order-item[data-id="${id}"]`, orderList);
    if (!row) {
      row = document.createElement('li');
      row.className = 'order-item';
      row.dataset.id = id;
      row.innerHTML = `<img src="${dish.img.getAttribute('src')}" alt=""><div><b></b><span></span></div>`;
      $('b', row).textContent = dish.name;
      row.append(stepper(dish));
      orderList.append(row);
    }
    $('span', row).textContent = rupiah(dish.price * qty);
    $('output', row).value = qty;
  });
}

orderList.addEventListener('click', (e) => {
  const button = e.target.closest('[data-change]');
  if (!button) return;
  const { id } = button.closest('.order-item').dataset;
  setQty(id, cart.get(id) + Number(button.dataset.change));
});

// Bilah bawah disembunyikan selama formulirnya sedang terlihat
function toggleOrderBar() {
  orderBar.hidden = cartCount() === 0 || bookingInView;
}
new IntersectionObserver((entries) => {
  bookingInView = entries.at(-1).isIntersecting;
  toggleOrderBar();
}, { rootMargin: '-35% 0px' }).observe($('#reservasi'));

// Makanannya terbang ke tombol pesanan, supaya jelas masuk ke mana
function fly(img) {
  if (calm()) return;
  const target = [orderBar, $('#header-book')].map((el) => el.getBoundingClientRect())
    .find((r) => r.width && r.bottom > 0 && r.top < innerHeight);
  if (!target) return;

  const from = img.getBoundingClientRect();
  const copy = new Image();
  copy.src = img.src;
  copy.alt = '';
  copy.className = 'flying';
  Object.assign(copy.style, { left: from.left + 'px', top: from.top + 'px', width: from.width + 'px' });
  document.body.append(copy);

  const x = target.left + 60 - (from.left + from.width / 2);
  const y = target.top + target.height / 2 - (from.top + from.height / 2);
  const flight = copy.animate([
    { transform: 'none' },
    { transform: `translate(${x * 0.4}px, ${y * 0.4 - 90}px) scale(.6)`, offset: 0.45 },
    { transform: `translate(${x}px, ${y}px) scale(.14)` },
  ], { duration: 520, easing: 'cubic-bezier(.4, 0, .5, 1)' });
  flight.onfinish = flight.oncancel = () => copy.remove();
}

/* ---------- Detail menu ---------- */

const detail = $('#detail');
const detailImg = $('#detail-img');
let current = 0;
let qty = 1;

function renderDetail() {
  const dish = menu[current];
  $('#detail-name').textContent = dish.name;
  $('#detail-text').textContent = dish.text + '.';
  $('#detail-price').textContent = rupiah(dish.price);
  $('#detail-qty').value = qty;
  $('#detail-total').textContent = rupiah(dish.price * qty);
  detail.style.setProperty('--card', getComputedStyle(dish.el).getPropertyValue('--card'));
  detailImg.style.setProperty('--w', DETAIL_WIDTH[dish.id] + '%');
}

function showDish(index) {
  current = (index + menu.length) % menu.length;
  qty = 1;
  const { img, name } = menu[current];
  detailImg.width = img.getAttribute('width');
  detailImg.height = img.getAttribute('height');
  detailImg.src = img.getAttribute('src');
  detailImg.alt = name;
  renderDetail();
  if (!calm()) detailImg.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2, .85, .3, 1)' });
}

function closeDetail(then) {
  const done = () => { detail.classList.remove('closing'); detail.close(); if (then) then(); };
  if (calm()) { done(); return; }
  detail.classList.add('closing');
  setTimeout(done, 130);
}

$$('[data-open]').forEach((button) => button.addEventListener('click', () => {
  detail.showModal();
  detail.scrollTop = 0;
  showDish(menu.findIndex((dish) => dish.id === button.dataset.open));
}));
$$('[data-step]').forEach((button) => button.addEventListener('click', () => showDish(current + Number(button.dataset.step))));
$$('[data-qty]').forEach((button) => button.addEventListener('click', () => {
  qty = Math.max(1, qty + Number(button.dataset.qty));
  renderDetail();
}));
$('[data-close]').addEventListener('click', () => closeDetail());
detail.addEventListener('click', (e) => { if (e.target === detail) closeDetail(); }); // klik di luar kotak
$('#detail-add').addEventListener('click', () => {
  const dish = menu[current];
  const added = qty;
  closeDetail(() => setQty(dish.id, (cart.get(dish.id) || 0) + added, dish.img));
});

/* ---------- Reservasi ---------- */

const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

// Semua hitungan waktu memakai WIB, dari mana pun halamannya dibuka
const nowWib = () => new Date(Date.now() + 7 * 3600 * 1000);
const minutesNow = () => nowWib().getUTCHours() * 60 + nowWib().getUTCMinutes();
const dayFromNow = (i) => { const d = nowWib(); return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + i)); };
const isoDate = (date) => date.toISOString().slice(0, 10);
const longDate = (iso) => { const d = new Date(iso + 'T00:00:00Z'); return `${DAYS[d.getUTCDay()]}, ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
const toMinutes = (time) => { const [h, m] = time.split('.').map(Number); return h * 60 + m; };

const form = $('#booking-form');
const done = $('#booking-done');
const nameInput = $('#name');
const dateInput = $('#date');
const timeInput = $('#time');
const noteInput = $('#note');
const otherDate = $('#other-date');
let people = 2;

// Tujuh hari ke depan, ditambah pilihan tanggal lain. Lewat jam 22.00, mulai dari besok.
const firstDay = minutesNow() >= LAST_BOOKING ? 1 : 0;
const dayOptions = Array.from({ length: 7 }, (_, n) => {
  const i = firstDay + n;
  const date = dayFromNow(i);
  const top = i === 0 ? 'Hari ini' : i === 1 ? 'Besok' : DAYS[date.getUTCDay()].slice(0, 3);
  return { value: isoDate(date), top, bottom: date.getUTCDate(), label: longDate(isoDate(date)) };
});
dayOptions.push({ value: 'other', top: 'Tanggal', bottom: 'lain', label: 'Tanggal lain' });
$('#days').innerHTML = dayOptions.map((d, n) => `<label class="day"><input type="radio" name="day" value="${d.value}" aria-label="${d.label}"${n === 0 ? ' checked' : ''}><span>${d.top}</span><b>${d.bottom}</b></label>`).join('');
dateInput.min = isoDate(dayFromNow(firstDay));

for (let m = OPEN_HOUR * 60; m <= LAST_BOOKING; m += 30) {
  const time = String(Math.floor(m / 60)).padStart(2, '0') + '.' + String(m % 60).padStart(2, '0');
  timeInput.add(new Option(time, time));
}

const chosenDate = () => {
  const value = $('input[name="day"]:checked').value;
  return value === 'other' ? dateInput.value : value;
};

// Jam yang sudah lewat hari ini tidak bisa dipilih
function updateTimes() {
  const today = chosenDate() === isoDate(dayFromNow(0));
  [...timeInput.options].slice(1).forEach((option) => { option.disabled = today && toMinutes(option.value) <= minutesNow(); });
  if (timeInput.selectedOptions[0].disabled) timeInput.value = '';
}

function setError(input, message) {
  $('#' + input.id + '-error').textContent = message;
  input.setAttribute('aria-invalid', String(!!message));
}

const checks = [
  [nameInput, () => (nameInput.value.trim() ? '' : 'Tulis nama pemesannya dulu.')],
  [dateInput, () => {
    const date = chosenDate();
    if (!date) return 'Pilih tanggalnya dulu.';
    return date < dateInput.min ? 'Tanggal itu sudah lewat, pilih yang lain.' : '';
  }],
  [timeInput, () => (timeInput.value ? '' : 'Pilih jam datangnya dulu.')],
];

// Setelah pernah gagal terkirim, pesan salahnya hilang begitu isiannya dibetulkan
form.addEventListener('input', () => checks.forEach(([input, check]) => {
  if (input.getAttribute('aria-invalid') === 'true') setError(input, check());
}));

$('#days').addEventListener('change', () => {
  otherDate.hidden = $('input[name="day"]:checked').value !== 'other';
  updateTimes();
});
dateInput.addEventListener('change', updateTimes);
$$('[data-people]').forEach((button) => button.addEventListener('click', () => {
  people = Math.max(1, people + Number(button.dataset.people));
  $('#people').value = people;
}));

function bookingSummary() {
  const lines = [
    'Nama: ' + nameInput.value.trim(),
    'Hari: ' + longDate(chosenDate()),
    'Jam: ' + timeInput.value,
    'Untuk: ' + people + ' orang',
  ];
  if (cart.size) {
    lines.push('Pesanan: ' + [...cart].map(([id, n]) => n + ' ' + findDish(id).name).join(', '));
    lines.push('Perkiraan total: ' + rupiah(cartTotal()));
  }
  if (noteInput.value.trim()) lines.push('Catatan: ' + noteInput.value.trim());
  return lines.join('\n');
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  updateTimes();
  checks.forEach(([input, check]) => setError(input, check()));
  const wrong = checks.map(([input]) => input).find((input) => input.getAttribute('aria-invalid') === 'true');
  if (wrong) { wrong.focus(); return; }

  const summary = bookingSummary();
  const link = `https://wa.me/${WHATSAPP}?text=` + encodeURIComponent("Halo De'Madam, saya mau pesan meja.\n" + summary);
  window.open(link, '_blank', 'noopener');

  $('#summary').textContent = summary;
  $('#open-again').href = link;
  form.hidden = true;
  done.hidden = false;
  done.focus({ preventScroll: true });
  done.scrollIntoView({ block: 'nearest' });
});

$('#edit').addEventListener('click', () => {
  done.hidden = true;
  form.hidden = false;
  nameInput.focus({ preventScroll: true });
});

// Di komputer, kursor langsung masuk ke kolom nama. Di HP tidak, supaya keyboard tidak menutupi formulir.
$$('[data-book]').forEach((link) => link.addEventListener('click', () => {
  if (matchMedia('(hover: hover) and (pointer: fine)').matches && !form.hidden) {
    setTimeout(() => nameInput.focus({ preventScroll: true }), 0);
  }
}));

/* ---------- Jam buka ---------- */

function renderStatus() {
  const hour = nowWib().getUTCHours();
  $('#status').textContent = hour >= OPEN_HOUR && hour < CLOSE_HOUR ? 'Sekarang sedang buka'
    : hour < OPEN_HOUR ? 'Sekarang masih tutup, buka pukul 10.00'
      : 'Sudah tutup, buka lagi besok pukul 10.00';
}

renderStatus();
setInterval(() => { renderStatus(); updateTimes(); }, 60 * 1000);
updateTimes();
renderCart();
