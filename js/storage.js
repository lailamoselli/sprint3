const initialData = (() => { try {
    const cached = JSON.parse(localStorage.getItem('toro_db_inicial_v1'));
    if (cached)
        return cached;
    const request = new XMLHttpRequest();
    request.open('GET', new URL('../data/db.json', document.currentScript.src), false);
    request.send();
    if (request.status !== 200)
        throw Error('JSON indisponível');
    const data = JSON.parse(request.responseText);
    localStorage.setItem('toro_db_inicial_v1', JSON.stringify(data));
    return data;
}
catch (error) {
    console.warn('Abra o Toró pelo Live Server para carregar os dados iniciais.', error);
    return {};
} })();
const Toro = (() => {
    'use strict';
    const K = { alertas: 'toro_alertas', ocorrencias: 'toro_ocorrencias_v2', perfis: 'toro_perfis', notificacoes: 'toro_notificacoes', contexto: 'toro_contexto' };
    const $ = id => document.getElementById(id);
    const now = () => new Date().toISOString();
    const uid = () => globalThis.crypto?.randomUUID?.() || Date.now() + '-' + Math.random().toString(36).slice(2);
    const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const norm = v => String(v ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    const read = (k, f) => { try {
        const v = JSON.parse(localStorage.getItem(k));
        return v ?? f;
    }
    catch {
        return f;
    } };
    const write = (k, v) => { localStorage.setItem(k, JSON.stringify(v)); return v; };
    const arr = k => { const a = read(k, []); return Array.isArray(a) ? a : []; };
    const accounts = () => arr('toro_contas');
    const session = () => { let v; try {
        v = JSON.parse(sessionStorage.getItem(K.contexto));
    }
    catch { } return accounts().find(a => a.id === v?.id && a.role === v?.role) || null; };
    const role = () => session()?.role || null;
    const owner = () => session()?.id || null;
    const start = (r, id) => { if (!accounts().some(a => a.id === id && a.role === r))
        throw Error('Conta inválida.'); sessionStorage.setItem(K.contexto, JSON.stringify({ role: r, id })); };
    const end = () => sessionStorage.removeItem(K.contexto);
    const root = '../';
    const home = r => root + 'compartilhado/mapa.html';
    function guard(expected, entry) { const r = role(); if (!r) {
        location.replace('../login.html?role=' + (expected === 'defesa-civil' ? 'defesa-civil' : 'usuario'));
        return false;
    } if (expected !== 'compartilhado' && expected !== r) {
        location.replace(home(r));
        return false;
    } return true; }
    const sev = v => ({ baixo: 'atencao', atencao: 'atencao', medio: 'alerta', moderado: 'alerta', alerta: 'alerta', alto: 'emergencia', critico: 'emergencia', emergencia: 'emergencia' }[norm(v)] || 'atencao');
    const severityLabel = v => ({ atencao: 'Baixo — Atenção', alerta: 'Médio — Alerta', emergencia: 'Alto — Emergência' }[sev(v)]);
    const type = v => ({ inundacao: 'inundacao', deslizamento: 'geologico', geologico: 'geologico', temporal: 'temporal', ambiental: 'ambiental', outros: 'outros', outro: 'outros' }[norm(v)] || norm(v) || 'outros');
    const typeLabel = v => ({ inundacao: 'Inundação / alagamento', geologico: 'Deslizamento / geológico', temporal: 'Tempestade severa', ambiental: 'Ambiental', outros: 'Outros' }[type(v)] || v);
    const coords = x => x && x.latitude !== null && x.longitude !== null && x.latitude !== '' && x.longitude !== '' && Number.isFinite(Number(x.latitude)) && Number.isFinite(Number(x.longitude)) && Math.abs(Number(x.latitude)) <= 90 && Math.abs(Number(x.longitude)) <= 180;
    const active = a => a.ativo !== false && (!a.dataInicio || new Date(a.dataInicio) <= new Date()) && (!a.dataTermino || new Date(a.dataTermino) >= new Date());
    const date = v => { if (!v)
        return 'Não informado'; const d = new Date(String(v).length === 10 ? v + 'T12:00:00' : v); return isNaN(d) ? String(v) : d.toLocaleString('pt-BR', { dateStyle: 'short', ...(String(v).length > 10 ? { timeStyle: 'short' } : {}) }); };
    const getId = () => new URLSearchParams(location.search).get('id');
    const demoSeeds = initialData.legacyDemoSignatures || [];
    function normalizeAlert(a) { return { ...a, id: String(a.id ?? uid()), titulo: a.titulo || typeLabel(a.tipo || a.tipoAlerta), tipo: type(a.tipo || a.tipoAlerta), severidade: sev(a.severidade || a.gravidade), bairro: a.bairro || a.regiao || a.endereco || '', cidade: a.cidade || '', descricao: a.descricao || '', dataHora: a.dataHora || a.createdAt || a.dataInicio || '', ativo: a.ativo !== false, latitude: coords(a) ? Number(a.latitude) : null, longitude: coords(a) ? Number(a.longitude) : null }; }
    function normalizeOcc(o) { const status = v => ({ recebida: 'Recebida', analise: 'Em análise', 'em analise': 'Em análise', concluida: 'Concluída' }[norm(v)] || 'Recebida'); const id = String(o.id ?? uid()), dec = read('defesaCivil:decisoes:v1', {}), legacyHist = arr('defesaCivil:historico:v1'), decision = dec['toro_ocorrencias_v2:' + id] || dec['toro.ocorrencias.status.v1:' + id]; const h = Array.isArray(o.historico) ? o.historico.slice() : Array.isArray(o.history) ? o.history.map(x => ({ data: x.at, texto: 'Status: ' + status(x.status) + (x.note ? ' — ' + x.note : '') })) : []; for (const x of legacyHist.filter(x => ['toro_ocorrencias_v2:' + id, 'toro.ocorrencias.status.v1:' + id].includes(x.ocorrencia))) {
        if (!h.some(y => y.data === x.data && y.texto === x.acao))
            h.push({ data: x.data, texto: x.acao + (x.observacao ? ' — ' + x.observacao : '') });
    } return { ...o, id, ownerId: o.ownerId || 'usuario-local', type: o.type || o.title || '', date: o.date || o.occurred || '', createdAt: o.createdAt || o.created || '', updatedAt: o.updatedAt || o.updated || '', risk: o.risk || '', status: status(o.status), validacao: decision ? (decision.aceito ? 'Validada' : 'Recusada') : ['Pendente', 'Validada', 'Recusada'].includes(o.validacao) ? o.validacao : 'Pendente', justificativa: decision?.observacao || o.justificativa || '', historico: h, latitude: coords(o) ? Number(o.latitude) : null, longitude: coords(o) ? Number(o.longitude) : null }; }
    function migrate() { if (read('toro_migracao_v1', false))
        return; try {
        const old = arr('tor_alertas'), cur = arr(K.alertas), oc = arr(K.ocorrencias);
        const isDemo = a => demoSeeds.some(d => d.descricao === a.descricao && d.dataHora === a.dataHora && d.bairro === a.bairro);
        const all = [...cur.filter(a => !isDemo(a)), ...old].map(normalizeAlert);
        const unique = [];
        for (const a of all) {
            if (unique.some(b => b.titulo === a.titulo && b.descricao === a.descricao && b.dataInicio === a.dataInicio && b.bairro === a.bairro))
                continue;
            if (unique.some(b => b.id === a.id))
                a.id = uid();
            unique.push(a);
        }
        const backup = {};
        for (const key of ['tor_alertas', K.alertas, K.ocorrencias, 'toroSprint2Data', 'toro.ocorrencias.status.v1', 'defesaCivil:decisoes:v1', 'defesaCivil:historico:v1', 'defesaCivil:estatisticas:v1']) {
            const v = localStorage.getItem(key);
            if (v !== null)
                backup[key] = v;
        }
        if (Object.keys(backup).length)
            write('toro_backup_v1', backup);
        write(K.alertas, unique);
        const antigos = arr('toro.ocorrencias.status.v1').filter(o => !o.demo && !['TORO-001', 'TORO-002', 'TORO-003'].includes(String(o.id)) && !oc.some(x => String(x.id) === String(o.id)));
        write(K.ocorrencias, [...oc.filter(o => !o.demo), ...antigos].map(normalizeOcc));
        const legacy = read('toroSprint2Data', null);
        if (legacy && !read(K.perfis, null)) {
            legacy.regions = (legacy.regions || []).filter(r => !String(r.id).startsWith('demo-'));
            write(K.perfis, { 'usuario-local': legacy });
        }
        write('toro_migracao_v1', true);
    }
    catch (e) {
        console.warn('Migração não concluída:', e);
    } }
    migrate();
    const cleanDemo = v => typeof v === 'string' ? v.replace(/^(?:Simulação\s*[—:\-]\s*)+/i, '').replace(/^Simulação(?::| de)?\s*/i, '').replace(/\b(?:registro(?:s)?\s+fictíci(?:o|os)|simula(?:ção|ções|do|da)|protótip(?:o|os)|demonstra(?:ção|ções|tivo|tivos)|ambiente de demonstração|dados demonstrativos)\b/gi, '').replace(/\((?:simulação|demonstração)\)/gi, '').replace(/referência fictícia/gi, 'referência').replace(/endereço simulado/gi, 'endereço').replace(/\s{2,}/g, ' ').replace(/\s+([,.;:])/g, '$1').trim() : v;
    const scrubDemo = value => { if (typeof value === 'string')
        return cleanDemo(value); if (Array.isArray(value))
        return value.map(scrubDemo); if (value && typeof value === 'object')
        return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, scrubDemo(v)])); return value; };
    const alerts = () => arr(K.alertas).map(a => a.demo ? scrubDemo(a) : a);
    const occ = () => arr(K.ocorrencias).map(o => o.demo ? scrubDemo(o) : o);
    const visibleOcc = () => occ().filter(o => role() === 'defesa-civil' || o.ownerId === owner());
    const alert = id => alerts().find(a => a.id === String(id));
    const occurrence = id => visibleOcc().find(a => a.id === String(id));
    const profile = (id = owner()) => scrubDemo(read(K.perfis, {})[id] || {});
    function saveProfile(data) { if (!role())
        throw Error('Sessão necessária.'); const p = read(K.perfis, {}); p[owner()] = data; write(K.perfis, p); }
    function saveAlert(a) { if (role() !== 'defesa-civil')
        throw Error('Acesso restrito.'); const list = alerts(); const i = list.findIndex(x => x.id === a.id); if (i < 0)
        list.push(a);
    else
        list[i] = a; write(K.alertas, list); }
    function deleteAlert(id) { if (role() !== 'defesa-civil')
        throw Error('Acesso restrito.'); write(K.alertas, alerts().filter(x => x.id !== id)); }
    function saveOcc(o) { if (!role())
        throw Error('Sessão necessária.'); const list = occ(), i = list.findIndex(x => x.id === o.id); if (role() === 'usuario' && (o.ownerId !== owner() || i >= 0 && (list[i].ownerId !== owner()) || o.status !== 'Recebida' || o.validacao !== 'Pendente'))
        throw Error('Acesso restrito.'); if (i < 0)
        list.push(o);
    else
        list[i] = o; write(K.ocorrencias, list); }
    function deleteOcc(id) { const o = occurrence(id); if (role() !== 'usuario' || !o || o.ownerId !== owner())
        throw Error('A ocorrência não pode ser excluída neste perfil.'); write(K.ocorrencias, occ().filter(x => x.id !== id)); }
    return { accounts, K, $, now, uid, esc, norm, read, write, arr, role, owner, start, end, home, guard, sev, severityLabel, type, typeLabel, coords, active, date, getId, alerts, occ, visibleOcc, alert, occurrence, profile, saveProfile, saveAlert, deleteAlert, saveOcc, deleteOcc, cleanDemo, scrubDemo };
})();
Toro.geoForm = function (initial = {}) { const box = Toro.$('geo-fields'); if (!box)
    return () => ({ latitude: null, longitude: null }); box.innerHTML = `<label>Localização no mapa (opcional)</label><p class="toro-muted">Toque no mapa ou informe coordenadas. Sem coordenadas, o registro aparece na lista, não como marcador.</p><div id="localizador" style="height:260px;border-radius:12px;margin:10px 0"></div><div class="toro-fields"><label>Latitude<input id="geo-lat" type="number" min="-90" max="90" step="any"></label><label>Longitude<input id="geo-lng" type="number" min="-180" max="180" step="any"></label></div><div class="toro-actions"><button type="button" class="toro-button secondary" id="geo-current">Usar minha localização</button><button type="button" class="toro-button secondary" id="geo-clear">Limpar coordenadas</button></div><p id="geo-status" role="status" class="toro-muted"></p>`; const lat = Toro.$('geo-lat'), lng = Toro.$('geo-lng'), status = Toro.$('geo-status'); let map, marker; function set(a, b) { lat.value = a; lng.value = b; if (map) {
    if (!marker)
        marker = new mapboxgl.Marker({ color: '#0B1D3A' }).setLngLat([+b, +a]).addTo(map);
    else
        marker.setLngLat([+b, +a]);
} } if (Toro.coords(initial)) {
    lat.value = initial.latitude;
    lng.value = initial.longitude;
} try {
    if (!window.mapboxgl)
        throw Error();
    mapboxgl.accessToken = "pk.eyJ1IjoiYmFsdWN5YmVyIiwiYSI6ImNtdzJkdTk1ZTAwY3czMW41amJsd2Qxd3AifQ.9oahf9mMy_EwokIwuvk_VA";
    map = new mapboxgl.Map({ container: 'localizador', style: 'mapbox://styles/mapbox/streets-v12', center: Toro.coords(initial) ? [initial.longitude, initial.latitude] : [-43.9451, -19.9227], zoom: 12 });
    map.addControl(new mapboxgl.NavigationControl());
    map.on('load', () => { if (Toro.coords(initial))
        set(initial.latitude, initial.longitude); });
    map.on('click', e => set(e.lngLat.lat.toFixed(6), e.lngLat.lng.toFixed(6)));
    map.on('error', () => status.textContent = 'Mapa indisponível ou conexão instável. Coordenadas manuais continuam disponíveis.');
}
catch {
    status.textContent = 'Mapa indisponível. Informe coordenadas manualmente.';
} Toro.$('geo-current').onclick = () => { if (!navigator.geolocation) {
    status.textContent = 'Geolocalização indisponível.';
    return;
} navigator.geolocation.getCurrentPosition(p => { set(p.coords.latitude.toFixed(6), p.coords.longitude.toFixed(6)); map?.flyTo({ center: [p.coords.longitude, p.coords.latitude], zoom: 15 }); status.textContent = 'Localização selecionada.'; }, () => status.textContent = 'Não foi possível obter a localização.', { timeout: 8000 }); }; Toro.$('geo-clear').onclick = () => { lat.value = lng.value = ''; marker?.remove(); marker = null; }; return () => { if (!lat.value && !lng.value)
    return { latitude: null, longitude: null }; const c = { latitude: lat.value, longitude: lng.value }; if (!Toro.coords(c))
    throw Error('Informe latitude e longitude válidas.'); return { latitude: +lat.value, longitude: +lng.value }; }; };
