(() => {
    const T = Toro, $ = T.$, E = T.esc;
    if (!T.role() || document.documentElement.dataset.allowed !== 'yes')
        return;
    const admin = T.role() === 'defesa-civil';
    const slug = s => T.norm(s).replace(/ /g, '-');
    const risk = o => T.riskBadge(o.risk);
    const status = o => `<span class="toro-badge ${slug(o.status)}">${E(o.status)}</span>`;
    const valid = o => `<span class="toro-badge ${slug(o.validacao)}">${E(o.validacao)}</span>`;
    const link = (href, label, secondary = false) => `<a class="toro-button ${secondary ? 'secondary' : ''}" href="${href}">${label}</a>`;
    const detailLink = o => link('../compartilhado/detalhes-ocorrencia.html?id=' + encodeURIComponent(o.id), 'Ver detalhes');
    const image = o => /^data:image\/(jpeg|png|webp|gif);base64,/i.test(o.image || '') ? `<img class="toro-photo" src="${E(o.image)}" alt="Imagem anexada à ocorrência">` : '';
    const fields = o => `<dl class="toro-meta">${[['Local', o.location], ['Data da ocorrência', T.date(o.date)], ['Data do registro', T.date(o.createdAt)], ['Coordenadas', T.coords(o) ? o.latitude + ', ' + o.longitude : 'Não informadas'], ['Última atualização', T.date(o.updatedAt)]].map(([k, v]) => `<div><dt>${k}</dt><dd>${E(v || 'Não informado')}</dd></div>`).join('')}</dl>`;
    const editAllowed = o => !admin && o.ownerId === T.owner();
    const edit = o => editAllowed(o) ? link('../usuario/cadastrar-ocorrencia.html?id=' + encodeURIComponent(o.id), 'Editar', true) : '';
    const hist = o => o.historico.length ? `<h2>Histórico</h2><div class="toro-list">${o.historico.slice().reverse().map(h => `<div><b>${E(h.texto)}</b><br><small>${T.date(h.data)}</small></div>`).join('')}</div>` : '';
    function renderList() { if (!$('occ-list'))
        return; const all = T.visibleOcc(), q = T.norm($('occ-search').value), f = $('occ-risk').value, s = $('occ-status').value, v = $('occ-valid').value; const list = all.filter(o => (!f || o.risk === f) && (!s || o.status === s) && (!v || o.validacao === v) && T.norm([o.type, o.location, o.description].join(' ')).includes(q)).sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || ''))); $('occ-count').textContent = list.length + ' de ' + all.length + ' ocorrências'; $('occ-list').innerHTML = list.map(o => `<article class="toro-panel"><div class="toro-line"><h2>${E(o.type)}</h2>${risk(o)}</div>${T.recordFlag(o)}<p>${E(o.location)} · ${T.date(o.date)}</p><div>${status(o)} ${valid(o)}</div><p>${E(o.description)}</p>${image(o)}${o.historico.length ? `<details><summary>Histórico de atualização</summary>${hist(o)}</details>` : ''}<div class="toro-actions">${detailLink(o)}${edit(o)}${editAllowed(o) ? `<button class="toro-button danger" data-delete="${E(o.id)}">Excluir</button>` : ''}</div></article>`).join('') || '<section class="toro-panel">Nenhuma ocorrência encontrada.</section>'; $('occ-list').querySelectorAll('[data-delete]').forEach(b => b.onclick = () => { if (confirm('Excluir esta ocorrência?'))
        try {
            T.deleteOcc(b.dataset.delete);
            renderList();
        }
        catch (e) {
            toroToast(e.message, true);
        } }); }
    if ($('occ-list')) {
        for (const id of ['occ-search', 'occ-risk', 'occ-status', 'occ-valid'])
            $(id).oninput = renderList;
        renderList();
        window.addEventListener('storage', renderList);
    }
    if ($('dashboard-counts')) {
        const list = T.visibleOcc();
        $('dashboard-counts').innerHTML = `<div class="toro-panel"><strong>${list.length}</strong><p>Ocorrências</p></div><div class="toro-panel"><strong>${list.filter(o => o.status === 'Em análise').length}</strong><p>Em análise</p></div><div class="toro-panel"><strong>${T.alerts().filter(T.active).length}</strong><p>Alertas ativos</p></div>`;
    }
    function otimizarImagem(file) {
        return new Promise((resolve, reject) => {
            if (!file.type.startsWith("image/"))
                return reject(new Error("Selecione um arquivo de imagem válido."));
            const reader = new FileReader();
            reader.onerror = () => reject(new Error("Não foi possível ler o arquivo."));
            reader.onload = () => {
                const image = new Image();
                image.onerror = () => reject(new Error("A imagem selecionada é inválida."));
                image.onload = () => {
                    const maxSide = 1200;
                    const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
                    const canvas = document.createElement("canvas");
                    canvas.width = Math.max(1, Math.round(image.width * scale));
                    canvas.height = Math.max(1, Math.round(image.height * scale));
                    const context = canvas.getContext("2d");
                    context.drawImage(image, 0, 0, canvas.width, canvas.height);
                    resolve(canvas.toDataURL("image/jpeg", 0.75));
                };
                image.src = reader.result;
            };
            reader.readAsDataURL(file);
        });
    }
    if ($('formularioOcorrencia')) {
        if (admin)
            return;
        const prev = T.occurrence(T.getId());
        if (T.getId() && (!prev || !editAllowed(prev))) {
            $('formularioOcorrencia').hidden = true;
            toroToast('Registro indisponível para edição.', true);
            return;
        }
        let dadosImagem = prev?.image || '', busy = false;
        const getGeo = T.geoForm(prev || {});
        if (prev) {
            $('tituloFormulario').textContent = 'Editar ocorrência';
            for (const [id, k] of [['tipoOcorrencia', 'type'], ['localOcorrencia', 'location'], ['dataOcorrencia', 'date'], ['nivelRisco', 'risk'], ['descricaoOcorrencia', 'description']])
                $(id).value = prev[k] || '';
            if (dadosImagem) {
                $('previaImagem').src = dadosImagem;
                $('areaPreviaImagem').hidden = false;
            }
        }
        else
            $('dataOcorrencia').value = new Date().toLocaleDateString('en-CA');
        $('contadorDescricao').textContent = $('descricaoOcorrencia').value.length;
        $('descricaoOcorrencia').oninput = () => $('contadorDescricao').textContent = $('descricaoOcorrencia').value.length;
        $('campoImagem').onchange = async (e) => { const f = e.target.files[0]; if (!f)
            return; busy = true; $('botaoCadastrar').disabled = true; try {
            if (f.size > 12 * 1024 * 1024)
                throw Error('Escolha uma imagem de até 12 MB.');
            dadosImagem = await otimizarImagem(f);
            $('previaImagem').src = dadosImagem;
            $('areaPreviaImagem').hidden = false;
        }
        catch (err) {
            toroToast(err.message, true);
            e.target.value = '';
        }
        finally {
            busy = false;
            $('botaoCadastrar').disabled = false;
        } };
        $('botaoRemoverImagem').onclick = () => { dadosImagem = ''; $('campoImagem').value = ''; $('areaPreviaImagem').hidden = true; };
        $('formularioOcorrencia').onreset = () => { dadosImagem = ''; $('areaPreviaImagem').hidden = true; $('geo-clear').click(); setTimeout(() => $('contadorDescricao').textContent = $('descricaoOcorrencia').value.length); };
        $('formularioOcorrencia').onsubmit = e => { e.preventDefault(); if (busy)
            return; try {
            const o = { ...prev, id: prev?.id || T.uid(), ownerId: T.owner(), type: $('tipoOcorrencia').value, location: $('localOcorrencia').value.trim(), date: $('dataOcorrencia').value, risk: $('nivelRisco').value, description: $('descricaoOcorrencia').value.trim(), image: dadosImagem, createdAt: prev?.createdAt || T.now(), updatedAt: T.now(), status: 'Recebida', validacao: 'Pendente', justificativa: '', historico: prev ? [...(prev.historico || []), { data: T.now(), texto: 'Registro editado pelo responsável; análise reaberta' }] : [], ...getGeo() };
            if (!o.location || !o.description)
                throw Error('Preencha os campos obrigatórios.');
            T.saveOcc(o);
            ToroNotify.notify('defesa-civil-local', 'ocorrencia', o, prev ? 'Ocorrência atualizada' : 'Nova ocorrência', o.type + ' — ' + o.location);
            ToroNotify.sound('confirm');
            location.href = 'minhas-ocorrencias.html';
        }
        catch (err) {
            $('mensagemFormulario').textContent = err.message;
            ToroNotify.sound('error');
        } };
    }
    function detail() { const el = $('occ-detail') || $('occ-validation'); if (!el)
        return; const o = T.occurrence(T.getId()); if (!o) {
        el.innerHTML = '<section class="toro-panel"><h1>Ocorrência não encontrada</h1><p>O registro não existe ou não está disponível neste perfil.</p></section>';
        return;
    } const validating = !!$('occ-validation'); el.innerHTML = `<section class="toro-panel"><div class="toro-line"><h1>${validating ? 'Validar ocorrência' : E(o.type)}</h1>${risk(o)}</div>${T.recordFlag(o)}<div>${status(o)} ${valid(o)}</div>${fields(o)}<h2>Descrição</h2><p>${E(o.description)}</p>${image(o)}${o.justificativa ? `<h2>Parecer da Defesa Civil</h2><p>${E(o.justificativa)}</p>` : ''}<div class="toro-actions">${T.coords(o) ? link('../compartilhado/mapa.html?ocorrencia=' + encodeURIComponent(o.id), 'Ver no mapa', true) : ''}${edit(o)}${admin && !validating && o.validacao === 'Validada' ? link('../defesa-civil/cadastrar-alerta.html?origem=' + encodeURIComponent(o.id), 'Criar alerta', true) : ''}${admin && !validating ? link('../defesa-civil/validar-ocorrencia.html?id=' + encodeURIComponent(o.id), 'Validar ocorrência') : ''}</div></section>${admin && !validating ? `<section class="toro-panel"><h2>Atualizar status</h2><form id="status-form" class="toro-fields"><label>Status<select id="new-status">${['Recebida', 'Em análise', 'Concluída'].map(s => `<option ${s === o.status ? 'selected' : ''}>${s}</option>`).join('')}</select></label><div class="toro-actions"><button class="toro-button">Salvar status</button></div></form></section>` : ''}${admin && validating ? `<section class="toro-panel"><h2>Resultado da validação</h2><form id="valid-form" class="toro-fields"><label>Decisão<select id="new-valid">${['Pendente', 'Validada', 'Recusada'].map(v => `<option ${v === o.validacao ? 'selected' : ''}>${v}</option>`).join('')}</select></label><label class="toro-wide">Justificativa<textarea id="just" rows="3">${E(o.justificativa || '')}</textarea></label><div class="toro-actions"><button class="toro-button">Salvar validação</button></div></form></section>` : ''}${o.historico.length ? `<section class="toro-panel">${hist(o)}</section>` : ''}`; function change(kind, value, just) { try {
        const latest = T.occurrence(o.id);
        if (!latest || !admin)
            throw Error('Registro indisponível.');
        const old = kind === 'status' ? latest.status : latest.validacao;
        if (old === value && (kind === 'status' || (latest.justificativa || '') === just)) {
            toroToast('Nenhuma alteração.');
            return;
        }
        const texto = (kind === 'status' ? 'Status: ' : 'Validação: ') + old + ' → ' + value;
        const next = { ...latest, [kind === 'status' ? 'status' : 'validacao']: value, updatedAt: T.now(), historico: [...latest.historico, { data: T.now(), texto }] };
        if (kind === 'validacao')
            next.justificativa = just;
        T.saveOcc(next);
        ToroNotify.notify(next.ownerId, 'ocorrencia', next, kind === 'status' ? 'Status atualizado' : 'Resultado da validação', next.type + ' — ' + value);
        ToroNotify.sound('confirm');
        toroToast('Alteração salva.');
        detail();
    }
    catch (err) {
        toroToast(err.message, true);
    } } if ($('status-form'))
        $('status-form').onsubmit = e => { e.preventDefault(); change('status', $('new-status').value); }; if ($('valid-form'))
        $('valid-form').onsubmit = e => { e.preventDefault(); const v = $('new-valid').value, j = $('just').value.trim(); if (v !== 'Pendente' && !j) {
            toroToast('Informe a justificativa da decisão.', true);
            return;
        } change('validacao', v, j); }; }
    detail();
    window.addEventListener('storage', e => { if (e.key === T.K.ocorrencias)
        detail(); });
})();
(() => { const T = Toro, el = T.$('region-dashboard'); if (!el || !T.role())
    return; const E = T.esc; const statusBadge = T.statusBadge; let selectedRegion = null; function renderOperational() { const a = T.alerts(), active = a.filter(T.active), o = T.visibleOcc(); const groups = [['Alertas ativos', active, 'alerta'], ['Alertas críticos', active.filter(x => x.severidade === 'emergencia'), 'alerta'], ['Ocorrências recebidas', o, 'ocorrencia'], ['Aguardando validação', o.filter(x => x.validacao === 'Pendente'), 'ocorrencia'], ['Em análise', o.filter(x => x.status === 'Em análise'), 'ocorrencia'], ['Concluídas', o.filter(x => x.status === 'Concluída'), 'ocorrencia']]; const regions = new Map(); for (const [records, kind] of [[active, 'alerta'], [o, 'ocorrencia']])
    for (const x of records) {
        const label = kind === 'alerta' ? [x.bairro, x.cidade].filter(Boolean).join(' · ') : x.location;
        if (!label)
            continue;
        const key = T.norm(label);
        if (!regions.has(key))
            regions.set(key, { label, alerta: [], ocorrencia: [] });
        regions.get(key)[kind].push(x);
    } const links = (items, kind) => items.map(x => `<p><a href="../compartilhado/detalhes-${kind}.html?id=${encodeURIComponent(x.id)}">${E(kind === 'alerta' ? x.titulo : x.type)}</a> ${T.riskBadge(kind === 'alerta' ? x.severidade : x.risk)} ${T.statusBadge(kind === 'alerta' ? T.alertSituation(x) : x.status)} ${kind === 'ocorrencia' ? T.statusBadge(x.validacao) : ''} ${T.recordFlag(x)}</p>`).join('') || '<p>Nenhum registro.</p>'; el.innerHTML = `<section class="toro-panel"><h1>Painel operacional</h1><div class="toro-grid dashboard-indicators">${groups.map(([label, items, kind]) => `<details class="region-category metric-card"><summary><span>${label}</span><strong>${items.length}</strong></summary><div class="metric-records">${links(items, kind)}</div></details>`).join('')}</div></section><section class="toro-panel"><h2>Regiões afetadas</h2><div class="region-cards">${[...regions.values()].map(r => `<article class="toro-panel"><h3>${E(r.label)}</h3><details class="region-category metric-card"><summary>Alertas ativos <strong>${r.alerta.length}</strong></summary>${links(r.alerta, 'alerta')}</details><details class="region-category metric-card"><summary>Ocorrências <strong>${r.ocorrencia.length}</strong></summary>${links(r.ocorrencia, 'ocorrencia')}</details></article>`).join('') || '<p>Nenhuma região com registros.</p>'}</div></section>`; } function render() { const p = T.profile(), regions = p.regions || [], a = T.alerts().filter(T.active), o = T.visibleOcc(), admin = T.role() === 'defesa-civil'; if (admin) {
    renderOperational();
    return;
} const match = (r, items) => items.filter(x => T.regionMatches(r, x)); const notifications = T.arr(T.K.notificacoes).filter(n => n.dest === T.owner()); const regionNotifications = r => notifications.filter(n => { const rec = n.kind === 'alerta' ? T.alert(n.ref) : T.occurrence(n.ref); return rec && T.regionMatches(r, rec); }); const impacted = regions.filter(r => match(r, a).length); if (!regions.some(r => r.id === selectedRegion))
    selectedRegion = (regions.find(r => r.primary) || regions[0])?.id || null; const nearby = o.filter(x => regions.some(r => T.regionMatches(r, x))); const recordLinks = (items, kind) => items.map(x => `<p><a href="../compartilhado/detalhes-${kind}.html?id=${encodeURIComponent(x.id)}">${E(kind === 'alerta' ? x.titulo : x.type)}</a> · ${T.riskBadge(kind === 'alerta' ? x.severidade : x.risk)} ${kind === 'ocorrencia' ? statusBadge(x.status) : ''} ${T.recordFlag(x)}</p>`).join('') || '<p>Nenhum registro correspondente.</p>'; const notificationLinks = items => items.map(n => `<p><a href="../compartilhado/notificacoes.html?notice=${encodeURIComponent(n.id)}">${E(n.demo ? n.title.replace(/^(?:Simulação\s*[—:\-]\s*)+/i, '') : n.title)}</a> · ${E(T.date(n.date))} ${(() => { const rec = n.kind === 'alerta' ? T.alert(n.ref) : T.occurrence(n.ref); return rec ? T.riskBadge(n.kind === 'alerta' ? rec.severidade : rec.risk) + (n.kind === 'ocorrencia' ? ' ' + T.statusBadge(rec.status) + ' ' + T.statusBadge(rec.validacao) : ' ' + T.statusBadge(T.alertSituation(rec))) : ''; })()} ${T.recordFlag(n)}</p>`).join('') || '<p>Nenhuma notificação correspondente.</p>'; const group = (title, items, kind) => `<details class="region-category metric-card"><summary><span>${title}</span><strong>${items.length}</strong></summary><div class="metric-records">${kind === 'notificacao' ? notificationLinks(items) : recordLinks(items, kind)}</div></details>`; el.innerHTML = `<div class="region-dashboard region-no-sidebar"><div><section class="toro-panel"><h2>${admin ? "Painel operacional" : "Painel de alertas"}</h2><div class="toro-grid dashboard-indicators">${group("Alertas ativos", a, "alerta")}${group(admin ? "Ocorrências recebidas" : "Ocorrências próximas", admin ? o : nearby, "ocorrencia")}${admin ? group("Aguardando validação", o.filter(x => x.validacao === 'Pendente'), "ocorrencia") : `<details class="region-category metric-card"><summary><span>Regiões em atenção</span><strong>${impacted.length}</strong></summary><div class="metric-records">${impacted.map(r => `<p>${E(r.name)} · ${E(r.bairro)}</p>`).join('') || '<p>Nenhuma região em atenção.</p>'}</div></details>`}</div></section><section class="toro-panel"><div class="toro-line region-heading"><h2>${admin ? "Regiões monitoradas" : "Painel de acompanhamento"}</h2><button class="toro-button" id="add-region">＋ Adicionar região</button></div><form id="dashboard-region-form" hidden><div class="toro-fields"><label>Nome do local<input name="name" required></label><label>Endereço<input name="address" required></label><label>Bairro<input name="bairro" required></label><label>Município<input name="city" value="Contagem" required></label><label>Estado<input name="state" value="MG" required maxlength="2"></label><label>CEP<input name="cep"></label></div><div class="toro-actions"><button class="toro-button">Salvar região</button><button type="button" class="toro-button secondary" id="cancel-region">Cancelar</button></div></form><div class="region-cards">${regions.map(r => { const aa = match(r, a), oo = match(r, o), nn = regionNotifications(r), rank = aa.some(x => x.severidade === 'emergencia') ? 'emergencia' : aa.some(x => x.severidade === 'alerta') ? 'alerta' : aa.length ? 'atencao' : null; const latest = [...aa.map(x => x.updatedAt || x.dataHora), ...oo.map(x => x.updatedAt || x.createdAt), ...nn.map(x => x.date)].filter(Boolean).sort().pop(); return `<article class="toro-panel region-click region-direct ${r.id === selectedRegion ? 'region-selected' : ''}" data-region-id="${E(r.id)}" tabindex="0"><div class="region-card-heading"><h2>${E(r.name)} ${r.primary ? '<span class="region-primary-badge">Principal</span>' : ''}</h2><a class="region-settings" aria-label="Configurações de ${E(r.name)}" title="Configurações da região" href="../compartilhado/perfil.html?focusRegion=${encodeURIComponent(r.id)}#regiao"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3h4l.7 2.5 2 .9 2.4-1 2 3.5-1.8 1.9v2.4l1.8 1.9-2 3.5-2.4-1-2 .9L14 21h-4l-.7-2.5-2-.9-2.4 1-2-3.5 1.8-1.9v-2.4L3 8.9l2-3.5 2.4 1 2-.9z"/><circle cx="12" cy="12" r="3"/></svg></a></div><p>${E([r.address, r.bairro, r.city, r.state, r.cep].filter(Boolean).join(' · '))}</p><p>${rank ? T.riskBadge(rank) : '<span class="risk-badge risk-unknown">Sem alerta cadastrado</span>'}</p><div class="region-metrics">${group("Alertas ativos", aa, "alerta")}${group("Ocorrências próximas", oo, "ocorrencia")}${group("Notificações da região", nn, "notificacao")}</div>${latest ? `<small class="region-updated">Última atualização: ${E(T.date(latest))}</small>` : ''}</article>`; }).join('') || '<p>Nenhuma região acompanhada.</p>'}</div></section></div></div>`; const selectCard = card => { selectedRegion = card.dataset.regionId; el.querySelectorAll('[data-region-id]').forEach(c => c.classList.toggle('region-selected', c === card)); }; el.querySelectorAll('[data-region-id]').forEach(card => { card.addEventListener('click', () => selectCard(card)); card.addEventListener('focusin', () => selectCard(card)); card.addEventListener('keydown', e => { if (e.target === card && (e.key === 'Enter' || e.key === ' ')) {
    e.preventDefault();
    selectCard(card);
} }); }); const form = T.$('dashboard-region-form'); T.$('add-region').onclick = () => { form.hidden = false; form.querySelector('input').focus(); }; T.$('cancel-region').onclick = () => form.hidden = true; form.onsubmit = e => { e.preventDefault(); const d = Object.fromEntries(new FormData(form)); const latest = T.profile(); latest.regions = [...(latest.regions || []), { ...d, id: T.uid(), primary: !(latest.regions || []).length, alertsEnabled: true }]; try {
    T.saveProfile(latest);
    render();
    toroToast('Região adicionada.');
}
catch (err) {
    toroToast(err.message, true);
} }; } render(); window.addEventListener('storage', render); })();
