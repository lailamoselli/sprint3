(() => {
    const root = new URL('../', document.currentScript.src);
    if (document.documentElement.dataset.allowed === 'no')
        return;
    const bar = document.createElement('div');
    bar.className = 'toro-emergency-bar';
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'toro-emergency-link';
    trigger.setAttribute('aria-label', 'SOS — abrir emergência');
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.innerHTML = '<span>SOS</span>';
    bar.append(trigger);
    const slot = document.getElementById('sos-slot'), header = document.querySelector('#toro-header,.public-header');
    if (slot) {
        slot.append(bar);
        trigger.insertAdjacentHTML('beforeend', '<span class="sos-description">EMERGÊNCIA</span>');
    }
    else {
        bar.classList.add('sos-floating');
        document.body.append(bar);
        document.body.classList.add('has-floating-sos');
    }
    const dialog = document.createElement('dialog');
    dialog.className = 'toro-sos-dialog';
    dialog.setAttribute('aria-labelledby', 'sos-title');
    dialog.innerHTML = `<div class="sos-head"><h2 id="sos-title">SOS — EMERGÊNCIA</h2><button type="button" class="sos-close" aria-label="Fechar emergência">×</button></div><div class="sos-body"><div id="sos-options"><div class="sos-contacts"></div><small>Selecione o contato de emergência desejado.</small><section class="sos-section"><h3>MINHA LOCALIZAÇÃO</h3><button type="button" class="toro-button secondary" id="sos-locate">Consultar minha localização</button><p id="sos-position" role="status" aria-live="polite"></p></section><section class="sos-section"><h3>ORIENTAÇÕES</h3><p>Não atravesse vias inundadas. Afaste-se de encostas instáveis e siga as orientações das autoridades locais.</p><a class="toro-button secondary" id="sos-routes" hidden>Consultar rotas e pontos seguros</a></section></div><div id="sos-call" hidden><div class="sos-call-icon" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 18 18 0 0 1-7.9-2.8 18 18 0 0 1-5.5-5.5 18 18 0 0 1-2.8-8A2 2 0 0 1 5.6 3h3a2 2 0 0 1 2 1.7l.5 2.7a2 2 0 0 1-.6 2.1l-1.3 1.3a14 14 0 0 0 4.8 4.8l1.3-1.3a2 2 0 0 1 2.1-.6l2.7.5a2 2 0 0 1 1.9 2.7Z"/></svg></div><p class="sos-call-label">CONTATO DE EMERGÊNCIA</p><h3 id="sos-agency"></h3><p id="sos-number"></p><p role="status">Nenhum serviço foi acionado. Em emergência real, ligue pelo telefone.</p><button type="button" class="toro-button danger" id="sos-end">Voltar aos contatos</button></div></div>`;
    document.body.append(dialog);
    const $ = id => dialog.querySelector('#' + id), options = $('sos-options'), call = $('sos-call');
    const routePanel = document.createElement('section');
    routePanel.hidden = true;
    routePanel.innerHTML = '<button type="button" class="toro-button secondary" id="sos-route-back">← Voltar ao SOS</button><iframe title="Mapa de rotas e pontos de abrigo" style="display:block;width:100%;height:70dvh;border:0;margin-top:10px;background:white" allow="geolocation"></iframe>';
    options.after(routePanel);
    const frame = routePanel.querySelector('iframe');
    const reset = () => { call.hidden = true; routePanel.hidden = true; frame.removeAttribute('src'); options.hidden = false; };
    routePanel.querySelector('button').onclick = () => { reset(); $('sos-routes').focus(); };
    const open = () => { reset(); if (!dialog.open)
        dialog.showModal(); };
    trigger.onclick = open;
    dialog.querySelector('.sos-close').onclick = () => dialog.close();
    dialog.addEventListener('close', () => { reset(); trigger.focus(); });
    for (const [number, name] of [['193', 'Corpo de Bombeiros'], ['199', 'Defesa Civil'], ['192', 'SAMU'], ['190', 'Polícia Militar']]) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'sos-contact';
        b.innerHTML = '<strong>' + number + '</strong><span>' + name + '</span><span aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 18 18 0 0 1-7.9-2.8 18 18 0 0 1-5.5-5.5 18 18 0 0 1-2.8-8A2 2 0 0 1 5.6 3h3a2 2 0 0 1 2 1.7l.5 2.7a2 2 0 0 1-.6 2.1l-1.3 1.3a14 14 0 0 0 4.8 4.8l1.3-1.3a2 2 0 0 1 2.1-.6l2.7.5a2 2 0 0 1 1.9 2.7Z"/></svg></span>';
        b.onclick = () => { $('sos-agency').textContent = name; $('sos-number').textContent = number; options.hidden = true; call.hidden = false; $('sos-end').focus(); };
        dialog.querySelector('.sos-contacts').append(b);
    }
    $('sos-end').onclick = () => { reset(); dialog.querySelector('.sos-contact').focus(); };
    $('sos-locate').onclick = () => { const out = $('sos-position'); if (!navigator.geolocation) {
        out.textContent = 'Geolocalização indisponível neste navegador.';
        return;
    } out.textContent = 'Consultando localização…'; navigator.geolocation.getCurrentPosition(async (p) => { const lat = p.coords.latitude, lon = p.coords.longitude; const coords = 'Latitude: ' + lat.toFixed(6) + '\nLongitude: ' + lon.toFixed(6) + '\nPrecisão aproximada: ' + Math.round(p.coords.accuracy) + ' m.'; out.textContent = 'Consultando endereço aproximado…\n' + coords; try {
        const url = new URL('https://api.mapbox.com/geocoding/v5/mapbox.places/' + lon + ',' + lat + '.json');
        url.search = new URLSearchParams({ access_token: 'pk.eyJ1IjoiYmFsdWN5YmVyIiwiYSI6ImNtdzJkdTk1ZTAwY3czMW41amJsd2Qxd3AifQ.9oahf9mMy_EwokIwuvk_VA', language: 'pt', limit: '1' });
        const response = await fetch(url, { signal: AbortSignal.timeout(12000) });
        if (!response.ok)
            throw Error('Geocodificação indisponível');
        const data = await response.json();
        const address = data.features?.[0]?.place_name;
        out.textContent = (address ? 'Endereço aproximado: ' + address : 'Endereço não identificado. Utilize as coordenadas abaixo.') + '\n' + coords;
    }
    catch {
        out.textContent = 'Não foi possível consultar o endereço. Utilize as coordenadas abaixo.\n' + coords;
    } }, e => { out.textContent = e.code === 1 ? 'Acesso à localização não autorizado. Informe seu endereço às autoridades.' : 'Não foi possível obter sua localização. Verifique a conexão e as permissões.'; }, { timeout: 10000, maximumAge: 0, enableHighAccuracy: true }); };
    {
        const routes = $('sos-routes');
        routes.href = new URL('rotas-emergenciais.html', root).href;
        routes.hidden = false;
        routes.onclick = e => { e.preventDefault(); options.hidden = true; call.hidden = true; routePanel.hidden = false; frame.src = new URL('rotas-emergenciais.html?embedded=1', root).href; routePanel.querySelector('button').focus(); };
    }
    const back = document.getElementById('sos-back');
    if (back) {
        try {
            const u = new URL(document.referrer);
            if (u.origin === location.origin && u.pathname.startsWith(root.pathname) && u.pathname !== location.pathname)
                back.href = u.href;
            else if (typeof Toro !== 'undefined' && Toro.role())
                back.href = new URL('compartilhado/mapa.html', root).href;
        }
        catch {
            if (typeof Toro !== 'undefined' && Toro.role())
                back.href = new URL('compartilhado/mapa.html', root).href;
        }
    }
    const standalone = document.getElementById('sos-open');
    if (standalone) {
        standalone.onclick = open;
        open();
    }
})();
