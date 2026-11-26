// DompetKeluarga — views: router hash + enam halaman, semua kontrol hidup.
// Keadaan yang diubah pengguna (bulan aktif, jatah amplop, tagihan, target,
// transaksi tambahan) disimpan di `state` dan dirender ulang tanpa muat ulang.

const state = {
  monthIdx: 2, // November 2026
  allocations: Object.fromEntries(ENVELOPES.map((e) => [e.cat, e.allocated])),
  bills: BILLS.map((b) => ({ ...b })),
  goals: GOALS.map((g) => ({ ...g })),
  extraTx: [],
};

function catById(id) { return CATEGORIES.find((c) => c.id === id); }
function month() { return MONTHS[state.monthIdx]; }
function allTx() { return [...TRANSACTIONS, ...state.extraTx]; }

function spentByCat(list) {
  const out = Object.fromEntries(CATEGORIES.map((c) => [c.id, 0]));
  for (const t of list) out[t.cat] += t.amount;
  return out;
}

// ---------- Router ----------
const ROUTES = [
  { hash: '#/', name: 'Beranda', render: renderDashboard },
  { hash: '#/amplop', name: 'Amplop', render: renderEnvelopes },
  { hash: '#/tagihan', name: 'Tagihan', render: renderBills },
  { hash: '#/transaksi', name: 'Transaksi', render: renderTransactions },
  { hash: '#/target', name: 'Target', render: renderGoals },
  { hash: '#/panduan', name: 'Panduan', render: renderGuide },
];

function currentRoute() {
  const h = location.hash || '#/';
  return ROUTES.find((r) => r.hash === h) || ROUTES[0];
}

