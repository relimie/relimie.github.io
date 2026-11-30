document.addEventListener('DOMContentLoaded', () => {
    const defaultLang = 'en';

    // 1. Get Language from Path
    function getLanguageFromUrl() {
        const path = window.location.pathname;
        if (path.includes('/de/')) return 'de';
        if (path.includes('/ru/')) return 'ru';
        if (path.includes('/en/')) return 'en';
        return null; // For root index.html
    }

    let currentLang = getLanguageFromUrl() || localStorage.getItem('site_lang') || navigator.language.split('-')[0] || defaultLang;

    if (!['en', 'de', 'ru'].includes(currentLang)) {
        currentLang = defaultLang;
    }
    
    // Attempt saving user preference if we're not at root
    if (getLanguageFromUrl()) {
        localStorage.setItem('site_lang', currentLang);
    }

    // Initialize UI
    loadTranslations(currentLang);
    initHamburger();
    initPrivacyBanner(currentLang);
    initSmoothScroll();
    startCarousel();
    initScrollReveal();
    initStickyLegal();
    initBacCalculator();
    initCalorieCalculator();
    initRegenTimeline();
});

// Load static localized strings via data-i18n tags
function loadTranslations(lang) {
    try {
        const langData = translations[lang] || translations['en'];
        
        document.querySelectorAll('[data-i18n]').forEach(element => {
            const key = element.getAttribute('data-i18n');
            if (langData[key]) {
                const text = langData[key];
                element.innerText = text;
            }
        });

        document.documentElement.lang = lang;
    } catch (error) {
        console.error('Error loading translations:', error);
    }
}

function initHamburger() {
    const hamburger = document.querySelector('.hamburger');
    const mainNav = document.querySelector('.main-nav');

    if (hamburger && mainNav) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            mainNav.classList.toggle('active');
        });

        // Close menu automatically on larger screens
        window.addEventListener('resize', () => {
            if (window.innerWidth > 1150) {
                hamburger.classList.remove('active');
                mainNav.classList.remove('active');
            }
        });
    }
}

// Minimal Privacy/Cookie Banner Logic
function initPrivacyBanner(lang) {
    if (window.location.search.includes('reset=1')) {
        localStorage.removeItem('privacy_accepted');
    }
    if (localStorage.getItem('privacy_accepted')) return;

    const langData = translations[lang] || translations['en'];

    const banner = document.createElement('div');
    banner.className = 'privacy-banner';
    banner.innerHTML = `
        <p>${langData.privacyNotice}</p>
        <button class="privacy-btn">${langData.privacyAccept}</button>
    `;

    document.body.appendChild(banner);

    // Show with slight delay
    setTimeout(() => {
        banner.classList.add('show');
    }, 1000);

    banner.querySelector('.privacy-btn').addEventListener('click', () => {
        banner.classList.remove('show');
        localStorage.setItem('privacy_accepted', 'true');
        setTimeout(() => {
            if (document.body.contains(banner)) {
                document.body.removeChild(banner);
            }
        }, 600);
    });
}
// Carousel Logic — handles multiple independent carousels
function startCarousel() {
    document.querySelectorAll('.ls-carousel').forEach(container => {
        const slides = container.querySelectorAll('.carousel-slide');
        if (slides.length < 2) return;
        let current = 0;
        setInterval(() => {
            slides[current].classList.remove('active');
            current = (current + 1) % slides.length;
            slides[current].classList.add('active');
        }, 4000);
    });
}

// Scroll reveal for landing sections
function initScrollReveal() {
    const targets = document.querySelectorAll('.reveal-section');
    if (targets.length === 0) return;
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.2 });
    targets.forEach(el => observer.observe(el));
}

