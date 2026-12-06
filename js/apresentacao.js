const device = document.getElementById('device');
const space = document.getElementById('space');
const area = document.querySelector('.device-area');
const app = document.getElementById('app');
function fitDevice() {
  const mobile = innerWidth <= 760;
  const scale = Math.min(1, Math.max(1, area.clientWidth - 8) / 504, Math.max(250, innerHeight - (mobile ? 153 : 66)) / 984);
  device.style.transform = `scale(${scale})`;
  space.style.width = `${504 * scale}px`;
  space.style.height = `${984 * scale}px`;
}
function clock() { document.getElementById('clock').textContent = new Date().toLocaleTimeString('pt-BR', {hour:'2-digit',minute:'2-digit'}); }
let ready = false;
const openMap = new URLSearchParams(location.search).get('app') === 'mapa';
document.getElementById('home').onclick = () => { if (ready) app.src = 'index.html'; else initializeApp(); };
document.getElementById('expand').onclick = async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); } catch {} };
addEventListener('resize', fitDevice);
document.addEventListener('fullscreenchange', fitDevice);
clock(); setInterval(clock,30000); fitDevice();

const seedKey = 'toro_apresentacao_seed_v3';
function mergeById(existing, incoming) {
  const records = Array.isArray(existing) ? existing.slice() : [];
  const ids = new Set(records.map(x => x.id));
  for (const record of incoming) if (!ids.has(record.id)) { records.push(record); ids.add(record.id); }
  return records;
}
function initializeApp() {
  try {
    const data = dadosApresentacao;
    if (!Toro.read(seedKey, false)) {
      for (const key of ['toro_contas','toro_alertas','toro_ocorrencias_v2','toro_notificacoes','toro_abrigos']) {
        Toro.write(key, mergeById(Toro.arr(key), data[key]));
      }
      const profiles = Toro.read(Toro.K.perfis, {});
      for (const [id, seed] of Object.entries(data.toro_perfis)) {
        const previous = profiles[id] || {};
        const placeholder = !previous.profile?.name || (previous.profile.name === 'Toro' && !previous.profile.email);
        profiles[id] = {...seed,...previous,profile:{...seed.profile,...(placeholder ? {} : previous.profile)},regions:mergeById(previous.regions,seed.regions || []),notifications:{...seed.notifications,...previous.notifications}};
      }
      Toro.write(Toro.K.perfis, profiles);
      Toro.write('toro_demo_seed_v2', true);
      Toro.write(seedKey, true);
    }
  } catch (error) { console.error('Toró: armazenamento inicial', error); }
  ready = true;
  app.src = openMap && Toro.role() ? 'compartilhado/mapa.html' : 'index.html';
}
initializeApp();
