(() => { const T = Toro, $ = T.$; if (!T.role() || document.documentElement.dataset.allowed !== 'yes')
    return; const base = new URL('../', document.currentScript.src); const audio = { critical: new Audio(new URL('assets/sons/alerta.wav', base)), notice: new Audio(new URL('assets/sons/notificacao.wav', base)) }; let enabled = false; let bannerTimer; function unlock() { enabled = true; } document.addEventListener('pointerdown', unlock, { once: true }); document.addEventListener('keydown', unlock, { once: true }); function sound(kind, force = false) { const p = T.profile().notifications || {}; if (!force && (p.nMaster === false || p.nSound !== true || p.nExtras === false || !enabled))
    return; const clip = audio[kind === 'critical' ? 'critical' : 'notice']; clip.currentTime = 0; clip.play().catch(() => { }); if (p.nVibration && navigator.vibrate)
    navigator.vibrate(kind === 'critical' ? [80, 60, 80] : 50); } function banner(n, force = false) { const prefs = T.profile().notifications || {}; if (!force && prefs.nMaster === false)
    return; document.querySelector('.toro-incoming')?.remove(); const box = document.createElement('aside'); box.className = 'toro-incoming' + (n.kind === 'alerta' ? ' incoming-alert' : ''); box.setAttribute('role', 'status'); box.innerHTML = `<div class="incoming-head"><img src="${new URL('assets/logos/logo-toro.svg', base)}" alt=""><strong>TORÓ</strong><small>Agora</small><button type="button" aria-label="Fechar notificação">×</button></div><h2>${T.esc(n.title)}</h2><p>${T.esc(force || prefs.nPreview !== false ? n.msg : 'Nova mensagem recebida.')}</p><a href="${new URL('compartilhado/notificacoes.html', base)}?notice=${encodeURIComponent(n.id)}">Visualizar</a>`; box.querySelector('button').onclick = () => box.remove(); document.body.append(box); clearTimeout(bannerTimer); bannerTimer = setTimeout(() => box.remove(), 8500); sound(n.kind === 'alerta' ? 'critical' : 'notice', force); } const all = () => T.arr(T.K.notificacoes); const mine = () => all().filter(n => n.dest === T.owner()); function allowed(dest, kind, a, title) { const d = T.profile(dest), p = d.notifications || {}; if (p.nMaster === false)
    return false; if (T.accounts().find(x => x.id === dest)?.role === 'defesa-civil') {
    if (kind === 'ocorrencia')
        return title === 'Ocorrência atualizada' ? p.dcUpdates !== false : p.dcNew !== false;
    return true;
} if (kind !== 'alerta')
    return true; if (p.nAlertTypes === false || p.nOfficial === false)
    return false; const key = { inundacao: 'nFlooding', geologico: 'nLandslides', temporal: 'nOther', ambiental: 'nOther', outros: 'nOther' }[a.tipo]; if (p.nAlertTypes !== false && key && p[key] === false && !(a.tipo === 'inundacao' && p.nFloods === true))
    return false; const ranks = { atencao: 1, alerta: 2, emergencia: 3 }; const min = { todos: 0, atencao: 1, baixo: 1, alerta: 2, moderado: 2, emergencia: 3, alto: 3, critico: 3 }[T.norm(p.nLevel)] || 0; if ((ranks[a.severidade] || 1) < min)
    return false; if (p.nCritical === false && a.severidade === 'emergencia')
    return false; const regions = d.regions || []; if (a.publico === 'todos')
    return true; if (a.publico === 'regiao' && !regions.length)
    return false; if (regions.length) {
    return regions.some(r => (p.nRegionMode !== 'individual' || r.alertsEnabled !== false) && r.alertTypes?.[key] !== false && T.regionMatches(r, a, p));
} return true; } function notify(dest, kind, a, title, msg) { if (dest === 'usuario-local' || dest === 'defesa-civil-local') {
    const role = dest === 'usuario-local' ? 'usuario' : 'defesa-civil';
    T.accounts().filter(x => x.role === role).forEach(x => notify(x.id, kind, a, title, msg));
    return;
} if (!allowed(dest, kind, a, title))
    return; try {
    const n = { id: T.uid(), dest, kind, ref: a.id, title, msg, date: T.now(), read: false, severity: a.severidade || null, ...(a.demo ? { demo: true } : {}) };
    T.write(T.K.notificacoes, [n, ...all()]);
    update();
    if (dest === T.owner()) {
        seen.add(n.id);
        render();
        banner(n);
    }
}
catch (e) {
    toroToast('Registro salvo, mas a notificação não pôde ser armazenada.', true);
} } function update() { if ($('toro-unread'))
    $('toro-unread').hidden = !mine().some(n => !n.read); } const agent = T.role() === 'defesa-civil'; const demoAccount = () => T.accounts().some(a => a.id === T.owner() && a.role === T.role() && a.demo === true && a.email === 'toro' && ['toro-user-demo', 'toro-admin-demo'].includes(a.id)); if (agent)
    document.body.dataset.toroAgent = 'true'; const selectionKey = 'toro-notice-selection:' + T.owner(); let selectedNotice = sessionStorage.getItem(selectionKey) || ''; function chooseNotice(id) { selectedNotice = id; sessionStorage.setItem(selectionKey, id); document.querySelectorAll('.notification-card').forEach(c => c.classList.toggle('notification-selected', c.dataset.noticeId === id)); } let selecting = false;
const checkedNotices = new Set();
function selectionControls() {
    const button = $('toro-select-notices');
    if (!button) return;
    const records = mine();
    const ids = new Set(records.map(n => n.id));
    for (const id of checkedNotices) if (!ids.has(id)) checkedNotices.delete(id);
    button.textContent = selecting ? 'Cancelar seleção' : 'Selecionar';
    button.setAttribute('aria-pressed', String(selecting));
    button.disabled = !selecting && !records.length;
    const remove = $('toro-delete-notices'), every = $('toro-select-all'), count = $('toro-selection-count');
    remove.hidden = !selecting;
    remove.disabled = !checkedNotices.size;
    $('toro-select-all-label').hidden = !selecting;
    every.disabled = !records.length;
    every.checked = !!records.length && checkedNotices.size === records.length;
    every.indeterminate = checkedNotices.size > 0 && !every.checked;
    count.hidden = !selecting;
    count.textContent = checkedNotices.size + ' selecionada(s)';
}
if ($('toro-select-notices')) {
    $('toro-select-notices').onclick = () => {
        selecting = !selecting;
        checkedNotices.clear();
        render();
    };
    $('toro-select-all').onchange = e => {
        checkedNotices.clear();
        if (e.target.checked) mine().forEach(n => checkedNotices.add(n.id));
        render();
    };
    $('toro-delete-notices').onclick = () => {
        const owner = T.owner();
        const ids = new Set(mine().filter(n => checkedNotices.has(n.id)).map(n => n.id));
        if (!ids.size || !confirm('Excluir ' + ids.size + ' notificação(ões) selecionada(s)?')) return;
        try {
            T.write(T.K.notificacoes, all().filter(n => n.dest !== owner || !ids.has(n.id)));
            if (ids.has(selectedNotice)) chooseNotice('');
            checkedNotices.clear();
            selecting = false;
            update();
            render();
            toroToast('Notificações excluídas.');
        } catch (e) { toroToast('Não foi possível excluir as notificações.', true); }
    };
}
function render() { const el = $('toro-notifications'); if (!el)
    return; const p = T.profile().notifications || {}; el.innerHTML = mine().map(n => `<article class="toro-panel notification-card ${agent && selectedNotice === n.id ? 'notification-selected' : ''} ${n.read ? '' : 'notification-new'}" data-notice-id="${T.esc(n.id)}">${selecting ? `<label style="display:flex;align-items:center;gap:8px;margin-bottom:8px;cursor:pointer"><input type="checkbox" data-select-notice="${T.esc(n.id)}" ${checkedNotices.has(n.id) ? 'checked' : ''}>Selecionar notificação</label>` : ''}<div class="toro-line"><h2>${T.esc(n.title)}</h2>${T.statusBadge(n.read ? 'Lida' : 'Nova')}</div><p class="notification-meta">${T.esc(n.test ? 'Demonstração' : (n.kind === 'alerta' ? T.alert(n.ref)?.bairro : T.occurrence(n.ref)?.location) || 'Região não informada')}</p><div>${n.test ? (n.kind === 'alerta' ? T.riskBadge('emergencia') : '') : T.riskBadge(n.kind === 'alerta' ? (T.alert(n.ref)?.severidade || n.severity) : T.occurrence(n.ref)?.risk)} ${T.recordFlag(n)} ${n.test ? '' : n.kind === 'ocorrencia' ? T.statusBadge(T.occurrence(n.ref)?.status) + ' ' + T.statusBadge(T.occurrence(n.ref)?.validacao) : T.alert(n.ref) ? T.statusBadge(T.alertSituation(T.alert(n.ref))) : ''}</div>${p.nPreview === false ? '' : `<p>${T.esc(n.msg)}</p>`}<small>${T.date(n.date)}</small><div class="toro-actions"><button class="toro-button secondary" data-read="${T.esc(n.id)}">${n.test ? (n.read ? 'Lida' : 'Marcar como lida') : (n.read ? 'Abrir' : 'Ler e abrir')}</button></div></article>`).join('') || '<div class="toro-panel">Nenhuma notificação recebida.</div>'; selectionControls(); el.querySelectorAll('[data-select-notice]').forEach(c => { c.addEventListener('click', e => e.stopPropagation()); c.onchange = () => { if (c.checked) checkedNotices.add(c.dataset.selectNotice); else checkedNotices.delete(c.dataset.selectNotice); selectionControls(); }; }); if (agent)
    el.querySelectorAll('.notification-card').forEach(card => { card.tabIndex = 0; card.addEventListener('click', () => { if (!selecting) chooseNotice(card.dataset.noticeId); }); card.addEventListener('keydown', e => { if (e.target === card && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        chooseNotice(card.dataset.noticeId);
    } }); }); el.querySelectorAll('[data-read]').forEach(b => b.onclick = () => { const n = mine().find(x => x.id === b.dataset.read); if (!n)
    return; if (agent)
    chooseNotice(n.id); T.write(T.K.notificacoes, all().map(x => x.id === n.id ? { ...x, read: true } : x)); update(); if (n.test) {
    render();
    return;
} const exists = n.kind === 'alerta' ? T.alert(n.ref) : T.occurrence(n.ref); if (exists)
    location.href = '../compartilhado/' + (n.kind === 'alerta' ? 'detalhes-alerta' : 'detalhes-ocorrencia') + '.html?id=' + encodeURIComponent(n.ref);
else {
    render();
    toroToast('Registro não está mais disponível.');
} }); } if ($('toro-read-all'))
    $('toro-read-all').onclick = () => { T.write(T.K.notificacoes, all().map(n => n.dest === T.owner() ? { ...n, read: true } : n)); update(); render(); }; const seen = new Set(mine().map(n => n.id)); window.addEventListener('storage', e => { if (e.key !== T.K.notificacoes)
    return; const fresh = mine().filter(n => !seen.has(n.id) && !n.read); mine().forEach(n => seen.add(n.id)); update(); render(); if (fresh.length)
    banner(fresh.find(n => n.kind === 'alerta') || fresh[0]); }); function demo(kind) { if (!demoAccount()) return; const n = { id: T.uid(), dest: T.owner(), kind, ref: null, title: kind === 'alerta' ? 'Alerta de teste' : 'Notificação de teste', msg: kind === 'alerta' ? 'Teste de recebimento de alerta de chuva intensa. Não é um alerta real.' : 'Teste de atualização de ocorrência. Nenhum registro real foi alterado.', date: T.now(), read: false, severity: kind === 'alerta' ? 'emergencia' : null, demo: true, test: true }; try {
    T.write(T.K.notificacoes, [n, ...all()]);
    seen.add(n.id);
    update();
    render();
    banner(n, true);
}
catch {
    toroToast('Não foi possível salvar o teste.', true);
} } if (demoAccount()) {
    $('demo-controls')?.removeAttribute('hidden');
    $('demo-alert')?.addEventListener('click', () => demo('alerta'));
    $('demo-notice')?.addEventListener('click', () => demo('ocorrencia'));
} update(); render(); const notice = new URLSearchParams(location.search).get('notice'); if (notice) {
    const button = [...document.querySelectorAll('[data-read]')].find(b => b.dataset.read === notice);
    if (button) {
        const card = button.closest('article');
        card.tabIndex = -1;
        requestAnimationFrame(() => { card.focus({ preventScroll: true }); card.scrollIntoView({ block: 'center' }); if (agent)
            chooseNotice(card.dataset.noticeId);
        else
            card.classList.add('region-highlight'); });
    }
} window.ToroNotify = { notify, sound }; })();
