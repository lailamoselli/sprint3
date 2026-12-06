function renderizarRegistrosSemMapa() {
    const queryMap = new URLSearchParams(location.search);
    const alertas = [...Toro.alerts().filter(a => (Toro.active(a) || a.id === queryMap.get('id')) && Toro.coords(a)).map(a => ({ id: a.id, titulo: a.titulo, endereco: a.endereco || a.location || a.local || [a.bairro, a.cidade].filter(Boolean).join(' · '), gravidade: ({ atencao: 'baixo', alerta: 'medio', emergencia: 'alto' })[a.severidade] || 'baixo', descricao: a.descricao, lat: a.latitude, lng: a.longitude, kind: 'alerta', demo: a.demo, data: a.dataHora, situacao: Toro.active(a) ? 'Ativo' : 'Fora da vigência' })), ...Toro.visibleOcc().filter(o => Toro.coords(o) && (o.validacao !== 'Recusada' || o.id === queryMap.get('ocorrencia'))).map(o => ({ id: o.id, titulo: o.type, endereco: o.location, gravidade: ({ Baixo: 'baixo', Moderado: 'medio', Alto: 'alto', 'Crítico': 'alto' })[o.risk] || 'baixo', descricao: o.description, lat: o.latitude, lng: o.longitude, kind: 'ocorrencia', demo: o.demo, data: o.date, risk: o.risk, situacao: o.status + ' · ' + o.validacao }))];
    const filtro = document.getElementById('filtro-gravidade');
    const tabela = document.getElementById('lista-alertas');
    if (!filtro || !tabela) return;
    if (Toro.role() === 'defesa-civil') document.getElementById('agent-routes').hidden = false;
    document.getElementById('total-alertas').textContent = alertas.length;
    for (const nivel of ['alto','medio','baixo']) document.getElementById('total-'+nivel).textContent = alertas.filter(a=>a.gravidade===nivel).length;
    function render() {
        const registros = alertas.filter(a=>filtro.value==='todos'||a.gravidade===filtro.value).sort((a,b)=>['alto','medio','baixo'].indexOf(a.gravidade)-['alto','medio','baixo'].indexOf(b.gravidade));
        tabela.innerHTML = registros.map(a=>`<tr><td><a href="${a.kind==='alerta'?'detalhes-alerta.html':'detalhes-ocorrencia.html'}?id=${encodeURIComponent(a.id)}">${Toro.esc(a.titulo)}</a></td><td>${Toro.esc(a.endereco)}</td><td>${Toro.riskBadge(a.risk||a.gravidade)} ${Toro.recordFlag(a)}</td></tr>`).join('');
    }
    filtro.addEventListener('change', render); render();
}
if (Toro.role() && document.documentElement.dataset.allowed === 'yes') {
    if (!window.mapboxgl) {
        document.getElementById('current-location').textContent = 'Mapa indisponível.';
        document.getElementById('map-error').hidden = false;
        document.getElementById('map-error').textContent = 'Mapbox não carregou. Verifique sua conexão.';
        renderizarRegistrosSemMapa();
    }
    else {
        try {
                                                    
                                        
                                                    
                                                     
            mapboxgl.accessToken = 'pk.eyJ1IjoiYmFsdWN5YmVyIiwiYSI6ImNtdzJkdTk1ZTAwY3czMW41amJsd2Qxd3AifQ.9oahf9mMy_EwokIwuvk_VA';
                                                                
                                                      
            const centroToro = [-44.075, -19.932];
            const map = new mapboxgl.Map({
                container: 'map',
                style: 'mapbox://styles/mapbox/streets-v12',
                center: centroToro,
                zoom: 12
            });
                                              
            map.addControl(new mapboxgl.NavigationControl(), 'top-right');
                                                            
            map.on('error', function (evento) {
                console.error('Erro no mapa Mapbox:', evento.error);
                document.getElementById('map-error').hidden = false;
                document.getElementById('map-error').textContent = 'Mapa indisponível ou conexão instável. Verifique a internet e o token Mapbox.';
            });
            const divBuscaMapa = document.createElement('div');
            divBuscaMapa.style.cssText = "position: absolute; top: 12px; left: 12px; z-index: 1000; width: min(280px, calc(100% - 68px));";
            divBuscaMapa.innerHTML = `
  <div style="display: flex; background: white; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.2); overflow: hidden; border: 1px solid #ccc;">
    <input id="inputBuscaMapa" type="text" placeholder="Pesquisar endereço ou lugar..." style="flex: 1; min-width: 0; border: none; padding: 10px 12px; font-size: 13px; outline: none; background: transparent;">
    <button id="btnBuscarMapa" style="background: #0B1D3A; color: white; border: none; padding: 0 14px; cursor: pointer;"><i class="fa-solid fa-search"></i></button>
  </div>
  <div id="sugestoesMapa" style="background: white; border-radius: 6px; margin-top: 4px; box-shadow: 0 4px 12px rgba(0,0,0,0.15); max-height: 200px; overflow-y: auto; display: none;"></div>
`;
            map.getContainer().appendChild(divBuscaMapa);
                                                                          
            const inputMapa = document.getElementById('inputBuscaMapa');
            const sugestoesMapa = document.getElementById('sugestoesMapa');
            document.getElementById("btnBuscarMapa").onclick = () => inputMapa.dispatchEvent(new Event("input"));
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
                            itemDiv.innerHTML = `<i class="fa-solid fa-map-pin" style="color: #0B1D3A; margin-right: 6px;"></i> ${Toro.esc(place.place_name)}`;
                            itemDiv.addEventListener('click', () => {
                                inputMapa.value = place.text;
                                sugestoesMapa.style.display = 'none';
                                const coords = place.center;              
                                map.flyTo({ center: coords, zoom: 15, essential: true });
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
                                                
            document.addEventListener('click', (e) => {
                if (!divBuscaMapa.contains(e.target)) {
                    sugestoesMapa.style.display = 'none';
                }
            });
                                                    
                                        
                                                    
            if (Toro.role() === 'defesa-civil')
                document.getElementById('agent-routes').hidden = false;
            const queryMap = new URLSearchParams(location.search);
            const alertas = [...Toro.alerts().filter(a => (Toro.active(a) || a.id === queryMap.get('id')) && Toro.coords(a)).map(a => ({ id: a.id, titulo: a.titulo, endereco: a.endereco || a.location || a.local || [a.bairro, a.cidade].filter(Boolean).join(' · '), gravidade: ({ atencao: 'baixo', alerta: 'medio', emergencia: 'alto' })[a.severidade] || 'baixo', descricao: a.descricao, lat: a.latitude, lng: a.longitude, kind: 'alerta', demo: a.demo, data: a.dataHora, situacao: Toro.active(a) ? 'Ativo' : 'Fora da vigência' })), ...Toro.visibleOcc().filter(o => Toro.coords(o) && (o.validacao !== 'Recusada' || o.id === queryMap.get('ocorrencia'))).map(o => ({ id: o.id, titulo: o.type, endereco: o.location, gravidade: ({ Baixo: 'baixo', Moderado: 'medio', Alto: 'alto', 'Crítico': 'alto' })[o.risk] || 'baixo', descricao: o.description, lat: o.latitude, lng: o.longitude, kind: 'ocorrencia', demo: o.demo, data: o.date, risk: o.risk, situacao: o.status + ' · ' + o.validacao }))];
                                                    
                                     
                                                    
            function corPorGravidade(gravidade) {
                const cores = {
                    baixo: '#16a34a',
                    medio: '#f97316',
                    alto: '#ef4444'
                };
                return cores[gravidade] || '#0b1d3a';
            }
            function nomeGravidade(gravidade) {
                const nomes = {
                    baixo: 'Baixo — Atenção',
                    medio: 'Médio — Alerta',
                    alto: 'Alto — Emergência'
                };
                return nomes[gravidade] || 'Não informado';
            }
                                                    
                                   
                                                    
            const painelDetalhes = document.getElementById('detalhes-alerta');
            const currentLocationOutput = document.getElementById('current-location');
            const origemLat = document.getElementById('origem-lat');
            const origemLng = document.getElementById('origem-lng');
            let marcadorUsuario = null;
            async function atualizarLocalizacaoAtual(lng, lat) {
                if (origemLat)
                    origemLat.value = lat;
                if (origemLng)
                    origemLng.value = lng;
                if (!marcadorUsuario) {
                    const el = document.createElement('button');
                    el.type = 'button';
                    el.className = 'toro-marker user-location';
                    el.style.backgroundColor = '#0B1D3A';
                    el.setAttribute('aria-label', 'Localização atual');
                    marcadorUsuario = new mapboxgl.Marker({ element: el }).setLngLat([lng, lat]).addTo(map);
                }
                else {
                    marcadorUsuario.setLngLat([lng, lat]);
                }
                try {
                    const url = new URL('https://api.mapbox.com/geocoding/v5/mapbox.places/' + lng + ',' + lat + '.json');
                    url.search = new URLSearchParams({ access_token: mapboxgl.accessToken, language: 'pt', limit: '1' });
                    const response = await fetch(url, { signal: AbortSignal.timeout(12000) });
                    if (!response.ok)
                        throw new Error();
                    const data = await response.json();
                    const address = data.features?.[0]?.place_name;
                    if (currentLocationOutput)
                        currentLocationOutput.textContent = address ? 'Endereço aproximado: ' + address : 'Endereço não identificado. Consulte as coordenadas.';
                }
                catch {
                    if (currentLocationOutput)
                        currentLocationOutput.textContent = 'Não foi possível consultar o endereço. Consulte as coordenadas.';
                }
            }
            function localizarUsuario() {
                if (!currentLocationOutput)
                    return;
                if (!navigator.geolocation) {
                    currentLocationOutput.textContent = 'Geolocalização indisponível neste navegador.';
                    return;
                }
                navigator.geolocation.getCurrentPosition(function (posicao) {
                    const lat = Number(posicao.coords.latitude.toFixed(6));
                    const lng = Number(posicao.coords.longitude.toFixed(6));
                    atualizarLocalizacaoAtual(lng, lat);
                    if (!recordFocused)
                        map.flyTo({ center: [lng, lat], zoom: 15, essential: true });
                }, function (erro) {
                    if (currentLocationOutput)
                        currentLocationOutput.textContent = erro.code === 1 ? 'Acesso à localização não autorizado.' : 'Não foi possível obter a localização.';
                    if (origemLat)
                        origemLat.value = '';
                    if (origemLng)
                        origemLng.value = '';
                }, { timeout: 15000, maximumAge: 0, enableHighAccuracy: true });
            }
            const tabelaAlertas = document.getElementById('lista-alertas');
            const filtroGravidade = document.getElementById('filtro-gravidade');
            let marcadores = [];
            let recordFocused = queryMap.has("id") || queryMap.has("ocorrencia");
            function focusRecord(alerta) { recordFocused = true; marcadores.forEach(m => { if (m.alerta.id !== alerta.id || m.alerta.kind !== alerta.kind)
                m.marcador.getPopup().remove(); }); map.flyTo({ center: [alerta.lng, alerta.lat], zoom: 15, essential: true }); const found = marcadores.find(m => m.alerta.id === alerta.id && m.alerta.kind === alerta.kind); if (found && !found.marcador.getPopup().isOpen())
                found.marcador.togglePopup(); mostrarDetalhes(alerta); document.querySelector(".map-card").scrollIntoView({ block: "start", behavior: "smooth" }); }
                                                    
                                            
                                                    
            function mostrarDetalhes(alerta) {
                                                              
                                                                        
                const cartao = document.createElement('div');
                cartao.className = 'alert-detail';
                const topo = document.createElement('div');
                topo.className = 'detail-top';
                const titulo = document.createElement('h4');
                titulo.textContent = alerta.titulo.replace(/^Simulação\s*[—:-]\s*/i, "");
                const badge = document.createElement('span');
                const riskInfo = Toro.riskInfo(alerta.risk || alerta.gravidade);
                badge.className = 'risk-badge ' + riskInfo.className;
                badge.textContent = riskInfo.label;
                topo.append(titulo, badge);
                if (alerta.demo)
                    topo.insertAdjacentHTML("beforeend", Toro.recordFlag(alerta));
                const corpo = document.createElement('div');
                corpo.className = 'detail-body';
                function criarItem(iconeClasse, rotulo, texto) {
                    const item = document.createElement('div');
                    item.className = 'detail-item';
                    const subtitulo = document.createElement('h5');
                    const iconeItem = document.createElement('i');
                    iconeItem.className = iconeClasse;
                    subtitulo.append(iconeItem);
                    subtitulo.append(document.createTextNode(` ${rotulo}`));
                    const paragrafo = document.createElement('p');
                    paragrafo.textContent = texto;
                    item.append(subtitulo, paragrafo);
                    return item;
                }
                corpo.append(criarItem('fa-solid fa-location-dot', 'Endereço / localização', alerta.endereco), criarItem('fa-solid fa-file-lines', 'Descrição do risco', alerta.descricao), criarItem('fa-solid fa-crosshairs', 'Coordenadas', `${alerta.lat}, ${alerta.lng}`));
                const link = document.createElement('a');
                link.className = 'toro-button map-detail-link';
                link.href = (alerta.kind === 'ocorrencia' ? 'detalhes-ocorrencia' : 'detalhes-alerta') + '.html?id=' + encodeURIComponent(alerta.id);
                link.textContent = 'Abrir detalhes';
                corpo.append(criarItem('fa-solid fa-calendar', 'Data e horário', Toro.date(alerta.data)), criarItem('fa-solid fa-circle-info', 'Situação', alerta.situacao));
                cartao.append(topo, corpo, link);
                painelDetalhes.replaceChildren(cartao);
            }
                                                    
                                          
                                                    
            function criarMarcador(alerta) {
                const elemento = document.createElement('button');
                elemento.type = 'button';
                elemento.className = `toro-marker ${alerta.gravidade}`;
                elemento.style.backgroundColor = Toro.riskInfo(alerta.risk || alerta.gravidade).color;
                elemento.setAttribute('aria-label', `${alerta.titulo}. Risco ${nomeGravidade(alerta.gravidade)}`);
                elemento.title = alerta.titulo;
                                                           
                const popupConteudo = document.createElement('div');
                const popupTitulo = document.createElement('div');
                popupTitulo.className = 'popup-title';
                popupTitulo.textContent = alerta.titulo.replace(/^Simulação\s*[—:-]\s*/i, "");
                popupTitulo.style.setProperty("--risk", corPorGravidade(alerta.gravidade));
                popupTitulo.classList.add("risk-dot-title");
                const popupEndereco = document.createElement('div');
                popupEndereco.className = 'popup-address';
                popupEndereco.textContent = alerta.endereco;
                const popupGravidade = document.createElement('div');
                popupGravidade.className =
                    'risk-badge ' + Toro.riskInfo(alerta.risk || alerta.gravidade).className;
                popupGravidade.textContent =
                    Toro.riskInfo(alerta.risk || alerta.gravidade).label;
                popupConteudo.append(popupTitulo, popupEndereco, popupGravidade);
                if (alerta.demo)
                    popupConteudo.insertAdjacentHTML("beforeend", Toro.recordFlag(alerta));
                const info = document.createElement("p");
                info.textContent = [alerta.descricao.replace(/^Simulação\s*(?:de |[:—-]\s*)/i, ""), Toro.date(alerta.data), alerta.situacao].filter(Boolean).join(" · ");
                popupConteudo.append(info);
                const popup = new mapboxgl.Popup({
                    offset: 15,
                    maxWidth: '280px'
                }).setDOMContent(popupConteudo);
                const marcador = new mapboxgl.Marker({
                    element: elemento,
                    anchor: 'center'
                })
                    .setLngLat([alerta.lng, alerta.lat])
                    .setPopup(popup)
                    .addTo(map);
                                                                             
                elemento.addEventListener('click', function () {
                    recordFocused = true;
                    mostrarDetalhes(alerta);
                });
                                                                     
                elemento.addEventListener('focus', function () {
                    mostrarDetalhes(alerta);
                });
                marcadores.push({
                    alerta: alerta,
                    marcador: marcador
                });
            }
                                                    
                                       
                                                    
            function atualizarContadores() {
                document.getElementById('total-alertas').textContent =
                    alertas.length;
                document.getElementById('total-alto').textContent =
                    alertas.filter(a => a.gravidade === 'alto').length;
                document.getElementById('total-medio').textContent =
                    alertas.filter(a => a.gravidade === 'medio').length;
                document.getElementById('total-baixo').textContent =
                    alertas.filter(a => a.gravidade === 'baixo').length;
            }
                                                    
                                    
                                                    
            function renderizarTabela() {
                const filtro = filtroGravidade.value;
                const alertasFiltrados = alertas.filter(function (alerta) {
                    return filtro === 'todos' ||
                        alerta.gravidade === filtro;
                }).sort((a, b) => ({ alto: 0, medio: 1, baixo: 2 }[a.gravidade] ?? 3) - ({ alto: 0, medio: 1, baixo: 2 }[b.gravidade] ?? 3));
                tabelaAlertas.replaceChildren();
                if (alertasFiltrados.length === 0) {
                    const linha = document.createElement('tr');
                    const celula = document.createElement('td');
                    celula.colSpan = 3;
                    celula.textContent = 'Nenhum alerta encontrado.';
                    linha.append(celula);
                    tabelaAlertas.append(linha);
                    return;
                }
                alertasFiltrados.forEach(function (alerta) {
                    const linha = document.createElement('tr');
                    const celulaTitulo = document.createElement('td');
                    const titulo = document.createElement('div');
                    titulo.className = 'alert-title';
                    titulo.textContent = alerta.titulo.replace(/^Simulação\s*[—:-]\s*/i, "");
                    const endereco = document.createElement('div');
                    endereco.className = 'alert-address';
                    endereco.textContent = alerta.endereco;
                    celulaTitulo.append(titulo);
                    const celulaEndereco = document.createElement('td');
                    celulaEndereco.textContent = alerta.endereco;
                    const celulaGravidade = document.createElement('td');
                    const badge = document.createElement('span');
                    badge.className = 'risk-badge ' + Toro.riskInfo(alerta.risk || alerta.gravidade).className;
                    badge.textContent = Toro.riskInfo(alerta.risk || alerta.gravidade).label;
                    celulaGravidade.append(badge);
                    if (alerta.demo)
                        celulaTitulo.insertAdjacentHTML("beforeend", Toro.recordFlag(alerta));
                    linha.tabIndex = 0;
                    linha.setAttribute('role', 'button');
                    linha.className = 'clickable-record';
                    const abrir = () => { tabelaAlertas.querySelectorAll('.clickable-record').forEach(r => r.classList.toggle('record-selected', r === linha)); focusRecord(alerta); };
                    linha.onclick = abrir;
                    linha.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        abrir();
                    } };
                    linha.append(celulaTitulo, celulaEndereco, celulaGravidade);
                    tabelaAlertas.append(linha);
                });
            }
                                                    
                                            
                                                    
            function aplicarFiltro() {
                const filtro = filtroGravidade.value;
                marcadores.forEach(function (item) {
                    const visivel = filtro === 'todos' ||
                        item.alerta.gravidade === filtro;
                    item.marcador.getElement().style.display =
                        visivel ? '' : 'none';
                    if (!visivel) {
                        item.marcador.getPopup().remove();
                    }
                });
                renderizarTabela();
            }
            filtroGravidade.addEventListener('change', aplicarFiltro);
                                                    
                                     
                                                    
            document.getElementById('btn-centralizar')
                .addEventListener('click', function () {
                map.flyTo({
                    center: centroToro,
                    zoom: 12,
                    essential: true
                });
            });
                                                    
                                     
                                                    
            atualizarContadores();
            renderizarTabela();
            map.on('load', function () {
                localizarUsuario();
                alertas.forEach(criarMarcador);
                const q = new URLSearchParams(location.search);
                const target = alertas.find(a => a.id === (q.get('ocorrencia') || q.get('id')) && a.kind === (q.has('ocorrencia') ? 'ocorrencia' : 'alerta'));
                if (!target && alertas.length)
                    mostrarDetalhes(alertas[0]);
                if (target) {
                    focusRecord(target);
                }
                                                             
                map.resize();
            });
            window.addEventListener('storage', e => { if ([Toro.K.alertas, Toro.K.ocorrencias].includes(e.key))
                location.reload(); });
            window.addEventListener('resize', function () {
                map.resize();
            });
        }
        catch (e) {
            document.getElementById('map-error').hidden = false;
            document.getElementById('map-error').textContent = 'Não foi possível iniciar o mapa: ' + e.message;
            renderizarRegistrosSemMapa();
        }
    }
}
