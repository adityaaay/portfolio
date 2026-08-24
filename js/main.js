(function () {
    'use strict';

    var header = document.getElementById('site-header');
    var nav = document.getElementById('site-nav');
    var toggle = document.getElementById('menu-toggle');
    var navLinks = Array.prototype.slice.call(document.querySelectorAll('#site-nav a[href^="#"]'));
    var toTop = document.getElementById('to-top');
    var year = document.getElementById('year');

    if (year) year.textContent = new Date().getFullYear();

    /* ---------------------------------------------------- mobile menu --- */

    function setMenu(open) {
        if (!nav || !toggle) return;
        nav.classList.toggle('open', open);
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        document.body.style.overflow = open ? 'hidden' : '';
    }

    if (toggle) {
        toggle.addEventListener('click', function () {
            setMenu(!nav.classList.contains('open'));
        });
    }

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') setMenu(false);
    });

    /* -------------------------------------------------- smooth scroll --- */

    document.querySelectorAll('[data-scroll]').forEach(function (link) {
        link.addEventListener('click', function (e) {
            setMenu(false);

            var href = link.getAttribute('href');
            if (!href || href.charAt(0) !== '#') return;

            var target = href === '#top' ? null : document.querySelector(href);
            if (href !== '#top' && !target) return;
            e.preventDefault();

            var offset = header ? header.offsetHeight : 0;
            var top = href === '#top'
                ? 0
                : target.getBoundingClientRect().top + window.pageYOffset - offset + 1;

            window.scrollTo({ top: top, behavior: 'smooth' });
        });
    });

    if (toTop) {
        toTop.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    /* ----------------------------------------------------- scroll spy --- */

    var sections = navLinks
        .map(function (l) {
            var id = l.getAttribute('href');
            return id && id.length > 1 ? document.querySelector(id) : null;
        })
        .filter(Boolean);

    var ticking = false;

    function onScroll() {
        var offset = header ? header.offsetHeight : 0;
        var current = null;

        sections.forEach(function (s) {
            if (s.getBoundingClientRect().top - offset - 60 <= 0) current = s;
        });

        navLinks.forEach(function (l) {
            l.classList.toggle('active', !!current && l.getAttribute('href') === '#' + current.id);
        });

        ticking = false;
    }

    window.addEventListener('scroll', function () {
        if (!ticking) {
            window.requestAnimationFrame(onScroll);
            ticking = true;
        }
    }, { passive: true });

    onScroll();

    /* -------------------------------------------------------- reveals --- */

    var targets = document.querySelectorAll(
        '.cell, .role, .proj, .paper, .skill, .edu, .sec-head, .contact-form'
    );

    if (!('IntersectionObserver' in window)) {
        targets.forEach(function (el) { el.classList.add('reveal', 'in'); });
        return;
    }

    targets.forEach(function (el) { el.classList.add('reveal'); });

    var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            // stagger siblings slightly so grids cascade instead of popping
            var siblings = Array.prototype.slice.call(entry.target.parentNode.children);
            var i = Math.min(siblings.indexOf(entry.target), 5);
            entry.target.style.transitionDelay = (i * 60) + 'ms';
            entry.target.classList.add('in');
            io.unobserve(entry.target);
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

    targets.forEach(function (el) { io.observe(el); });
})();
