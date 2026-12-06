(() => { if (document.documentElement.dataset.allowed !== 'yes')
    return; const T = Toro, $ = T.$, r = T.role(), entry = document.body.dataset.entry === 'true', expected = document.body.dataset.role; const header = $('toro-header'), nav = $('toro-nav'), main = $('toro-main'); const icon = '<img src="../assets/logos/logo-toro.svg" alt="Logo original Toró">'; const brand = `<a class="toro-brand" href="${T.home(r || expected)}">${icon}<span><strong>Toró</strong><small>MAPA DE ALERTAS E RISCOS</small></span></a>`; header.innerHTML = brand + (r ? `<div class="toro-header-actions">${r === 'defesa-civil' ? '<span class="toro-role">Defesa Civil</span>' : ''}<a href="../compartilhado/perfil.html" aria-label="Perfil">Perfil</a><a href="../compartilhado/notificacoes.html" aria-label="Notificações"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg> <span class="nav-notification-label">Notificações</span> <span id="toro-unread" hidden aria-label="Notificações não lidas"></span></a><button id="toro-exit">Sair</button></div>` : ''); if (!r)
    return; const menu = r === 'defesa-civil' ? [['MAPA / MONITORAMENTO', 'compartilhado/mapa.html'], ['PAINEL / GERENCIAMENTO', 'defesa-civil/index.html']] : [['MAPA', 'compartilhado/mapa.html'], ['ROTAS', 'compartilhado/rotas.html'], ['PAINEL', r + '/index.html'], ['MINHAS OCORRÊNCIAS', r === 'defesa-civil' ? 'defesa-civil/lista-ocorrencias.html' : 'usuario/minhas-ocorrencias.html']]; header.append(nav); nav.innerHTML = menu.map(([label, path]) => `<a href="../${path}" ${(location.pathname.endsWith('/' + path) || (r === 'defesa-civil' && label.startsWith('PAINEL') && (/\/defesa-civil\//.test(location.pathname) || /detalhes-(alerta|ocorrencia)\.html$/.test(location.pathname)))) ? 'aria-current="page"' : ''}>${label}</a>`).join(''); $('toro-exit').onclick = () => { T.end(); location.replace("../index.html"); }; const back = $('toro-back'); if (back) {
    main.append(back);
    back.hidden = false;
    const path = location.pathname.split('/').pop();
    const fallback = { 'cadastrar-alerta.html': '../defesa-civil/lista-alertas.html', 'detalhes-alerta.html': r === 'defesa-civil' ? '../defesa-civil/lista-alertas.html' : '../compartilhado/mapa.html', 'cadastrar-ocorrencia.html': '../usuario/minhas-ocorrencias.html', 'detalhes-ocorrencia.html': r === 'defesa-civil' ? '../defesa-civil/lista-ocorrencias.html' : '../usuario/minhas-ocorrencias.html', 'validar-ocorrencia.html': '../compartilhado/detalhes-ocorrencia.html?id=' + encodeURIComponent(T.getId() || ''), 'rotas.html': '../compartilhado/mapa.html' };
    back.href = path === 'mapa.html' ? '../' + r + '/index.html' : (fallback[path] || T.home(r));
    if (document.referrer) {
        try {
            const u = new URL(document.referrer);
            if (u.origin === location.origin && u.pathname !== location.pathname && u.pathname.startsWith(new URL('../', location.href).pathname))
                back.href = u.href;
        }
        catch { }
    }
} })();
window.toroToast = (msg, error = false) => { const el = Toro.$('toro-toast'); if (!el)
    return; el.textContent = msg; el.style.background = error ? '#991b1b' : '#0B1D3A'; el.hidden = false; clearTimeout(window.toroToast.timer); window.toroToast.timer = setTimeout(() => el.hidden = true, 3500); };
(() => {
    const T = Toro, main = T.$('toro-main'), shell = T.$('toro-shell');
    if (!main || !shell || T.role() !== 'defesa-civil' || document.documentElement.dataset.allowed !== 'yes')
        return;
    const path = location.pathname.split('/').pop(), inAdmin = location.pathname.includes('/defesa-civil/');
    if (!inAdmin && !['detalhes-alerta.html', 'detalhes-ocorrencia.html'].includes(path))
        return;
    const menu = document.createElement('aside');
    menu.className = 'toro-panel dc-sidebar';
    menu.setAttribute('aria-label', 'Menu operacional da Defesa Civil');
    const items = [['Cadastrar alerta', 'cadastrar-alerta.html', path === 'cadastrar-alerta.html'], ['Painel de alertas', 'lista-alertas.html', ['lista-alertas.html', 'detalhes-alerta.html'].includes(path)], ['Painel de ocorrências', 'lista-ocorrencias.html', ['lista-ocorrencias.html', 'detalhes-ocorrencia.html', 'validar-ocorrencia.html'].includes(path)]];
    menu.innerHTML = '<nav aria-label="Operações da Defesa Civil">' + items.map(([label, url, active]) => `<a href="../defesa-civil/${url}" ${active ? 'aria-current="page"' : ''}>${label}</a>`).join('') + '</nav>';
    shell.classList.add('dc-shell');
    shell.insertBefore(menu, main);
})();
(() => { const T = Toro; if (!T.role() || document.documentElement.dataset.allowed !== 'yes')
    return; const selectIds = ['severidade', 'occ-risk', 'nivelRisco', 'filtro-gravidade', 'nLevel']; for (const id of selectIds) {
    const el = T.$(id);
    if (!el)
        continue;
    el.classList.add('risk-select');
    const refresh = () => { const info = T.riskInfo(el.value); el.dataset.risk = info.className; };
    el.addEventListener('change', refresh);
    refresh();
    document.addEventListener('DOMContentLoaded', refresh, { once: true });
} })();
(() => { for (const id of ['nivelRisco', 'severidade']) {
    const select = document.getElementById(id);
    if (!select || !select.closest('form'))
        continue;
    const options = [...select.options].filter(o => o.value);
    if (!options.length)
        continue;
    const group = document.createElement('span');
    group.className = 'risk-choices';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', 'Nível de risco');
    const radios = [];
    for (const opt of options) {
        const label = document.createElement('label');
        label.className = 'risk-choice';
        const radio = document.createElement('input');
        radio.type = 'radio';
        radio.name = id + '-choice';
        radio.value = opt.value;
        radio.required = select.required;
        radio.setAttribute('aria-label', opt.textContent);
        const badge = document.createElement('span');
        const info = Toro.riskInfo(opt.value);
        badge.className = 'risk-badge ' + info.className;
        badge.textContent = info.label;
        label.append(radio, badge);
        group.append(label);
        radios.push(radio);
        radio.addEventListener('change', () => { if (radio.checked) {
            select.value = radio.value;
            select.dispatchEvent(new Event('change', { bubbles: true }));
        } });
    }
    const sync = () => radios.forEach(r => r.checked = r.value === select.value);
    select.required = false;
    select.hidden = true;
    const field = select.closest('label');
    if (field) {
        const wrapper = document.createElement('div');
        wrapper.className = (field.className + ' risk-field').trim();
        field.replaceWith(wrapper);
        while (field.firstChild)
            wrapper.append(field.firstChild);
    }
    select.after(group);
    select.addEventListener('change', sync);
    document.addEventListener('DOMContentLoaded', sync, { once: true });
    select.closest('form').addEventListener('reset', () => queueMicrotask(sync));
    sync();
} })();
