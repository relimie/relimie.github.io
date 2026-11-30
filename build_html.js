const fs = require('fs');
const path = require('path');
const { marked } = require('marked');
const { gfmHeadingId } = require('marked-gfm-heading-id');

marked.use(gfmHeadingId());
marked.setOptions({ breaks: true, gfm: true });

const root = 'c:/GitHub/relimie.github.io';
// Semantic app version — shown to users (nav button, schema softwareVersion, What's-New copy).
const APP_VERSION = '2.3.1';
// Cache-bust token appended to CSS/JS URLs as ?v= to force browsers & the GitHub Pages CDN
// to refetch assets. Bump on ANY deploy that changes style.css / script.js / translations.js
// (otherwise a stale translations.js can leave the old copy/banner showing). Not user-visible,
// so it does not need to match APP_VERSION — use a build tag or date.
const ASSET_VERSION = '20261130f';
// Store listings and the official badge images. Apple's badge is an SVG served by
// Apple; Google's is the official Play badge PNG (English is used on all three
// languages, matching the English-only Apple badge).
const IOS_URL     = 'https://apps.apple.com/us/app/relimie-track-alcohol-limits/id6759795714';
const ANDROID_URL = 'https://play.google.com/store/apps/details?id=com.ikaengel.relimie';
const IOS_BADGE   = 'https://developer.apple.com/assets/elements/badges/download-on-the-app-store.svg';
const GP_BADGE    = 'https://play.google.com/intl/en_us/badges/static/images/badges/en_badge_web_generic.png';

const langs = ['en', 'de', 'ru'];
const pagesText = ['privacy', 'impressum', 'terms', 'guide', 'privacy_web', 'support', 'whats_new', 'faq', 'videos', 'cravings', 'cooperation', 'story'];

// ── Article hub ──────────────────────────────────────────────────────────────
// Informational articles that target top-of-funnel search queries (each one is a
// new "door" into the site). Flat URL structure, same as text pages: /<lang>/<slug>.html.
// To add an article: (1) drop assets/docs/articles/<slug>_<lang>.md for EN/DE/RU,
// (2) add an entry to `articles` below, (3) add its URLs to sitemap-main.xml, (4) rebuild.
//
// Optional per-entry flags:
//   faq: true  -> also emit FAQPage schema, parsed from the article's own
//                 "**Question?**\nAnswer" FAQ section (see getSchemaOrg).
// Article markdown may contain the token [[BAC_CALCULATOR]], which is replaced at
// build time with the localized blood-alcohol calculator widget.
const ARTICLE_HUB_SLUG = 'articles';

const hubMeta = {
    // Breadcrumb label for the hub (per language)
    crumb: { en: 'Articles', de: 'Ratgeber', ru: 'Статьи' },
    title: {
        en: 'Relimie – Mindful Drinking Articles & Guides',
        de: 'Relimie – Ratgeber: achtsam trinken & Alkohol reduzieren',
        ru: 'Relimie – Статьи об осознанном употреблении алкоголя',
    },
    description: {
        en: 'Practical, judgement-free articles on mindful drinking: drinking diary, alcohol triggers, promille calculator and alcohol calories.',
        de: 'Praktische Ratgeber ohne erhobenen Zeigefinger: Trinktagebuch, Alkohol-Auslöser, Promille-Rechner und Kalorien in Alkohol.',
        ru: 'Практичные статьи без нотаций: дневник и календарь алкоголя, триггеры, калькулятор промилле и калории в алкоголе.',
    },
    // Rendered as the hub page intro (H1 + lead paragraph)
    intro: {
        en: '# Mindful Drinking Articles\n\nClear, supportive guides to help you understand your drinking and make it your own, without lectures or guilt. Fresh reads added over time.',
        de: '# Ratgeber zum achtsamen Trinken\n\nKlare, unterstützende Beiträge, die dir helfen, dein Trinken zu verstehen und selbst zu gestalten, ohne Belehrung und ohne schlechtes Gewissen. Nach und nach kommen neue dazu.',
        ru: '# Статьи об осознанном употреблении\n\nПонятные и поддерживающие материалы, которые помогут разобраться в своих привычках и сделать их своими, без нотаций и чувства вины. Со временем добавляются новые.',
    },
};

const articles = [
    {
        slug: 'alcohol-recovery-timeline',
        published: '2026-11-30',
        modified: '2026-11-30',
        faq: true,
        title: {
            en: 'What Happens When You Stop Drinking: Recovery Timeline',
            de: 'Ohne Alkohol: Wie sich der Körper Tag für Tag erholt',
            ru: 'Восстановление без алкоголя: что меняется со временем',
        },
        description: {
            en: 'Interactive alcohol recovery timeline from day 1 to 1 year: sleep, skin, blood pressure, liver and energy week by week, backed by health research.',
            de: 'Interaktive Regenerations-Zeitleiste ohne Alkohol von Tag 1 bis 1 Jahr: Schlaf, Haut, Blutdruck, Leber und Energie Woche für Woche im Überblick.',
            ru: 'Интерактивная шкала восстановления без алкоголя от первого дня до года: сон, кожа, давление, печень и энергия по дням и неделям.',
        },
        keywords: {
            en: 'alcohol recovery timeline, what happens when you stop drinking, 30 days without alcohol, dry january timeline, body recovery alcohol, liver recovery alcohol',
            de: 'Alkohol Regeneration, was passiert wenn man keinen Alkohol trinkt, 30 Tage ohne Alkohol, Körper Erholung ohne Alkohol, Leber Regeneration Alkohol, Alkoholfasten',
            ru: 'восстановление после отказа от алкоголя, что происходит если не пить, 30 дней без алкоголя, шкала восстановления, отказ от алкоголя по дням',
        },
    },
    {
        slug: 'challenges-small-steps',
        published: '2026-11-30',
        modified: '2026-11-30',
        faq: true,
        title: {
            en: 'Cutting Down on Alcohol: Why Small Challenges Work Better',
            de: 'Weniger Alkohol trinken: Warum kleine Challenges wirken',
            ru: 'Меньше алкоголя: почему маленькие шаги работают лучше',
        },
        description: {
            en: 'Why small, reachable challenges beat rigid all-or-nothing alcohol resolutions: the psychology of mastery, near-term goals, avoiding slip spirals and Relimie Challenges.',
            de: 'Warum kleine, machbare Challenges strengen Alles-oder-nichts-Vorsätzen beim Alkohol überlegen sind: Psychologie kleiner Schritte und wie Relimie dabei hilft.',
            ru: 'Почему небольшие посильные задачи при сокращении алкоголя работают лучше жёстких запретов: психология привычек и как устроены Вызовы в Relimie.',
        },
        keywords: {
            en: 'cut down on alcohol, small challenges alcohol, sober streak challenge, habit change psychology, drink less alcohol, alcohol moderation app',
            de: 'weniger Alkohol trinken, Alkohol reduzieren Challenge, alkoholfreie Phase, kleine Schritte Gewohnheiten, kontrolliertes Trinken, Alkohol Pause durchhalten',
            ru: 'пить меньше алкоголя, как сократить алкоголь, трезвый период, маленькие шаги привычки, контроль алкоголя, задачи без алкоголя',
        },
    },
    {
        slug: 'drinking-diary',
        published: '2026-10-29',
        modified: '2026-10-29',
        faq: true,
        title: {
            en: 'How to Keep a Drinking Diary & Alcohol Calendar',
            de: 'Trinktagebuch & Alkoholkalender führen',
            ru: 'Как вести дневник и календарь алкоголя',
        },
        description: {
            en: 'Keep a drinking diary & alcohol calendar: free Excel template, filled-in example, grams of alcohol formula and why Relimie beats paper.',
            de: 'Trinktagebuch & Alkoholkalender führen: kostenlose Excel-Vorlage, Beispiel, Gramm Alkohol berechnen und Vorteile einer Trinktagebuch-App.',
            ru: 'Как вести дневник алкоголя и алкокалендарь: бесплатная таблица в Excel, пример расчёта чистого спирта в граммах и учёт в Relimie.',
        },
        keywords: {
            en: 'drinking diary, alcohol calendar, drink diary, alcohol diary, drinking diary template, alcohol tracker app, grams of pure alcohol',
            de: 'Trinktagebuch, Alkoholkalender, Alkoholtagebuch, Alkohol Tagebuch, Trinktagebuch führen, Trinktagebuch Vorlage, Trinktagebuch App, Alkohol-Tracker, Trinktagebuch Beispiel',
            ru: 'дневник алкоголя, календарь алкоголя, алкокалендарь, дневник употребления алкоголя, трекер алкоголя, шаблон дневника алкоголя, контроль алкоголя',
        },
    },
    {
        slug: 'craving-journal',
        published: '2026-10-29',
        modified: '2026-10-29',
        faq: true,
        title: {
            en: 'Alcohol Cravings: Spot Your Triggers & Consequences',
            de: 'Verlangen nach Alkohol: Auslöser & Konsequenzen erkennen',
            ru: 'Тяга к алкоголю: триггеры и последствия в дневнике',
        },
        description: {
            en: 'Keep a craving journal to spot your alcohol triggers, note morning-after consequences and turn recurring urges into concrete if-then plans.',
            de: 'Ein Tagebuch für das Warum hinter dem Trinken: Alkohol-Trigger erkennen, Konsequenzen am Morgen festhalten und Wenn-Dann-Pläne bauen.',
            ru: 'Как распознать триггеры алкоголя с помощью дневника, фиксировать последствия наутро и строить планы по принципу «если — то».',
        },
        keywords: {
            en: 'alcohol cravings, drinking triggers, alcohol triggers, urge to drink, craving journal, morning-after consequences, if-then plan drinking',
            de: 'Verlangen nach Alkohol, Alkoholverlangen, Auslöser Alkohol erkennen, Alkohol Trigger, Konsequenzen Alkohol Tagebuch, Suchtdruck Alkohol, Craving Alkohol, Wenn-Dann-Plan Alkohol',
            ru: 'тяга к алкоголю, триггеры употребления алкоголя, последствия алкоголя, дневник причин, желание выпить, принцип если — то',
        },
    },
    {
        slug: 'sober-after-vacation',
        published: '2026-09-04',
        modified: '2026-09-04',
        faq: true,
        title: {
            en: 'Sober After Vacation: How Many Sober Days Bring You Back?',
            de: 'Alkoholfrei nach dem Urlaub: Wie viele nüchterne Tage bis zum Referenzwert?',
            ru: 'Без алкоголя после отпуска: сколько трезвых дней до ориентира?',
        },
        description: {
            en: 'Back from an all-inclusive trip? Calculate how many sober days bring your average back to your baseline and turn it into a challenge.',
            de: 'Zurück aus dem All-inclusive-Urlaub? Rechne aus, wie viele nüchterne Tage deinen Schnitt zurück auf den Referenzwert bringen.',
            ru: 'После отпуска «всё включено»: посчитай, сколько трезвых дней вернут твой средний к ориентиру, внеси поездку и сделай из этого челлендж.',
        },
        keywords: {
            en: 'sober after vacation, alcohol break after holiday, reset drinking after vacation, sober days challenge, mindful drinking baseline',
            de: 'alkoholfrei nach Urlaub, Alkoholpause nach Urlaub, Trinkpause berechnen, nüchterne Tage Challenge, Alkoholkonsum reduzieren',
            ru: 'без алкоголя после отпуска, перерыв от алкоголя, трезвые дни челлендж, снизить алкоголь после отпуска, ориентир потребления',
        },
    },
    {
        slug: 'promille-calculator',
        published: '2026-08-10',
        modified: '2026-11-28',
        faq: true,
        title: {
            en: "Promille Calculator: Blood Alcohol & How Long Until You're Sober",
            de: 'Promille-Rechner: Blutalkohol & Abbauzeit nach Widmark berechnen',
            ru: 'Калькулятор промилле: алкоголь в крови и время выведения',
        },
        description: {
            en: 'Free promille calculator & Widmark formula: estimate blood alcohol from grams of pure alcohol, see sobering-up time and accuracy limits.',
            de: 'Kostenloser Promille-Rechner nach Widmark: Blutalkohol aus Gramm Alkohol berechnen, Restalkohol-Abbauzeit sehen und Genauigkeit verstehen.',
            ru: 'Бесплатный калькулятор промилле по формуле Видмарка: рассчитай алкоголь в крови по граммам спирта и узнай время выведения.',
        },
        keywords: {
            en: 'promille calculator, blood alcohol calculator, BAC calculator, Widmark formula, how long until sober, alcohol elimination time',
            de: 'Promille-Rechner, Promillerechner, Blutalkohol berechnen, Widmark-Formel, Alkoholabbau Rechner, Restalkohol berechnen, wann wieder nüchtern',
            ru: 'калькулятор промилле, алкоголь в крови, формула Видмарка, время выведения алкоголя, сколько промилле, когда можно за руль',
        },
    },
    {
        slug: 'am-i-drinking-too-much',
        published: '2026-07-27',
        modified: '2026-07-27',
        title: {
            en: 'Am I Drinking Too Much? Daily Alcohol Intake by Country',
            de: 'Trinke ich zu viel? Alkoholkonsum pro Tag im Vergleich',
            ru: 'Много ли я пью? Средний уровень алкоголя по странам',
        },
        description: {
            en: 'Am I drinking too much? Compare daily alcohol intake by country with recommended limits and see where you stand — just the numbers.',
            de: 'Trinke ich zu viel? Vergleiche den täglichen Alkoholkonsum nach Land mit den Richtwerten und finde heraus, wo du selbst stehst.',
            ru: 'Много ли я пью? Сравни средний уровень алкоголя в день по странам с рекомендациями и пойми, где находишься ты.',
        },
        keywords: {
            en: 'am I drinking too much, average alcohol consumption by country, recommended alcohol limit, daily grams of alcohol, moderate drinking',
            de: 'trinke ich zu viel, durchschnittlicher Alkoholkonsum Deutschland, Alkohol Richtwert Gramm pro Tag, Alkohol Grenze, moderat trinken',
            ru: 'много ли я пью, норма алкоголя в день, средний уровень алкоголя по странам, сколько грамм алкоголя безопасно, умеренное употребление',
        },
    },
    {
        slug: 'calories-in-alcohol',
        published: '2026-07-21',
        modified: '2026-11-28',
        faq: true,
        title: {
            en: 'Alcohol Calorie Calculator & Chart: Wine, Beer, Vodka & Spirits',
            de: 'Kalorien in Alkohol: Rechner & Tabelle für Bier, Wein, Sekt & Wodka',
            ru: 'Калории в алкоголе: калькулятор и таблица для пива, вина и водки',
        },
        description: {
            en: 'Interactive alcohol calorie calculator (ml & fl oz) plus per-100 ml and bottle chart for beer, wine, prosecco, vodka, gin, rum & cocktails.',
            de: 'Alkohol-Kalorien-Rechner (ml & fl oz) und Tabelle pro 100 ml, Glas und Flasche für Bier, Wein, Sekt, Prosecco, Wodka, Gin & Rum.',
            ru: 'Калькулятор калорий алкоголя (мл и fl oz) и таблица на 100 мл, бокал и бутылку для пива, вина, просекко, водки, джина и коктейлей.',
        },
        keywords: {
            en: 'calories in alcohol, alcohol calorie calculator, beer calories, wine calories, vodka calories, gin calories, lowest calorie alcohol',
            de: 'Kalorien Alkohol, Alkohol Kalorien Rechner, Bier Kalorien, Wein Kalorien, Sekt Kalorien, Prosecco Kalorien, Wodka Kalorien, Gin Kalorien, welcher Alkohol hat die wenigsten Kalorien',
            ru: 'калории в алкоголе, калькулятор калорий алкоголя, калорийность пива, калорийность вина, калорийность водки, сколько калорий в алкоголе',
        },
    },
];