// Sticky legal bar — present on all pages. Keeps the required legal links
// (privacy, terms, impressum) reachable from any scroll position so they are
// always on screen. Shown whenever the footer (which carries the same links) is
// out of view; hidden once the footer is reached to avoid duplication.
function initStickyLegal() {
    const bar = document.getElementById('sticky-cta');
    if (!bar) return;
    const footer = document.querySelector('.glass-footer');
    if (!footer) {
        // No footer to key off — keep the links visible.
        bar.classList.add('visible');
        return;
    }
    const observer = new IntersectionObserver(entries => {
        bar.classList.toggle('visible', !entries[0].isIntersecting);
    }, { threshold: 0 });
    observer.observe(footer);
}

// Blood-alcohol (promille) calculator on the promille-calculator article.
// A direct port of the app's services/bac.ts — the numbers shown here and in the app
// must match exactly, so do not "improve" the maths on one side only. In particular the
// missing absorption correction is deliberate: raw Widmark assumes all the ethanol
// reaches the blood, which over-estimates, and every rounding here points the same way
// (higher value, longer wait) because that is the only direction that cannot hurt
// someone acting on the result.
function initBacCalculator() {
    const root = document.querySelector('.bac-calc');
    if (!root) return; // script.js loads on every page; the widget is on one article.

    const ELIMINATION_PER_HOUR = 0.15;
    const LEGAL_MARKER_PROMILLE = 0.5;
    const DEFAULT_BODY_WEIGHT_KG = 75;

    const locale = root.dataset.locale || 'en';
    const unitH = root.dataset.unitH || 'h';
    const unitMin = root.dataset.unitMin || 'min';
    const belowStart = root.dataset.belowStart || '';

    const el = id => root.querySelector('#' + id);
    const inGrams = el('bac-grams');
    const inWeight = el('bac-weight');
    const inGender = el('bac-gender');
    const inHours = el('bac-hours');
    const outHours = el('bac-hours-out');
    const outCurrent = el('bac-current');
    const outPeak = el('bac-peak');
    const outMarker = el('bac-marker');
    const outZero = el('bac-zero');
    if (!inGrams || !inWeight || !inGender || !inHours) return;

    // Widmark distribution factor r — the fraction of body mass alcohol spreads into.
    // 'other'/unset falls back to the midpoint rather than guessing a body composition.
    function distributionFactor(gender) {
        if (gender === 'male') return 0.7;
        if (gender === 'female') return 0.6;
        return 0.65;
    }

    function hoursToTarget(peak, target) {
        return Math.max(0, (peak - target) / ELIMINATION_PER_HOUR);
    }

    // Whole hours + minutes, rounded UP to the next 5 minutes: rounding down would
    // understate a wait, which is the unsafe direction.
    function formatDuration(hours) {
        const totalMin = Math.ceil((Math.max(0, hours) * 60) / 5) * 5;
        const h = Math.floor(totalMin / 60);
        const m = totalMin % 60;
        if (h === 0) return `${m} ${unitMin}`;
        if (m === 0) return `${h} ${unitH}`;
        return `${h} ${unitH} ${m} ${unitMin}`;
    }

    // Two decimals: one collapses all resolution around the 0.5 marker, three implies
    // a precision this estimate does not have.
    function formatPromille(value) {
        return value.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ‰';
    }

    function update() {
        const grams = Math.max(0, parseFloat(inGrams.value) || 0);
        const rawWeight = parseFloat(inWeight.value) || 0;
        const weight = rawWeight > 0 ? rawWeight : DEFAULT_BODY_WEIGHT_KG;
        const hours = Math.max(0, parseFloat(inHours.value) || 0);
        const r = distributionFactor(inGender.value);

        // Widmark: c = A / (m x r). The whole day's intake is treated as the peak at t=0.
        const peak = grams / (weight * r);
        const current = Math.max(0, peak - ELIMINATION_PER_HOUR * hours);

        if (outHours) outHours.textContent = hours.toLocaleString(locale, { maximumFractionDigits: 1 }) + ' ' + unitH;
        if (outCurrent) outCurrent.textContent = formatPromille(current);
        if (outPeak) outPeak.textContent = formatPromille(peak);
        // null when the peak never exceeded the marker, so we can say "below from the
        // start" rather than a misleading "0 min".
        if (outMarker) outMarker.textContent = peak > LEGAL_MARKER_PROMILLE
            ? formatDuration(hoursToTarget(peak, LEGAL_MARKER_PROMILLE))
            : belowStart;
        if (outZero) outZero.textContent = formatDuration(hoursToTarget(peak, 0));
    }

    [inGrams, inWeight, inGender, inHours].forEach(input => {
        input.addEventListener('input', update);
        input.addEventListener('change', update);
    });
    update();
}

