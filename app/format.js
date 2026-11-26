// DompetKeluarga — format: semua angka uang tampil sebagai rupiah.

function rp(n) {
  return 'Rp ' + Math.round(n).toLocaleString('id-ID');
}

// Rp 1.250.000 -> "Rp 1,25 jt" untuk label grafik yang sempit.
function rpShort(n) {
  if (n >= 1000000) {
    const v = n / 1000000;
    return 'Rp ' + (Number.isInteger(v) ? v : v.toFixed(2).replace(/0$/, '')) + ' jt';
  }
  if (n >= 1000) return 'Rp ' + Math.round(n / 1000) + ' rb';
  return 'Rp ' + Math.round(n);
}

function pct(part, whole) {
  if (!whole) return '0%';
  return (part / whole * 100).toFixed(1).replace('.', ',') + '%';
}

// 13.470.000 -> "13,47 jt" (dipakai di sumbu grafik).
function jt(n) {
  return (n / 1000000).toFixed(2).replace('.', ',');
}
