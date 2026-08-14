(function () {
    'use strict';

    var header = document.getElementById('site-header');
    var nav = document.getElementById('site-nav');
    var menuToggle = document.getElementById('menu-toggle');
    var navLinks = Array.prototype.slice.call(document.querySelectorAll('#site-nav a[href^="#"]'));
    var toTop = document.getElementById('to-top');
    var yearEl = document.getElementById('current-year');

    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }

    // Mobile menu toggle
    function setMenuOpen(isOpen) {
        nav.classList.toggle('open', isOpen);
        nav.style.transform = isOpen ? 'translateX(0)' : '';
        menuToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    }

    if (menuToggle && nav) {
        menuToggle.addEventListener('click', function () {
            setMenuOpen(!nav.classList.contains('open'));
        });
    }

    // Smooth scroll for in-page links (accounting for fixed header height),
    // closing the mobile menu first if it's open
    document.querySelectorAll('[data-scroll]').forEach(function (link) {
        link.addEventListener('click', function (e) {
            if (nav) setMenuOpen(false);

            var href = link.getAttribute('href');
            if (!href || href.charAt(0) !== '#') return;
            var target = href === '#top' ? document.body : document.querySelector(href);
            if (!target) return;
            e.preventDefault();
            var headerHeight = header ? header.offsetHeight : 0;
            var top = href === '#top' ? 0 : target.getBoundingClientRect().top + window.pageYOffset - headerHeight + 1;
            window.scrollTo({ top: top, behavior: 'smooth' });
        });
    });

    // Back to top
    if (toTop) {
        toTop.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // Header shadow + scroll-spy active nav link
    var sections = navLinks
        .map(function (link) {
            var id = link.getAttribute('href');
            return id && id.charAt(0) === '#' ? document.querySelector(id) : null;
        })
        .filter(Boolean);

    function onScroll() {
        var scrollY = window.pageYOffset;
        var headerHeight = header ? header.offsetHeight : 0;

        if (header) {
            header.style.boxShadow = scrollY > 8 ? '0 8px 24px -16px rgba(0,0,0,0.6)' : 'none';
        }

        var current = null;
        sections.forEach(function (section) {
            var top = section.getBoundingClientRect().top - headerHeight - 40;
            if (top <= 0) current = section;
        });

        navLinks.forEach(function (link) {
            var href = link.getAttribute('href');
            var isActive = current && href === '#' + current.id;
            link.classList.toggle('active', !!isActive);
        });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Reveal-on-scroll animations
    var revealTargets = document.querySelectorAll(
        '.timeline-item, .skill-card, .project-card, .education-card, .stat'
    );
    revealTargets.forEach(function (el) {
        el.classList.add('reveal');
    });

    if ('IntersectionObserver' in window) {
        var observer = new IntersectionObserver(
            function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
        );
        revealTargets.forEach(function (el) {
            observer.observe(el);
        });
    } else {
        revealTargets.forEach(function (el) {
            el.classList.add('is-visible');
        });
    }
})();
