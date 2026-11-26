// DompetKeluarga — main: mulai router saat dokumen siap.
// __shotReady baru benar setelah render pertama selesai, supaya tangkapan
// layar tidak pernah mendapat halaman kosong.
function start() {
  render();
  window.__shotReady = true;
}
window.addEventListener('hashchange', render);
window.addEventListener('DOMContentLoaded', start);
if (document.readyState !== 'loading') start();
