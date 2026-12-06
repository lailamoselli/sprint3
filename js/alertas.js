(() => {
    const T = Toro, $ = T.$, E = T.esc;
    if (document.documentElement.dataset.allowed !== 'yes' || !T.role())
        return;
    const btn = (href, label, secondary = false) => `<a class="toro-button ${secondary ? 'secondary' : ''}" href="${href}">${label}</a>`;
    const badge = a => T.riskBadge(a.severidade);
    const details = a => `<dl class="toro-meta">${[['Tipo', T.typeLabel(a.tipo)], ['Local', a.endereco || a.location || a.local || 'Endereço completo não informado'], ['Região afetada', a.bairro], ['Cidade', a.cidade], ['Início', T.date(a.dataInicio)], ['Término', T.date(a.dataTermino)], ['Registro', T.date(a.dataHora)], ['Situação', T.statusLabel(T.alertSituation(a))], ['Coordenadas', T.coords(a) ? a.latitude + ', ' + a.longitude : 'Não informadas']].map(([k, v]) => `<div><dt>${k}</dt><dd>${E(v || 'Não informado')}</dd></div>`).join('')}</dl>`;
    const mapLink = a => T.coords(a) ? btn('../compartilhado/mapa.html?id=' + encodeURIComponent(a.id), 'Ver no mapa', true) : '';
    const admin = T.role() === 'defesa-civil';
    function editLink(a) { return btn('../defesa-civil/cadastrar-alerta.html?id=' + encodeURIComponent(a.id), 'Editar', true); }
    function render() { if (!$('lista-alertas'))
        return; const all = T.alerts(), q = T.norm($('campoBusca').value), f = $('filtroTipo').value; const list = all.filter(a => (!f || a.tipo === f) && (!$('alert-risk')?.value || a.severidade === $('alert-risk').value) && (!$('alert-situation')?.value || T.alertSituation(a) === $('alert-situation').value) && (!$('alert-from')?.value || String(a.dataHora).slice(0, 10) >= $('alert-from').value) && (!$('alert-to')?.value || String(a.dataHora).slice(0, 10) <= $('alert-to').value) && T.norm([a.titulo, a.bairro, a.cidade, a.descricao].join(' ')).includes(q)); $('qtdAtivos').textContent = all.filter(T.active).length + ' em vigência · ' + all.length + ' registrados'; $('lista-alertas').innerHTML = list.map(a => `<article class="toro-panel"><div class="toro-line"><h2>${E(a.titulo)}</h2>${badge(a)}</div>${T.recordFlag(a)}<p class="toro-muted">${E([a.bairro, a.cidade].filter(Boolean).join(' · '))} · ${T.statusBadge(T.alertSituation(a))}</p><p>${E(a.descricao)}</p><p class="toro-muted">${E(T.typeLabel(a.tipo))} · Emissão: ${E(T.date(a.dataHora))}</p><div class="toro-actions">${btn('../compartilhado/detalhes-alerta.html?id=' + encodeURIComponent(a.id), 'Ver detalhes')}${mapLink(a)}${admin ? editLink(a) + (T.alertSituation(a) !== 'Encerrado' ? `<button class="toro-button secondary" data-close="${E(a.id)}">Encerrar</button>` : '') + `<button class="toro-button danger" data-remove="${E(a.id)}">Excluir</button>` : ''}</div></article>`).join('') || '<section class="toro-panel">Nenhum alerta encontrado. Cadastre um alerta para iniciar.</section>'; $('lista-alertas').querySelectorAll('[data-close]').forEach(b => b.onclick = () => { if (confirm('Encerrar alerta?')) {
        const motivo = prompt('Motivo do encerramento (opcional):', '');
        if (motivo !== null) {
            closeAlert(b.dataset.close, motivo);
            render();
        }
    } }); $('lista-alertas').querySelectorAll('[data-remove]').forEach(b => b.onclick = () => { if (confirm('Excluir alerta?')) {
        T.deleteAlert(b.dataset.remove);
        render();
    } }); }
    function closeAlert(id, motivo) { const a = T.alert(id); if (!admin || !a)
        return; const next = { ...a, ativo: false, updatedAt: T.now(), historico: [...(a.historico || []), { data: T.now(), texto: 'Alerta encerrado' + (motivo ? ' — ' + motivo : ''), agente: T.owner() }] }; T.saveAlert(next); ToroNotify.notify('usuario-local', 'alerta', next, 'Alerta encerrado', next.titulo); }
    if ($('lista-alertas')) {
        render();
        for (const id of ['alert-risk', 'alert-situation', 'alert-from', 'alert-to'])
            if ($(id))
                $(id).onchange = render;
        $('campoBusca').oninput = render;
        $('filtroTipo').onchange = render;
        window.addEventListener('storage', render);
    }
    if ($('alertForm')) {
        if (!admin)
            return;
        const previous = T.alert(T.getId());
        if (T.getId() && !previous) {
            $('alertForm').hidden = true;
            toroToast('Alerta não encontrado.', true);
            return;
        }
        if (previous) {
            $('form-title').textContent = 'Editar alerta';
            for (const k of ['titulo', 'bairro', 'cidade', 'descricao', 'severidade', 'dataInicio', 'dataTermino', 'mensagemPrincipal', 'orientacoes', 'informacoes', 'publico'])
                $(k).value = previous[k] || (k === 'publico' ? 'regiao' : '');
            $('tipoAlerta').value = previous.tipo;
            $('emit-alert').textContent = 'Atualizar alerta';
            $('endereco').value = previous.endereco || previous.location || previous.local || '';
        }
        const origemId = new URLSearchParams(location.search).get('origem');
        const origem = origemId ? T.occurrence(origemId) : null;
        if (origemId && (!origem || origem.validacao !== 'Validada')) {
            $('alertForm').hidden = true;
            toroToast('Ocorrência não validada ou indisponível.', true);
            return;
        }
        if (origem && !previous) {
            $('titulo').value = origem.type;
            $('bairro').value = origem.bairro || '';
            $('cidade').value = origem.cidade || '';
            $('endereco').value = origem.location || '';
            $('descricao').value = origem.description || '';
            $('severidade').value = T.sev(origem.risk);
            $('severidade').dispatchEvent(new Event('change'));
            $('tipoAlerta').value = (/alagamento|inundacao|enchente/.test(T.norm(origem.type)) ? 'inundacao' : /deslizamento/.test(T.norm(origem.type)) ? 'geologico' : /temporal|tempestade/.test(T.norm(origem.type)) ? 'temporal' : 'outros');
        }
        $('form-title').textContent = origem ? 'Criar alerta a partir de ocorrência' : $('form-title').textContent;
        const getGeo = T.geoForm(previous || origem || {});
        function buildAlert() { if ($('dataTermino').value && new Date($('dataTermino').value) <= new Date($('dataInicio').value))
            throw Error('O término deve ser posterior ao início.'); const a = { ...previous, id: previous?.id || T.uid(), titulo: $('titulo').value.trim(), tipo: $('tipoAlerta').value, severidade: $('severidade').value, bairro: $('bairro').value.trim(), cidade: $('cidade').value.trim(), endereco: $('endereco').value.trim(), descricao: $('descricao').value.trim(), mensagemPrincipal: $('mensagemPrincipal').value.trim(), orientacoes: $('orientacoes').value.trim(), informacoes: $('informacoes').value.trim(), publico: $('publico').value, dataInicio: $('dataInicio').value, dataTermino: $('dataTermino').value, dataHora: previous?.dataHora || T.now(), updatedAt: T.now(), ativo: previous?.ativo ?? true, ...(origem ? { ocorrenciaOrigem: origem.id, demo: !!origem.demo } : {}), historico: [...(previous?.historico || []), { data: T.now(), texto: previous ? 'Alerta atualizado' : 'Alerta emitido', agente: T.owner() }], ...getGeo() }; if (!a.titulo || !a.bairro || !a.cidade || !a.descricao)
            throw Error('Preencha os campos obrigatórios.'); return a; }
        function preview(a) { const el = $('alert-preview'); el.hidden = false; el.innerHTML = `<h2>Pré-visualização do alerta</h2><div class="toro-line"><h3>${E(a.titulo)}</h3>${badge(a)}</div><p>${E(a.mensagemPrincipal || a.titulo)}</p>${details(a)}<p>${E(a.descricao)}</p><h3>Orientações</h3><p>${E(a.orientacoes || 'Não informadas')}</p><p>${E(a.informacoes)}</p><p>Destino: ${a.publico === 'todos' ? 'Todos os usuários' : 'Usuários da região afetada'}</p>`; el.scrollIntoView({ block: 'nearest' }); }
        const report = err => { $('mensagem').textContent = err.message; };
        $('preview-alert').onclick = () => { try {
            if ($('alertForm').reportValidity())
                preview(buildAlert());
        }
        catch (err) {
            report(err);
        } };
        $('alertForm').onsubmit = e => { e.preventDefault(); try {
            const a = buildAlert();
            preview(a);
            if (!confirm((previous ? 'Atualizar' : 'Emitir') + ' alerta: ' + a.titulo + ' — ' + a.bairro + ' — ' + T.severityLabel(a.severidade) + '?'))
                return;
            if (previous) {
                const keys = ['titulo', 'tipo', 'severidade', 'bairro', 'cidade', 'endereco', 'descricao', 'mensagemPrincipal', 'orientacoes', 'informacoes', 'publico', 'dataInicio', 'dataTermino', 'latitude', 'longitude'];
                const changes = keys.filter(k => String(previous[k] ?? '') !== String(a[k] ?? ''));
                a.historico.at(-1).texto += ' — Campos: ' + (changes.join(', ') || 'sem alterações de conteúdo');
            }
            T.saveAlert(a);
            ToroNotify.notify('usuario-local', 'alerta', a, previous ? 'Alerta atualizado' : 'Novo alerta', (a.mensagemPrincipal || a.titulo) + ' — ' + a.bairro + (a.orientacoes ? ' — ' + a.orientacoes : ''));
            ToroNotify.sound('confirm');
            location.href = 'lista-alertas.html';
        }
        catch (err) {
            $('mensagem').textContent = err.message;
            $('mensagem').className = 'toro-error';
            ToroNotify.sound('error');
        } };
    }
    if ($('detalhe-alerta')) {
        const a = T.alert(T.getId());
        $('detalhe-alerta').innerHTML = a ? `<section class="toro-panel"><div class="toro-line"><h1>${E(a.titulo)}</h1>${badge(a)}</div>${T.recordFlag(a)}${details(a)}${a.ocorrenciaOrigem ? `<p>Ocorrência de origem: <a href="detalhes-ocorrencia.html?id=${encodeURIComponent(a.ocorrenciaOrigem)}">Consultar registro</a></p>` : ''}<h2>Descrição</h2><p>${E(a.mensagemPrincipal || a.titulo)}</p><p>${E(a.descricao)}</p>${a.orientacoes ? `<h2>Orientações à população</h2><p>${E(a.orientacoes)}</p>` : ''}${a.informacoes ? `<h2>Informações adicionais</h2><p>${E(a.informacoes)}</p>` : ''}${a.historico?.length ? `<h2>Histórico</h2><div class="toro-list">${a.historico.map(h => `<p>${E(h.texto)} · ${T.date(h.data)}</p>`).join('')}</div>` : ''}<div class="toro-actions">${mapLink(a)}${admin ? editLink(a) + '<button class="toro-button danger" id="delete-alert">Excluir alerta</button>' : ''}</div></section>` : '<section class="toro-panel"><h1>Alerta não encontrado</h1><p>O registro pode ter sido excluído.</p></section>';
        if ($('delete-alert'))
            $('delete-alert').onclick = () => { if (confirm('Excluir este alerta?'))
                try {
                    T.deleteAlert(a.id);
                    location.href = '../defesa-civil/lista-alertas.html';
                }
                catch (e) {
                    toroToast(e.message, true);
                } };
    }
})();
