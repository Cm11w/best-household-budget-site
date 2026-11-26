// DompetKeluarga — charts: grafik SVG yang digambar tangan, tanpa pustaka.
// Tiap fungsi mengembalikan string SVG yang siap dimasukkan ke halaman.

function donutSVG(parts, size) {
  const total = parts.reduce((s, p) => s + p.value, 0);
  const cx = size / 2, cy = size / 2, r = size / 2 - 14, thick = 34;
  let a0 = -Math.PI / 2, arcs = '';
  for (const p of parts) {
    const frac = p.value / total;
    const a1 = a0 + frac * Math.PI * 2;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    arcs += '<path d="M ' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + '" fill="none" stroke="' + p.color + '" stroke-width="' + thick + '"/>';
    a0 = a1;
  }
  return '<svg viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="Donat belanja per kategori">'
    + arcs
    + '<text x="' + cx + '" y="' + (cy - 4) + '" text-anchor="middle" class="donut-num">' + rpShort(total) + '</text>'
    + '<text x="' + cx + '" y="' + (cy + 18) + '" text-anchor="middle" class="donut-lab">terpakai</text>'
    + '</svg>';
}

function barsSVG(months, width, height) {
  const max = Math.max(...months.map((m) => m.spent)) * 1.08;
  const padL = 46, padB = 26, padT = 12;
  const bw = (width - padL - 20) / months.length;
  const barW = Math.min(64, bw * 0.55);
  let out = '<svg viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="Belanja tiga bulan">';
  for (let g = 0; g <= 2; g++) {
    const v = max * g / 2;
    const y = padT + (height - padB - padT) * (1 - g / 2);
    out += '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (width - 10) + '" y2="' + y.toFixed(1) + '" class="grid"/>';
    out += '<text x="' + (padL - 6) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" class="axis">' + jt(v) + '</text>';
  }
  months.forEach((m, i) => {
    const h = (height - padB - padT) * (m.spent / max);
    const x = padL + i * bw + (bw - barW) / 2;
    const y = height - padB - h;
    const hot = i === months.length - 1;
    out += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + barW + '" height="' + h.toFixed(1) + '" rx="5" class="' + (hot ? 'bar-hot' : 'bar') + '"/>';
    out += '<text x="' + (x + barW / 2).toFixed(1) + '" y="' + (y - 6).toFixed(1) + '" text-anchor="middle" class="bar-val">' + rpShort(m.spent) + '</text>';
    out += '<text x="' + (x + barW / 2).toFixed(1) + '" y="' + (height - 8) + '" text-anchor="middle" class="axis">' + m.label + '</text>';
  });
  return out + '</svg>';
}

function lineSVG(points, width, height) {
  // points: [{label, value}] nilai persen tabungan.
  const padL = 40, padB = 26, padT = 16;
  const min = 0, max = 20;
  const xs = points.map((_, i) => padL + i * (width - padL - 16) / (points.length - 1));
  const ys = points.map((p) => padT + (height - padB - padT) * (1 - (p.value - min) / (max - min)));
  let out = '<svg viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="Tingkat tabungan tiga bulan">';
  for (let g = 0; g <= 2; g++) {
    const v = max * g / 2;
    const y = padT + (height - padB - padT) * (1 - g / 2);
    out += '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (width - 10) + '" y2="' + y.toFixed(1) + '" class="grid"/>';
    out += '<text x="' + (padL - 6) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" class="axis">' + v + '%</text>';
  }
  out += '<polyline points="' + xs.map((x, i) => x.toFixed(1) + ',' + ys[i].toFixed(1)).join(' ') + '" fill="none" class="line"/>';
  points.forEach((p, i) => {
    out += '<circle cx="' + xs[i].toFixed(1) + '" cy="' + ys[i].toFixed(1) + '" r="5" class="dot"/>';
    out += '<text x="' + xs[i].toFixed(1) + '" y="' + (ys[i] - 10).toFixed(1) + '" text-anchor="middle" class="bar-val">' + p.value.toFixed(1).replace('.', ',') + '%</text>';
    out += '<text x="' + xs[i].toFixed(1) + '" y="' + (height - 8) + '" text-anchor="middle" class="axis">' + p.label + '</text>';
  });
  return out + '</svg>';
}

// Bilah horizontal satu amplop: terpakai vs jatah.
function envelopeBarSVG(spent, allocated, color) {
  const w = 100, used = Math.min(100, spent / allocated * 100);
  const over = spent > allocated;
  return '<svg viewBox="0 0 100 10" preserveAspectRatio="none" class="envbar" role="img" aria-label="Terpakai ' + pct(spent, allocated) + ' dari jatah">'
    + '<rect x="0" y="0" width="100" height="10" rx="5" class="envtrack"/>'
    + '<rect x="0" y="0" width="' + used.toFixed(1) + '" height="10" rx="5" fill="' + (over ? '#b3382e' : color) + '"/>'
    + '</svg>';
}