Toro.seedDemo = function () { const T = Toro; if (!['toro-admin-demo', 'toro-user-demo'].includes(T.owner()) || T.read('toro_demo_seed_v2', false) || !initialData.toro_alertas)
    return; const merge = (a, b) => [...a, ...b.filter(x => !a.some(y => y.id === x.id))]; const now = T.now(); T.write('toro_contas', merge(T.accounts(), initialData.toro_contas)); for (const key of [T.K.alertas, T.K.ocorrencias, T.K.notificacoes]) {
    const records = initialData[key].map(x => ({ ...x, ...(x.dataHora ? { dataHora: now } : {}), ...(x.date ? { date: now } : {}), ...(x.createdAt ? { createdAt: now } : {}), ...(x.updatedAt ? { updatedAt: now } : {}) }));
    T.write(key, merge(T.arr(key), records));
} const profiles = T.read(T.K.perfis, {}); for (const [id, seed] of Object.entries(initialData.toro_perfis)) {
    const prev = profiles[id] || {};
    profiles[id] = { ...seed, ...prev, profile: { ...seed.profile, ...prev.profile }, regions: merge(prev.regions || [], seed.regions || []), notifications: { ...seed.notifications, ...prev.notifications } };
} T.write(T.K.perfis, profiles); T.write('toro_demo_seed_v2', true); };
Toro.seedDemo();
Toro.shelters = () => Toro.arr('toro_abrigos');
if (localStorage.getItem('toro_abrigos') === null && initialData.toro_abrigos)
    Toro.write('toro_abrigos', initialData.toro_abrigos);
