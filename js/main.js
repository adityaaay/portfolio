(function () {
    'use strict';

    var root = document.documentElement;
    var $ = function (id) { return document.getElementById(id); };
    var all = function (q) { return Array.prototype.slice.call(document.querySelectorAll(q)); };
    var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };

    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    var motion = !reduce.matches && 'IntersectionObserver' in window;
    root.classList.toggle('motion', motion);
    // switching the OS setting mid-visit changes the page structure, so start clean
    if (reduce.addEventListener) reduce.addEventListener('change', function () { location.reload(); });

    $('year').textContent = new Date().getFullYear();

    /* ------------------------------------------------------------- menu --- */

    var header = $('site-header'), nav = $('site-nav'), toggle = $('menu-toggle');

    function setMenu(open) {
        nav.classList.toggle('open', open);
        header.classList.toggle('menu-open', open);
        toggle.setAttribute('aria-expanded', String(open));
        document.body.style.overflow = open ? 'hidden' : '';
    }
    toggle.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); toggle.focus(); }
    });
    window.matchMedia('(min-width: 768px)').addEventListener('change', function () { setMenu(false); });
    $('to-top').addEventListener('click', function () { window.scrollTo(0, 0); });

    /* ------------------------------------------------ generated graphics --- */

    function dots(el, n, decorate) {
        var frag = document.createDocumentFragment();
        for (var i = 0; i < n; i++) {
            var d = document.createElement('i');
            d.style.setProperty('--i', i);
            if (decorate) decorate(d, i);
            frag.appendChild(d);
        }
        el.appendChild(frag);
        return Array.prototype.slice.call(el.children);
    }

    // to scale: 440 dots x 10,000 records = 4.4M, and one dot = 10,000 mismatches
    dots($('records'), 440, function (d, i) { if (i === 292) d.className = 'miss'; });
    all('.gate i').forEach(function (d, i) { d.style.setProperty('--i', i); });

    // 200 cells, one per half percent. Lit in a shuffled but fixed order.
    var cells = dots($('match-grid'), 200);
    var order = cells.map(function (c, i) { return { c: c, k: (i * 73) % 200 }; })
        .sort(function (a, b) { return a.k - b.k; })
        .map(function (o) { return o.c; });
    var matchNum = $('match-num');

    function setMatch(pct) {
        matchNum.textContent = pct.toFixed(1);
        var lit = Math.round(pct * 2);
        order.forEach(function (c, i) { c.classList.toggle('on', i < lit); });
    }
    setMatch(motion ? 44.7 : 93.7);

    /* ------------------------------------------------------- hero field ---
       Loose records drift, then settle into rows as the visitor scrolls.
       The orange ones fail the check and drop out before the grid forms.   */

    var canvas = $('field'), ctx = canvas.getContext('2d');
    var pts = [], W = 0, H = 0, heroP = motion ? 0 : 1, heroVisible = true, running = false;
    var px = 0, tx = 0;

    function buildField() {
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        W = canvas.clientWidth; H = canvas.clientHeight;
        canvas.width = W * dpr; canvas.height = H * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        var cols = W < 768 ? 44 : 84, rows = W < 768 ? 24 : 30;
        pts = [];
        for (var r = 0; r < rows; r++) {
            for (var c = 0; c < cols; c++) {
                pts.push({
                    gx: (c / (cols - 1) - .5) * 4.4, gz: r / (rows - 1),
                    sx: Math.random(), sy: Math.random(),
                    ph: Math.random() * 6.28, d: Math.random(),
                    bad: Math.random() < .05
                });
            }
        }
    }

    function drawField(t) {
        ctx.clearRect(0, 0, W, H);
        px += (tx - px) * .06;
        for (var i = 0; i < pts.length; i++) {
            var o = pts[i];
            var e = clamp(heroP * 1.9 - o.d * .7);
            e = e * e * (3 - 2 * e);
            var x = o.sx * W + Math.sin(t * .35 + o.ph) * 16;
            var y = o.sy * H + Math.cos(t * .28 + o.ph) * 16;
            var size = 2.2, a = .28 + o.d * .5;

            // keep loose records dim behind the name and buttons
            var ex = (x - W / 2) / Math.min(W * .56, 640), ey = (y - H * .36) / (H * .24);
            a *= 1 - .8 * (1 - clamp(ex * ex + ey * ey - .35)) * (1 - e);

            if (o.bad) {
                a = (a + .3) * (1 - clamp(heroP * 2.6 - .25));
                y += heroP * heroP * H * 1.6;
                size = 3.4;
                if (a <= .01) continue;
                ctx.fillStyle = 'rgba(255,159,10,' + a.toFixed(2) + ')';
            } else {
                var k = 1 / (.3 + o.gz * 1.5);
                var wave = Math.sin(o.gx * 2.2 + t * .8) * Math.cos(o.gz * 6 - t * .6);
                var gx = W / 2 + (o.gx + px * (1 - o.gz) * .3) * k * W * .3;
                var gy = H * .5 + k * H * .15 + wave * k * H * .012;
                x += (gx - x) * e; y += (gy - y) * e;
                if (x < -4 || x > W + 4 || y > H + 4) continue;
                size += (Math.min(4.6, 1.2 + k * 1.15) - size) * e;
                a += ((1 - o.gz * .6) - a) * e;
                ctx.fillStyle = 'rgba(' + Math.round(235 - 150 * e) + ',' + Math.round(238 - 70 * e) + ',255,' + a.toFixed(2) + ')';
            }
            ctx.fillRect(x, y, size, size);
        }
    }

    function loop(ms) {
        if (!heroVisible || document.hidden) { running = false; return; }
        drawField(ms / 1000);
        requestAnimationFrame(loop);
    }
    function startLoop() {
        if (motion && !running && heroVisible && !document.hidden) { running = true; requestAnimationFrame(loop); }
    }

    buildField();
    if (!motion) drawField(0);
    var lastW = W, lastH = H;
    window.addEventListener('resize', function () {
        // phones fire resize as the address bar hides; ignore small height changes
        if (canvas.clientWidth !== lastW || Math.abs(canvas.clientHeight - lastH) > 120) {
            buildField(); lastW = W; lastH = H;
            if (!motion) drawField(0);
        }
        onScroll();
    });
    window.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'mouse') tx = e.clientX / window.innerWidth - .5;
    }, { passive: true });
    document.addEventListener('visibilitychange', startLoop);

    /* ------------------------------------------------------ scroll scenes --- */

    var hero = $('hero'), title = document.querySelector('.hero-title'), lede = $('lede');
    var feature = $('feature'), ribbon = $('ribbon'), proof = document.querySelector('.proj-proof');
    var words = [];

    if (motion) {
        var text = lede.textContent.trim().split(/\s+/);
        lede.textContent = '';
        text.forEach(function (w, i) {
            var s = document.createElement('span');
            s.textContent = w;
            if (i) lede.appendChild(document.createTextNode(' '));
            lede.appendChild(s);
            words.push(s);
        });
    }

    var links = all('#site-nav a');
    var themed = all('main > section');
    var lastMatch = -1;

    function scenes() {
        var vh = window.innerHeight, y = window.pageYOffset;

        var r = hero.getBoundingClientRect();
        heroVisible = r.bottom > 0;
        heroP = clamp(-r.top / (r.height - vh));
        var out = clamp((heroP - .06) / .24), inn = clamp((heroP - .34) / .12);
        title.style.opacity = 1 - out;
        title.style.transform = 'translateY(' + (-out * 60) + 'px) scale(' + (1 - out * .08) + ')';
        title.style.visibility = out === 1 ? 'hidden' : 'visible';
        lede.style.opacity = inn;
        lede.style.visibility = inn ? 'visible' : 'hidden';
        var lit = clamp((heroP - .4) / .42) * words.length;
        words.forEach(function (w, i) { w.classList.toggle('lit', i < lit); });
        startLoop();

        r = ribbon.getBoundingClientRect();
        if (r.top < vh + 100 && r.bottom > -100) {
            var travel = Math.max(0, ribbon.scrollWidth - window.innerWidth + 48);
            ribbon.style.transform = 'translateX(' + (24 - clamp((vh - r.top) / (vh + r.height)) * travel) + 'px)';
        }

        // pinned on large screens, tied to its own position on small ones
        r = feature.getBoundingClientRect();
        var p;
        if (r.height > vh * 2) p = clamp((-r.top / (r.height - vh) - .08) / .72);
        else p = clamp((vh * .8 - proof.getBoundingClientRect().top) / (vh * .6));
        if (p !== lastMatch) { lastMatch = p; setMatch(44.7 + p * 49); }
    }

    function onScroll() {
        if (motion) scenes();

        var line = header.offsetHeight / 2, light = false, current = '';
        themed.forEach(function (s) {
            if (s.getBoundingClientRect().top <= line) {
                light = s.classList.contains('light');
                current = s.id === 'dayjob' ? 'projects' : s.id;
            }
        });
        header.classList.toggle('on-light', light);
        links.forEach(function (l) {
            var on = l.getAttribute('href') === '#' + current;
            l.classList.toggle('active', on);
            if (on) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current');
        });
    }

    var ticking = false;
    window.addEventListener('scroll', function () {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () { ticking = false; onScroll(); });
    }, { passive: true });
    onScroll();

    /* ---------------------------------------------------- case study rail --- */

    var rail = $('rail'), prev = $('rail-prev'), next = $('rail-next');
    function railState() {
        prev.disabled = rail.scrollLeft < 8;
        next.disabled = rail.scrollLeft > rail.scrollWidth - rail.clientWidth - 8;
    }
    function step(dir) {
        rail.scrollBy({ left: dir * (rail.children[0].offsetWidth + 20), behavior: motion ? 'smooth' : 'auto' });
    }
    prev.addEventListener('click', function () { step(-1); });
    next.addEventListener('click', function () { step(1); });
    rail.addEventListener('scroll', railState, { passive: true });
    window.addEventListener('resize', railState);
    railState();

    /* ------------------------------------------------- reveals and counts --- */

    if (!motion) return;

    function count(el) {
        var end = parseFloat(el.dataset.count), dec = +(el.dataset.decimals || 0), t0;
        requestAnimationFrame(function tick(t) {
            t0 = t0 || t;
            var k = clamp((t - t0) / 1500);
            el.textContent = (end * (1 - Math.pow(1 - k, 4))).toFixed(dec);
            if (k < 1) requestAnimationFrame(tick);
        });
    }

    var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
            if (!en.isIntersecting) return;
            en.target.classList.add('in');
            en.target.querySelectorAll('[data-count]').forEach(count);
            io.unobserve(en.target);
        });
    }, { rootMargin: '0px 0px -10% 0px' });

    all('.tile, .role-points li, .sec-head, .sub-head, .case, .proj-grid .proj, .paper, .skill, .edu, .flow, .contact-form').forEach(function (el) {
        var i = Array.prototype.indexOf.call(el.parentNode.children, el);
        if (el.matches('.tile, .case, .proj, .skill, .edu')) el.style.setProperty('--d', (i % 3) * .08 + 's');
        el.classList.add('reveal');
        io.observe(el);
    });
})();