function render() {
  const route = currentRoute();
  document.querySelectorAll('nav a').forEach((a) => {
    if (a.getAttribute('href') === route.hash) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  document.getElementById('view').innerHTML = route.render();
  bindView(route.hash);
  window.scrollTo(0, 0);
}

// ---------- Beranda ----------
function overspentCats(m) {
  return CATEGORIES.filter((c) => m.byCat[c.id] > state.allocations[c.id] && m.id === 'nov-2026');
}

function renderDashboard() {
  const m = month();
  const leftover = m.income - m.spent;
  const rate = m.saved / m.income * 100;
  const parts = CATEGORIES.map((c) => ({ value: m.byCat[c.id], color: c.color }));
  const over = overspentCats(m);
  const decUnpaid = state.bills.filter((b) => b.month === 'dec' && !b.paid);
  const decTotal = decUnpaid.reduce((s, b) => s + b.amount, 0);
  return ''
    + '<section class="hero"><h1>Uang bulan ini, kelihatan ujungnya.</h1>'
    + '<p>Anggaran ' + HOUSEHOLD.name + ' (' + HOUSEHOLD.members + '), ' + HOUSEHOLD.city
    + ' — pemasukan ' + rp(HOUSEHOLD.income) + ' per bulan, dicatat sampai rupiah terakhir.</p>'
    + monthSwitcher()
    + '</section>'
    + '<section class="kpis" aria-label="Ringkasan bulan">'
    + kpi('Pemasukan', rp(m.income), 'Budi ' + rp(8500000) + ' + Sari ' + rp(5750000))
    + kpi('Terpakai', rp(m.spent), pct(m.spent, m.income) + ' dari pemasukan')
    + kpi('Ditabung', rp(m.saved), rate.toFixed(1).replace('.', ',') + '% dari pemasukan')
    + kpi('Sisa', rp(leftover), leftover >= 0 ? 'Untuk penyangga bulan depan' : 'Bulan ini tekor')
    + '</section>'
    + (over.length
      ? '<section class="alert"><strong>Amplop jebol di ' + m.label + ':</strong> '
        + over.map((c) => c.name + ' lewat ' + rp(m.byCat[c.id] - state.allocations[c.id])).join(' · ')
        + '. Lihat dan pindahkan dana di <a href="#/amplop">Amplop</a>.</section>'
      : '<section class="oknote"><strong>Semua amplop aman di ' + m.label + '.</strong> Tidak ada kategori yang melewati jatahnya.</section>')
    + '<section class="grid2"><div class="card"><h2>Belanja ' + m.label + ' per kategori</h2>'
    + '<div class="donut-wrap">' + donutSVG(parts, 200)
    + '<ul class="legend">' + CATEGORIES.map((c) =>
      '<li><span class="dot" style="background:' + c.color + '"></span>' + c.name
      + ' <b>' + rp(m.byCat[c.id]) + '</b> <span class="muted">(' + pct(m.byCat[c.id], m.spent) + ')</span></li>').join('')
    + '</ul></div></div>'
    + '<div class="card"><h2>Belanja tiga bulan terakhir</h2>'
    + barsSVG(MONTHS, 520, 220)
    + '<p class="muted">Belanja turun dari ' + rp(MONTHS[0].spent) + ' (Sep) ke ' + rp(m.spent) + ' (' + m.label + ') sementara tabungan naik.</p>'
    + '<h2 class="sub">Tingkat tabungan</h2>'
    + lineSVG(MONTHS.map((x) => ({ label: x.label, value: x.saved / x.income * 100 })), 520, 180)
    + '</div></section>'
    + '<section class="card"><h2>Tagihan Desember yang akan datang</h2>'
    + '<p>' + decUnpaid.length + ' tagihan belum dibayar, total <b>' + rp(decTotal) + '</b>. '
    + 'Yang paling besar: Cicilan KPR ' + rp(2100000) + ' (tgl 1). '
    + 'Atur semuanya di <a href="#/tagihan">Tagihan</a>.</p></section>'
    + '<section class="card"><h2>Dari mana angka-angka ini?</h2>'
    + '<p>Setiap total kategori di atas adalah jumlah dari transaksi bertanggal di halaman '
    + '<a href="#/transaksi">Transaksi</a> — ' + TRANSACTIONS.length + ' baris November, total ' + rp(13470000)
    + '. Jumlahkan sendiri dan angkanya sama. Cara kerjanya dijelaskan di <a href="#/panduan">Panduan</a>.</p></section>';
}

function monthSwitcher() {
  return '<div class="switcher" role="group" aria-label="Pilih bulan">'
    + MONTHS.map((m, i) => '<button data-month="' + i + '" class="' + (i === state.monthIdx ? 'on' : '') + '">' + m.label + '</button>').join('')
    + '</div>';
}

function kpi(label, value, sub) {
  return '<div class="kpi"><span class="kpi-lab">' + label + '</span><span class="kpi-val">' + value + '</span><span class="kpi-sub">' + sub + '</span></div>';
}

// ---------- Amplop ----------
function renderEnvelopes() {
  // Jatah amplop dicatat untuk November, jadi "terpakai" selalu November —
  // apa pun bulan yang sedang dipilih di Beranda.
  const spent = MONTHS[2].byCat;
  const totalAlloc = Object.values(state.allocations).reduce((a, b) => a + b, 0);
  const buffer = HOUSEHOLD.income - totalAlloc;
  const over = buffer < 0;
  return ''
    + '<section class="hero"><h1>Amplop: satu urusan, satu kantong.</h1>'
    + '<p>Jatah November untuk tiap kategori. Ubah jatahnya, atau pindahkan dana antar amplop — '
    + 'sisa dan peringatan ikut berubah seketika.</p></section>'
    + '<section class="card"><h2>Total jatah vs pemasukan</h2>'
    + '<p class="bigline">Dijatahkan <b>' + rp(totalAlloc) + '</b> dari pemasukan <b>' + rp(HOUSEHOLD.income) + '</b> — '
    + (over
      ? '<span class="bad">melebihi pemasukan ' + rp(-buffer) + '. Kurangi salah satu jatah.</span>'
      : 'penyangga belum dijatahkan <b>' + rp(buffer) + '</b>.')
    + '</p>'
    + '<div class="meter"><div class="meter-fill" style="width:' + Math.min(100, totalAlloc / HOUSEHOLD.income * 100).toFixed(1) + '%"></div></div>'
    + '<p class="muted">' + pct(totalAlloc, HOUSEHOLD.income) + ' pemasukan sudah punya amplop.</p></section>'
    + '<section class="envgrid">'
    + CATEGORIES.map((c) => {
      const alloc = state.allocations[c.id], sp = spent[c.id], rest = alloc - sp;
      return '<article class="card env"><h3><span class="dot" style="background:' + c.color + '"></span>' + c.name + '</h3>'
        + '<label>Jatah <input type="number" min="0" step="50000" value="' + alloc + '" data-alloc="' + c.id + '" aria-label="Jatah ' + c.name + '"> </label>'
        + envelopeBarSVG(sp, alloc, c.color)
        + '<p>Terpakai <b>' + rp(sp) + '</b> dari ' + rp(alloc) + '</p>'
        + '<p class="' + (rest < 0 ? 'bad' : 'good') + '">' + (rest < 0 ? 'Jebol ' + rp(-rest) : 'Sisa ' + rp(rest)) + ' · ' + pct(sp, alloc) + '</p>'
        + '</article>';
    }).join('')
    + '</section>'
    + '<section class="card"><h2>Pindah dana antar amplop</h2>'
    + '<form id="moveForm" class="moveform"><label>Dari <select id="moveFrom">'
    + CATEGORIES.map((c) => '<option value="' + c.id + '">' + c.name + '</option>').join('')
    + '</select></label>'
    + '<label>Ke <select id="moveTo">'
    + CATEGORIES.map((c, i) => '<option value="' + c.id + '"' + (i === 1 ? ' selected' : '') + '>' + c.name + '</option>').join('')
    + '</select></label>'
    + '<label>Jumlah <input id="moveAmount" type="number" min="10000" step="10000" value="100000" aria-label="Jumlah pindahan"></label>'
    + '<button type="submit">Pindahkan</button></form>'
    + '<p id="moveMsg" class="muted">Contoh: pindahkan Rp 100.000 dari Rumah ke Makan bila belanja membengkak.</p></section>';
}

// ---------- Tagihan ----------
function billRows(list) {
  return list.map((b, i) => {
    const idx = state.bills.indexOf(b);
    return '<tr><td>' + b.name + '</td><td>' + rp(b.amount) + '</td><td>tgl ' + b.due + '</td>'
      + '<td><span class="badge ' + (b.paid ? 'paid' : 'due') + '">' + (b.paid ? 'Lunas' : 'Belum') + '</span></td>'
      + '<td><button data-bill="' + idx + '">' + (b.paid ? 'Batalkan lunas' : 'Tandai lunas') + '</button></td></tr>';
  }).join('');
}

function renderBills() {
  const nov = state.bills.filter((b) => b.month === 'nov');
  const dec = state.bills.filter((b) => b.month === 'dec');
  const novPaid = nov.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);
  const novTotal = nov.reduce((s, b) => s + b.amount, 0);
  const decUnpaid = dec.filter((b) => !b.paid).reduce((s, b) => s + b.amount, 0);
  return ''
    + '<section class="hero"><h1>Tagihan: dijadwalkan, bukan diingat.</h1>'
    + '<p>Sepuluh tagihan November jatuh tempo tanggal 1–21 dan semuanya lunas. '
    + 'Tiga tagihan Desember sudah tertulis — tandai lunas begitu dibayar.</p></section>'
    + '<section class="card"><h2>November 2026 — ' + nov.filter((b) => b.paid).length + ' dari ' + nov.length + ' lunas</h2>'
    + '<p>Lunas <b>' + rp(novPaid) + '</b> dari total <b>' + rp(novTotal) + '</b>.</p>'
    + '<table><thead><tr><th>Tagihan</th><th>Jumlah</th><th>Jatuh tempo</th><th>Status</th><th></th></tr></thead><tbody>'
    + billRows(nov) + '</tbody></table></section>'
    + '<section class="card"><h2>Desember 2026 — akan datang</h2>'
    + '<p>Belum dibayar: <b>' + rp(decUnpaid) + '</b>. Cicilan KPR jatuh tempo paling dulu, tanggal 1.</p>'
    + '<table><thead><tr><th>Tagihan</th><th>Jumlah</th><th>Jatuh tempo</th><th>Status</th><th></th></tr></thead><tbody>'
    + billRows(dec) + '</tbody></table></section>';
}

// ---------- Transaksi ----------
function renderTransactions() {
  const spent = spentByCat(allTx());
  const total = allTx().reduce((s, t) => s + t.amount, 0);
  return ''
    + '<section class="hero"><h1>Transaksi: semua tercatat.</h1>'
    + '<p>' + TRANSACTIONS.length + ' baris November 2026, total <b>' + rp(13470000) + '</b>. '
    + 'Saring per kategori, cari nama tokonya, atau tambah baris baru — total ikut bergerak.</p></section>'
    + '<section class="card"><div class="filters"><label>Kategori <select id="fCat"><option value="">Semua</option>'
    + CATEGORIES.map((c) => '<option value="' + c.id + '">' + c.name + '</option>').join('')
    + '</select></label>'
    + '<label>Cari <input id="fText" type="search" placeholder="mis. pasar, BBM, les" aria-label="Cari transaksi"></label></div>'
    + '<table id="txTable"><thead><tr><th>Tgl</th><th>Keterangan</th><th>Kategori</th><th>Jumlah</th></tr></thead>'
    + '<tbody id="txBody"></tbody></table>'
    + '<p id="txTotal" class="bigline"></p></section>'
    + '<section class="card"><h2>Tambah transaksi</h2>'
    + '<form id="addTx" class="addform">'
    + '<label>Tanggal <input id="txDay" type="number" min="1" max="30" value="27" aria-label="Tanggal"></label>'
    + '<label>Kategori <select id="txCat">' + CATEGORIES.map((c) => '<option value="' + c.id + '">' + c.name + '</option>').join('') + '</select></label>'
    + '<label>Keterangan <input id="txDesc" type="text" placeholder="mis. Belanja Pasar Keputran" aria-label="Keterangan"></label>'
    + '<label>Jumlah (Rp) <input id="txAmount" type="number" min="1000" step="1000" value="50000" aria-label="Jumlah rupiah"></label>'
    + '<button type="submit">Tambah</button></form>'
    + '<p id="addMsg" class="muted">Baris baru langsung masuk tabel dan mengubah total kategori.</p></section>'
    + '<section class="card"><h2>Total per kategori (dari baris di atas)</h2><ul class="legend">'
    + CATEGORIES.map((c) => '<li><span class="dot" style="background:' + c.color + '"></span>' + c.name + ' <b>' + rp(spent[c.id]) + '</b></li>').join('')
    + '</ul><p class="muted">Total semua baris: <b>' + rp(total) + '</b>' + (state.extraTx.length ? ' (termasuk ' + state.extraTx.length + ' baris tambahan)' : '') + '.</p></section>';
}

function paintTxRows() {
  const cat = document.getElementById('fCat').value;
  const q = document.getElementById('fText').value.trim().toLowerCase();
  const rows = allTx()
    .filter((t) => (!cat || t.cat === cat) && (!q || t.desc.toLowerCase().includes(q)))
    .sort((a, b) => a.day - b.day);
  document.getElementById('txBody').innerHTML = rows.length
    ? rows.map((t) => '<tr><td>' + t.day + ' Nov</td><td>' + esc(t.desc) + '</td><td>' + catById(t.cat).name + '</td><td class="num">' + rp(t.amount) + '</td></tr>').join('')
    : '<tr><td colspan="4">Tidak ada transaksi yang cocok. Coba kata lain.</td></tr>';
  const sum = rows.reduce((s, t) => s + t.amount, 0);
  document.getElementById('txTotal').textContent = rows.length + ' baris · total ' + rp(sum);
}

function esc(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// ---------- Target ----------
function monthsToGo(g) {
  if (g.saved >= g.target) return 0;
  return Math.ceil((g.target - g.saved) / g.monthly);
}

function renderGoals() {
  return ''
    + '<section class="hero"><h1>Target: uang punya tujuan.</h1>'
    + '<p>Empat target keluarga Santoso. Setoran rutin tiap bulan sudah dihitung — '
    + 'tombol di bawah menambah setoran dan bulan tersisa ikut berkurang.</p></section>'
    + '<section class="goalgrid">'
    + state.goals.map((g, i) => {
      const p = g.saved / g.target * 100;
      const left = monthsToGo(g);
      return '<article class="card goal"><h3>' + g.name + '</h3><p class="muted">' + g.note + '</p>'
        + '<div class="meter"><div class="meter-fill" style="width:' + Math.min(100, p).toFixed(1) + '%"></div></div>'
        + '<p><b>' + rp(g.saved) + '</b> dari ' + rp(g.target) + ' · ' + p.toFixed(1).replace('.', ',') + '%</p>'
        + '<p>' + (left === 0 ? '<span class="good"><b>Tercapai!</b></span>' : 'Sisa <b>' + left + ' bulan</b> lagi dengan setoran ' + rp(g.monthly) + '/bulan') + '</p>'
        + '<p><button data-goal="' + i + '" data-add="100000">+ Rp 100 rb</button> '
        + '<button data-goal="' + i + '" data-add="500000">+ Rp 500 rb</button></p>'
        + '</article>';
    }).join('')
    + '</section>'
    + '<section class="card"><h2>Kenapa empat target ini?</h2>'
    + '<p>Dana darurat diutamakan karena satu pemasukan bergantung pada pekerjaan Budi. '
    + 'Pendidikan Dimas disetor tiap tanggal 1 bersama dana darurat — lihat barisnya di '
    + '<a href="#/transaksi">Transaksi</a> tanggal 1 November.</p></section>';
}

// ---------- Panduan ----------
function renderGuide() {
  return ''
    + '<section class="hero"><h1>Panduan: lima aturan yang dipakai situs ini.</h1>'
    + '<p>Bukan teori — tiap aturan di bawah langsung menunjuk alat yang menjalankannya di situs ini.</p></section>'
    + '<section class="rules">'
    + RULES.map((r, i) => '<article class="card rule"><span class="rulenum">' + (i + 1) + '</span><h3>' + r.title + '</h3><p>' + r.body + '</p><p><a href="' + r.tool + '">Buka ' + r.toolName + ' →</a></p></article>').join('')
    + '</section>'
    + '<section class="card"><h2>Sumber &amp; metode</h2>'
    + '<p><b>Contoh kerja:</b> keluarga Santoso adalah contoh fiktif yang dibuat untuk situs ini — '
    + 'nama, pekerjaan, dan semua angka adalah ilustrasi yang konsisten satu sama lain, bukan data orang sungguhan.</p>'
    + '<p><b>Metode:</b> tiap total kategori adalah jumlah transaksi bertanggal di halaman Transaksi; '
    + 'jatah amplop mengikuti aturan 50/30/20 yang disesuaikan (kebutuhan 65%, keinginan 11%, tabungan 14%, penyangga 10% dari pemasukan Rp 14.250.000); '
    + 'bulan tersisa tiap target dihitung dari setoran rutin per bulan.</p>'
    + '<p><b>Cara memakai situs ini untuk rumah tanggamu:</b> ubah jatah di halaman Amplop sesuai pemasukanmu, '
    + 'ganti transaksi di halaman Transaksi dengan belanjamu sendiri, dan atur target di halaman Target. '
    + 'Situs ini berjalan dari berkas statis tanpa jaringan — tidak ada data yang keluar dari perambanmu.</p></section>';
}

// ---------- Pengikatan kontrol ----------
function bindView(hash) {
  document.querySelectorAll('[data-month]').forEach((b) => {
    b.addEventListener('click', () => { state.monthIdx = Number(b.dataset.month); render(); });
  });
  document.querySelectorAll('[data-alloc]').forEach((inp) => {
    inp.addEventListener('change', () => {
      const v = Math.max(0, Math.round(Number(inp.value) || 0));
      state.allocations[inp.dataset.alloc] = v;
      render();
    });
  });
  const moveForm = document.getElementById('moveForm');
  if (moveForm) {
    moveForm.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const from = document.getElementById('moveFrom').value;
      const to = document.getElementById('moveTo').value;
      const amt = Math.round(Number(document.getElementById('moveAmount').value) || 0);
      const msg = document.getElementById('moveMsg');
      if (from === to) { msg.textContent = 'Pilih dua amplop yang berbeda.'; msg.className = 'bad'; return; }
      if (amt <= 0) { msg.textContent = 'Jumlah harus lebih dari Rp 0.'; msg.className = 'bad'; return; }
      if (state.allocations[from] < amt) { msg.textContent = 'Amplop ' + catById(from).name + ' hanya berisi ' + rp(state.allocations[from]) + ' — kurangi jumlahnya.'; msg.className = 'bad'; return; }
      state.allocations[from] -= amt;
      state.allocations[to] += amt;
      render();
      document.getElementById('moveMsg').textContent = 'Berhasil: ' + rp(amt) + ' pindah dari ' + catById(from).name + ' ke ' + catById(to).name + '.';
      document.getElementById('moveMsg').className = 'good';
    });
  }
  document.querySelectorAll('[data-bill]').forEach((b) => {
    b.addEventListener('click', () => {
      const bill = state.bills[Number(b.dataset.bill)];
      bill.paid = !bill.paid;
      render();
    });
  });
  const fCat = document.getElementById('fCat');
  const fText = document.getElementById('fText');
  if (fCat && fText) {
    paintTxRows();
    fCat.addEventListener('change', paintTxRows);
    fText.addEventListener('input', paintTxRows);
  }
  const addTx = document.getElementById('addTx');
  if (addTx) {
    addTx.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const day = Math.min(30, Math.max(1, Math.round(Number(document.getElementById('txDay').value) || 1)));
      const desc = document.getElementById('txDesc').value.trim();
      const amount = Math.round(Number(document.getElementById('txAmount').value) || 0);
      const msg = document.getElementById('addMsg');
      if (!desc) { msg.textContent = 'Isi dulu keterangannya.'; msg.className = 'bad'; return; }
      if (amount <= 0) { msg.textContent = 'Jumlah harus lebih dari Rp 0.'; msg.className = 'bad'; return; }
      state.extraTx.push({ day, cat: document.getElementById('txCat').value, desc, amount });
      render();
      document.getElementById('addMsg').textContent = 'Ditambahkan: ' + desc + ' — ' + rp(amount) + '.';
      document.getElementById('addMsg').className = 'good';
    });
  }
  document.querySelectorAll('[data-goal]').forEach((b) => {
    b.addEventListener('click', () => {
      const g = state.goals[Number(b.dataset.goal)];
      g.saved = Math.min(g.target, g.saved + Number(b.dataset.add));
      render();
    });
  });
}