const fileMap = {
    'privacy': 'privacy_policy',
    'impressum': 'impressum',
    'terms': 'terms_of_service',
    'guide': 'USER_GUIDE',
    'privacy_web': 'privacy_web',
    'support': 'support',
    'whats_new': 'whats_new',
    'votes': 'votes',
    'faq': 'faq',
    'videos': 'videos',
    'cravings': 'cravings',
    'cooperation': 'cooperation',
    'story': 'founder_story'
};

const getPageTitle = (page) => {
    switch(page) {
        case 'privacy': return 'Privacy Policy';
        case 'privacy_web': return 'Website Privacy';
        case 'impressum': return 'Impressum';
        case 'terms': return 'Terms of Service';
        case 'guide': return 'User Guide';
        case 'support': return 'Support';
        case 'whats_new': return 'Release News';
        case 'votes': return 'Feature Votes';
        case 'faq': return 'FAQ';
        case 'videos': return 'Video Guides';
        case 'cravings': return 'Cravings Breaker';
        case 'cooperation': return 'Cooperation';
        case 'story': return 'Founder Story';
        default: return 'Relimie';
    }
};

const getPageTitleFull = (page, lang) => {
    const art = articles.find(a => a.slug === page);
    if (art) return art.title[lang] || art.title.en;
    if (page === ARTICLE_HUB_SLUG) return hubMeta.title[lang] || hubMeta.title.en;
    if (page === 'index') {
        if (lang === 'de') return 'Relimie – Alkohol-Tracker & Trinktagebuch App';
        if (lang === 'ru') return 'Relimie – Трекер алкоголя и дневник употребления';
        return 'Relimie – Mindful Drinking & Alcohol Tracker App';
    }
    if (page === 'guide') {
        if (lang === 'de') return 'Relimie – Alkohol tracken & Getränke loggen | Anleitung';
        if (lang === 'ru') return 'Relimie – Как вести учёт алкоголя | Руководство';
        return 'Relimie – How to Track Alcohol Intake | User Guide';
    }
    if (page === 'faq') {
        if (lang === 'de') return 'Relimie – FAQ: Baseline, Getränke loggen & Heißhunger';
        if (lang === 'ru') return 'Relimie – FAQ: ориентир, журнал и тяга к алкоголю';
        return 'Relimie – Alcohol Tracking FAQ: Baseline, Logging & Cravings';
    }
    if (page === 'cravings') {
        if (lang === 'de') return 'Relimie – Alkoholverlangen stoppen | 4-7-8 Atemübung';
        if (lang === 'ru') return 'Relimie – Справиться с тягой к алкоголю | Дыхание 4-7-8';
        return 'Relimie – Stop Alcohol Cravings | 4-7-8 Breathing Exercise';
    }
    if (page === 'cooperation') {
        if (lang === 'de') return 'Relimie – Kooperation | Influencer & Partner gesucht';
        if (lang === 'ru') return 'Relimie – Сотрудничество | Партнёрам и блогерам';
        return 'Relimie – Partner With Us | Influencer & Affiliate Cooperation';
    }
    if (page === 'story') {
        if (lang === 'de') return 'Relimie – Die Gründergeschichte: Warum ich Relimie entwickelt habe';
        if (lang === 'ru') return 'Relimie – История создателя: почему я сделал Relimie';
        return 'Relimie – The Founder Story: Why I Built a Mindful Drinking App';
    }
    return `Relimie – ${getPageTitle(page)}`;
};

