if (Toro.role() && document.documentElement.dataset.allowed === 'yes') {
    (() => {
        'use strict';
        const KEY = Toro.K.perfis;
        const defaults = { profile: { name: Toro.role() === 'defesa-civil' ? 'Defesa Civil' : 'Usuário Toró', email: '', phone: '', photo: '' }, regions: [], notifications: { nRegionMode: 'all', nMaster: true, nChannels: true, nPush: false, nSms: false, nEmail: false, nAlertTypes: true, nFlooding: true, nFloods: true, nLandslides: true, nTrees: true, nCollapse: true, nStructural: true, nOther: true, nOfficial: true, nRegionEnabled: true, nRadius: '1', nExtras: true, nSound: false, nVibration: false, nCritical: true, nPreview: true, nLevel: 'todos', nTime: '08:00' } };
        let data;
        try {
            data = { ...structuredClone(defaults), ...Toro.profile() };
            data.profile = { ...defaults.profile, ...(data.profile || {}) };
            data.notifications = { ...defaults.notifications, ...(data.notifications || {}) };
            data.regions = Array.isArray(data.regions) ? data.regions : [];
            data.regions.forEach(r => { if (typeof r.alertsEnabled !== 'boolean')
                r.alertsEnabled = true; if (!r.alertTypes)
                r.alertTypes = { nFlooding: true, nFloods: true, nLandslides: true, nTrees: true, nCollapse: true, nStructural: true, nOther: true, nOfficial: true }; if (typeof r.alertTypesEnabled !== 'boolean')
                r.alertTypesEnabled = true; });
        }
        catch {
            data = JSON.parse(JSON.stringify(defaults));
        }
        const $ = id => document.getElementById(id);
        const save = () => Toro.saveProfile(data);
        function toast(msg) { const el = $('toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 2800); }
        function avatar(el) { if (!el)
            return; if (data.profile.photo) {
            el.style.backgroundImage = `url(${data.profile.photo})`;
            el.textContent = '';
        }
        else {
            el.style.backgroundImage = '';
            el.textContent = (data.profile.name || 'T').trim().charAt(0).toUpperCase();
        } }
        function renderProfile() { const p = data.profile; ['miniName'].forEach(id => $(id).textContent = p.name); $('miniEmail').textContent = p.email; $('displayName').textContent = p.name; $('displayEmail').textContent = p.email; $('dataName').textContent = p.name; $('dataEmail').textContent = p.email; $('dataPhone').textContent = p.phone || 'Não informado'; ['miniAvatar', 'mainAvatar', 'editAvatar'].forEach(id => avatar($(id))); }
        const isAgent = Toro.role() === 'defesa-civil';
        const agentDefaults = { nMaster: true, dcNew: true, dcUpdates: true, nSound: false, nVibration: false, nPreview: true };
        function agentPrefs() { return { ...agentDefaults, ...(data.notifications || {}) }; }
        function loadAgentNotifications() { if (!isAgent)
            return; const p = agentPrefs(); Object.keys(agentDefaults).forEach(k => { $('dc-' + k).checked = !!p[k]; if (k !== 'nMaster')
            $('dc-' + k).disabled = p.nMaster === false; }); }
        if (isAgent) {
            $('notifyForm').hidden = true;
            $('dcNotifyForm').hidden = false;
            $('page-notificacoes').querySelector('.texto-titulo p').textContent = 'Defina como receber avisos operacionais sobre ocorrências encaminhadas à Defesa Civil.';
            $('dcNotifyForm').addEventListener('change', () => { const p = agentPrefs(); Object.keys(agentDefaults).forEach(k => { p[k] = $('dc-' + k).checked; }); data.notifications = { ...data.notifications, ...p, nExtras: true }; save(); loadAgentNotifications(); $('dcNotifyStatus').textContent = 'Preferências salvas neste navegador.'; });
            $('dcNotifyForm').addEventListener('submit', e => { e.preventDefault(); $('dcNotifyForm').dispatchEvent(new Event('change')); toast('Preferências de notificação salvas!'); });
        }
        const pageNames = ['perfil', 'editar', 'regiao', 'notificacoes', 'termos', 'privacidade', 'ajuda', 'contato'];
        function showPage(name) { if (!pageNames.includes(name))
            name = 'perfil'; pageNames.forEach(p => { const el = $('page-' + p); if (el)
            el.hidden = p !== name; }); document.querySelectorAll('[data-page]').forEach(b => b.classList.toggle('active', b.dataset.page === name)); if (name === 'editar') {
            $('name').value = data.profile.name;
            $('email').value = data.profile.email;
            $('email').readOnly = true;
            $('email').title = 'E-mail de acesso da conta local';
            $('phone').value = data.profile.phone;
            $('password').value = '';
            avatar($('editAvatar'));
        } if (name === 'notificacoes')
            loadNotifications(); if (name === 'regiao')
            renderRegions(); if (location.hash !== '#' + name)
            history.pushState(null, '', '#' + name); window.scrollTo({ top: 0, behavior: 'smooth' }); }
        document.addEventListener('click', e => { const b = e.target.closest('[data-page]'); if (b) {
            e.preventDefault();
            showPage(b.dataset.page);
        } });
        $('profileForm').addEventListener('submit', e => { e.preventDefault(); const pass = $('password').value; if (pass && pass.length < 6) {
            toast('A senha precisa ter ao menos 6 caracteres.');
            return;
        } data.profile.name = $('name').value.trim(); data.profile.email = $('email').value.trim(); data.profile.phone = $('phone').value.trim(); save(); renderProfile(); showPage('perfil'); toast('Perfil atualizado com sucesso!'); });
        $('photo').addEventListener('change', e => { const file = e.target.files[0]; if (!file)
            return; if (!file.type.startsWith('image/')) {
            toast('Selecione um arquivo de imagem.');
            return;
        } if (file.size > 1500000) {
            toast('Escolha uma imagem de até 1,5 MB.');
            e.target.value = '';
            return;
        } const reader = new FileReader(); reader.onload = () => { data.profile.photo = reader.result; save(); renderProfile(); avatar($('editAvatar')); toast('Foto atualizada!'); }; reader.readAsDataURL(file); });
        $('removePhoto').addEventListener('click', () => { data.profile.photo = ''; save(); renderProfile(); avatar($('editAvatar')); toast('Foto removida.'); });
        let editingRegionId = null;
        function resetRegionForm() { editingRegionId = null; $('regionForm').reset(); $('regionSubmit').textContent = 'Adicionar região'; $('cancelRegionEdit').hidden = true; $('formRegionSection').classList.remove('region-form-highlight'); }
        $('regionForm').addEventListener('submit', e => { e.preventDefault(); const previous = editingRegionId ? data.regions.find(x => x.id === editingRegionId) : null; const r = { ...(previous || {}), id: editingRegionId || Date.now().toString(), name: $('rName').value.trim(), cep: $('rCep').value.trim(), city: $('rCity').value.trim(), state: $('rState').value.trim().toUpperCase(), address: $('rAddress').value.trim(), bairro: $('rBairro').value.trim(), primary: $('rPrimary').checked, alertsEnabled: previous ? previous.alertsEnabled : (data.notifications.nRegionMode || 'all') === 'all', alertTypes: previous?.alertTypes || { nFlooding: true, nFloods: true, nLandslides: true, nTrees: true, nCollapse: true, nStructural: true, nOther: true, nOfficial: true } }; if (r.primary)
            data.regions.forEach(x => x.primary = false); if (!data.regions.length)
            r.primary = true; if (editingRegionId) {
            const idx = data.regions.findIndex(x => x.id === editingRegionId);
            if (idx >= 0)
                data.regions[idx] = r;
            toast('Região atualizada!');
        }
        else {
            data.regions.push(r);
            toast('Região adicionada!');
        } if (!data.regions.some(x => x.primary) && data.regions.length)
            data.regions[0].primary = true; save(); resetRegionForm(); renderRegions(); });
        $('cancelRegionEdit').addEventListener('click', resetRegionForm);
        $('jumpAddRegion').addEventListener('click', () => { showPage('regiao'); const section = $('formRegionSection'); section.scrollIntoView({ behavior: 'smooth', block: 'start' }); section.classList.add('region-form-highlight'); $('rName').focus({ preventScroll: true }); setTimeout(() => section.classList.remove('region-form-highlight'), 2200); });
        function renderRegions() { const list = $('regions'); if (!data.regions.length) {
            list.innerHTML = '<p class="muted">Nenhuma região cadastrada. Adicione um local acima para começar a acompanhar.</p>';
            renderRegionAlerts();
            syncNotificationControls();
            return;
        } const primary = data.regions.find(r => r.primary); const others = data.regions.filter(r => !r.primary); const card = r => `<article class="region-card region-toggle-card" id="region-${esc(r.id)}"><div class="region-copy"><h3>${esc(r.name)} ${r.primary ? '<span class="region-primary">Principal</span>' : ''}</h3><p>${esc([r.address, r.bairro, r.city, r.state, r.cep].filter(Boolean).join(' · ') || 'Endereço não informado')}</p></div><div class="region-actions">${!r.primary ? `<button class="botao botao-contorno" data-region-action="primary" data-id="${esc(r.id)}">Tornar principal</button>` : ''}<button class="botao botao-contorno" data-region-action="edit" data-id="${esc(r.id)}">Editar</button><button class="botao botao-danger" data-region-action="delete" data-id="${esc(r.id)}">Excluir</button></div></article>`; list.innerHTML = `${primary ? `<section class="region-toggle-section"><div class="region-toggle-heading"><h3>Região principal</h3></div>${card(primary)}</section>` : ''}<section class="region-toggle-section"><div class="region-toggle-heading"><h3>Regiões acompanhadas</h3><p>${others.length} ${others.length === 1 ? 'região acompanhada cadastrada' : 'regiões acompanhadas cadastradas'}.</p></div>${others.length ? others.map(card).join('') : '<p class="muted">Nenhuma outra região acompanhada cadastrada.</p>'}</section>`; renderRegionAlerts(); syncNotificationControls(); }
        function renderRegionAlerts() { const box = $('regionAlerts'); if (!box)
            return; box.innerHTML = data.regions.map(r => { const list = Toro.alerts().filter(a => Toro.active(a) && Toro.regionMatches(r, a)); return `<article class="region-alert-card"><h3>${esc(r.name)}</h3><p>${esc(r.city)}</p>${list.length ? list.map(a => `<p><a href="detalhes-alerta.html?id=${encodeURIComponent(a.id)}">${esc(a.titulo)}</a> · ${Toro.riskBadge(a.severidade)} ${Toro.recordFlag(a)}</p>`).join('') : '<p>Nenhum alerta cadastrado correspondente.</p>'}</article>`; }).join('') || '<p>Nenhuma região acompanhada.</p>'; }
        $('regionAlerts').addEventListener('click', e => { const b = e.target.closest('[data-focus-region]'); if (!b)
            return; const target = $('region-' + b.dataset.focusRegion); if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'center' });
            target.classList.add('region-highlight');
            setTimeout(() => target.classList.remove('region-highlight'), 1800);
        } });
        function esc(s) { return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
        $('regions').addEventListener('click', e => { const b = e.target.closest('[data-region-action]'); if (!b)
            return; const r = data.regions.find(x => x.id === b.dataset.id); if (!r)
            return; const act = b.dataset.regionAction; if (act === 'delete') {
            if (!confirm(`Excluir a região “${r.name}”?`))
                return;
            data.regions = data.regions.filter(x => x.id !== r.id);
            if (data.regions.length && !data.regions.some(x => x.primary))
                data.regions[0].primary = true;
            toast('Região excluída.');
        }
        else if (act === 'primary') {
            data.regions.forEach(x => x.primary = x.id === r.id);
            toast('Região principal atualizada.');
        }
        else {
            editingRegionId = r.id;
            $('rName').value = r.name;
            $('rCep').value = r.cep || '';
            $('rCity').value = r.city || '';
            $('rState').value = r.state || '';
            $('rAddress').value = r.address || '';
            $('rBairro').value = r.bairro || '';
            $('rPrimary').checked = !!r.primary;
            $('regionSubmit').textContent = 'Salvar alterações';
            $('cancelRegionEdit').hidden = false;
            const section = $('formRegionSection');
            section.scrollIntoView({ behavior: 'smooth', block: 'start' });
            section.classList.add('region-form-highlight');
            $('rName').focus({ preventScroll: true });
            toast('Edite os dados e salve as alterações.');
        } save(); renderRegions(); });
        $('regions').addEventListener('change', e => { const input = e.target.closest('[data-region-alert-toggle]'); if (!input)
            return; const r = data.regions.find(x => x.id === input.dataset.regionAlertToggle); if (!r)
            return; r.alertsEnabled = input.checked; save(); renderRegionAlerts(); toast(input.checked ? 'Alertas ativados para esta região.' : 'Alertas desativados para esta região.'); });
        $('locate').addEventListener('click', () => { if (!navigator.geolocation) {
            toast('Este navegador não oferece geolocalização.');
            return;
        } navigator.geolocation.getCurrentPosition(pos => { const name = 'Minha localização atual'; $('rName').value = name; $('rAddress').value = `Coordenadas: ${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`; toast('Localização obtida. Complete cidade e salve a região.'); }, () => toast('Não foi possível obter a localização. Confira as permissões do navegador.'), { timeout: 10000, enableHighAccuracy: false }); });
        const nids = Object.keys(data.notifications).filter(id => !['nChannels', 'nPush', 'nSms', 'nEmail'].includes(id));
        data.notifications.nPush = data.notifications.nSms = data.notifications.nEmail = false;
        if (['alto', 'critico'].includes(data.notifications.nLevel))
            data.notifications.nLevel = 'emergencia';
        const channelIds = ['nPush', 'nSms', 'nEmail'];
        const alertIds = ['nFlooding', 'nFloods', 'nLandslides', 'nTrees', 'nCollapse', 'nStructural', 'nOther', 'nOfficial'];
        const extraIds = ['nSound', 'nVibration', 'nCritical', 'nPreview'];
        function notificationRegionRow(r, primary = false) {
            const address = [r.address, r.bairro, r.city, r.state, r.cep].filter(Boolean).join(' · ') || 'Endereço não informado';
            const title = primary ? 'Minha residência' : r.name;
            const sub = primary ? `${r.name} · Principal` : r.name;
            return `<article class="notification-region-card"><div class="notification-region-info"><div class="region-card-alert-heading"><b>${esc(title)}</b><small>${esc(sub)}</small><p>${esc(address)}</p></div><label class="notification-region-toggle"><span class="sr-only">Ativar alertas para ${esc(r.name)}</span><input class="ios-switch" type="checkbox" role="switch" aria-label="Ativar alertas para ${esc(r.name)}" data-region-toggle="${esc(r.id)}" ${r.alertsEnabled ? 'checked' : ''}></label></div></article>`;
        }
        function renderNotificationRegions() {
            const box = $('nRegionList'), primaryBox = $('nPrimaryRegion');
            if (!box || !primaryBox)
                return;
            const primary = data.regions.find(r => r.primary);
            const others = data.regions.filter(r => !r.primary);
            if (!primary)
                primaryBox.innerHTML = '<p class="muted notification-empty">Nenhuma região principal cadastrada. Escolha uma em Minhas regiões.</p>';
            else
                primaryBox.innerHTML = notificationRegionRow(primary, true);
            if (!others.length)
                box.innerHTML = '<p class="muted notification-empty">' + (data.regions.length ? 'Não há regiões acompanhadas cadastradas.' : 'Nenhuma região cadastrada. Adicione locais em Minhas regiões.') + '</p>';
            else
                box.innerHTML = others.map(r => notificationRegionRow(r, false)).join('');
            const mode = data.notifications.nRegionMode || 'all';
            document.querySelectorAll('[data-region-toggle]').forEach(input => { input.disabled = mode === 'all' || $('nMaster')?.checked === false; if (mode === 'all')
                input.checked = true; });
            document.querySelectorAll('.region-notification-section').forEach(section => section.hidden = mode === 'all');
        }
        function syncNotificationControls() {
            const master = $('nMaster')?.checked !== false;
            const channels = $('nChannels')?.checked !== false;
            const alerts = $('nAlertTypes')?.checked !== false;
            const extras = $('nExtras')?.checked !== false;
            channelIds.forEach(id => { if ($(id))
                $(id).disabled = !master || !channels; });
            alertIds.forEach(id => { if ($(id))
                $(id).disabled = !master || !alerts; });
            extraIds.forEach(id => { if ($(id))
                $(id).disabled = !master || !extras; });
            ['nChannels', 'nAlertTypes', 'nRadius', 'nExtras', 'nLevel', 'nTime', 'nRegionModeAll', 'nRegionModeIndividual'].forEach(id => { if ($(id))
                $(id).disabled = !master; });
            const mode = data.notifications.nRegionMode || 'all';
            if ($('nRegionModeAll'))
                $('nRegionModeAll').checked = mode === 'all';
            if ($('nRegionModeIndividual'))
                $('nRegionModeIndividual').checked = mode === 'individual';
            const count = $('nRegionCount');
            if (count)
                count.textContent = `${data.regions.length} ${data.regions.length === 1 ? 'região' : 'regiões'}`;
            const summary = $('nRegionSummary');
            if (summary) {
                const n = data.regions.filter(r => !r.primary).length;
                summary.textContent = `${n} ${n === 1 ? 'região acompanhada cadastrada' : 'regiões acompanhadas cadastradas'}.`;
            }
            renderNotificationRegions();
            ['nChannels', 'nPush', 'nSms', 'nEmail'].forEach(id => { if ($(id))
                $(id).disabled = true; });
        }
        function loadNotifications() { if (isAgent) {
            loadAgentNotifications();
            return;
        } nids.forEach(id => { const el = $(id); if (!el)
            return; if (el.type === 'checkbox')
            el.checked = !!data.notifications[id];
        else
            el.value = data.notifications[id]; }); if (!data.notifications.nRegionMode)
            data.notifications.nRegionMode = 'all'; syncNotificationControls(); }
        function readNotifications() { nids.forEach(id => { const el = $(id); if (el)
            data.notifications[id] = el.type === 'checkbox' ? el.checked : el.value; }); const selected = document.querySelector('input[name="nRegionMode"]:checked'); if (selected)
            data.notifications.nRegionMode = selected.value; save(); syncNotificationControls(); }
        document.querySelectorAll('#nRegionList,#nPrimaryRegion').forEach(box => box.addEventListener('change', e => { const input = e.target.closest('[data-region-toggle]'); if (!input)
            return; const r = data.regions.find(item => item.id === input.dataset.regionToggle); if (!r)
            return; r.alertsEnabled = input.checked; data.notifications.nRegionMode = 'individual'; save(); syncNotificationControls(); $('notifyStatus').textContent = 'Preferência de alerta da região salva neste navegador.'; }));
        $('notifyForm').addEventListener('change', e => { if (e.target.name === 'nRegionMode') {
            data.notifications.nRegionMode = e.target.value;
            if (e.target.value === 'all')
                data.regions.forEach(r => { r.alertsEnabled = true; });
            save();
            syncNotificationControls();
        }
        else
            readNotifications(); $('notifyStatus').textContent = 'Preferências salvas neste navegador.'; });
        $('notifyForm').addEventListener('submit', e => { e.preventDefault(); readNotifications(); toast('Preferências de notificação salvas!'); $('notifyStatus').textContent = 'Preferências salvas neste navegador.'; });
        async function askNotification() { if (!('Notification' in window)) {
            toast('Notificações não são suportadas neste navegador.');
            return;
        } try {
            const permission = await Notification.requestPermission();
            toast(permission === 'granted' ? 'Permissão de notificação ativada.' : permission === 'denied' ? 'Permissão negada nas configurações do navegador.' : 'Permissão não concedida.');
        }
        catch {
            toast('Não foi possível solicitar a permissão.');
        } }
        $('askNotify').addEventListener('click', askNotification);
        $('privacyNot').addEventListener('click', askNotification);
        function askLocation() { if (!navigator.geolocation) {
            toast('Geolocalização não suportada.');
            return;
        } navigator.geolocation.getCurrentPosition(p => toast(`Localização autorizada: ${p.coords.latitude.toFixed(4)}, ${p.coords.longitude.toFixed(4)}`), () => toast('Permissão de localização não concedida.'), { timeout: 10000 }); }
        $('privacyLoc').addEventListener('click', askLocation);
        $('export').addEventListener('click', () => { const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'meus-dados-toro.json'; a.click(); URL.revokeObjectURL(a.href); $('privacyStatus').textContent = 'Exportação preparada.'; });
        $('erase').addEventListener('click', () => { if (!confirm('Apagar perfil, regiões e preferências deste navegador? Esta ação não pode ser desfeita.'))
            return; data = JSON.parse(JSON.stringify(defaults)); save(); renderProfile(); loadNotifications(); renderRegions(); $('privacyStatus').textContent = 'Dados locais apagados.'; toast('Dados locais apagados.'); showPage('perfil'); });
        renderProfile();
        loadNotifications();
        renderRegions();
        const initial = location.hash.replace('#', '');
        if (!initial)
            history.replaceState(history.state, '', '#perfil');
        showPage(pageNames.includes(initial) ? initial : 'perfil');
        window.addEventListener('popstate', () => showPage(location.hash.slice(1) || 'perfil'));
        const params = new URLSearchParams(location.search);
        if (params.has('focusRegion')) {
            const target = $('region-' + params.get('focusRegion'));
            if (target) {
                target.tabIndex = -1;
                requestAnimationFrame(() => { target.focus({ preventScroll: true }); target.scrollIntoView({ block: 'center' }); target.classList.add('region-highlight'); });
            }
        }
        if (params.has('editRegion')) {
            const b = [...document.querySelectorAll('[data-region-action=edit]')].find(x => x.dataset.id === params.get('editRegion'));
            b?.click();
        }
        if (params.has('region')) {
            const input = [...document.querySelectorAll('[data-region-toggle]')].find(x => x.dataset.regionToggle === params.get('region'));
            input?.closest('article')?.scrollIntoView({ block: 'center' });
        }
    })();
}
