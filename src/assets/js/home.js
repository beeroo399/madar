import "lite-youtube-embed";
import BasePage from "./base-page";
import Lightbox from "fslightbox";
window.fslightbox = Lightbox;

class Home extends BasePage {
    onReady() {
        this.initFeaturedTabs();
        this.initMadarHero();
        this.initMadarTabs();
    }

    /**
     * Madar hero: expanding panels + progress bar autoplay.
     * used in views/components/home/madar-hero.twig
     */
    initMadarHero() {
        document.querySelectorAll('.madar-hero').forEach(hero => {
            const panels = [...hero.querySelectorAll('.madar-hero__panel')];
            const texts = [...hero.querySelectorAll('.madar-hero__text')];
            const bar = hero.querySelector('.madar-hero__bar');
            const fill = bar && bar.querySelector('i');
            const num = hero.querySelector('[data-current]');
            if (panels.length < 2) return;

            const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            const autoplay = hero.dataset.autoplay !== 'false' && !reduce;
            const duration = Math.max(3, parseInt(hero.dataset.duration, 10) || 5) * 1000;
            let current = 0, start = performance.now(), paused = false, raf;

            const go = i => {
                current = (i + panels.length) % panels.length;
                panels.forEach((p, k) => p.classList.toggle('is-active', k === current));
                texts.forEach((t, k) => t.classList.toggle('is-active', k === current));
                if (num) num.textContent = '0' + (current + 1);
                start = performance.now();
            };

            const tick = now => {
                if (!paused && autoplay) {
                    const pct = Math.min(1, (now - start) / duration);
                    if (fill) fill.style.transform = `scaleX(${pct})`;
                    if (bar) bar.setAttribute('aria-valuenow', Math.round(pct * 100));
                    if (pct >= 1) go(current + 1);
                }
                raf = requestAnimationFrame(tick);
            };

            panels.forEach((p, k) => p.addEventListener('click', () => go(k)));
            hero.addEventListener('mouseenter', () => paused = true);
            hero.addEventListener('mouseleave', () => { paused = false; start = performance.now(); });
            document.addEventListener('visibilitychange', () => { if (!document.hidden) start = performance.now(); });
            if (!autoplay && fill) fill.style.transform = 'scaleX(1)';
            raf = requestAnimationFrame(tick);
        });
    }

    /**
     * Madar product tabs.
     * used in views/components/home/madar-products-tabs.twig
     */
    initMadarTabs() {
        document.querySelectorAll('.madar-tabs').forEach(block => {
            const pills = [...block.querySelectorAll('[data-tab]')];
            pills.forEach(pill => pill.addEventListener('click', () => {
                pills.forEach(p => {
                    const on = p === pill;
                    p.classList.toggle('is-active', on);
                    p.setAttribute('aria-selected', on ? 'true' : 'false');
                });
                block.querySelectorAll('.madar-tabs__panel').forEach(panel => {
                    const on = panel.id === pill.dataset.tab;
                    panel.hidden = !on;
                    panel.classList.toggle('is-active', on);
                });
            }));
        });
    }

    /**
     * used in views/components/home/featured-products-style*.twig
     */
    initFeaturedTabs() {
        app.all('.tab-trigger', el => {
            el.addEventListener('click', ({ currentTarget: btn }) => {
                let id = btn.dataset.componentId;
                // btn.setAttribute('fill', 'solid');
                app.toggleClassIf(`#${id} .tabs-wrapper>div`, 'is-active opacity-0 translate-y-3', 'inactive', tab => tab.id == btn.dataset.target)
                    .toggleClassIf(`#${id} .tab-trigger`, 'is-active', 'inactive', tabBtn => tabBtn == btn);

                // fadeIn active tabe
                setTimeout(() => app.toggleClassIf(`#${id} .tabs-wrapper>div`, 'opacity-100 translate-y-0', 'opacity-0 translate-y-3', tab => tab.id == btn.dataset.target), 100);
            })
        });
        document.querySelectorAll('.s-block-tabs').forEach(block => block.classList.add('tabs-initialized'));
    }
}

Home.initiateWhenReady(['index']);