// Alcohol calorie calculator on the calories-in-alcohol article.
// Drink specs (kcal per 100 ml, ABV, defaults, presets) live on the <option>
// elements generated by buildCalorieCalculator() in build_html.js.
function initCalorieCalculator() {
    const root = document.querySelector('.cal-calc');
    if (!root) return;

    const ML_PER_OZ = 29.5735;
    const locale = root.dataset.locale || 'en';
    const unitKcal = root.dataset.unitKcal || 'kcal';
    const unitMl = root.dataset.unitMl || 'ml';
    const unitOz = root.dataset.unitOz || 'fl oz';
    const unitG = root.dataset.unitG || 'g';
    const per100Label = root.dataset.per100 || 'Per 100 ml';
    const perOzLabel = root.dataset.perOz || 'Per fl oz';
    const bottleLabel = root.dataset.bottle || 'Bottle';

    const el = id => root.querySelector('#' + id);
    const selDrink = el('cal-drink');
    const inAmount = el('cal-amount');
    const outAmount = el('cal-amount-out');
    const outTotal = el('cal-total');
    const outPerLabel = el('cal-per-label');
    const outPerVal = el('cal-per-val');
    const outGrams = el('cal-grams');
    const presetsBox = el('cal-presets');
    const unitBtns = Array.from(root.querySelectorAll('.cal-unit-btn'));
    if (!selDrink || !inAmount) return;

    let unit = 'ml';
    let amountMl = 500;

    function getDrink() {
        const opt = selDrink.options[selDrink.selectedIndex];
        return {
            kcal100: parseFloat(opt.dataset.kcal100) || 0,
            abv: parseFloat(opt.dataset.abv) || 0,
            defaultMl: parseFloat(opt.dataset.defaultMl) || 200,
            maxMl: parseFloat(opt.dataset.maxMl) || 1000,
            stepMl: parseFloat(opt.dataset.stepMl) || 10,
            presets: (opt.dataset.presets || '').split(',').map(Number).filter(n => n > 0),
        };
    }

    function fmtNum(val, maxDec) {
        return val.toLocaleString(locale, { maximumFractionDigits: maxDec });
    }

    function syncSliderBounds(drink) {
        if (unit === 'ml') {
            inAmount.min = '0';
            inAmount.max = String(drink.maxMl);
            inAmount.step = String(drink.stepMl);
            inAmount.value = String(Math.round(amountMl));
        } else {
            const maxOz = Math.round((drink.maxMl / ML_PER_OZ) * 2) / 2;
            const stepOz = drink.maxMl <= 750 ? 0.5 : 1;
            inAmount.min = '0';
            inAmount.max = String(maxOz);
            inAmount.step = String(stepOz);
            inAmount.value = String(Math.round((amountMl / ML_PER_OZ) * 10) / 10);
        }
    }

    function buildPresets(drink) {
        if (!presetsBox) return;
        presetsBox.innerHTML = '';
        drink.presets.forEach(ml => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'cal-preset-btn';
            btn.dataset.ml = String(ml);
            const isBottle = ml === 700 || ml === 750;
            const amtText = unit === 'ml'
                ? `${fmtNum(ml, 0)} ${unitMl}`
                : `${fmtNum(ml / ML_PER_OZ, 1)} ${unitOz}`;
            btn.textContent = isBottle ? `${bottleLabel} (${amtText})` : amtText;
            btn.addEventListener('click', () => {
                amountMl = ml;
                syncSliderBounds(drink);
                render();
            });
            presetsBox.appendChild(btn);
        });
    }

    function render() {
        const drink = getDrink();
        const kcal = Math.round((amountMl / 100) * drink.kcal100);
        const grams = amountMl * (drink.abv / 100) * 0.8;

        if (outAmount) {
            outAmount.textContent = unit === 'ml'
                ? `${fmtNum(Math.round(amountMl), 0)} ${unitMl}`
                : `${fmtNum(amountMl / ML_PER_OZ, 1)} ${unitOz}`;
        }
        if (outTotal) outTotal.textContent = `~${fmtNum(kcal, 0)} ${unitKcal}`;
        if (outPerLabel) outPerLabel.textContent = unit === 'ml' ? per100Label : perOzLabel;
        if (outPerVal) {
            const perVal = unit === 'ml'
                ? drink.kcal100
                : Math.round((drink.kcal100 * ML_PER_OZ) / 100);
            outPerVal.textContent = `~${fmtNum(perVal, 0)} ${unitKcal}`;
        }
        if (outGrams) outGrams.textContent = `${fmtNum(grams, 1)} ${unitG}`;

        if (presetsBox) {
            presetsBox.querySelectorAll('.cal-preset-btn').forEach(btn => {
                const targetMl = parseFloat(btn.dataset.ml);
                btn.classList.toggle('active', Math.abs(amountMl - targetMl) < 1.5);
            });
        }
    }

    selDrink.addEventListener('change', () => {
        const drink = getDrink();
        amountMl = drink.defaultMl;
        syncSliderBounds(drink);
        buildPresets(drink);
        render();
    });

    inAmount.addEventListener('input', () => {
        const val = Math.max(0, parseFloat(inAmount.value) || 0);
        amountMl = unit === 'ml' ? val : val * ML_PER_OZ;
        render();
    });

    unitBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const next = btn.dataset.unit;
            if (next === unit) return;
            unit = next;
            unitBtns.forEach(b => {
                const active = b.dataset.unit === unit;
                b.classList.toggle('active', active);
                b.setAttribute('aria-pressed', active ? 'true' : 'false');
            });
            const drink = getDrink();
            syncSliderBounds(drink);
            buildPresets(drink);
            render();
        });
    });

    const initial = getDrink();
    amountMl = initial.defaultMl;
    syncSliderBounds(initial);
    buildPresets(initial);
    render();
}

