// DompetKeluarga — data: keluarga Santoso, Surabaya.
// Semua angka adalah contoh kerja satu rumah tangga. Jumlah tiap kategori
// adalah jumlah persis dari transaksi bertanggal di bawah (November 2026),
// jadi siapa pun bisa menjumlahkannya dan mendapat angka yang sama.

const HOUSEHOLD = {
  name: 'Keluarga Santoso',
  city: 'Surabaya',
  members: 'Budi, Sari & Dimas (9 th)',
  monthLabel: 'November 2026',
  incomes: [
    { source: 'Gaji Budi — teknisi listrik', amount: 8500000 },
    { source: 'Gaji Sari — guru + les privat', amount: 5750000 },
  ],
  income: 14250000,
};

// Urutan kategori dipakai di mana-mana: donat, amplop, filter transaksi.
const CATEGORIES = [
  { id: 'rumah', name: 'Rumah', color: '#0e5f56' },
  { id: 'makan', name: 'Makan', color: '#e8a33d' },
  { id: 'transport', name: 'Transport', color: '#4a7fb5' },
  { id: 'anak', name: 'Anak', color: '#c65d7b' },
  { id: 'kesehatan', name: 'Kesehatan', color: '#6a994e' },
  { id: 'hiburan', name: 'Hiburan', color: '#8a6fc0' },
  { id: 'tabungan', name: 'Tabungan', color: '#2e7d6b' },
  { id: 'lainnya', name: 'Lainnya', color: '#8d8578' },
];

// Ringkasan tiga bulan. `spent` sudah termasuk setoran tabungan.
// byCat harus berjumlah tepat sama dengan `spent` di bulan itu.
const MONTHS = [
  {
    id: 'sep-2026', label: 'Sep 2026', income: 14250000,
    spent: 13980000, saved: 1800000,
    byCat: { rumah: 3420000, makan: 3890000, transport: 1150000, anak: 1460000, kesehatan: 610000, hiburan: 950000, tabungan: 1800000, lainnya: 700000 },
  },
  {
    id: 'oct-2026', label: 'Okt 2026', income: 14250000,
    spent: 13120000, saved: 2000000,
    byCat: { rumah: 3300000, makan: 3450000, transport: 1050000, anak: 1380000, kesehatan: 520000, hiburan: 720000, tabungan: 2000000, lainnya: 700000 },
  },
  {
    id: 'nov-2026', label: 'Nov 2026', income: 14250000,
    spent: 13470000, saved: 2000000,
    byCat: { rumah: 3350000, makan: 3720000, transport: 980000, anak: 1420000, kesehatan: 450000, hiburan: 860000, tabungan: 2000000, lainnya: 690000 },
  },
];

// Amplop November: jatah tiap kategori. Total jatah Rp 13.750.000,
// jadi ada penyangga Rp 500.000 yang belum dijatahkan dari pemasukan.
const ENVELOPES = [
  { cat: 'rumah', allocated: 3400000 },
  { cat: 'makan', allocated: 3600000 },
  { cat: 'transport', allocated: 1100000 },
  { cat: 'anak', allocated: 1500000 },
  { cat: 'kesehatan', allocated: 600000 },
  { cat: 'hiburan', allocated: 800000 },
  { cat: 'tabungan', allocated: 2000000 },
  { cat: 'lainnya', allocated: 750000 },
];

// Tagihan berulang. Tagihan November sudah lunas semua (10/10); tiga
// tagihan Desember ditampilkan sebagai "akan datang" dan bisa ditandai lunas.
const BILLS = [
  // November 2026 — lunas
  { name: 'Cicilan KPR', amount: 2100000, due: 1, month: 'nov', paid: true },
  { name: 'SPP SD Dimas', amount: 650000, due: 1, month: 'nov', paid: true },
  { name: 'Les matematika', amount: 300000, due: 4, month: 'nov', paid: true },
  { name: 'Listrik PLN', amount: 450000, due: 5, month: 'nov', paid: true },
  { name: 'Internet', amount: 350000, due: 7, month: 'nov', paid: true },
  { name: 'Langganan streaming', amount: 99000, due: 7, month: 'nov', paid: true },
  { name: 'Air PDAM', amount: 180000, due: 10, month: 'nov', paid: true },
  { name: 'BPJS Kesehatan', amount: 150000, due: 10, month: 'nov', paid: true },
  { name: 'Iuran RT + keamanan', amount: 270000, due: 15, month: 'nov', paid: true },
  { name: 'Les bahasa Inggris', amount: 160000, due: 21, month: 'nov', paid: true },
  // Desember 2026 — akan datang
  { name: 'Cicilan KPR', amount: 2100000, due: 1, month: 'dec', paid: false },
  { name: 'Listrik PLN', amount: 450000, due: 5, month: 'dec', paid: false },
  { name: 'Internet', amount: 350000, due: 7, month: 'dec', paid: false },
];

// Empat target. `monthly` = setoran rutin per bulan; bulan tersisa dihitung
// dari (target - saved) / monthly, dibulatkan ke atas.
const GOALS = [
  { id: 'darurat', name: 'Dana darurat', target: 12000000, saved: 5400000, monthly: 1200000, note: 'Enam bulan pengeluaran pokok, untuk jaga-jaga.' },
  { id: 'dapur', name: 'Renovasi dapur', target: 8500000, saved: 2125000, monthly: 500000, note: 'Ganti kompor, rak, dan cat ulang.' },
  { id: 'liburan', name: 'Liburan ke Malang', target: 3000000, saved: 1800000, monthly: 300000, note: 'Tiga hari, naik kereta, menginap di rumah saudara.' },
  { id: 'pendidikan', name: 'Pendidikan Dimas', target: 20000000, saved: 6400000, monthly: 800000, note: 'Tabungan masuk SMP, disetor tiap tanggal 1.' },
];