Toro.regionMatches = function (r, item, preferences = Toro.profile().notifications || {}) { const T = Toro; const label = T.norm(r.bairro || r.address); const text = T.norm([item.bairro, item.location, item.endereco].filter(Boolean).join(' ')); if (label && (text.includes(label) || label.includes(text) && text))
    return true; if (T.coords(r) && T.coords(item)) {
    const rad = Math.PI / 180;
    const dlat = (item.latitude - r.latitude) * rad, dlon = (item.longitude - r.longitude) * rad;
    const h = Math.sin(dlat / 2) ** 2 + Math.cos(r.latitude * rad) * Math.cos(item.latitude * rad) * Math.sin(dlon / 2) ** 2;
    return 6371 * 2 * Math.asin(Math.min(1, Math.sqrt(h))) <= Number(preferences.nRadius || 1);
} return false; };
                                                                                                
Toro.riskInfo = function (value) { const key = Toro.norm(value); const data = { baixo: ['low', 'Baixo — Atenção', '#16A34A'], atencao: ['low', 'Baixo — Atenção', '#16A34A'], medio: ['medium', 'Médio — Alerta', '#F97316'], moderado: ['medium', 'Médio — Alerta', '#F97316'], alerta: ['medium', 'Médio — Alerta', '#F97316'], alto: ['high', 'Alto — Emergência', '#EF4444'], emergencia: ['high', 'Alto — Emergência', '#EF4444'], critico: ['high', 'Alto — Emergência (Crítico)', '#EF4444'], seguro: ['safe', 'Seguro', '#16A34A'], abrigo: ['shelter', 'Abrigo não confirmado', '#F59E0B'], rota: ['route', 'Evacuação', '#2563EB'] }[key] || ['unknown', 'Não informado', '#64748B']; return { className: 'risk-' + data[0], label: data[1], color: data[2] }; };
Toro.riskBadge = function (value) { const r = Toro.riskInfo(value); return `<span class="risk-badge ${r.className}">${Toro.esc(r.label)}</span>`; };
Toro.alertSituation = a => Toro.active(a) ? 'Ativo' : a.ativo !== false && a.dataInicio && new Date(a.dataInicio) > new Date() ? 'Programado' : 'Encerrado';
Toro.recordFlag = function (record) { return record?.demo ? '<small class="toro-muted">Teste</small>' : ''; };
Toro.statusLabel = v => ({ Ativo: 'Validado', Programado: 'Pendente', Encerrado: 'Concluído', Recebida: 'Pendente', Validada: 'Validado', Concluída: 'Concluído' }[v] || v);
Toro.statusBadge = v => v ? `<span class="toro-badge ${Toro.norm(v).replace(/ /g, '-')}">${Toro.esc(Toro.statusLabel(v))}</span>` : '';