// Interactive recovery timeline slider (mounted only on pages containing .regen-calc).
// Uses a non-linear day map so positions 0..29 cover Days 1..30 one day at a time,
// and positions 30..40 glide smoothly across Months 2..12 up to Day 365.
function initRegenTimeline() {
    const root = document.querySelector('.regen-calc');
    if (!root) return;

    const dataEl = root.querySelector('.regen-data');
    const slider = document.getElementById('regen-days');
    const outDays = document.getElementById('regen-days-out');
    const presetsBox = document.getElementById('regen-presets');
    const stepsBox = document.getElementById('regen-steps');
    const outTitle = document.getElementById('regen-title');
    const outDesc = document.getElementById('regen-desc');
    const outStage = document.getElementById('regen-stage');
    const outNext = document.getElementById('regen-next');

    if (!dataEl || !slider) return;
    let payload;
    try { payload = JSON.parse(dataEl.textContent); } catch (e) { return; }

    const stages = payload.stages || [];
    const labels = payload.labels || {};
    if (stages.length === 0) return;

    // Non-linear slider stops: Days 1..30 (1-day resolution), then 45..365
    const DAY_STOPS = [];
    for (let d = 1; d <= 30; d++) DAY_STOPS.push(d);
    [45, 60, 75, 90, 120, 150, 180, 210, 240, 300, 365].forEach(d => DAY_STOPS.push(d));

    slider.min = '0';
    slider.max = String(DAY_STOPS.length - 1);
    slider.step = '1';

    function pluralDays(n, dative) {
        if (payload.lang === 'ru') {
            const mod10 = n % 10;
            const mod100 = n % 100;
            if (mod10 === 1 && mod100 !== 11) return `${n}\u00A0${labels.dayOne}`;
            if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${n}\u00A0${labels.dayFew}`;
            return `${n}\u00A0${labels.dayMany}`;
        }
        if (n === 1) return `${n} ${labels.dayOne}`;
        return `${n} ${(dative && labels.dayOtherDat) ? labels.dayOtherDat : labels.dayOther}`;
    }

    function indexForDay(day) {
        let best = 0;
        for (let i = 0; i < DAY_STOPS.length; i++) {
            if (DAY_STOPS[i] <= day) best = i;
        }
        return best;
    }

    function stageForDay(day) {
        let idx = 0;
        for (let i = 0; i < stages.length; i++) {
            if (day >= stages[i].day) idx = i;
        }
        return idx;
    }

    if (presetsBox) {
        presetsBox.innerHTML = '';
        stages.forEach(st => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'cal-preset-btn';
            btn.dataset.day = String(st.day);
            btn.textContent = st.chip;
            btn.addEventListener('click', () => {
                slider.value = String(indexForDay(st.day));
                render();
            });
            presetsBox.appendChild(btn);
        });
    }

    function render() {
        const stopIdx = Math.max(0, Math.min(DAY_STOPS.length - 1, parseInt(slider.value, 10) || 0));
        const day = DAY_STOPS[stopIdx];
        const stageIdx = stageForDay(day);
        const current = stages[stageIdx];
        const next = stageIdx + 1 < stages.length ? stages[stageIdx + 1] : null;

        if (outDays) outDays.textContent = pluralDays(day);
        if (outStage) outStage.textContent = `${labels.stageLabel} (${stageIdx + 1} ${labels.of} ${stages.length})`;
        if (outTitle) outTitle.textContent = `${current.chip} · ${current.title}`;
        if (outDesc) outDesc.textContent = current.desc;

        if (stepsBox) {
            stepsBox.querySelectorAll('.regen-step').forEach((el, i) => {
                el.classList.toggle('reached', i < stageIdx);
                el.classList.toggle('current', i === stageIdx);
            });
        }

        if (presetsBox) {
            presetsBox.querySelectorAll('.cal-preset-btn').forEach(btn => {
                const targetDay = parseInt(btn.dataset.day, 10);
                btn.classList.toggle('active', targetDay === current.day);
            });
        }
    }

    slider.addEventListener('input', render);
    // Start on Day 7 (Week 1) so visitors immediately see a rewarding stage and can scrub both ways
    slider.value = String(indexForDay(7));
    render();
}

// Scroll-spy for section sidebar nav
// 4. Smooth Scroll for Anchor Links (Chrome/Safari compatibility)
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const rawHash = this.getAttribute('href').substring(1);
            // Fragments for non-ASCII headings (DE/RU TOCs) arrive percent-encoded,
            // but the element IDs are literal Unicode — decode before lookup.
            let targetId = rawHash;
            try { targetId = decodeURIComponent(rawHash); } catch (err) { /* malformed, keep raw */ }
            const targetElement = document.getElementById(targetId) || document.getElementById(rawHash);

            if (targetElement) {
                e.preventDefault();
                // Rely on CSS scroll-padding-top for the sticky header offset.
                targetElement.scrollIntoView({
                    behavior: 'smooth'
                });

                // Update URL without jump
                history.pushState(null, null, `#${rawHash}`);
            }
        });
    });
}