// 35 transaksi November 2026. Jumlah per kategori:
// Rumah 3.350.000 · Makan 3.720.000 · Transport 980.000 · Anak 1.420.000
// Kesehatan 450.000 · Hiburan 860.000 · Tabungan 2.000.000 · Lainnya 690.000
// Total: Rp 13.470.000 — sama persis dengan `spent` November di atas.
const TRANSACTIONS = [
  { day: 1, cat: 'rumah', desc: 'Cicilan KPR Bank BTN', amount: 2100000 },
  { day: 1, cat: 'anak', desc: 'SPP SD Dimas', amount: 650000 },
  { day: 1, cat: 'tabungan', desc: 'Setor dana darurat', amount: 1200000 },
  { day: 1, cat: 'tabungan', desc: 'Setor pendidikan Dimas', amount: 800000 },
  { day: 2, cat: 'makan', desc: 'Belanja Pasar Keputran', amount: 620000 },
  { day: 3, cat: 'transport', desc: 'BBM Pertalite', amount: 200000 },
  { day: 4, cat: 'anak', desc: 'Les matematika', amount: 300000 },
  { day: 5, cat: 'rumah', desc: 'Listrik PLN (token)', amount: 450000 },
  { day: 5, cat: 'kesehatan', desc: 'Iuran BPJS Kesehatan', amount: 150000 },
  { day: 6, cat: 'makan', desc: 'Belanja mingguan Super Indo', amount: 480000 },
  { day: 6, cat: 'lainnya', desc: 'Pulsa + kuota', amount: 150000 },
  { day: 7, cat: 'rumah', desc: 'Internet IndiHome', amount: 350000 },
  { day: 7, cat: 'hiburan', desc: 'Langganan streaming', amount: 99000 },
  { day: 8, cat: 'transport', desc: 'Parkir kantor + mal', amount: 95000 },
  { day: 9, cat: 'makan', desc: 'Warteg Bu Tini (makan siang)', amount: 85000 },
  { day: 10, cat: 'rumah', desc: 'Air PDAM', amount: 180000 },
  { day: 10, cat: 'kesehatan', desc: 'Obat flu Dimas', amount: 120000 },
  { day: 11, cat: 'anak', desc: 'Buku + alat tulis', amount: 185000 },
  { day: 12, cat: 'transport', desc: 'BBM Pertalite', amount: 210000 },
  { day: 12, cat: 'lainnya', desc: 'Pakaian Dimas (seragam)', amount: 320000 },
  { day: 13, cat: 'makan', desc: 'Belanja Pasar Keputran', amount: 590000 },
  { day: 14, cat: 'anak', desc: 'Jajan sekolah (seminggu)', amount: 125000 },
  { day: 15, cat: 'rumah', desc: 'Iuran RT + keamanan', amount: 270000 },
  { day: 15, cat: 'hiburan', desc: 'Makan luar keluarga', amount: 385000 },
  { day: 16, cat: 'makan', desc: 'Belanja mingguan Super Indo', amount: 520000 },
  { day: 17, cat: 'lainnya', desc: 'Sabun + kebutuhan rumah', amount: 145000 },
  { day: 18, cat: 'transport', desc: 'Ojek online (hujan)', amount: 175000 },
  { day: 19, cat: 'kesehatan', desc: 'Vitamin + madu', amount: 180000 },
  { day: 20, cat: 'makan', desc: 'Belanja Pasar Keputran', amount: 640000 },
  { day: 21, cat: 'anak', desc: 'Les bahasa Inggris', amount: 160000 },
  { day: 21, cat: 'hiburan', desc: 'Tiket bioskop (3 orang)', amount: 240000 },
  { day: 22, cat: 'transport', desc: 'Servis motor + oli', amount: 300000 },
  { day: 24, cat: 'makan', desc: 'Belanja mingguan + ayam', amount: 785000 },
  { day: 25, cat: 'lainnya', desc: 'Fotokopi + print', amount: 75000 },
  { day: 26, cat: 'hiburan', desc: 'Jajan akhir pekan', amount: 136000 },
];

// Lima aturan yang dipakai situs ini — tiap aturan menunjuk alatnya.
const RULES = [
  { title: 'Bayar diri sendiri dulu', body: 'Tanggal 1, sebelum apa pun, setor tabungan. November: Rp 2.000.000 pindah ke dana darurat dan pendidikan Dimas sebelum belanja apa pun.', tool: '#/target', toolName: 'Target' },
  { title: 'Satu amplop, satu urusan', body: 'Uang makan tidak boleh menambal uang hiburan. Kalau satu amplop jebol, pindahkan dana secara sadar di halaman Amplop — jangan diam-diam.', tool: '#/amplop', toolName: 'Amplop' },
  { title: 'Catat di hari yang sama', body: 'Struk yang menumpuk seminggu pasti ada yang hilang. Tiap transaksi di halaman ini dicatat pada tanggal terjadinya, lengkap dengan kategorinya.', tool: '#/transaksi', toolName: 'Transaksi' },
  { title: 'Tagihan dijadwalkan, bukan diingat', body: 'Sepuluh tagihan November jatuh tempo tanggal 1–21 dan semuanya lunas tepat waktu, karena tanggalnya tertulis — bukan dihafal.', tool: '#/tagihan', toolName: 'Tagihan' },
  { title: 'Tinjau tiap akhir bulan', body: 'Bandingkan tiga bulan terakhir: belanja turun dari Rp 13.980.000 (Sep) ke Rp 13.470.000 (Nov) sementara tabungan naik ke 14,0%. Yang diukur, yang membaik.', tool: '#/', toolName: 'Beranda' },
];