const getPageDescription = (page, lang) => {
    const art = articles.find(a => a.slug === page);
    if (art) return art.description[lang] || art.description.en;
    if (page === ARTICLE_HUB_SLUG) return hubMeta.description[lang] || hubMeta.description.en;
    const desc = {
        en: {
            index: 'Mindful drinking & alcohol tracker app: free drinking diary, calendar, calories, spending & trigger journal. Private — no account, no cloud.',
            guide: 'How to track alcohol intake and build better drinking habits — complete guide to Relimie: baseline setup, drink logging, alcohol diary, blood alcohol estimate.',
            faq: 'Relimie FAQ: tracking alcohol, setting a baseline, Dry January and sober-curious goals, managing cravings, and staying private.',
            cravings: 'Stop alcohol cravings in real time with guided 4-7-8 breathing. A free mindfulness tool built into Relimie — no premium needed.',
            privacy: 'Relimie privacy policy. All your data stays on your device. No cloud storage, no third-party access, no tracking. Ever.',
            terms: 'Terms of service for Relimie — the mindful drinking and alcohol tracking app.',
            impressum: 'Legal disclosure and contact information for Relimie.',
            whats_new: "What's new in Relimie v2.3.1 — Mr. Cork on the new app icon, redesigned Trends, Habits & Diary cards, and updated data for 35 countries.",
            videos: 'Video guides for Relimie — tutorials on setting your baseline, logging drinks, and using the Cravings Breaker.',
            support: 'Get support for Relimie. Contact us for help with the mindful drinking tracker app.',
            votes: 'Vote on upcoming features for Relimie — help shape the future of the mindful drinking companion app.',
            privacy_web: 'Website privacy notice for relimie.com — no cookies, no tracking scripts, no personal data collected.',
            cooperation: 'Partner with Relimie. We collaborate with mindful-drinking creators and anyone recommending our app. Email partners@relimie.com.',
            story: 'The story behind Relimie: how one number, average daily alcohol in grams, grew into a mindful drinking app built by an indie developer.',
        },
        de: {
            index: 'Achtsam trinken & Alkohol reduzieren: kostenloses Trinktagebuch, Alkoholkalender, Trigger-, Kalorien- & Ausgaben-Tracking. Ohne Account.',
            guide: 'Alkoholkonsum kontrollieren Schritt für Schritt: Baseline einstellen, Getränke loggen, Alkohol-Tagebuch führen, Promille schätzen und Heißhunger stoppen.',
            faq: 'Häufige Fragen zu Alkohol-Tracking, Baseline, Dry January, achtsamem und sober-curious Trinken, Heißhunger-Stopper und Datenschutz.',
            cravings: 'Alkoholverlangen sofort stoppen: die 4-7-8-Atemtechnik als mentaler Reset. Kostenlos in Relimie, der App für achtsames Trinken.',
            privacy: 'Datenschutzerklärung für Relimie. Alle Daten bleiben auf deinem Gerät. Kein Cloud-Speicher, kein Tracking.',
            terms: 'Nutzungsbedingungen für Relimie — den achtsamen Trink-Begleiter und Alkohol-Tracker.',
            impressum: 'Impressum für Relimie — gesetzliche Pflichtangaben und Kontaktinformationen.',
            whats_new: 'Neu in Relimie v2.3.1 — Herr Korken auf dem neuen App-Icon, frische Karten in Trends, Gewohnheiten & Tagebuch und Daten für 35 Länder.',
            videos: 'Video-Anleitungen für Relimie — Tutorials zu Baseline, Getränken und Heißhunger-Stopper.',
            support: 'Support für Relimie — Kontakt und schnelle Hilfe bei Fragen rund um die achtsame Alkohol-Tracker-App.',
            votes: 'Stimme über neue Funktionen für Relimie ab — gestalte die Zukunft der App mit.',
            privacy_web: 'Website-Datenschutz für relimie.com — keine Cookies, kein Tracking.',
            cooperation: 'Kooperiere mit Relimie: Wir arbeiten mit Creatorn im Bereich Alkoholreduktion und Partnern zusammen. Kontakt: partners@relimie.com.',
            story: 'Die Geschichte hinter Relimie: wie aus einer einzigen Zahl, dem täglichen Alkohol-Durchschnitt in Gramm, eine achtsame Trink-App eines Indie-Entwicklers wurde.',
        },
        ru: {
            index: 'Трекер и дневник алкоголя без жёстких правил: бесплатный алкокалендарь, заметки о триггерах, подсчёт калорий и расходов. Без регистрации, аккаунта и облака.',
            guide: 'Как снизить употребление алкоголя: настрой ориентир, веди дневник напитков, оценивай промилле, отслеживай триггеры и справляйся с тягой.',
            faq: 'Частые вопросы об отслеживании алкоголя, ориентире, сухом январе, осознанном и трезвом подходе, борьбе с тягой и конфиденциальности.',
            cravings: 'Справиться с тягой к алкоголю прямо сейчас: дыхательная техника 4-7-8 как ментальный сброс. Бесплатно в Relimie.',
            privacy: 'Политика конфиденциальности Relimie. Все данные хранятся только на устройстве. Никаких облаков, никакого отслеживания.',
            terms: 'Условия использования Relimie — осознанного помощника для контроля употребления алкоголя.',
            impressum: 'Юридическая информация и контактные данные Relimie.',
            whats_new: 'Что нового в Relimie v2.3.1 — Господин Пробкин на новой иконке, обновлённые карточки в Тенденциях и Дневнике и данные для 35 стран.',
            videos: 'Видеогиды по Relimie — уроки по настройке базовой линии, ведению журнала и борьбе с тягой.',
            support: 'Поддержка Relimie — свяжись с нами по вопросам работы приложения.',
            votes: 'Голосуй за новые функции Relimie — помоги сформировать будущее приложения.',
            privacy_web: 'Политика конфиденциальности сайта relimie.com — без cookie, без трекинга, без аналитики.',
            cooperation: 'Сотрудничество с Relimie. Работаем с блогерами в теме снижения употребления алкоголя и со всеми, кто готов рекомендовать наше приложение. partners@relimie.com.',
            story: 'История Relimie: как одна цифра, средний дневной алкоголь в граммах, выросла в осознанное приложение, созданное инди-разработчиком.',
        }
    };
    return (desc[lang] && desc[lang][page]) || (desc['en'] && desc['en'][page]) || 'Relimie – Mindful drinking and alcohol tracking app.';
};

const getPageKeywords = (page, lang) => {
    const art = articles.find(a => a.slug === page);
    if (art && art.keywords) return art.keywords[lang] || art.keywords.en || '';
    if (page === 'index') {
        if (lang === 'de') return 'Alkohol-Tracker, Trinktagebuch, Alkoholkalender, Alkoholtagebuch, Trinktagebuch App, weniger trinken, Alkohol reduzieren, Referenzwert, Alkoholverlangen, Promille-Rechner';
        if (lang === 'ru') return 'трекер алкоголя, дневник алкоголя, алкокалендарь, календарь алкоголя, контроль алкоголя, дневник трезвости, триггеры алкоголя, калькулятор промилле';
        return 'alcohol tracker, drinking diary, drink diary, alcohol calendar, alcohol diary, mindful drinking app, reduce drinking, drinking triggers, alcohol cravings, promille calculator';
    }
    return '';
};

function getHreflangTags(pageName) {
    const base = 'https://relimie.com';
    return langs.map(l =>
        `    <link rel="alternate" hreflang="${l}" href="${base}/${l}/${pageName}.html">`
    ).join('\n') + `\n    <link rel="alternate" hreflang="x-default" href="${base}/en/${pageName}.html">`;
}

// Flatten a snippet of Markdown to the plain text schema.org expects in an answer.
function stripMd(text) {
    return text.trim()
        .replace(/\[(.*?)\]\(.*?\)/g, '$1')   // markdown links -> link text
        .replace(/\*\*(.*?)\*\*/g, '$1')       // bold
        .replace(/\*(.*?)\*/g, '$1')           // italic
        .replace(/^\s*[-*]\s+/gm, '')          // list bullets
        .replace(/\s*\n\s*/g, ' ')             // newlines -> space
        .replace(/\s{2,}/g, ' ')               // collapse spaces
        .trim();
}

