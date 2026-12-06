(() => { const T = Toro, $ = T.$; const key = 'toro_contas'; const roles = ['usuario', 'defesa-civil']; const selected = new URLSearchParams(location.search).get('role'); if ($('role') && roles.includes(selected))
    $('role').value = selected; function links() { const civil = $('role').value === 'defesa-civil'; const heading = $('auth-heading'); if (heading) {
    const base = $('login') ? 'Entrar' : $('register') ? 'Criar conta' : 'Recuperar acesso';
    heading.textContent = $('register') ? 'CADASTRAR' : base + ' — ' + (civil ? 'Defesa Civil' : 'Usuário');
    document.querySelectorAll('[data-register-role]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.registerRole === $('role').value)));
} const extra = $('civil-fields'); if (extra) {
    extra.hidden = !civil;
    for (const id of ['agency', 'registration']) {
        $(id).disabled = !civil;
        $(id).required = civil;
    }
} document.querySelectorAll('[data-role-link]').forEach(a => { a.href = a.getAttribute('href').split('?')[0] + '?role=' + $('role').value; }); } if ($('role')) {
    $('role').onchange = links;
    links();
    document.querySelectorAll('[data-register-role]').forEach(b => b.onclick = () => { $('role').value = b.dataset.registerRole; links(); });
} if ($('register') && !roles.includes(selected)) {
    $('register').hidden = true;
    document.querySelectorAll('[data-register-role]').forEach(b => { b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', () => { $('register').hidden = false; }); });
} const accounts = () => T.arr(key); const email = () => $('email').value.trim().toLowerCase(); const find = () => accounts().find(a => a.email === email() && a.role === $('role').value); const hex = b => Array.from(b, x => x.toString(16).padStart(2, '0')).join(''); const random = () => hex(crypto.getRandomValues(new Uint8Array(16))); async function hash(value, salt) { if (!crypto.subtle)
    throw Error('Use o Live Server em localhost para acessar a autenticação.'); const enc = new TextEncoder(); const k = await crypto.subtle.importKey('raw', enc.encode(value), 'PBKDF2', false, ['deriveBits']); return hex(new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(salt), iterations: 120000, hash: 'SHA-256' }, k, 256))); } function bind(id, fn) { const f = $(id); if (!f)
    return; f.onsubmit = async (e) => { e.preventDefault(); const b = f.querySelector('button:not([type=button])'); b.disabled = true; $('message').textContent = ''; try {
    await fn();
}
catch (err) {
    $('message').textContent = err.message || 'Não foi possível concluir a operação.';
}
finally {
    b.disabled = false;
} }; } function checkPassword() { if ($('password').value.length < 8)
    throw Error('A senha deve ter pelo menos 8 caracteres.'); if ($('password').value !== $('confirm').value)
    throw Error('As senhas não coincidem.'); } bind('register', async () => { checkPassword(); if (find())
    throw Error('Já existe uma conta com esse e-mail e perfil.'); const role = $('role').value, name = $('name').value.trim(); if (!name)
    throw Error('Informe seu nome.'); if (role === 'defesa-civil' && (!$('agency').value.trim() || !$('registration').value.trim()))
    throw Error('Informe a unidade e a matrícula.'); const salt = random(), recovery = random(), id = T.uid(); const a = { id, role, email: email(), salt, password: await hash($('password').value, salt), recovery: await hash(recovery, salt) }; if (find())
    throw Error('Conta já cadastrada.'); const profiles = T.read(T.K.perfis, {}); profiles[id] = { profile: { name, email: a.email, phone: $('phone').value.trim(), photo: '', ...(role === 'defesa-civil' ? { agency: $('agency').value.trim(), registration: $('registration').value.trim() } : {}) }, regions: [], notifications: { nMaster: true, nSound: false } }; T.write(T.K.perfis, profiles); T.write(key, [...accounts(), a]); $('register').hidden = true; $('recovery-code').textContent = recovery; $('after-register').href = 'login.html?role=' + role; $('recovery').hidden = false; }); bind('login', async () => { if (roles.includes($('role').value) && email() === 'toro' && $('password').value === '123') {
    const demoRole = $('role').value, id = demoRole === 'defesa-civil' ? 'toro-admin-demo' : 'toro-user-demo';
    if (!accounts().some(a => a.id === id)) {
        T.write(key, [...accounts(), { id, role: demoRole, email: 'toro', demo: true }]);
    }
    const profiles = T.read(T.K.perfis, {});
    if (!profiles[id]) {
        profiles[id] = { profile: { name: 'Toro', email: '', phone: '', photo: '', ...(demoRole === 'defesa-civil' ? { agency: '', registration: '' } : {}) }, regions: [], notifications: { nMaster: true, nSound: false } };
        T.write(T.K.perfis, profiles);
    }
    T.start(demoRole, id);
    location.replace('compartilhado/mapa.html');
    return;
} const a = find(); if (!a || a.demo || await hash($('password').value, a.salt) !== a.password)
    throw Error('Identificação, senha ou perfil incorretos.'); T.start(a.role, a.id); location.replace('compartilhado/mapa.html'); }); bind('reset', async () => { checkPassword(); const a = find(); if (!a || a.demo || await hash($('code').value.trim().toLowerCase(), a.salt) !== a.recovery)
    throw Error('Dados ou código de recuperação incorretos.'); a.password = await hash($('password').value, a.salt); T.write(key, accounts().map(x => x.id === a.id ? a : x)); T.end(); $('reset').reset(); $('message').textContent = 'Senha redefinida. Volte ao login para acessar sua conta.'; $('message').style.color = '#166534'; }); document.querySelectorAll('input[type=password]').forEach(input => { const wrap = document.createElement('span'); wrap.className = 'password-wrap'; input.before(wrap); wrap.append(input); const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Mostrar'; b.setAttribute('aria-label', 'Mostrar senha'); b.setAttribute('aria-pressed', 'false'); b.onclick = () => { const show = input.type === 'password'; input.type = show ? 'text' : 'password'; b.textContent = show ? 'Ocultar' : 'Mostrar'; b.setAttribute('aria-label', show ? 'Ocultar senha' : 'Mostrar senha'); b.setAttribute('aria-pressed', String(show)); }; wrap.append(b); }); if ($('session') && T.role()) {
    $('session').hidden = false;
    $('continue').href = 'compartilhado/mapa.html';
    $('exit').onclick = () => { T.end(); location.reload(); };
} })();
