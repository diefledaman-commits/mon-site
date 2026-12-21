document.addEventListener('DOMContentLoaded', () => {
    // ---------- Menu mobile ----------
    const menuToggle = document.getElementById('menuToggle');
    const closeMenu = document.getElementById('closeMenu');
    const mobileMenu = document.getElementById('mobileMenu');
    const backdrop = document.getElementById('backdrop');

    if (mobileMenu) mobileMenu.setAttribute('aria-hidden', 'true');

    function isOpen() {
        return mobileMenu && mobileMenu.classList.contains('open');
    }

    function openMenu() {
        if (mobileMenu) {
            mobileMenu.classList.add('open');
            mobileMenu.setAttribute('aria-hidden', 'false');
        }
        if (backdrop) backdrop.classList.add('open');
        if (menuToggle) menuToggle.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden'; // Bloque le défilement arrière-plan sur Android/iOS
        if (closeMenu) closeMenu.focus();
    }

    function closeAll() {
        const wasOpen = isOpen();
        if (mobileMenu) {
            mobileMenu.classList.remove('open');
            mobileMenu.setAttribute('aria-hidden', 'true');
        }
        if (backdrop) backdrop.classList.remove('open');
        if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = ''; // Rétablit le défilement
        if (wasOpen && menuToggle) menuToggle.focus();
    }

    if (menuToggle) menuToggle.addEventListener('click', openMenu);
    if (closeMenu) closeMenu.addEventListener('click', closeAll);
    if (backdrop) backdrop.addEventListener('click', closeAll);

    // Fermeture automatique lors d'un clic sur un lien de la navigation
    document.querySelectorAll('.mobile-links a').forEach(link => {
        link.addEventListener('click', closeAll);
    });

    // Touche Échap : ferme le menu mobile ou les sous-menus ouverts au clavier
    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        if (isOpen()) {
            closeAll();
        } else if (document.activeElement && document.activeElement.closest('.has-dropdown')) {
            document.activeElement.blur();
        }
    });

    // Repasse en affichage bureau : on ferme le menu mobile
    window.addEventListener('resize', () => {
        if (window.innerWidth > 960 && isOpen()) closeAll();
    });

    // Accessibilité : signale les entrées de menu qui ouvrent un sous-menu
    document.querySelectorAll('.nav-links .has-dropdown > a').forEach(a => {
        a.setAttribute('aria-haspopup', 'true');
    });

    // ---------- Bouton « Retour en haut » ----------
    const toTop = document.createElement('button');
    toTop.type = 'button';
    toTop.className = 'back-to-top';
    toTop.setAttribute('aria-label', document.documentElement.lang === 'en' ? 'Back to top' : 'Retour en haut de la page');
    toTop.innerHTML = '<i class="fas fa-arrow-up" aria-hidden="true"></i>';
    document.body.appendChild(toTop);

    let ticking = false;
    window.addEventListener('scroll', () => {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(() => {
            toTop.classList.toggle('visible', window.scrollY > 500);
            ticking = false;
        });
    }, { passive: true });

    toTop.addEventListener('click', () => {
        const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
});

// ---------- Notification par e-mail des visites ----------
// Envoie UN e-mail par session de navigation (page, langue, provenance, appareil) via FormSubmit.
// Vos propres visites ne sont pas comptées : ouvrez une fois le site avec « ?owner=1 » à la fin de l'adresse
// (ex. https://www.ecosolutionsworldwide.com/?owner=1) sur chaque appareil que vous utilisez. « ?owner=0 » annule.
(function () {
    try {
        var OWNER = 'eco_owner';
        if (location.search.indexOf('owner=1') > -1) localStorage.setItem(OWNER, '1');
        if (location.search.indexOf('owner=0') > -1) localStorage.removeItem(OWNER);
        if (localStorage.getItem(OWNER)) return;
        if (location.protocol === 'file:' || ['localhost', '127.0.0.1', ''].indexOf(location.hostname) > -1) return;
        if (navigator.webdriver || /bot|crawl|spider|slurp|preview|lighthouse|headless|facebookexternalhit|whatsapp/i.test(navigator.userAgent)) return;
        if (sessionStorage.getItem('eco_visit_sent')) return;
        sessionStorage.setItem('eco_visit_sent', '1');

        var data = new FormData();
        data.append('_subject', 'Nouvelle visite sur le site - ' + document.title);
        data.append('_captcha', 'false');
        data.append('_template', 'table');
        data.append('_honey', '');
        data.append('Page visitée', location.pathname);
        data.append('Langue du site', document.documentElement.lang || '');
        data.append('Provenance', document.referrer || 'accès direct');
        data.append('Appareil', navigator.userAgent);
        data.append('Date et heure (Cameroun)', new Date().toLocaleString('fr-FR', { timeZone: 'Africa/Douala' }));
        fetch('https://formsubmit.co/ajax/ecosolutionsworldwide1@gmail.com', {
            method: 'POST',
            body: data,
            headers: { 'Accept': 'application/json' }
        }).catch(function () {});
    } catch (e) { /* ne jamais bloquer le site */ }
})();
