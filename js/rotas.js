if (Toro.role() && document.documentElement.dataset.allowed === 'yes') {
    if (!window.mapboxgl) {
        document.getElementById('map-error').textContent = 'Mapbox não carregou. Verifique sua conexão.';
        document.getElementById('current-location').textContent = 'Mapa indisponível.';
    }
    else {
        try {
                                                    
                                                                             
                                                    
            mapboxgl.accessToken = 'pk.eyJ1IjoiYmFsdWN5YmVyIiwiYSI6ImNtdzJkdTk1ZTAwY3czMW41amJsd2Qxd3AifQ.9oahf9mMy_EwokIwuvk_VA';
            const centroToro = [-43.9451, -19.9227];
            const map = new mapboxgl.Map({
                container: 'map',
                style: 'mapbox://styles/mapbox/streets-v12',
                center: centroToro,
                zoom: 12.5
            });
            map.addControl(new mapboxgl.NavigationControl(), 'top-right');
                                                                                     
            const divBuscaMapa = document.createElement('div');
            divBuscaMapa.style.cssText = "position: absolute; top: 12px; left: 12px; z-index: 1000; width: 280px;";
            divBuscaMapa.innerHTML = `
  <div style="display: flex; background: white; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.2); overflow: hidden; border: 1px solid #ccc;">
    <input id="inputBuscaMapa" type="text" placeholder="Pesquisar endereço ou lugar..." style="flex: 1; border: none; padding: 10px 12px; font-size: 13px; outline: none; background: transparent;">
    <button id="btnBuscarMapa" style="background: #0B1D3A; color: white; border: none; padding: 0 14px; cursor: pointer;"><i class="fa-solid fa-search"></i></button>
  </div>
  <div id="sugestoesMapa" style="background: white; border-radius: 6px; margin-top: 4px; box-shadow: 0 4px 12px rgba(0,0,0,0.15); max-height: 200px; overflow-y: auto; display: none;"></div>
`;
            map.getContainer().appendChild(divBuscaMapa);
                                                                          
            const inputMapa = document.getElementById('inputBuscaMapa');
            const sugestoesMapa = document.getElementById('sugestoesMapa');
            inputMapa.addEventListener('input', async (e) => {
                const query = e.target.value.trim();
                if (query.length < 3) {
                    sugestoesMapa.style.display = 'none';
                    return;
                }
                try {
                    const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?access_token=${mapboxgl.accessToken}&country=br&bbox=-44.3,-20.2,-43.7,-19.7&language=pt&autocomplete=true`;
                    const resp = await fetch(url);
                    const data = await resp.json();
                    if (data.features && data.features.length > 0) {
                        sugestoesMapa.innerHTML = '';
                        data.features.forEach(place => {
                            const itemDiv = document.createElement('div');
                            itemDiv.style.cssText = "padding: 8px 12px; font-size: 12px; border-bottom: 1px solid #f1f5f9; cursor: pointer; color: #333;";
                            itemDiv.innerHTML = `<i class="fa-solid fa-map-pin" style="color: #0B1D3A; margin-right: 6px;"></i> ${escapar(place.place_name)}`;
                            itemDiv.addEventListener('click', () => {
                                inputMapa.value = place.text;
                                sugestoesMapa.style.display = 'none';
                                const coords = place.center;              
                                if (!gpsObtido)
                                    setOrigin(coords[1], coords[0]);
                                map.flyTo({ center: coords, zoom: 15, essential: true });
                                                                                 
                                const itemDestinoLivre = {
                                    id: 8888,
                                    tipo: 'rota',
                                    severidade: 'rota',
                                    bairro: place.text,
                                    cidade: place.context?.[place.context.length - 1]?.text || 'Região Metropolitana',
                                    descricao: `Destino pesquisado: ${escapar(place.place_name)}`,
                                    latitude: coords[1],
                                    longitude: coords[0]
                                };
                                mostrarDetalhesNoPainel(itemDestinoLivre);
                            });
                            sugestoesMapa.appendChild(itemDiv);
                        });
                        sugestoesMapa.style.display = 'block';
                    }
                    else {
                        sugestoesMapa.style.display = 'none';
                    }
                }
                catch (err) {
                    console.warn("Erro na busca de endereço:", err);
                }
            });
            document.getElementById('btnBuscarMapa').onclick = () => inputMapa.dispatchEvent(new Event('input'));
            inputMapa.addEventListener('keydown', e => { if (e.key === 'Enter') {
                e.preventDefault();
                inputMapa.dispatchEvent(new Event('input'));
            } });
                                                
            document.addEventListener('click', (e) => {
                if (!divBuscaMapa.contains(e.target)) {
                    sugestoesMapa.style.display = 'none';
                }
            });
            const abrigosDemonstrativos = Toro.shelters();
            function carregarAlertasDoStorage() { return Toro.alerts().filter(a => Toro.active(a) && Toro.coords(a)).map(a => ({ ...a, ativo: true })); }
            let alertasAtuais = carregarAlertasDoStorage();
            let tipoSelecionado = "alertas";
            let textoBusca = "";
            const listaAlertasEl = document.getElementById("lista-alertas");
            const campoBuscaEl = document.getElementById("campoBusca");
            const qtdAtivosEl = document.getElementById("qtdAtivos");
            const botoesFiltro = document.querySelectorAll(".filtro");
            const painelDetalhes = document.getElementById("detalhes-alerta");
            const tituloPainelLateral = document.getElementById("titulo-painel-lateral");
            let marcadoresNoMapa = [];
            const markerRecords = new Map();
            let coordsUsuario = centroToro.slice(), origemDefinida = false, originMarker;
            const originLat = document.getElementById('origem-lat'), originLng = document.getElementById('origem-lng');
            function setOrigin(lat, lng) {
                if (!Number.isFinite(+lat) || !Number.isFinite(+lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180)
                    return;
                coordsUsuario = [+lng, +lat];
                origemDefinida = true;
                document.getElementById('map-error').textContent = '';
                if (!originMarker)
                    originMarker = new mapboxgl.Marker({ element: Object.assign(document.createElement("div"), { className: "toro-marker user-location" }) }).setLngLat(coordsUsuario).addTo(map);
                else
                    originMarker.setLngLat(coordsUsuario);
                if (map.isStyleLoaded()) {
                    limparRotasDoMapa();
                    if (!recordFocused)
                        renderizarLista();
                }
            }
            map.on('click', e => { if (e.originalEvent?.target?.closest('.mapboxgl-marker,.mapboxgl-popup,.mapboxgl-ctrl, #inputBuscaMapa, #btnBuscarMapa, #sugestoesMapa'))
                return; if (!gpsObtido)
                setOrigin(e.lngLat.lat, e.lngLat.lng); });
            let gpsObtido = false, recordFocused = false;
            function localizarUsuario() {
                const output = document.getElementById('current-location');
                if (!navigator.geolocation) {
                    output.textContent = 'Geolocalização indisponível neste navegador.';
                    return;
                }
                navigator.geolocation.getCurrentPosition(async (p) => {
                    const lat = p.coords.latitude, lng = p.coords.longitude;
                    gpsObtido = true;
                    originLat.value = lat;
                    originLng.value = lng;
                    setOrigin(lat, lng);
                    originMarker.getElement().setAttribute('aria-label', 'Sua localização atual');
                    originMarker.setPopup(new mapboxgl.Popup({ offset: 20 }).setText('Sua localização atual'));
                    if (!recordFocused)
                        map.flyTo({ center: [lng, lat], zoom: 15 });
                    output.textContent = 'Consultando endereço aproximado…';
                    try {
                        const url = new URL(`https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json`);
                        url.search = new URLSearchParams({ access_token: mapboxgl.accessToken, language: 'pt', limit: '1' });
                        const response = await fetch(url, { signal: AbortSignal.timeout(12000) });
                        if (!response.ok)
                            throw Error();
                        const data = await response.json();
                        const address = data.features?.[0]?.place_name;
                        output.textContent = address ? 'Endereço aproximado: ' + address : 'Endereço não identificado. Consulte as coordenadas.';
                    }
                    catch {
                        output.textContent = 'Não foi possível consultar o endereço. Consulte as coordenadas.';
                    }
                }, e => { output.textContent = e.code === 1 ? 'Acesso à localização não autorizado.' : 'Não foi possível obter a localização. Verifique as permissões e a conexão.'; originLat.value = originLng.value = ''; }, { timeout: 15000, maximumAge: 0, enableHighAccuracy: true });
            }
            let navegacaoAtiva = false;
            let rotaSelecionadaParaNavegar = 'alternativa';
            function escapar(texto) {
                const div = document.createElement("div");
                div.textContent = texto ?? "";
                return div.innerHTML;
            }
            function semAcento(texto) {
                return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
            }
            const nomesTipo = {
                inundacao: "Inundação",
                geologico: "Geológico",
                ambiental: "Ambiental",
                abrigo: "Ponto de Abrigo",
                rota: "Rota de Evacuação"
            };
            const nomesSeveridade = {
                emergencia: "Alto — Emergência",
                alerta: "Médio — Alerta",
                atencao: "Baixo — Atenção",
                abrigo: "Abrigo não confirmado",
                rota: "Evacuação"
            };
            function obterCorPorSeveridade(severidade, tipo) {
                if (tipo === 'rota')
                    return '#2563EB';
                if (tipo === 'abrigo' || severidade === 'abrigo')
                    return '#F59E0B';
                if (severidade === 'emergencia')
                    return '#EF4444';
                if (severidade === 'alerta')
                    return '#F97316';
                if (severidade === 'atencao')
                    return '#16A34A';
                return '#64748b';
            }
            function calcularDistanciaKm(lng1, lat1, lng2, lat2) {
                const R = 6371;
                const dLat = (lat2 - lat1) * Math.PI / 180;
                const dLng = (lng2 - lng1) * Math.PI / 180;
                const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                        Math.sin(dLng / 2) * Math.sin(dLng / 2);
                const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
                return R * c;
            }
            function gerarRotasDeFuga() {
                const rotas = [];
                alertasAtuais.filter(a => a.ativo && a.tipo !== 'abrigo').forEach((alerta, index) => {
                    let abrigoMaisProximo = abrigosDemonstrativos[0];
                    let menorDist = Infinity;
                    abrigosDemonstrativos.forEach(abrigo => {
                        const dist = calcularDistanciaKm(alerta.longitude, alerta.latitude, abrigo.longitude, abrigo.latitude);
                        if (dist < menorDist) {
                            menorDist = dist;
                            abrigoMaisProximo = abrigo;
                        }
                    });
                    rotas.push({
                        id: "rota-" + alerta.id,
                        tipo: 'rota',
                        severidade: 'rota',
                        demo: !!alerta.demo,
                        bairro: `Evacuação: ${alerta.bairro}`,
                        cidade: alerta.cidade,
                        descricao: `Trajeto de evacuação não validado saindo da área de risco em ${alerta.bairro} (${alerta.descricao}) em direção ao Ponto de Abrigo mais próximo (${abrigoMaisProximo.bairro}).`,
                        dataHora: alerta.dataHora,
                        validadoDefesaCivil: false,
                        ativo: true,
                        latitudeOrigem: alerta.latitude,
                        longitudeOrigem: alerta.longitude,
                        latitude: abrigoMaisProximo.latitude,
                        longitude: abrigoMaisProximo.longitude
                    });
                });
                return rotas;
            }
            function obterTodosOsItens() {
                const todos = [...alertasAtuais, ...abrigosDemonstrativos, ...gerarRotasDeFuga()];
                const pesoSeveridade = { emergencia: 1, alerta: 2, atencao: 3, abrigo: 4, rota: 5 };
                return todos.map(item => {
                    const dist = calcularDistanciaKm(coordsUsuario[0], coordsUsuario[1], item.longitude, item.latitude);
                    return { ...item, distanciaCalculada: dist };
                }).sort((a, b) => {
                    const pesoA = pesoSeveridade[a.severidade] || 99;
                    const pesoB = pesoSeveridade[b.severidade] || 99;
                    if (pesoA !== pesoB)
                        return pesoA - pesoB;
                    return a.distanciaCalculada - b.distanciaCalculada;
                });
            }
            function limparRotasDoMapa() {
                if (map.getLayer('camada-rota-principal'))
                    map.removeLayer('camada-rota-principal');
                if (map.getLayer('camada-rota-alternativa'))
                    map.removeLayer('camada-rota-alternativa');
                if (map.getSource('rota-principal'))
                    map.removeSource('rota-principal');
                if (map.getSource('rota-alternativa'))
                    map.removeSource('rota-alternativa');
            }
            let selectedFeedId = null;
            function renderizarPainelLateralFeed() {
                if (!painelDetalhes || !tituloPainelLateral)
                    return;
                const filtrados = filtrarItens();
                for (const [id, tipo] of [['menuAlertas', 'alertas'], ['menuAbrigos', 'abrigo'], ['menuRotas', 'rota']]) {
                    const b = document.getElementById(id);
                    b?.classList.toggle('ativo', tipo === tipoSelecionado);
                    b?.setAttribute('aria-pressed', String(tipo === tipoSelecionado));
                }
                tituloPainelLateral.textContent = `${({ alertas: "Alertas e riscos", abrigo: "Pontos de abrigo", rota: "Rotas de fuga" })[tipoSelecionado] || "Alertas e pontos próximos"} (${filtrados.length})`;
                painelDetalhes.innerHTML = "";
                if (filtrados.some(item => item.demo)) {
                    const note = document.createElement("small");
                    note.textContent = "Alertas e trajetos de teste, sem validação oficial.";
                    note.style.display = "block";
                    note.style.marginBottom = "8px";
                    painelDetalhes.append(note);
                }
                if (filtrados.length === 0) {
                    painelDetalhes.innerHTML = '<div style="padding: 20px; text-align: center; color: #666; font-size: 13px;">Nenhum item encontrado nesta categoria.</div>';
                    return;
                }
                filtrados.forEach(item => {
                    const corCard = obterCorPorSeveridade(item.severidade, item.tipo);
                    const cardMini = document.createElement('div');
                    cardMini.style.cssText = `background: #f8fafc; border: 1px solid #D9DDE5; border-left: 4px solid ${corCard}; border-radius: 6px; padding: 10px 12px; margin-bottom: 10px; cursor: pointer; transition: all 0.2s;`;
                    cardMini.className = "route-select-card" + (selectedFeedId === item.id ? " region-selected" : "");
                    cardMini.tabIndex = 0;
                    cardMini.innerHTML = `
      <div class="route-feed-heading">
        <strong style="font-size:13px; color:#0B1D3A;">${escapar(nomesTipo[item.tipo] || item.tipo)} | ${escapar(item.bairro)}</strong>
        <span class="route-feed-risk">${Toro.riskBadge(item.severidade)}</span>
      </div>
      <p style="font-size:12px; color:#555; margin-bottom:6px; line-height:1.4;">${escapar(item.descricao)}</p>${item.endereco ? `<p class="toro-muted">Local: ${escapar(item.endereco)}</p>` : ''}
      <div style="display:flex; justify-content:space-between; font-size:11px; color:#0B1D3A; font-weight:600;">
        <span><i class="fa-solid fa-location-dot"></i> ${origemDefinida ? 'A ~' + item.distanciaCalculada.toFixed(1) + ' km da origem' : 'Origem não definida'}</span>
        
      </div>
    `;
                    cardMini.addEventListener("keydown", e => { if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        cardMini.click();
                    } });
                    cardMini.addEventListener("click", () => {
                        recordFocused = true;
                        const marker = markerRecords.get(item.id);
                        if (marker && !marker.getPopup().isOpen())
                            marker.togglePopup();
                        selectedFeedId = item.id;
                        painelDetalhes.querySelectorAll('.route-select-card').forEach(c => c.classList.toggle('region-selected', c === cardMini));
                        mostrarDetalhesNoPainel(item);
                        document.querySelector(".map-card").scrollIntoView({ block: "start", behavior: "smooth" });
                        recordFocused = true;
                        map.flyTo({ center: [item.longitude, item.latitude], zoom: 15, essential: true });
                        if (['abrigo', 'rota'].includes(item.tipo))
                            traçarRotaEDetectarPerigos(item);
                    });
                    painelDetalhes.appendChild(cardMini);
                });
            }
            function mostrarDetalhesNoPainel(item) {
                if (!painelDetalhes || !tituloPainelLateral)
                    return;
                tituloPainelLateral.textContent = item.tipo === 'rota' ? "Rota de Evacuação" : "Escolha sua Rota";
                const corBadge = obterCorPorSeveridade(item.severidade, item.tipo);
                const cartao = document.createElement('div');
                cartao.className = 'alert-detail route-select-card region-selected';
                selectedFeedId = item.id;
                cartao.innerHTML = `
    <div class="detail-top" style="background:#f8fafc; padding:12px; border-bottom:1px solid #D9DDE5;">
      <h4 style="color:#0B1D3A; font-size:15px; margin-bottom:6px;">${escapar(nomesTipo[item.tipo] || item.tipo)} | ${escapar(item.bairro)}</h4>
      ${Toro.riskBadge(item.severidade)}
      <button id="voltarAoFeed" style="float: right; background: none; border: none; color: #0B1D3A; font-weight: bold; cursor: pointer; font-size: 12px;"><i class="fa-solid fa-arrow-left"></i> Voltar à lista</button>
    </div>
    <div class="detail-body" style="padding: 12px;">
      <p style="font-size: 13px; color: #555; margin-bottom: 10px;">${escapar(item.descricao)}</p>${item.endereco ? `<p class="toro-muted">Local: ${escapar(item.endereco)}</p>` : ''}
      ${!['abrigo', 'rota'].includes(item.tipo) ? `<a class="toro-button secondary" href="detalhes-alerta.html?id=${encodeURIComponent(item.id)}">Abrir detalhes</a>` : ''}<div id="container-opcoes-rotas"></div>
      <div id="container-botao-navegacao" style="margin-top: 12px;"></div>
    </div>
  `;
                painelDetalhes.replaceChildren(cartao);
                document.getElementById("voltarAoFeed")?.addEventListener("click", () => {
                    limparRotasDoMapa();
                    renderizarPainelLateralFeed();
                    if (tituloPainelLateral) {
                        tituloPainelLateral.textContent = `Alertas e pontos próximos (${filtrarItens().length})`;
                    }
                });
            }
            function atualizarContadores() {
                alertasAtuais = carregarAlertasDoStorage();
                const ativos = alertasAtuais.filter(a => a.ativo).length;
                if (qtdAtivosEl)
                    qtdAtivosEl.textContent = ativos;
                const totalAlertasEl = document.getElementById('total-alertas');
                if (totalAlertasEl)
                    totalAlertasEl.textContent = alertasAtuais.filter(a => a.tipo !== 'abrigo' && a.tipo !== 'rota').length;
                const totalEmergenciaEl = document.getElementById('total-emergencia');
                if (totalEmergenciaEl)
                    totalEmergenciaEl.textContent = alertasAtuais.filter(a => a.severidade === 'emergencia').length;
                const totalAlertaEl = document.getElementById('total-alerta');
                if (totalAlertaEl)
                    totalAlertaEl.textContent = alertasAtuais.filter(a => a.severidade === 'alerta').length;
                document.getElementById('total-baixo').textContent = alertasAtuais.filter(a => a.severidade === 'atencao').length;
                document.getElementById('total-abrigos').textContent = abrigosDemonstrativos.length;
                document.getElementById('total-rotas').textContent = gerarRotasDeFuga().length;
            }
            function filtrarItens() {
                const busca = semAcento(textoBusca.trim());
                const todos = obterTodosOsItens();
                return todos.filter(item => {
                    const matchTipo = (tipoSelecionado === "todos") || (tipoSelecionado === "alertas" ? !["abrigo", "rota"].includes(item.tipo) : item.tipo === tipoSelecionado);
                    if (!busca)
                        return matchTipo;
                    const textoCompleto = `${escapar(item.bairro)} ${item.cidade} ${escapar(item.descricao)} ${item.tipo} ${nomesTipo[item.tipo] || ''}`.toLowerCase();
                    const matchBusca = semAcento(textoCompleto).includes(busca);
                    return matchTipo && matchBusca;
                });
            }
            function renderizarLista() {
                alertasAtuais = carregarAlertasDoStorage();
                atualizarContadores();
                renderizarPainelLateralFeed();
                if (listaAlertasEl) {
                    listaAlertasEl.innerHTML = "";
                    const filtrados = filtrarItens();
                    filtrados.forEach(item => {
                        const corCartao = obterCorPorSeveridade(item.severidade, item.tipo);
                        const cartao = document.createElement("div");
                        cartao.className = `cartao-alerta ${escapar(item.severidade)}`;
                        cartao.innerHTML = `
        ${Toro.riskBadge(item.severidade)}
        <div class="info-alerta">
          <div class="titulo-alerta">${escapar(nomesTipo[item.tipo] || item.tipo)} | ${escapar(item.bairro)} - ${escapar(item.cidade)}</div>
          <div class="descricao-alerta">${escapar(item.descricao)}</div>
          <div class="data-alerta">${origemDefinida ? "Distância: ~" + item.distanciaCalculada.toFixed(1) + " km" : "Origem não definida"}</div>
        </div>
        <button class="botao-mapa" data-lat="${item.latitude}" data-lng="${item.longitude}" data-id="${escapar(item.id)}">Ver no mapa</button>
      `;
                        cartao.querySelector('.botao-mapa').addEventListener('click', () => { mostrarDetalhesNoPainel(item); map.flyTo({ center: [item.longitude, item.latitude], zoom: 15 }); if (['abrigo', 'rota'].includes(item.tipo))
                            traçarRotaEDetectarPerigos(item); });
                        listaAlertasEl.appendChild(cartao);
                    });
                }
            }
            function atualizarMarcadoresNoMapa(fazerZoomNosItens = false) {
                marcadoresNoMapa.forEach(m => m.remove());
                marcadoresNoMapa = [];
                markerRecords.clear();
                const filtrados = filtrarItens();
                if (filtrados.length === 0)
                    return;
                const bounds = new mapboxgl.LngLatBounds();
                filtrados.forEach(item => {
                    const corMarcador = obterCorPorSeveridade(item.severidade, item.tipo);
                    const el = document.createElement('button');
                    el.type = 'button';
                    el.style.cssText = `background-color: ${corMarcador}; width: 28px; height: 28px; border-radius: 50%; border: 2px solid white; display: flex; align-items: center; justify-content: center; cursor: pointer; box-shadow: 0 2px 5px rgba(0,0,0,0.3);`;
                    el.setAttribute('aria-label', `${nomesTipo[item.tipo] || item.tipo} | ${item.bairro}`);
                    const popupConteudo = document.createElement('div');
                    popupConteudo.style.padding = '6px';
                    popupConteudo.innerHTML = `
      <strong style="color: #0B1D3A; display: block; margin-bottom: 4px;">${escapar(nomesTipo[item.tipo] || item.tipo)} | ${escapar(item.bairro)}</strong>
      <p style="font-size: 12px; margin-bottom: 6px;">${escapar(item.descricao)}</p>
      ${Toro.riskBadge(item.severidade)}
    `;
                    const popup = new mapboxgl.Popup({ offset: 15, maxWidth: '260px' }).setDOMContent(popupConteudo);
                    const marcador = new mapboxgl.Marker({ element: el })
                        .setLngLat([item.longitude, item.latitude])
                        .setPopup(popup)
                        .addTo(map);
                    el.addEventListener('click', (event) => {
                        event.stopPropagation();
                        if (!gpsObtido && !['abrigo', 'rota'].includes(item.tipo)) {
                            setOrigin(item.latitude, item.longitude);
                        }
                        mostrarDetalhesNoPainel(item);
                        document.querySelector(".map-card").scrollIntoView({ block: "start", behavior: "smooth" });
                        recordFocused = true;
                        map.flyTo({ center: [item.longitude, item.latitude], zoom: 15, essential: true });
                        if (['abrigo', 'rota'].includes(item.tipo))
                            traçarRotaEDetectarPerigos(item);
                    });
                    marcadoresNoMapa.push(marcador);
                    markerRecords.set(item.id, marcador);
                    bounds.extend([item.longitude, item.latitude]);
                });
                if (fazerZoomNosItens && filtrados.length > 0) {
                    map.fitBounds(bounds, { padding: 60, maxZoom: 15, essential: true });
                }
            }
            async function traçarRotaEDetectarPerigos(item) {
                try {
                    if (!origemDefinida && !(item.tipo === "rota" && item.latitudeOrigem !== undefined)) {
                        toroToast("Defina sua origem antes de calcular a rota.", true);
                        return;
                    }
                    let pontoPartida = coordsUsuario;
                    if (item.tipo === 'rota' && item.latitudeOrigem !== undefined && item.longitudeOrigem !== undefined) {
                        pontoPartida = [item.longitudeOrigem, item.latitudeOrigem];
                    }
                    const destinoLngLat = [item.longitude, item.latitude];
                    const urlPrincipal = `https://api.mapbox.com/directions/v5/mapbox/driving/${pontoPartida[0]},${pontoPartida[1]};${destinoLngLat[0]},${destinoLngLat[1]}?geometries=geojson&alternatives=true&access_token=${mapboxgl.accessToken}&language=pt`;
                    const resposta = await fetch(urlPrincipal);
                    const dados = await resposta.json();
                    if (!dados.routes || dados.routes.length === 0) {
                        toroToast("Não foi possível calcular a rota.", true);
                        return;
                    }
                    const rotaPrincipalGeoJSON = dados.routes[0].geometry;
                    const distanciaPrincipalKm = (dados.routes[0].distance / 1000).toFixed(1);
                    const duracaoPrincipalMin = Math.round(dados.routes[0].duration / 60);
                    const rotaAlternativaGeoJSON = dados.routes.length > 1 ? dados.routes[1].geometry : null;
                    const distanciaAltKm = rotaAlternativaGeoJSON ? (dados.routes[1].distance / 1000).toFixed(1) : distanciaPrincipalKm;
                    const duracaoAltMin = rotaAlternativaGeoJSON ? Math.round(dados.routes[1].duration / 60) : duracaoPrincipalMin;
                    let perigosEncontrados = [];
                    alertasAtuais.filter(a => a.ativo && (a.severidade === 'emergencia' || a.severidade === 'alerta')).forEach(alerta => {
                        rotaPrincipalGeoJSON.coordinates.forEach(coord => {
                            const distancia = calcularDistanciaKm(coord[0], coord[1], alerta.longitude, alerta.latitude);
                            if (distancia < 1.2 && !perigosEncontrados.some(p => p.id === alerta.id)) {
                                perigosEncontrados.push(alerta);
                            }
                        });
                    });
                    limparRotasDoMapa();
                    const temPerigo = perigosEncontrados.length > 0;
                    const perigosAlt = rotaAlternativaGeoJSON ? alertasAtuais.filter(a => a.ativo && ["emergencia", "alerta"].includes(a.severidade) && rotaAlternativaGeoJSON.coordinates.some(c => calcularDistanciaKm(c[0], c[1], a.longitude, a.latitude) < 1.2)) : [];
                    map.addSource('rota-principal', { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: rotaPrincipalGeoJSON } });
                    map.addLayer({
                        id: 'camada-rota-principal',
                        type: 'line',
                        source: 'rota-principal',
                        layout: { 'line-join': 'round', 'line-cap': 'round' },
                        paint: {
                            'line-color': '#EF4444',
                            'line-width': rotaSelecionadaParaNavegar === 'principal' ? 7 : 4,
                            'line-opacity': rotaSelecionadaParaNavegar === 'principal' ? 1.0 : 0.5
                        }
                    });
                    if (rotaAlternativaGeoJSON) {
                        map.addSource('rota-alternativa', { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: rotaAlternativaGeoJSON } });
                        map.addLayer({
                            id: 'camada-rota-alternativa',
                            type: 'line',
                            source: 'rota-alternativa',
                            layout: { 'line-join': 'round', 'line-cap': 'round' },
                            paint: {
                                'line-color': perigosAlt.length ? '#F97316' : '#2563EB',
                                'line-width': rotaSelecionadaParaNavegar === 'alternativa' ? 7 : 4,
                                'line-dasharray': [2, 2],
                                'line-opacity': rotaSelecionadaParaNavegar === 'alternativa' ? 1.0 : 0.5
                            }
                        });
                    }
                    const bounds = new mapboxgl.LngLatBounds();
                    rotaPrincipalGeoJSON.coordinates.forEach(coord => bounds.extend(coord));
                    map.fitBounds(bounds, { padding: 60 });
                    const containerOpcoes = document.getElementById("container-opcoes-rotas");
                    const containerBotaoNav = document.getElementById("container-botao-navegacao");
                    if (containerOpcoes && containerBotaoNav) {
                        let htmlOpcoes = `<div style="font-size: 13px; font-weight: bold; color: #0B1D3A; margin-bottom: 8px;">${item.tipo === 'rota' ? 'Trajeto de Evacuação (Saindo do Risco):' : 'Escolha a rota desejada:'}</div>`;
                        if (rotaAlternativaGeoJSON) {
                            htmlOpcoes += `
          <div id="opcaoRotaAlt" style="background: ${rotaSelecionadaParaNavegar === 'alternativa' ? '#dcfce7' : '#f8fafc'}; border: 2px solid ${rotaSelecionadaParaNavegar === 'alternativa' ? '#16A34A' : '#D9DDE5'}; border-radius: 6px; padding: 10px; margin-bottom: 8px; cursor: pointer;">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <strong style="color: #166534; font-size: 13px;"><i class="fa-solid fa-route"></i> Rota alternativa</strong>
              <span style="background: #16A34A; color: white; font-size: 10px; padding: 2px 6px; border-radius: 4px; font-weight: bold;">Alternativa</span>
            </div>
            <p style="font-size: 12px; color: #444; margin-top: 4px;">Distância: <strong>${distanciaAltKm} km</strong> (~${duracaoAltMin} min)</p>
            <p style="font-size: 11px; color: #166534; margin-top: 2px;">${perigosAlt.length ? "Proximidade de alertas cadastrados." : "Nenhum alerta cadastrado detectado nas proximidades; não garante segurança."}</p>
          </div>
        `;
                        }
                        htmlOpcoes += `
        <div id="opcaoRotaPrinc" style="background: ${rotaSelecionadaParaNavegar === 'principal' ? '#fee2e2' : '#f8fafc'}; border: 2px solid ${rotaSelecionadaParaNavegar === 'principal' ? '#EF4444' : '#D9DDE5'}; border-radius: 6px; padding: 10px; margin-bottom: 12px; cursor: pointer;">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <strong style="color: #991b1b; font-size: 13px;"><i class="fa-solid fa-triangle-exclamation"></i> Rota Principal</strong>
            ${temPerigo ? '<span style="background: #EF4444; color: white; font-size: 10px; padding: 2px 6px; border-radius: 4px; font-weight: bold;">Com Alerta</span>' : ''}
          </div>
          <p style="font-size: 12px; color: #444; margin-top: 4px;">Distância: <strong>${distanciaPrincipalKm} km</strong> (~${duracaoPrincipalMin} min)</p>
          ${temPerigo ? `<p style="font-size: 11px; color: #991b1b; margin-top: 2px;">⚠️ Passa por área de alerta (${perigosEncontrados.map(p => escapar(p.bairro)).join(', ')}).</p>` : '<p style="font-size: 11px; color: #166534; margin-top: 2px;">Nenhum alerta cadastrado detectado nas proximidades; não garante segurança.</p>'}
        </div>
      `;
                        containerOpcoes.innerHTML = htmlOpcoes;
                        document.getElementById("opcaoRotaAlt")?.addEventListener("click", () => {
                            rotaSelecionadaParaNavegar = 'alternativa';
                            traçarRotaEDetectarPerigos(item);
                        });
                        document.getElementById("opcaoRotaPrinc")?.addEventListener("click", () => {
                            rotaSelecionadaParaNavegar = 'principal';
                            if (temPerigo)
                                alert("⚠️ ATENÇÃO: Você selecionou a rota que passa por áreas de alerta da Defesa Civil.");
                            traçarRotaEDetectarPerigos(item);
                        });
                        const ehSeguroParaNavegar = (item.tipo === 'abrigo' || item.tipo === 'rota');
                        if (ehSeguroParaNavegar) {
                            containerBotaoNav.innerHTML = `
          <button id="btnIniciarNavegacao" style="width: 100%; background: ${rotaSelecionadaParaNavegar === 'alternativa' ? '#16A34A' : '#EF4444'}; color: white; border: none; border-radius: 6px; padding: 12px; font-size: 14px; font-weight: bold; cursor: pointer;">
            <i class="fa-solid fa-location-arrow"></i> Visualizar trajeto
          </button>
        `;
                            document.getElementById("btnIniciarNavegacao")?.addEventListener("click", () => {
                                if (!navegacaoAtiva) {
                                    navegacaoAtiva = true;
                                    alert(`Visualização de trajeto iniciada. Não é uma navegação GPS em tempo real.`);
                                    map.flyTo({ center: pontoPartida, zoom: 17, pitch: 45, essential: true });
                                    const btn = document.getElementById("btnIniciarNavegacao");
                                    if (btn) {
                                        btn.style.backgroundColor = '#64748b';
                                        btn.innerHTML = '<i class="fa-solid fa-stop"></i> Parar Navegação';
                                    }
                                }
                                else {
                                    navegacaoAtiva = false;
                                    map.setPitch(0);
                                    map.flyTo({ center: coordsUsuario, zoom: 14, essential: true });
                                    alert("Navegação encerrada.");
                                    limparRotasDoMapa();
                                    renderizarPainelLateralFeed();
                                }
                            });
                        }
                        else {
                            containerBotaoNav.innerHTML = `
          <div style="background: #fef2f2; color: #991b1b; padding: 10px; border-radius: 6px; font-size: 12px; text-align: center; font-weight: bold; border: 1px solid #fecaca;">
            <i class="fa-solid fa-ban"></i> Navegação restrita. Selecione um Ponto de Abrigo ou Rota.
          </div>
        `;
                        }
                    }
                }
                catch (erro) {
                    console.warn("Erro ao traçar rota:", erro);
                    toroToast("Falha ao calcular rota. Verifique a conexão.", true);
                }
            }
                                                         
            if (campoBuscaEl) {
                campoBuscaEl.addEventListener("input", (e) => {
                    textoBusca = e.target.value;
                    limparRotasDoMapa();
                    renderizarLista();
                    atualizarMarcadoresNoMapa(false);
                });
            }
            document.getElementById('btnBuscarMapa').onclick = () => inputMapa.dispatchEvent(new Event('input'));
            botoesFiltro.forEach(botao => {
                botao.addEventListener("click", () => {
                    botoesFiltro.forEach(b => b.classList.remove("ativo"));
                    botao.classList.add("ativo");
                    tipoSelecionado = botao.dataset.tipo;
                    limparRotasDoMapa();
                    renderizarLista();
                    atualizarMarcadoresNoMapa(true);
                });
            });
            document.getElementById("btn-centralizar")?.addEventListener("click", () => {
                map.flyTo({ center: origemDefinida ? coordsUsuario : centroToro, zoom: 14 });
            });
            document.getElementById("menuAlertas")?.addEventListener("click", () => {
                tipoSelecionado = "alertas";
                botoesFiltro.forEach(b => b.classList.toggle("ativo", b.dataset.tipo === "todos"));
                limparRotasDoMapa();
                renderizarLista();
                atualizarMarcadoresNoMapa(true);
            });
            document.getElementById("menuAbrigos")?.addEventListener("click", () => {
                tipoSelecionado = "abrigo";
                botoesFiltro.forEach(b => b.classList.toggle("ativo", b.dataset.tipo === "abrigo"));
                limparRotasDoMapa();
                renderizarLista();
                atualizarMarcadoresNoMapa(true);
            });
            document.getElementById("menuRotas")?.addEventListener("click", () => {
                tipoSelecionado = "rota";
                botoesFiltro.forEach(b => b.classList.toggle("ativo", b.dataset.tipo === "rota"));
                limparRotasDoMapa();
                renderizarLista();
                atualizarMarcadoresNoMapa(true);
            });
            map.on('error', () => { document.getElementById('map-error').textContent = 'Falha ao carregar dados do mapa. Verifique a conexão e o token.'; });
            localizarUsuario();
            map.on('load', () => {
                renderizarLista();
                atualizarMarcadoresNoMapa(false);
                map.resize();
            });
            window.addEventListener('storage', e => { if (e.key === Toro.K.alertas && map.loaded()) {
                limparRotasDoMapa();
                renderizarLista();
                atualizarMarcadoresNoMapa(false);
            } });
            window.addEventListener('resize', () => {
                map.resize();
            });
        }
        catch (e) {
            document.getElementById('map-error').textContent = 'Não foi possível iniciar o mapa: ' + e.message;
            document.getElementById('current-location').textContent = 'Mapa indisponível.';
        }
    }
}
