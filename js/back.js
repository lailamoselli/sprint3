(() => {
    const root = new URL('../', document.currentScript.src);
    const inside = url => { try {
        const u = new URL(url, location.href);
        return u.origin === location.origin && u.pathname.startsWith(root.pathname);
    }
    catch {
        return false;
    } };
    document.addEventListener('click', e => {
        if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)
            return;
        const a = e.target.closest('a');
        if (!a || !(/^(toro-back|sos-back|back|continue)$/.test(a.id) || /^\s*(?:←\s*)?Voltar\b/i.test(a.textContent)))
            return;
        if (a.id === 'back' && window.parent !== window)
            return;
        let previous;
        try {
            const n = window.navigation;
            const i = n?.currentEntry?.index;
            if (i > 0)
                previous = n.entries()[i - 1]?.url;
        }
        catch { }
        if (previous ? inside(previous) : (history.length > 1 && inside(document.referrer))) {
            e.preventDefault();
            history.back();
        }
    });
})();
