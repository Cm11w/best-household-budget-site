// DompetKeluarga — program penyerahan (Node 22, pustaka standar saja).
//
// Situsnya adalah berkas statis di app/ (tanpa build step, tanpa jaringan),
// dan program ini menyerahkannya: menyalin app/ dan screenshots/ dari
// sebelah berkas ini ke direktori keluaran, lalu menulis dossier.json —
// ringkasan yang dibaca juri (tangkapan layar, berkas dan byte muat pertama,
// dan sumbernya) — dengan pustaka vendor/makefun-frontend.ts dari kit,
// yang tidak diubah. Di luar kontainer grader, MAKEFUN_OUTPUT_DIR
// menggantikan /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function countEntries(dir) {
  let n = 0;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    n += 1;
    if (statSync(p).isDirectory()) n += countEntries(p);
  }
  return n;
}

// app/index.html harus ada — tanpanya tidak ada situs yang diserahkan.
if (!existsSync(join(here, 'app', 'index.html'))) {
  throw new Error('app/index.html tidak ditemukan di ' + here);
}
if (!existsSync(join(here, 'screenshots'))) {
  throw new Error('screenshots/ tidak ditemukan di ' + here);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// Gate mensyaratkan 3 sampai 4 tangkapan layar — gagal cepat daripada
// menyerahkan dossier yang pasti ditolak.
const shotCount = readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.')).length;
if (shotCount < 3 || shotCount > 4) {
  throw new Error('screenshots/ berisi ' + shotCount + ' berkas, harus 3 sampai 4.');
}

// Batas-batas dari gate penilai: paling banyak 4 tangkapan layar, masing-masing
// paling banyak 256 KiB; app/ paling banyak 993 berkas/direktori dan 16 MiB.
const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(out, 'dossier.json'), dossier);

const appFiles = countEntries(join(out, 'app'));
const shots = readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.'));
const dossierSha = createHash('sha256').update(dossier).digest('hex');
console.log('DompetKeluarga diserahkan: ' + appFiles + ' entri di app/, ' + shots.length
  + ' tangkapan layar, dossier.json ' + dossier.length + ' byte, sha256 ' + dossierSha + '.');