// Parse an article's FAQ section into schema.org Question entries.
// Convention (see assets/docs/articles/*.md): the last "## " section of the article
// holds pairs of "**Question?**" on one line with the answer on the following line(s),
// separated by blank lines. Returns [] when the article has no such section.
function parseArticleFaq(slug, lang) {
    const filePath = path.join(root, 'assets', 'docs', 'articles', `${slug}_${lang}.md`);
    if (!fs.existsSync(filePath)) return [];
    const md = fs.readFileSync(filePath, 'utf8');
    // Everything from the last H2 to the closing "---" rule (or end of file).
    const sections = md.split(/^##\s+/m);
    const faqSection = sections[sections.length - 1].split(/^---\s*$/m)[0];
    return [...faqSection.matchAll(/^\*\*(.+?)\*\*\s*\n([\s\S]*?)(?=\n\s*\n|$)/gm)]
        .map(m => ({
            "@type": "Question",
            "name": stripMd(m[1]),
            "acceptedAnswer": { "@type": "Answer", "text": stripMd(m[2]) }
        }))
        .filter(q => q.name && q.acceptedAnswer.text);
}

function getSchemaOrg(lang, pageName, isIndex) {
    const orgSchema = `    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": "https://relimie.com/#organization",
      "name": "Relimie",
      "url": "https://relimie.com",
      "description": "Relimie builds mindful drinking and alcohol tracking apps that help people track alcohol consumption, identify emotional triggers, and build healthier habits.",
      "logo": {
        "@type": "ImageObject",
        "url": "https://relimie.com/icon.png",
        "width": 576,
        "height": 576
      },
      "sameAs": [
        "${IOS_URL}",
        "${ANDROID_URL}",
        "https://www.youtube.com/@RelimieApp"
      ]
    }
    </script>`;

    if (isIndex) {
        return orgSchema + `
    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": "https://relimie.com/#website",
      "url": "https://relimie.com",
      "name": "Relimie",
      "description": "Mindful drinking companion app for tracking alcohol consumption and habit reflection.",
      "publisher": { "@id": "https://relimie.com/#organization" },
      "inLanguage": ["en", "de", "ru"]
    }
    </script>
    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "MobileApplication",
      "@id": "https://relimie.com/#app",
      "name": "Relimie – Track Alcohol Limits",
      "description": "Relimie is a mindful drinking companion that helps you track alcohol consumption, set a personal baseline, identify emotional triggers, and build healthier drinking habits — without guilt or rigid rules.",
      "url": "https://relimie.com",
      "downloadUrl": ["${IOS_URL}", "${ANDROID_URL}"],
      "applicationCategory": "HealthApplication",
      "operatingSystem": "iOS, Android",
      "softwareVersion": "${APP_VERSION}",
      "keywords": "alcohol tracker, drinking diary, drink diary, alcohol diary, alcohol calendar, drink tracker, craving journal, drinking triggers, alcohol cravings, Trinktagebuch, Alkoholkalender, Alkoholtagebuch, Alkohol-Tracker, Alkoholverlangen, дневник алкоголя, трекер алкоголя, алкокалендарь, mindful drinking, moderate drinking, sober curious, dry january, reduce drinking, track alcohol units, alcohol calorie counter, cravings breaker, personal baseline, blood alcohol calculator, promille calculator, BAC calculator, Widmark formula",
      "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD", "url": "${IOS_URL}" },
      "author": { "@id": "https://relimie.com/#organization" },
      "publisher": { "@id": "https://relimie.com/#organization" },
      "inLanguage": ["en", "de", "ru"],
      "featureList": [
        "Free drinking diary and alcohol calendar (pure alcohol in grams)",
        "Personal baseline drinking tracker",
        "Craving journal with trigger and consequence tags",
        "Drinks logging with AI-powered catalog",
        "Analytics Hub with habits overview and PDF/JSON data export",
        "Blood alcohol (promille) estimate using the Widmark formula",
        "Cravings Breaker 4-7-8 breathing exercise",
        "Personal challenges that build your own town"
      ]
    }
    </script>`;
    }

    // Article hub — Blog collection + breadcrumb
    if (pageName === ARTICLE_HUB_SLUG) {
        const hubUrl = `https://relimie.com/${lang}/${ARTICLE_HUB_SLUG}.html`;
        const hubCrumb = {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
                { "@type": "ListItem", "position": 1, "name": "Relimie", "item": `https://relimie.com/${lang}/` },
                { "@type": "ListItem", "position": 2, "name": hubMeta.crumb[lang] || hubMeta.crumb.en, "item": hubUrl }
            ]
        };
        const blog = {
            "@context": "https://schema.org",
            "@type": "Blog",
            "@id": `${hubUrl}#blog`,
            "name": (hubMeta.title[lang] || hubMeta.title.en).replace(/^Relimie\s*[–-]\s*/, ''),
            "description": hubMeta.description[lang] || hubMeta.description.en,
            "url": hubUrl,
            "publisher": { "@id": "https://relimie.com/#organization" },
            "inLanguage": lang,
            "blogPost": articles.map(a => ({
                "@type": "BlogPosting",
                "headline": (a.title[lang] || a.title.en).replace(/^Relimie\s*[–-]\s*/, ''),
                "url": `https://relimie.com/${lang}/${a.slug}.html`,
                "datePublished": a.published,
                "dateModified": a.modified
            }))
        };
        return orgSchema
            + `\n    <script type="application/ld+json">\n${JSON.stringify(hubCrumb, null, 4)}\n    </script>`
            + `\n    <script type="application/ld+json">\n${JSON.stringify(blog, null, 4)}\n    </script>`;
    }

    // Individual article — BlogPosting + 3-level breadcrumb
    const articleEntry = articles.find(a => a.slug === pageName);
    if (articleEntry) {
        const url = `https://relimie.com/${lang}/${pageName}.html`;
        const artCrumb = {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
                { "@type": "ListItem", "position": 1, "name": "Relimie", "item": `https://relimie.com/${lang}/` },
                { "@type": "ListItem", "position": 2, "name": hubMeta.crumb[lang] || hubMeta.crumb.en, "item": `https://relimie.com/${lang}/${ARTICLE_HUB_SLUG}.html` },
                { "@type": "ListItem", "position": 3, "name": (articleEntry.title[lang] || articleEntry.title.en).replace(/^Relimie\s*[–-]\s*/, ''), "item": url }
            ]
        };
        const post = {
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            "@id": `${url}#article`,
            "headline": (articleEntry.title[lang] || articleEntry.title.en).replace(/^Relimie\s*[–-]\s*/, ''),
            "description": articleEntry.description[lang] || articleEntry.description.en,
            "url": url,
            "image": { "@type": "ImageObject", "url": "https://relimie.com/icon.png", "width": 576, "height": 576 },
            "author": { "@id": "https://relimie.com/#organization" },
            "publisher": { "@id": "https://relimie.com/#organization" },
            "datePublished": articleEntry.published,
            "dateModified": articleEntry.modified,
            "mainEntityOfPage": { "@type": "WebPage", "@id": url },
            "isPartOf": { "@type": "Blog", "@id": `https://relimie.com/${lang}/${ARTICLE_HUB_SLUG}.html#blog` },
            "about": { "@id": "https://relimie.com/#app" },
            "inLanguage": lang
        };
        if (articleEntry.keywords && (articleEntry.keywords[lang] || articleEntry.keywords.en)) {
            post.keywords = articleEntry.keywords[lang] || articleEntry.keywords.en;
        }
        let out = orgSchema
            + `\n    <script type="application/ld+json">\n${JSON.stringify(artCrumb, null, 4)}\n    </script>`
            + `\n    <script type="application/ld+json">\n${JSON.stringify(post, null, 4)}\n    </script>`;
        // Opt-in (registry flag `faq: true`): expose the article's own FAQ section as FAQPage.
        if (articleEntry.faq) {
            const questions = parseArticleFaq(pageName, lang);
            if (questions.length > 0) {
                const faqSchema = {
                    "@context": "https://schema.org",
                    "@type": "FAQPage",
                    "@id": `${url}#faq`,
                    "isPartOf": { "@id": `${url}#article` },
                    "inLanguage": lang,
                    "mainEntity": questions
                };
                out += `\n    <script type="application/ld+json">\n${JSON.stringify(faqSchema, null, 4)}\n    </script>`;
            } else {
                console.warn(`Warning: faq:true set for "${pageName}" (${lang}) but no questions were parsed.`);
            }
        }
        return out;
    }

    if (pageName === 'faq') {
        const faqPath = path.join(root, 'assets', 'docs', `faq_${lang}.md`);
        if (fs.existsSync(faqPath)) {
            const faqMd = fs.readFileSync(faqPath, 'utf8');
            const matches = [...faqMd.matchAll(/### (.*?)\n(.*?)(?=\n###|$)/gs)];
            if (matches.length > 0) {
                const faqSchema = {
                    "@context": "https://schema.org",
                    "@type": "FAQPage",
                    "mainEntity": matches.map(m => ({
                        "@type": "Question",
                        "name": m[1].trim(),
                        "acceptedAnswer": { "@type": "Answer", "text": stripMd(m[2]) }
                    }))
                };
                return orgSchema + `\n    <script type="application/ld+json">\n${JSON.stringify(faqSchema, null, 4)}\n    </script>`;
            }
        }
    }

    const breadcrumb = `
    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Relimie", "item": "https://relimie.com/${lang}/" },
        { "@type": "ListItem", "position": 2, "name": "${getPageTitle(pageName)}", "item": "https://relimie.com/${lang}/${pageName}.html" }
      ]
    }
    </script>`;

    // Article-type schema for editorial pages (E-E-A-T / AI-citation signal).
    // Author is the Organization (the founder stays anonymous).
    let articleSchema = '';
    const articleType = pageName === 'story' ? 'Article' : (pageName === 'guide' ? 'TechArticle' : null);
    if (articleType) {
        const article = {
            "@context": "https://schema.org",
            "@type": articleType,
            "@id": `https://relimie.com/${lang}/${pageName}.html#article`,
            "headline": getPageTitleFull(pageName, lang).replace(/^Relimie\s*[–-]\s*/, ''),
            "description": getPageDescription(pageName, lang),
            "url": `https://relimie.com/${lang}/${pageName}.html`,
            "image": { "@type": "ImageObject", "url": "https://relimie.com/icon.png", "width": 576, "height": 576 },
            "author": { "@id": "https://relimie.com/#organization" },
            "publisher": { "@id": "https://relimie.com/#organization" },
            "datePublished": "2026-04-14",
            "dateModified": "2026-11-12",
            "mainEntityOfPage": { "@type": "WebPage", "@id": `https://relimie.com/${lang}/${pageName}.html` },
            "about": { "@id": "https://relimie.com/#app" },
            "inLanguage": lang
        };
        articleSchema = `\n    <script type="application/ld+json">\n${JSON.stringify(article, null, 4)}\n    </script>`;
    }

    // VideoObject (ItemList) schema for the video guides page — parsed from videos_<lang>.md
    // so the schema always matches the rendered list. Each entry is "### Title\nDescription\n[link](url)".
    let videoSchema = '';
    if (pageName === 'videos') {
        const vidPath = path.join(root, 'assets', 'docs', `videos_${lang}.md`);
        if (fs.existsSync(vidPath)) {
            const md = fs.readFileSync(vidPath, 'utf8');
            const items = [...md.matchAll(/###\s+(.+)\n([^\n]+)\n\[[^\]]*\]\((https?:\/\/[^\s)]+)\)/g)];
            if (items.length > 0) {
                const videos = items.map((m, i) => {
                    const url = m[3].trim();
                    const idMatch = url.match(/shorts\/([A-Za-z0-9_-]+)|v=([A-Za-z0-9_-]+)|youtu\.be\/([A-Za-z0-9_-]+)/);
                    const vid = idMatch ? (idMatch[1] || idMatch[2] || idMatch[3]) : '';
                    return {
                        "@type": "ListItem",
                        "position": i + 1,
                        "item": {
                            "@type": "VideoObject",
                            "name": m[1].trim(),
                            "description": m[2].trim(),
                            "thumbnailUrl": vid ? `https://i.ytimg.com/vi/${vid}/hqdefault.jpg` : undefined,
                            "uploadDate": "2026-04-14",
                            "contentUrl": url,
                            "embedUrl": vid ? `https://www.youtube.com/embed/${vid}` : url,
                            "publisher": { "@id": "https://relimie.com/#organization" },
                            "inLanguage": lang
                        }
                    };
                });
                const itemList = {
                    "@context": "https://schema.org",
                    "@type": "ItemList",
                    "itemListElement": videos
                };
                videoSchema = `\n    <script type="application/ld+json">\n${JSON.stringify(itemList, null, 4)}\n    </script>`;
            }
        }
    }

    return orgSchema + breadcrumb + articleSchema + videoSchema;
}

// Read all image files from a section subfolder
function getSectionImages(sectionNum) {
    const dir = path.join(root, 'assets', 'images', `section${sectionNum}`);
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir).filter(f => /^screen\d+\.webp$/i.test(f)).sort((a, b) => {
        const numA = parseInt(a.match(/\d+/)[0]);
        const numB = parseInt(b.match(/\d+/)[0]);
        return numA - numB;
    });
}

const sectionAltTexts = {
    1: ['Relimie alcohol tracker Orb showing the Personal Baseline', 'Relimie home screen for mindful drinking and baseline tracking', 'Relimie drink logging interface for tracking alcohol intake', 'Relimie baseline settings for moderate drinking goals'],
    2: ['Relimie alcohol diary with emotional trigger tags', 'Relimie morning after-effects and sober-day check-in'],
    3: ['Relimie drink logging screen tracking alcohol units, calories and spending', 'Relimie AI drink search for the alcohol tracker', 'Relimie daily spending and calorie summary', 'Relimie custom drink catalog'],
    4: ['Relimie analytics hub with drinking habits overview', 'Relimie drinking trends, patterns and consumption chart'],
    5: ['Relimie Cravings Breaker 4-7-8 breathing exercise to stop alcohol cravings']
};

// Build carousel HTML for a given section folder and path prefix.
// Carousels now sit below the hero + value grid, so every slide is lazy-loaded
// (the animated Orb in the hero is the LCP element and is preloaded instead).
function buildCarousel(sectionNum) {
    const alts = sectionAltTexts[sectionNum] || [];
    const imgs = getSectionImages(sectionNum);
    if (imgs.length === 0) return '<p style="color:var(--text-secondary);text-align:center">Screenshots coming soon</p>';
    return imgs.map((img, i) => {
        const alt = alts[i] || `Relimie app screenshot – section ${sectionNum}`;
        return `<img src="../assets/images/section${sectionNum}/${img}" alt="${alt}" class="carousel-slide${i === 0 ? ' active' : ''}" loading="lazy">`;
    }).join('\n                ');
}

// Inline SVG icons for the home value grid, one per card (in markdown order).
// stroke="currentColor" so CSS tints them teal. Order: promille gauge,
// calorie flame, recovery pulse, companion compass, baseline/control, diary,
// cravings breath, analytics, challenges trophy.
const HIGHLIGHT_ICONS = [
    '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15l3.5-3.5"/><path d="M20.3 18a9 9 0 1 0-16.6 0"/><path d="M4 18h16"/><circle cx="12" cy="15" r="1.5"/></svg>',
    '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22c4 0 7-3 7-7 0-3-2-5.5-3.5-7.5-.4 1.5-1.4 2.5-2.5 2.5 1-3.5-.5-7-3-8.5 0 3.5-2.5 5.5-4 8-1 1.7-1 3.5-1 5.5 0 4 3 7 7 7z"/></svg>',
    '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l2.5-6 4 12 2.5-6H21"/></svg>',
    '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2.2 4.8-4.8 2.2 2.2-4.8z"/></svg>',
    '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg>',
    '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4h11a1 1 0 0 1 1 1v15H7a2 2 0 0 1-2-2V6a2 2 0 0 1 1-1.7"/><path d="M9 9h6M9 13h4"/></svg>',
    '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h9a2.5 2.5 0 1 0-2.5-2.5"/><path d="M3 12h13a2.5 2.5 0 1 1-2.5 2.5"/><path d="M3 16h7a2 2 0 1 1-2 2"/></svg>',
    '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><rect x="5" y="11" width="3" height="7" rx="1"/><rect x="10.5" y="6" width="3" height="12" rx="1"/><rect x="16" y="13" width="3" height="5" rx="1"/></svg>',
    '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8"/><path d="M12 17v4"/><path d="M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M7 6H4v2a3 3 0 0 0 3 3"/><path d="M17 6h3v2a3 3 0 0 1-3 3"/></svg>',
];

// Target for each value card (matches HIGHLIGHT_ICONS / markdown order):
// promille calculator -> calorie calculator -> recovery timeline -> logging -> baseline -> diary -> cravings -> analytics -> challenges article.
// Entries may be a string or a per-language map { en, de, ru }.
const HIGHLIGHT_LINKS = [
    'promille-calculator.html',
    'calories-in-alcohol.html',
    'alcohol-recovery-timeline.html',
    '#ls-logging',
    '#ls-hero',
    '#ls-diary',
    '#ls-cravings',
    '#ls-analytics',
    'challenges-small-steps.html',
];

// Build the home value grid from assets/docs/landing_highlights_<lang>.md.
// Each card is a "### Title" heading followed by a one-sentence paragraph.
function buildHighlightGrid(lang) {
    const filePath = path.join(root, 'assets', 'docs', `landing_highlights_${lang}.md`);
    if (!fs.existsSync(filePath)) return '';
    const raw = fs.readFileSync(filePath, 'utf8');
    const blocks = raw.split(/^###\s+/m).map(s => s.trim()).filter(Boolean);
    return blocks.map((block, i) => {
        const nl = block.indexOf('\n');
        const title = (nl === -1 ? block : block.slice(0, nl)).trim();
        const body = (nl === -1 ? '' : block.slice(nl + 1)).trim();
        const icon = HIGHLIGHT_ICONS[i] || '';
        const rawLink = HIGHLIGHT_LINKS[i] || '#';
        const link = typeof rawLink === 'object' ? (rawLink[lang] || rawLink.en || '#') : rawLink;
        const cardClass = i < 3 ? 'value-card value-card--tool' : 'value-card';
        return `<a class="${cardClass}" href="${link}">
                    <span class="value-icon" aria-hidden="true">${icon}</span>
                    <h3>${marked.parseInline(title)}</h3>
                    <p>${marked.parseInline(body)}</p>
                </a>`;
    }).join('\n                ');
}

// Build the article hub body (intro + a linked list of every article).
// Rendered inside the standard .page-card .markdown-body, so no extra CSS is needed.
function buildArticleHub(lang) {
    const intro = marked.parse(hubMeta.intro[lang] || hubMeta.intro.en);
    const items = articles.map(a => {
        const t = (a.title[lang] || a.title.en).replace(/^Relimie\s*[–-]\s*/, '');
        const d = a.description[lang] || a.description.en;
        return `<h2><a href="${a.slug}.html">${t}</a></h2>\n<p>${d}</p>`;
    }).join('\n');
    return intro + items;
}

// ── Blood-alcohol calculator widget ──────────────────────────────────────────
// Injected into article markdown wherever the token [[BAC_CALCULATOR]] appears.
// Static labels are baked per language here (same approach as buildHighlightGrid),
// so translations.js needs no entry; the handful of strings the script builds at
// runtime ride along as data-* attributes on the container.
//
// The maths lives in initBacCalculator() in assets/js/script.js and mirrors the app's
// services/bac.ts exactly: c = A / (m x r), r = 0.7/0.6/0.65, 0.15 permille per hour,
// durations rounded UP to the next 5 minutes, no absorption correction. Keep the two
// in sync — a visitor comparing the page against the app must see identical numbers.
const BAC_CALC_STRINGS = {
    en: {
        title: 'Estimate your blood alcohol',
        lead: 'Enter what you drank in grams of pure alcohol. The table below converts common drinks.',
        grams: 'Pure alcohol (g)', weight: 'Body weight (kg)', gender: 'Gender',
        male: 'Male', female: 'Female', other: 'Other / not specified',
        hours: 'Hours since your last drink',
        current: 'Estimated now', peak: 'Peak', marker: 'Below 0.5 ‰ after', zero: 'Fully cleared after',
        belowStart: 'Below from the start',
        note: 'An estimate from the Widmark formula, not a measurement. Your real level can be considerably higher. Never use this to decide whether you are fit to drive.',
        unitH: 'h', unitMin: 'min',
    },
    de: {
        title: 'Schätze deinen Blutalkohol',
        lead: 'Trag ein, was du getrunken hast, in Gramm reinen Alkohols. Die Tabelle unten rechnet gängige Getränke um.',
        grams: 'Reiner Alkohol (g)', weight: 'Körpergewicht (kg)', gender: 'Geschlecht',
        male: 'Männlich', female: 'Weiblich', other: 'Divers / keine Angabe',
        hours: 'Stunden seit dem letzten Drink',
        current: 'Aktuell geschätzt', peak: 'Spitzenwert', marker: 'Unter 0,5 ‰ nach', zero: 'Vollständig abgebaut nach',
        belowStart: 'Von Anfang an darunter',
        note: 'Eine Schätzung nach der Widmark-Formel, keine Messung. Dein echter Wert kann deutlich höher liegen. Nutze das niemals, um zu entscheiden, ob du fahren kannst.',
        unitH: 'Std.', unitMin: 'Min.',
    },
    ru: {
        title: 'Оцени алкоголь в крови',
        lead: 'Укажи выпитое в граммах чистого алкоголя. Таблица ниже переводит привычные напитки в граммы.',
        grams: 'Чистый алкоголь (г)', weight: 'Вес тела (кг)', gender: 'Пол',
        male: 'Мужской', female: 'Женский', other: 'Другое / не указан',
        hours: 'Часов с последнего напитка',
        current: 'Оценка сейчас', peak: 'Пик', marker: 'Ниже 0,5 ‰ через', zero: 'Полностью выведется через',
        belowStart: 'Ниже с самого начала',
        note: 'Это оценка по формуле Видмарка, а не измерение. Реальное значение может быть заметно выше. Никогда не решай по нему, можно ли садиться за руль.',
        unitH: 'ч', unitMin: 'мин',
    },
};

function buildBacCalculator(lang) {
    const t = BAC_CALC_STRINGS[lang] || BAC_CALC_STRINGS.en;
    return `<div class="bac-calc" data-locale="${lang}" data-unit-h="${t.unitH}" data-unit-min="${t.unitMin}" data-below-start="${t.belowStart}">
    <h2 class="bac-calc-title">${t.title}</h2>
    <p class="bac-calc-lead">${t.lead}</p>
    <div class="bac-calc-grid">
        <div class="bac-field">
            <label for="bac-grams">${t.grams}</label>
            <input type="number" id="bac-grams" value="60" min="0" max="1000" step="1" inputmode="decimal">
        </div>
        <div class="bac-field">
            <label for="bac-weight">${t.weight}</label>
            <input type="number" id="bac-weight" value="80" min="40" max="150" step="1" inputmode="numeric">
        </div>
        <div class="bac-field">
            <label for="bac-gender">${t.gender}</label>
            <select id="bac-gender">
                <option value="male">${t.male}</option>
                <option value="female">${t.female}</option>
                <option value="other">${t.other}</option>
            </select>
        </div>
        <div class="bac-field bac-field-wide">
            <label for="bac-hours">${t.hours} <output id="bac-hours-out" for="bac-hours">0</output></label>
            <input type="range" id="bac-hours" value="0" min="0" max="24" step="0.5">
        </div>
    </div>
    <div class="bac-calc-results">
        <div class="bac-headline">
            <span class="bac-headline-label">${t.current}</span>
            <span class="bac-headline-value" id="bac-current">–</span>
        </div>
        <dl class="bac-rows">
            <div class="bac-row"><dt>${t.peak}</dt><dd id="bac-peak">–</dd></div>
            <div class="bac-row"><dt>${t.marker}</dt><dd id="bac-marker">–</dd></div>
            <div class="bac-row"><dt>${t.zero}</dt><dd id="bac-zero">–</dd></div>
        </dl>
    </div>
    <p class="bac-calc-note">${t.note}</p>
</div>`;
}

// ── Alcohol calorie calculator widget ────────────────────────────────────────
// Injected into article markdown wherever the token [[CALORIE_CALCULATOR]] appears.
// Drink parameters live on each <option> as data-* attributes so script.js has no
// duplicated table; static labels are baked per language here (same pattern as BAC).
const CAL_CALC_DRINKS = [
    { id: 'beer_lager',    kcal100: 43,  abv: 5.0,  defaultMl: 500, maxMl: 1500, stepMl: 10, presets: '100,330,500,1000',
      label: { en: 'Beer (lager / pilsner, 5%)',      de: 'Bier (Pils / Lager, 5 %)',         ru: 'Пиво (лагер / пилснер, 5 %)' } },
    { id: 'beer_wheat',    kcal100: 48,  abv: 5.4,  defaultMl: 500, maxMl: 1500, stepMl: 10, presets: '100,330,500,1000',
      label: { en: 'Wheat beer (5.4%)',               de: 'Weizenbier (5,4 %)',               ru: 'Пшеничное пиво (5,4 %)' } },
    { id: 'beer_light',    kcal100: 30,  abv: 3.5,  defaultMl: 330, maxMl: 1500, stepMl: 10, presets: '100,330,500,1000',
      label: { en: 'Light beer (3.5%)',               de: 'Leichtbier (3,5 %)',               ru: 'Лёгкое пиво (3,5 %)' } },
    { id: 'white_wine',    kcal100: 72,  abv: 12.0, defaultMl: 175, maxMl: 1000, stepMl: 5,  presets: '100,175,250,750',
      label: { en: 'Dry white wine (12%)',            de: 'Trockener Weißwein (12 %)',        ru: 'Сухое белое вино (12 %)' } },
    { id: 'red_wine',      kcal100: 82,  abv: 13.0, defaultMl: 175, maxMl: 1000, stepMl: 5,  presets: '100,175,250,750',
      label: { en: 'Red wine (13%)',                  de: 'Rotwein (13 %)',                   ru: 'Красное вино (13 %)' } },
    { id: 'rose_wine',     kcal100: 75,  abv: 12.0, defaultMl: 175, maxMl: 1000, stepMl: 5,  presets: '100,175,250,750',
      label: { en: 'Rosé wine (12%)',                 de: 'Roséwein (12 %)',                  ru: 'Розовое вино (12 %)' } },
    { id: 'prosecco',      kcal100: 72,  abv: 11.5, defaultMl: 125, maxMl: 1000, stepMl: 5,  presets: '100,125,200,750',
      label: { en: 'Prosecco / Champagne (11.5%)',    de: 'Sekt / Prosecco / Champagner (11,5 %)', ru: 'Просекко / игристое / шампанское (11,5 %)' } },
    { id: 'vodka',         kcal100: 222, abv: 40.0, defaultMl: 40,  maxMl: 700,  stepMl: 5,  presets: '20,40,100,700',
      label: { en: 'Vodka (40%)',                     de: 'Wodka (40 %)',                     ru: 'Водка (40 %)' } },
    { id: 'gin',           kcal100: 222, abv: 40.0, defaultMl: 40,  maxMl: 700,  stepMl: 5,  presets: '20,40,100,700',
      label: { en: 'Gin (40%)',                       de: 'Gin (40 %)',                       ru: 'Джин (40 %)' } },
    { id: 'whisky',        kcal100: 225, abv: 40.0, defaultMl: 40,  maxMl: 700,  stepMl: 5,  presets: '20,40,100,700',
      label: { en: 'Whisky / Whiskey (40%)',          de: 'Whisky / Whiskey (40 %)',          ru: 'Виски (40 %)' } },
    { id: 'rum',           kcal100: 225, abv: 40.0, defaultMl: 40,  maxMl: 700,  stepMl: 5,  presets: '20,40,100,700',
      label: { en: 'Rum (40%)',                       de: 'Rum (40 %)',                       ru: 'Ром (40 %)' } },
    { id: 'gin_tonic',     kcal100: 62,  abv: 8.0,  defaultMl: 200, maxMl: 1000, stepMl: 10, presets: '100,200,300,500',
      label: { en: 'Gin & Tonic (regular tonic)',     de: 'Gin Tonic (normales Tonic)',       ru: 'Джин-тоник (обычный тоник)' } },
    { id: 'aperol_spritz', kcal100: 78,  abv: 8.0,  defaultMl: 200, maxMl: 1000, stepMl: 10, presets: '100,200,300,500',
      label: { en: 'Aperol Spritz (~8%)',             de: 'Aperol Spritz (ca. 8 %)',          ru: 'Апероль Шприц (~8 %)' } },
    { id: 'cocktail',      kcal100: 145, abv: 12.0, defaultMl: 200, maxMl: 1000, stepMl: 10, presets: '100,200,300,500',
      label: { en: 'Margarita / mixed cocktail',      de: 'Margarita / Mix-Cocktail',         ru: 'Маргарита / коктейль' } },
    { id: 'cream_liqueur', kcal100: 327, abv: 17.0, defaultMl: 50,  maxMl: 700,  stepMl: 5,  presets: '20,50,100,700',
      label: { en: 'Cream liqueur (17%)',             de: 'Sahnelikör (17 %)',                ru: 'Сливочный ликёр (17 %)' } },
];

const CAL_CALC_STRINGS = {
    en: {
        title: 'Alcohol calorie calculator',
        lead: 'Pick a drink and slide to your amount in ml or US fl oz. Quick presets cover a glass, a 100 ml reference and a full bottle.',
        drink: 'Drink',
        unit: 'Unit',
        amount: 'Amount',
        totalLabel: 'Estimated calories',
        perUnit100: 'Per 100 ml',
        perUnitOz: 'Per fl oz',
        pureAlcohol: 'Pure alcohol',
        unitKcal: 'kcal',
        unitMl: 'ml',
        unitOz: 'fl oz',
        unitG: 'g',
        bottle: 'Bottle',
        note: 'Approximate values based on typical ABV and residual sugar. Sweet wines, craft beers and sugary mixers can be noticeably higher.',
    },
    de: {
        title: 'Alkohol-Kalorien-Rechner',
        lead: 'Wähl ein Getränk und stell die Menge per Schieberegler in ml oder fl oz ein. Mit den Schnell-Buttons springst du direkt zu 100 ml, Glas oder ganzer Flasche.',
        drink: 'Getränk',
        unit: 'Einheit',
        amount: 'Menge',
        totalLabel: 'Geschätzte Kalorien',
        perUnit100: 'Pro 100 ml',
        perUnitOz: 'Pro fl oz',
        pureAlcohol: 'Reiner Alkohol',
        unitKcal: 'kcal',
        unitMl: 'ml',
        unitOz: 'fl oz',
        unitG: 'g',
        bottle: 'Flasche',
        note: 'Näherungswerte auf Basis typischer Alkoholgehalte und Restzucker. Liebliche Weine, Craft-Biere und süße Filler können deutlich höher liegen.',
    },
    ru: {
        title: 'Калькулятор калорий в алкоголе',
        lead: 'Выбери напиток и задай объём ползунком в мл или жидких унциях (fl oz). Быстрые кнопки помогают сразу выбрать 100 мл, бокал или целую бутылку.',
        drink: 'Напиток',
        unit: 'Единицы',
        amount: 'Объём',
        totalLabel: 'Примерно калорий',
        perUnit100: 'На 100 мл',
        perUnitOz: 'На fl oz',
        pureAlcohol: 'Чистый алкоголь',
        unitKcal: 'ккал',
        unitMl: 'мл',
        unitOz: 'fl oz',
        unitG: 'г',
        bottle: 'Бутылка',
        note: 'Приблизительные значения по типичной крепости и остаточному сахару. Сладкие вина, крафтовое пиво и сладкие миксеры могут быть заметно калорийнее.',
    },
};

function buildCalorieCalculator(lang) {
    const t = CAL_CALC_STRINGS[lang] || CAL_CALC_STRINGS.en;
    const options = CAL_CALC_DRINKS.map(d =>
        `                <option value="${d.id}" data-kcal100="${d.kcal100}" data-abv="${d.abv}" data-default-ml="${d.defaultMl}" data-max-ml="${d.maxMl}" data-step-ml="${d.stepMl}" data-presets="${d.presets}">${d.label[lang] || d.label.en}</option>`
    ).join('\n');

    return `<div class="bac-calc cal-calc" data-locale="${lang}" data-unit-kcal="${t.unitKcal}" data-unit-ml="${t.unitMl}" data-unit-oz="${t.unitOz}" data-unit-g="${t.unitG}" data-per-100="${t.perUnit100}" data-per-oz="${t.perUnitOz}" data-bottle="${t.bottle}">
    <h2 class="bac-calc-title">${t.title}</h2>
    <p class="bac-calc-lead">${t.lead}</p>
    <div class="cal-calc-grid">
        <div class="bac-field">
            <label for="cal-drink">${t.drink}</label>
            <select id="cal-drink">
${options}
            </select>
        </div>
        <div class="bac-field cal-unit-field">
            <label>${t.unit}</label>
            <div class="cal-unit-toggle" role="group" aria-label="${t.unit}">
                <button type="button" class="cal-unit-btn active" data-unit="ml" aria-pressed="true">${t.unitMl}</button>
                <button type="button" class="cal-unit-btn" data-unit="oz" aria-pressed="false">${t.unitOz}</button>
            </div>
        </div>
        <div class="bac-field bac-field-wide">
            <label for="cal-amount">${t.amount} <output id="cal-amount-out" for="cal-amount">500 ${t.unitMl}</output></label>
            <input type="range" id="cal-amount" value="500" min="0" max="1500" step="10">
            <div class="cal-presets" id="cal-presets"></div>
        </div>
    </div>
    <div class="bac-calc-results">
        <div class="bac-headline">
            <span class="bac-headline-label">${t.totalLabel}</span>
            <span class="bac-headline-value" id="cal-total">–</span>
        </div>
        <dl class="bac-rows">
            <div class="bac-row"><dt id="cal-per-label">${t.perUnit100}</dt><dd id="cal-per-val">–</dd></div>
            <div class="bac-row"><dt>${t.pureAlcohol}</dt><dd id="cal-grams">–</dd></div>
        </dl>
    </div>
    <p class="bac-calc-note">${t.note}</p>
</div>`;
}

// ── Recovery timeline slider widget ──────────────────────────────────────────
// Injected into article markdown wherever the token [[REGEN_TIMELINE]] appears.
// 9-stage fine-grained scale (Days 1..30 day-by-day on the slider, then Months 2..12).
const REGEN_STAGES = {
    en: [
        { day: 1,   chip: 'Day 1',    title: 'Alcohol cleared',          desc: 'Alcohol leaves your bloodstream; hydration and blood sugar begin stabilizing as your liver stops prioritizing ethanol.' },
        { day: 2,   chip: 'Days 2–3', title: 'Adjustment hump',          desc: 'For regular drinkers, the nervous system briefly rebounds: sleep can feel lighter and cravings may peak before easing.' },
        { day: 4,   chip: 'Week 1',   title: 'Sleep and energy return',  desc: 'Natural REM and deep sleep cycles recover; mornings feel clearer and daytime energy starts rising.' },
        { day: 8,   chip: 'Week 2',   title: 'Digestion, skin & focus',  desc: 'Stomach irritation and reflux settle, skin looks fresher and less puffy, and mental fog lifts.' },
        { day: 15,  chip: 'Week 3',   title: 'Blood pressure & energy',  desc: 'Empty alcohol calories drop off, blood pressure begins easing, and physical endurance improves.' },
        { day: 30,  chip: '30 Days',  title: 'Metabolic & liver reset',  desc: 'Measurable improvements in insulin resistance, blood pressure, liver markers and weight — plus a clear view of your habits.' },
        { day: 60,  chip: '3 Months', title: 'Steady mood & sleep',      desc: 'Sleep normalizes consistently, and mood swings or low-grade anxiety linked to regular drinking level out.' },
        { day: 120, chip: '6 Months', title: 'Systems stronger',         desc: 'Liver, heart and immune system keep strengthening, and recovery from physical effort feels easier.' },
        { day: 365, chip: '1 Year',   title: 'Long-term milestone',      desc: 'Long-term risk of cardiovascular disease, chronic liver disease and several alcohol-related cancers drops meaningfully.' },
    ],
    de: [
        { day: 1,   chip: 'Tag 1',     title: 'Alkohol abgebaut',         desc: 'Der Alkohol verlässt das Blut; Flüssigkeitshaushalt und Blutzucker beginnen sich zu stabilisieren.' },
        { day: 2,   chip: 'Tag 2-3',   title: 'Umstellungsphase',         desc: 'Bei regelmäßigem Konsum dreht das Nervensystem kurz höher: Der Schlaf kann unruhiger sein und das Verlangen seinen Höhepunkt erreichen.' },
        { day: 4,   chip: '1. Woche',  title: 'Schlaf & Energie kehren zurück', desc: 'Tiefschlaf und REM-Phasen erholen sich; der Morgen fühlt sich klarer an und die Energie steigt.' },
        { day: 8,   chip: '2. Woche',  title: 'Magen, Haut & klarer Kopf', desc: 'Die Magenschleimhaut beruhigt sich, die Haut wirkt frischer und weniger geschwollen, der Kopf wird klarer.' },
        { day: 15,  chip: '3. Woche',  title: 'Blutdruck & neuer Schwung', desc: 'Flüssige Kalorien fallen weg, der Blutdruck beginnt zu sinken, Konzentration und Ausdauer verbessern sich.' },
        { day: 30,  chip: '30 Tage',   title: 'Stoffwechsel & Leber entlastet', desc: 'Messbare Verbesserungen bei Insulinsensitivität, Blutdruck, Leberwerten und Gewicht, plus ein klarer Blick auf deine Gewohnheiten.' },
        { day: 60,  chip: '3 Monate',  title: 'Stabile Stimmung & Schlaf', desc: 'Der Schlaf stabilisiert sich dauerhaft; Stimmungsschwankungen und innere Unruhe flachen ab.' },
        { day: 120, chip: '6 Monate',  title: 'Gestärktes System',        desc: 'Leber, Herz und Immunsystem arbeiten stabiler, und der Körper regeneriert sich schneller.' },
        { day: 365, chip: '1 Jahr',    title: 'Langfristiger Meilenstein', desc: 'Das langfristige Risiko für Herz-Kreislauf-Erkrankungen, Leberschäden und mehrere Krebsarten sinkt deutlich.' },
    ],
    ru: [
        { day: 1,   chip: 'День 1',    title: 'Алкоголь выведен',         desc: 'Спирт покидает кровь; водный баланс и уровень сахара начинают выравниваться.' },
        { day: 2,   chip: 'Дни 2–3',   title: 'Непростой переход',        desc: 'При регулярном употреблении нервная система на пару дней переходит в режим возбудимости: сон чутче, тяга может усилиться.' },
        { day: 4,   chip: '1-я неделя', title: 'Возвращается сон',        desc: 'Восстанавливаются фазы глубокого и быстрого сна; утро становится яснее, появляется больше энергии.' },
        { day: 8,   chip: '2-я неделя', title: 'Желудок, кожа и фокус',   desc: 'Успокаивается слизистая желудка, кожа выглядит свежее и менее отёчной, уходит ощущение «тумана в голове».' },
        { day: 15,  chip: '3-я неделя', title: 'Давление и тонус',        desc: 'Уходят лишние калории из напитков, начинает мягко снижаться давление, растут концентрация и выносливость.' },
        { day: 30,  chip: '30 дней',   title: 'Обновление обмена и печени', desc: 'Заметные сдвиги по анализам: ниже инсулинорезистентность и давление, спокойнее печёночные показатели, яснее привычки.' },
        { day: 60,  chip: '3 месяца',  title: 'Ровный сон и настроение',  desc: 'Сон становится стабильно глубоким, а перепады настроения и фоновая тревожность сглаживаются.' },
        { day: 120, chip: '6 месяцев', title: 'Крепче органы и иммунитет', desc: 'Печень, сердце и иммунная система продолжают укрепляться, организм быстрее восстанавливается после нагрузок.' },
        { day: 365, chip: '1 год',     title: 'Долгосрочный рубеж',       desc: 'Заметно снижается долгосрочный риск сердечно-сосудистых заболеваний, болезней печени и ряда видов рака.' },
    ],
};

const REGEN_WIDGET_STRINGS = {
    en: {
        title: 'Alcohol recovery timeline',
        lead: 'Slide day by day through the first month and onward to one year, or tap any milestone below.',
        daysLabel: 'Time alcohol-free',
        stageLabel: 'Phase',
        nextLabel: 'Next milestone',
        of: 'of',
        inPrefix: 'In',
        dayOne: 'day',
        dayOther: 'days',
        complete: 'All milestones reached — 1 year alcohol-free',
        note: 'General orientation based on public health guidance and clinical studies — not medical advice. Individual recovery varies.',
    },
    de: {
        title: 'Regenerations-Zeitleiste ohne Alkohol',
        lead: 'Schieb den Regler Tag für Tag durch den ersten Monat bis zu einem Jahr oder tippe direkt auf einen Meilenstein.',
        daysLabel: 'Zeit ohne Alkohol',
        stageLabel: 'Phase',
        nextLabel: 'Nächster Meilenstein',
        of: 'von',
        inPrefix: 'In',
        dayOne: 'Tag',
        dayOther: 'Tage',
        dayOtherDat: 'Tagen',
        complete: 'Alle Meilensteine erreicht: 1 Jahr ohne Alkohol',
        note: 'Allgemeine Orientierung auf Basis von Gesundheitsinformationen und Studien, keine medizinische Beratung. Die tatsächliche Erholung ist individuell.',
    },
    ru: {
        title: 'Шкала восстановления без алкоголя',
        lead: 'Двигай ползунок день за днём в первый месяц и дальше до года или выбери нужный этап кнопкой ниже.',
        daysLabel: 'Время без алкоголя',
        stageLabel: 'Этап',
        nextLabel: 'Следующий рубеж',
        of: 'из',
        inPrefix: 'Через',
        dayOne: 'день',
        dayFew: 'дня',
        dayMany: 'дней',
        complete: 'Все этапы пройдены — год без алкоголя',
        note: 'Общий ориентир по данным медицинских организаций и исследований, а не медицинская рекомендация. Реальное восстановление индивидуально.',
    },
};

function buildRegenTimeline(lang) {
    const t = REGEN_WIDGET_STRINGS[lang] || REGEN_WIDGET_STRINGS.en;
    const stages = REGEN_STAGES[lang] || REGEN_STAGES.en;
    const payload = JSON.stringify({
        lang,
        stages,
        labels: {
            stageLabel: t.stageLabel,
            of: t.of,
            dayOne: t.dayOne,
            dayOther: t.dayOther,
            dayFew: t.dayFew,
            dayMany: t.dayMany,
        },
    }).replace(/</g, '\\u003c');
    const stepDots = stages.map(() => '<span class="regen-step" aria-hidden="true"></span>').join('');

    return `<div class="bac-calc regen-calc" data-locale="${lang}">
    <script type="application/json" class="regen-data">${payload}</script>
    <h2 class="bac-calc-title">${t.title}</h2>
    <p class="bac-calc-lead">${t.lead}</p>
    <div class="bac-field bac-field-wide">
        <label for="regen-days">${t.daysLabel} <output id="regen-days-out" for="regen-days">7 ${t.dayOther || t.dayMany}</output></label>
        <input type="range" id="regen-days" value="6" min="0" max="40" step="1">
        <div class="cal-presets" id="regen-presets"></div>
    </div>
    <div class="regen-steps" id="regen-steps">${stepDots}</div>
    <div class="bac-calc-results">
        <div class="bac-headline">
            <span class="bac-headline-label" id="regen-stage">${t.stageLabel}</span>
            <span class="bac-headline-value" id="regen-title">–</span>
            <p class="regen-desc" id="regen-desc"></p>
        </div>
    </div>
    <p class="bac-calc-note">${t.note}</p>
</div>`;
}

// Ensure folders exist
langs.forEach(lang => {
    const dirPath = path.join(root, lang);
    if (!fs.existsSync(dirPath)) fs.mkdirSync(dirPath, { recursive: true });
});

// Official store badges, defined once and reused by the hero and every landing section.
const iosBadgeHtml = `<a href="${IOS_URL}" target="_blank" rel="noopener noreferrer">
                            <img alt="Download on the App Store" src="${IOS_BADGE}" class="store-badge" width="166" height="56" />
                        </a>`;

const androidBadgeHtml = `<a href="${ANDROID_URL}" target="_blank" rel="noopener noreferrer">
                            <img alt="Get it on Google Play" src="${GP_BADGE}" class="store-badge google" width="646" height="250" />
                        </a>`;

// Reusable store badge block used in every landing section
const storeBadgeHtml = `
                    <div class="store-section">
                        ${iosBadgeHtml}
                        ${androidBadgeHtml}
                    </div>`;

// "Back to top" link appended to each landing section's text column
const backToTopHtml = `<a href="#home-hero" class="back-to-top" data-i18n="backToTop">↑ Back to top</a>`;

// Compact end-of-article download strip (appended inside .page-card on every article).
const ARTICLE_CTA_STRINGS = {
    en: 'Track drinks, calories and promille privately on your phone — no account, no cloud.',
    de: 'Tracke Getränke, Kalorien und Promille privat auf deinem Smartphone — ohne Account, ohne Cloud.',
    ru: 'Учитывай напитки, калории и промилле приватно на телефоне — без аккаунта и облака.',
};

function buildArticleCta(lang) {
    const text = ARTICLE_CTA_STRINGS[lang] || ARTICLE_CTA_STRINGS.en;
    return `
            <div class="article-cta">
                <p class="article-cta-text">${text}</p>
                <div class="store-section">
                    ${iosBadgeHtml}
                    ${androidBadgeHtml}
                </div>
            </div>`;
}

function getTemplate(lang, pageName, isIndex, bodyContent) {
    const title = getPageTitleFull(pageName, lang);
    const description = getPageDescription(pageName, lang);
    const keywords = getPageKeywords(pageName, lang);
    const canonicalUrl = `https://relimie.com/${lang}/${pageName}.html`;
    const noIndexPages = ['privacy', 'impressum', 'terms', 'privacy_web'];
    const isNoIndex = noIndexPages.includes(pageName);
    const isArticle = articles.some(a => a.slug === pageName);

    const content = isIndex ? `
        <!-- Hero: text + download badges left, animated Orb right -->
        <header class="home-hero" id="home-hero">
            <div class="hero-text">
                <h1 class="hero-tagline" data-i18n="heroTagline">Enjoy Life. Keep Control.</h1>
                <p class="hero-lead" data-i18n="heroLead">Relimie is your companion for mindful, moderate and sober-curious drinking — an alcohol tracker and diary that helps you reduce drinking on your own terms.</p>
                ${storeBadgeHtml}
                <p class="hero-trust" data-i18n="heroTrust">For iPhone and Android. No account. No cloud. No ads. Your data stays on your device.</p>
                <a href="#value-grid" class="hero-scroll" aria-label="Scroll down">&#8595;</a>
            </div>
            <div class="hero-media">
                <div class="hero-orb">
                    <div class="hero-orb-inner">
                        <img src="../assets/images/mindful_orb.webp" alt="Relimie Orb — the mindful drinking baseline indicator" width="360" height="360" fetchpriority="high">
                    </div>
                </div>
            </div>
        </header>

        <!-- Value grid: the messages at a glance -->
        <section class="value-grid-section" id="value-grid">
            <div class="value-grid">
                ${buildHighlightGrid(lang)}
            </div>
        </section>

        <!-- Section 1: Baseline deep-dive -->
        <section class="landing-section" id="ls-hero">
            <div class="ls-card glass-card">
                <div class="ls-media">
                    ${storeBadgeHtml}
                    <div class="ls-carousel">
                        ${buildCarousel(1)}
                    </div>
                </div>
                <div class="ls-text">
                    <div class="markdown-body">
                        ${bodyContent.s1}
                    </div>
                    <a href="guide.html" class="glass-btn primary" data-i18n="readGuide">Read the User Guide</a>
                    ${backToTopHtml}
                </div>
            </div>
        </section>

        <!-- Section 2: Diary -->
        <section class="landing-section reveal-section" id="ls-diary">
            <div class="ls-card glass-card ls-reversed">
                <div class="ls-text">
                    <div class="markdown-body">
                        ${bodyContent.s2}
                    </div>
                    ${backToTopHtml}
                </div>
                <div class="ls-media">
                    ${storeBadgeHtml}
                    <div class="ls-carousel">
                        ${buildCarousel(2)}
                    </div>
                </div>
            </div>
        </section>

        <!-- Section 3: Drinks Logging -->
        <section class="landing-section reveal-section" id="ls-logging">
            <div class="ls-card glass-card">
                <div class="ls-media">
                    ${storeBadgeHtml}
                    <div class="ls-carousel">
                        ${buildCarousel(3)}
                    </div>
                </div>
                <div class="ls-text">
                    <div class="markdown-body">
                        ${bodyContent.s3}
                    </div>
                    ${backToTopHtml}
                </div>
            </div>
        </section>

        <!-- Section 4: Analytics -->
        <section class="landing-section reveal-section" id="ls-analytics">
            <div class="ls-card glass-card ls-reversed">
                <div class="ls-text">
                    <div class="markdown-body">
                        ${bodyContent.s4}
                    </div>
                    ${backToTopHtml}
                </div>
                <div class="ls-media">
                    ${storeBadgeHtml}
                    <div class="ls-carousel">
                        ${buildCarousel(4)}
                    </div>
                </div>
            </div>
        </section>

        <!-- Section 5: Cravings Breaker -->
        <section class="landing-section reveal-section" id="ls-cravings">
            <div class="ls-card glass-card">
                <div class="ls-media">
                    ${storeBadgeHtml}
                    <div class="ls-carousel">
                        ${buildCarousel(5)}
                    </div>
                </div>
                <div class="ls-text">
                    <div class="markdown-body">
                        ${bodyContent.s5}
                    </div>
                    ${backToTopHtml}
                </div>
            </div>
        </section>
    ` : `
        <div class="glass-card page-card">
            <article id="content" class="markdown-body">
                ${bodyContent}
            </article>${isArticle ? buildArticleCta(lang) : ''}
        </div>
    `;

    return `<!DOCTYPE html>
<html lang="${lang}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="theme-color" content="#0F172A">
    <title>${title}</title>
    <meta name="description" content="${description}">
${keywords ? `    <meta name="keywords" content="${keywords}">\n` : ''}    <link rel="canonical" href="${canonicalUrl}">
${isNoIndex ? '    <meta name="robots" content="noindex, nofollow">' : ''}
${getHreflangTags(pageName)}
    <meta property="og:type" content="${(pageName === 'story' || isArticle) ? 'article' : 'website'}">
    <meta property="og:site_name" content="Relimie">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
    <meta property="og:url" content="${canonicalUrl}">
    <meta property="og:image" content="https://relimie.com/apple-touch-icon.png">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${title}">
    <meta name="twitter:description" content="${description}">
    <meta name="twitter:image" content="https://relimie.com/apple-touch-icon.png">
    <link rel="icon" type="image/png" sizes="576x576" href="../icon.png">
    <link rel="icon" href="../favicon.ico" sizes="48x48">
    <link rel="apple-touch-icon" href="../apple-touch-icon.png">
    <link rel="alternate" type="text/plain" title="LLM Context" href="../llms.txt">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700;800;900&display=swap">
    <link rel="stylesheet" href="../assets/css/style.css?v=${ASSET_VERSION}">${isIndex ? `
    <link rel="preload" as="image" href="../assets/images/mindful_orb.webp">` : ''}
${getSchemaOrg(lang, pageName, isIndex)}
</head>
<body>
    <div class="glow-blob blob-1"></div>
    <div class="glow-blob blob-2"></div>

    <header class="glass-header">
        <div class="header-container">
            <div class="logo-container">
                <a href="index.html" class="logo-link">
                    <img src="../icon.png" alt="Relimie Icon" class="logo-img">
                    <span class="brand-name">Relimie</span>
                </a>
            </div>

            <nav class="main-nav">
                <div class="nav-item">
                    <a href="whats_new.html" class="nav-whatsnew" data-i18n="navWhatsNew">V2.3.1 - Hello Mr. Cork!</a>
                </div>
                <div class="nav-item has-dropdown">
                    <a href="whats_new.html"><span data-i18n="community">Community</span> <span class="dot-new"></span></a>
                    <div class="dropdown-menu">
                        <a href="whats_new.html" data-i18n="releaseNews">Release News</a>
                        <a href="story.html" data-i18n="founderStory">Founder Story</a>
                    </div>
                </div>
                <div class="nav-item has-dropdown">
                    <a href="guide.html" data-i18n="guide">Guide</a>
                    <div class="dropdown-menu">
                        <a href="guide.html" data-i18n="userGuide">User Guide</a>
                        <a href="videos.html" data-i18n="videoGuides">Video Guides</a>
                        <a href="faq.html" data-i18n="faq">FAQ</a>
                        <a href="support.html" data-i18n="support">Support</a>
                    </div>
                </div>
                <div class="nav-item has-dropdown">
                    <a href="articles.html" data-i18n="articles">Articles</a>
                    <div class="dropdown-menu">
                        <a href="promille-calculator.html" data-i18n="promilleCalc">Promille Calculator</a>
                        <a href="calories-in-alcohol.html" data-i18n="calorieCalc">Calorie Calculator</a>
                        <a href="alcohol-recovery-timeline.html" data-i18n="regenTimeline">Recovery Timeline</a>
                        <a href="articles.html" data-i18n="allArticles">All Articles</a>
                    </div>
                </div>
                <div class="nav-item">
                    <a href="cooperation.html" data-i18n="cooperation">Cooperation</a>
                </div>
            </nav>

            <div class="header-right">
                <div class="lang-switch">
                    <a href="../en/${pageName}.html" class="lang-btn ${lang === 'en' ? 'active' : ''}" data-lang="en">EN</a>
                    <a href="../de/${pageName}.html" class="lang-btn ${lang === 'de' ? 'active' : ''}" data-lang="de">DE</a>
                    <a href="../ru/${pageName}.html" class="lang-btn ${lang === 'ru' ? 'active' : ''}" data-lang="ru">RU</a>
                </div>
                <button class="hamburger" aria-label="Menu">
                    <span></span>
                    <span></span>
                    <span></span>
                </button>
            </div>
        </div>
    </header>

    <main>
        ${content}
    </main>

    <footer class="glass-footer">
        <div class="footer-links">
            <a href="terms.html" data-i18n="terms">Terms of Service</a>
            <a href="privacy.html" data-i18n="privacy">Privacy Policy</a>
            <a href="privacy_web.html" data-i18n="websitePrivacy">Website Privacy</a>
            <a href="impressum.html" data-i18n="impressum">Impressum</a>
            <a href="support.html" data-i18n="support">Support</a>
        </div>
        <p class="copyright">&copy; 2026 Relimie</p>
    </footer>

    <!-- Sticky bottom bar — legal links on every page, plus compact store
         badges on content/article pages (shown whenever the footer is out of view) -->
    <nav class="sticky-cta" id="sticky-cta" aria-label="Legal links">
        <div class="sticky-legal-links">
            <a href="terms.html" data-i18n="terms">Terms of Service</a>
            <a href="privacy.html" data-i18n="privacy">Privacy Policy</a>
            <a href="privacy_web.html" data-i18n="websitePrivacy">Website Privacy</a>
            <a href="impressum.html" data-i18n="impressum">Impressum</a>
        </div>${(!isIndex && !isNoIndex) ? `
        <div class="sticky-stores">
            ${iosBadgeHtml}
            ${androidBadgeHtml}
        </div>` : ''}
    </nav>

    <script src="../assets/js/translations.js?v=${ASSET_VERSION}"></script>
    <script src="../assets/js/script.js?v=${ASSET_VERSION}"></script>
</body>
</html>`;
}

langs.forEach(lang => {
    // Read 4 section markdown files for index
    const readMd = (filename) => {
        const filePath = path.join(root, 'assets', 'docs', filename);
        return marked.parse(fs.readFileSync(filePath, 'utf8'));
    };

    const indexContent = {
        s1: readMd(`about_relimie_${lang}.md`),
        s2: readMd(`landing_diary_${lang}.md`),
        s3: readMd(`landing_logging_${lang}.md`),
        s4: readMd(`landing_analytics_${lang}.md`),
        s5: readMd(`cravings_${lang}.md`),
    };

    // Write index
    fs.writeFileSync(path.join(root, lang, 'index.html'), getTemplate(lang, 'index', true, indexContent));

    // Write text pages
    pagesText.forEach(page => {
        const fileName = fileMap[page] || page;
        const filePath = path.join(root, 'assets', 'docs', `${fileName}_${lang}.md`);

        let bodyHtml = '';
        if (fs.existsSync(filePath)) {
            const md = fs.readFileSync(filePath, 'utf8');
            bodyHtml = marked.parse(md);
        } else {
            console.warn(`Warning: Content file not found: ${filePath}`);
            bodyHtml = `<p>Coming Soon</p>`;
        }

        fs.writeFileSync(path.join(root, lang, `${page}.html`), getTemplate(lang, page, false, bodyHtml));
    });

    // Write the article hub
    fs.writeFileSync(path.join(root, lang, `${ARTICLE_HUB_SLUG}.html`), getTemplate(lang, ARTICLE_HUB_SLUG, false, buildArticleHub(lang)));

    // Write individual articles
    articles.forEach(article => {
        const filePath = path.join(root, 'assets', 'docs', 'articles', `${article.slug}_${lang}.md`);
        let bodyHtml = '';
        if (fs.existsSync(filePath)) {
            // marked leaves widget tokens wrapped in a <p>; swap the whole
            // paragraph so the widget is not nested inside one.
            bodyHtml = marked.parse(fs.readFileSync(filePath, 'utf8'))
                .replace(/<p>\s*\[\[BAC_CALCULATOR\]\]\s*<\/p>/g, () => buildBacCalculator(lang))
                .replace(/<p>\s*\[\[CALORIE_CALCULATOR\]\]\s*<\/p>/g, () => buildCalorieCalculator(lang))
                .replace(/<p>\s*\[\[REGEN_TIMELINE\]\]\s*<\/p>/g, () => buildRegenTimeline(lang));
        } else {
            console.warn(`Warning: Article file not found: ${filePath}`);
            bodyHtml = `<p>Coming Soon</p>`;
        }
        fs.writeFileSync(path.join(root, lang, `${article.slug}.html`), getTemplate(lang, article.slug, false, bodyHtml));
    });
});

// Generate llms-full.txt (Aggregate all core documentation for AI agents)
let llmsFull = `# Relimie - Full Documentation\n\n`;
['about_relimie_en.md', 'landing_diary_en.md', 'landing_logging_en.md', 'landing_analytics_en.md', 'cravings_en.md', 'USER_GUIDE_en.md', 'faq_en.md'].forEach(file => {
    const filePath = path.join(root, 'assets', 'docs', file);
    if (fs.existsSync(filePath)) {
        const title = file.replace('_en.md', '').replace(/landing_|about_/g, '').replace(/_/g, ' ').toUpperCase();
        llmsFull += `## SECTION: ${title}\n\n` + fs.readFileSync(filePath, 'utf8') + `\n\n---\n\n`;
    }
});
// Append the SEO articles — these are top-of-funnel entry points we want AI agents to ingest.
articles.forEach(article => {
    const filePath = path.join(root, 'assets', 'docs', 'articles', `${article.slug}_en.md`);
    if (fs.existsSync(filePath)) {
        const title = (article.title.en || '').replace(/^Relimie\s*[–-]\s*/, '');
        // Describe the interactive widget rather than leaking its build-time token.
        const body = fs.readFileSync(filePath, 'utf8')
            .replace(/\[\[BAC_CALCULATOR\]\]/g, '(An interactive blood-alcohol calculator is embedded here on the web page: it takes grams of pure alcohol, body weight, gender and hours since the last drink, and returns the estimated per mille value, the peak, the time until below 0.5 permille and the time until fully cleared.)')
            .replace(/\[\[CALORIE_CALCULATOR\]\]/g, '(An interactive alcohol calorie calculator is embedded here on the web page: visitors pick a drink such as beer, wheat beer, light beer, white/red/rosé wine, prosecco, vodka, gin, whisky, rum, gin & tonic, Aperol Spritz, cocktail or cream liqueur, choose ml or US fl oz, slide to any amount or tap a glass/100 ml/bottle preset, and see estimated calories, calories per 100 ml or fl oz, and grams of pure alcohol.)')
            .replace(/\[\[REGEN_TIMELINE\]\]/g, '(An interactive alcohol recovery timeline slider is embedded here on the web page: visitors scrub day by day through the first 30 days and onward to 1 year, or tap milestone presets from Day 1 to 1 Year, to see the current recovery phase, what typically changes in the body, and how many days remain until the next milestone.)');
        llmsFull += `## ARTICLE: ${title}\n\n` + body + `\n\n---\n\n`;
    }
});
fs.writeFileSync(path.join(root, 'llms-full.txt'), llmsFull);

console.log("HTML pages and llms-full.txt generated successfully.");
