const themeButton = document.querySelector('.theme-toggle');

function applyTheme(light) {
    document.body.classList.toggle('light-theme', light);
    themeButton?.setAttribute('aria-pressed', String(light));
    const legacyIcon = themeButton?.querySelector('i');
    if (legacyIcon) legacyIcon.className = light ? 'ri-moon-line' : 'ri-sun-line';
}

try {
    applyTheme(localStorage.getItem('theme') === 'light');
} catch {
    applyTheme(false);
}
if (themeButton) themeButton.hidden = false;

function toggleTheme() {
    const light = !document.body.classList.contains('light-theme');
    applyTheme(light);
    try {
        localStorage.setItem('theme', light ? 'light' : 'dark');
    } catch {
        // The toggle still works when storage is unavailable.
    }
}

const filters=[...document.querySelectorAll('.portfolio-filter[data-filter]')], cards=[...document.querySelectorAll('.project-card')];
let activeCategory='all';
function setCategory(category,update=false){if(!filters.length)return;if(!filters.some(b=>b.dataset.filter===category))category='all';activeCategory=category;filters.forEach(b=>{const active=b.dataset.filter===category;b.classList.toggle('is-active',active);b.setAttribute('aria-pressed',String(active));});cards.forEach(c=>{c.hidden=category!=='all'&&c.dataset.category!==category;});const n=cards.filter(c=>!c.hidden).length;document.querySelector('#portfolio-count').textContent=`${n} project${n===1?'':'s'}`;if(update){const url=new URL(location.href);if(category==='all')url.searchParams.delete('category');else url.searchParams.set('category',category);url.hash='portfolio';try{history.replaceState(null,'',url);}catch(e){}}}
filters.forEach(b=>b.addEventListener('click',()=>setCategory(b.dataset.filter,true)));
setCategory(new URLSearchParams(location.search).get('category')||'all');
window.addEventListener('popstate',()=>setCategory(new URLSearchParams(location.search).get('category')||'all'));
document.querySelector('#share-category')?.addEventListener('click',async()=>{const url=new URL(location.href);if(activeCategory==='all')url.searchParams.delete('category');else url.searchParams.set('category',activeCategory);url.hash='portfolio';const status=document.querySelector('#share-status');try{await navigator.clipboard.writeText(url.href);status.textContent='Link copied.';}catch(e){status.textContent=url.href;}});

const navbar = document.querySelector('#navbar');
if (navbar) {
    const menuButton = navbar.querySelector('#menu-toggle');
    const navMenu = navbar.querySelector('#nav-menu');
    const mobile = matchMedia('(max-width: 800px)');
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const links = [...navMenu.querySelectorAll('.nav-link')];
    const sections = links.map(link => document.getElementById(link.hash.slice(1)));
    navbar.classList.add('has-interactive-menu');

    function closeMenu(restoreFocus = false) {
        if (menuButton.getAttribute('aria-expanded') !== 'true') return;
        menuButton.setAttribute('aria-expanded', 'false');
        if (restoreFocus) menuButton.focus();
    }

    function syncMenu() {
        if (mobile.matches && navMenu.contains(document.activeElement)) {
            menuButton.hidden = false;
            menuButton.focus();
        } else if (!mobile.matches && document.activeElement === menuButton) {
            (navMenu.querySelector('[aria-current]') || links[0]).focus();
        }
        closeMenu();
        menuButton.hidden = !mobile.matches;
    }

    menuButton.addEventListener('click', () => {
        const expanded = menuButton.getAttribute('aria-expanded') === 'true';
        menuButton.setAttribute('aria-expanded', String(!expanded));
    });
    navMenu.addEventListener('click', event => {
        const link = event.target.closest('.nav-link');
        if (!link || !mobile.matches || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        closeMenu();
        const target = document.getElementById(link.hash.slice(1));
        target?.setAttribute('tabindex', '-1');
        target?.focus({ preventScroll: true });
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') closeMenu(true);
    });
    document.addEventListener('click', event => {
        if (!navbar.contains(event.target)) closeMenu();
    });
    navbar.addEventListener('focusout', event => {
        if (event.relatedTarget && !navbar.contains(event.relatedTarget)) closeMenu();
    });
    mobile.addEventListener('change', syncMenu);
    syncMenu();

    const topButton = document.createElement('button');
    topButton.type = 'button';
    topButton.className = 'scroll-top-btn';
    topButton.setAttribute('aria-label', 'Back to top');
    topButton.innerHTML = '<i aria-hidden="true" class="ri-arrow-up-line"></i>';
    topButton.style.cssText = 'position:fixed;bottom:30px;right:30px;width:50px;height:50px;background:var(--primary-color);color:white;border:0;border-radius:50%;cursor:pointer;z-index:1000;display:none';
    topButton.addEventListener('click', () => window.scrollTo({
        top: 0,
        behavior: reducedMotion.matches ? 'instant' : 'smooth'
    }));
    document.body.append(topButton);

    let framePending = false;
    function updateActiveLink() {
        framePending = false;
        topButton.style.display = scrollY > 500 ? 'block' : 'none';

        const atBottom = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
        const threshold = navbar.offsetHeight + 26;
        let activeIndex = atBottom ? links.length - 1 : 0;
        if (!atBottom) {
            sections.forEach((section, index) => {
                if (section && section.getBoundingClientRect().top <= threshold) activeIndex = index;
            });
        }
        links.forEach((link, index) => {
            if (index === activeIndex) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
        });
    }

    function scheduleActiveLinkUpdate() {
        if (framePending) return;
        framePending = true;
        requestAnimationFrame(updateActiveLink);
    }

    updateActiveLink();
    addEventListener('scroll', scheduleActiveLinkUpdate, { passive: true });
    addEventListener('resize', scheduleActiveLinkUpdate);
    addEventListener('hashchange', scheduleActiveLinkUpdate);
    addEventListener('pageshow', scheduleActiveLinkUpdate);
}
