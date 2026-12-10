/* ---------- Helpers ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- UI text ---------- */
const en = {
    'form.sending': 'Sending...',
    'form.ok': 'Thank you! Your message has been sent.',
    'form.err': 'Oops! Something went wrong. Please try again.',
    'm.problem': 'The Problem',
    'm.approach': 'How I Built It',
    'm.outcome': 'Outcome',
    'm.features': 'Key Features',
    'm.challenges': 'Challenges Solved',
    'm.stack': 'Technology Stack',
    'm.links': 'Links',
    'm.shots': 'Screenshots',
    'm.noshots': 'Screenshots coming soon.',
    'cert.hint': 'Click a certificate to view it larger.',
    'cert.more': 'Show all ({n})',
    'cert.less': 'Show less'
};
const t = key => en[key] || key;

$('#year').textContent = new Date().getFullYear();

/* ---------- Mobile menu ---------- */
const menuIcon = $('#menu-icon');
const navbar = $('.navbar');

menuIcon.addEventListener('click', () => {
    const open = navbar.classList.toggle('active');
    menuIcon.classList.toggle('bx-x', open);
    menuIcon.classList.toggle('bx-menu', !open);
    menuIcon.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
});

$$('.navbar a').forEach(link =>
    link.addEventListener('click', () => {
        navbar.classList.remove('active');
        menuIcon.classList.remove('bx-x');
        menuIcon.classList.add('bx-menu');
    })
);

/* ---------- Theme toggle ---------- */
const themeBtn = $('#theme-toggle');
const themeIcon = $('i', themeBtn);

function applyThemeIcon() {
    const light = document.documentElement.getAttribute('data-theme') === 'light';
    themeIcon.className = light ? 'bx bx-moon' : 'bx bx-sun';
}
applyThemeIcon();

themeBtn.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
    applyThemeIcon();
});

/* ---------- Scroll: sticky header, active link, progress, back-to-top ---------- */
const header = $('.header');
const sections = $$('main section');
const navLinks = $$('.navbar a');
const progressBar = $('#scroll-progress');
const backToTop = $('#back-to-top');

// Layout measurements are cached and only refreshed when the page size changes,
// so scrolling never forces the browser to recalculate layout.
let sectionTops = [], maxScroll = 0, ticking = false;

function measure() {
    sectionTops = sections.map(sec => sec.offsetTop);
    maxScroll = document.documentElement.scrollHeight - window.innerHeight;
}

function update() {
    ticking = false;
    const y = window.scrollY;

    header.classList.toggle('sticky', y > 50);
    progressBar.style.width = (maxScroll > 0 ? (y / maxScroll) * 100 : 0) + '%';
    backToTop.classList.toggle('show', y > 500);

    let current = sections[0].id;
    sectionTops.forEach((top, i) => {
        if (y >= top - 150) current = sections[i].id;
    });
    navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + current));
}

function onScroll() {
    if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
    }
}

window.addEventListener('scroll', onScroll, { passive: true });
// ResizeObserver callbacks run after layout, so reading sizes here is free.
new ResizeObserver(() => { measure(); onScroll(); }).observe(document.body);
window.addEventListener('resize', () => { measure(); onScroll(); });

backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

/* ---------- Typing animation ---------- */
const typingEl = $('#typing');
const roles = ['Cloud Administration Intern', 'Hybrid Cloud Administrator', 'System Administrator', 'IT Undergraduate'];
let roleIdx = 0, charIdx = 0, deleting = false;

function type() {
    const word = roles[roleIdx];
    charIdx += deleting ? -1 : 1;
    typingEl.textContent = word.slice(0, charIdx);

    let delay = deleting ? 50 : 110;
    if (!deleting && charIdx === word.length) {
        deleting = true;
        delay = 1500;
    } else if (deleting && charIdx === 0) {
        deleting = false;
        roleIdx = (roleIdx + 1) % roles.length;
        delay = 400;
    }
    setTimeout(type, delay);
}

if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    typingEl.textContent = roles[0];
} else {
    type();
}

/* ---------- Skills: grouped technologies (no percentages) ---------- */
const DEVICON = 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons';
// [name, devicon path or null, monogram shown when there is no logo]
const skillGroups = [
    ['Cloud & Identity', 'bx-cloud', [
        ['Microsoft Azure', 'azure/azure-original'], ['Entra ID', null, 'AD'], ['Entra Connect', null, 'EC'],
        ['Microsoft 365', null, 'M365'], ['MFA', null, 'MFA'], ['Conditional Access', null, 'CA']]],
    ['Systems & Virtualization', 'bx-server', [
        ['Windows Server', 'windows8/windows8-original'], ['Active Directory', null, 'AD'], ['Group Policy', null, 'GPO'],
        ['WDS', null, 'WDS'], ['Hyper-V', null, 'HV'], ['Linux', 'linux/linux-original']]],
    ['Networking & Security', 'bx-shield-quarter', [
        ['DNS', null, 'DNS'], ['DHCP', null, 'DHCP'], ['TCP/IP', null, 'IP'],
        ['VPN & Remote', null, 'VPN'], ['Proxy Control', null, 'PRX'], ['Endpoint Security', null, 'SEC']]],
    ['Scripting & DevOps', 'bx-terminal', [
        ['PowerShell', 'powershell/powershell-original'], ['Bash', 'bash/bash-original'], ['Python', 'python/python-original'],
        ['Docker', 'docker/docker-original'], ['GitHub Actions', 'githubactions/githubactions-original'], ['Git', 'git/git-original'], ['GitHub', 'github/github-original']]]
];
const techTile = ([name, path, mono]) => path
    ? `<div class="tech"><img src="${DEVICON}/${path}.svg" alt="${esc(name)} logo" loading="lazy" onerror="this.remove()"><span>${esc(name)}</span></div>`
    : `<div class="tech"><span class="mono" aria-hidden="true">${esc(mono || name.slice(0, 2))}</span><span>${esc(name)}</span></div>`;
$('#skill-groups').innerHTML = skillGroups.map(([title, icon, items]) => `
    <div class="skill-group">
        <h3><i class='bx ${icon}'></i> ${esc(title)}</h3>
        <div class="tech-row">${items.map(techTile).join('')}</div>
    </div>`).join('');

/* ---------- Lightbox ---------- */
const lightbox = $('#lightbox');
const lbImg = $('#lb-img');
const lbCaption = $('#lb-caption');
let lbItems = [], lbIndex = 0, lbReturnFocus = null;

function showLb() {
    const item = lbItems[lbIndex];
    lbImg.src = item.src;
    lbImg.alt = item.caption || '';
    lbCaption.textContent = item.caption || '';
    const multi = lbItems.length > 1;
    $('.lb-prev').style.display = multi ? '' : 'none';
    $('.lb-next').style.display = multi ? '' : 'none';
}

function openLightbox(items, index = 0) {
    lbItems = items;
    lbIndex = index;
    lbReturnFocus = document.activeElement;
    showLb();
    lightbox.hidden = false;
    document.body.classList.add('no-scroll');
    $('.overlay-close', lightbox).focus();
}

function closeLightbox() {
    lightbox.hidden = true;
    lbImg.src = '';
    if (modal.hidden) document.body.classList.remove('no-scroll');
    if (lbReturnFocus) lbReturnFocus.focus();
}

$('.lb-prev').addEventListener('click', () => { lbIndex = (lbIndex - 1 + lbItems.length) % lbItems.length; showLb(); });
$('.lb-next').addEventListener('click', () => { lbIndex = (lbIndex + 1) % lbItems.length; showLb(); });
lightbox.addEventListener('click', e => {
    if (e.target === lightbox || e.target.closest('[data-close]')) closeLightbox();
});

/* ---------- Architecture diagrams (inline SVG; colours come from the theme via CSS) ---------- */
let svgUid = 0;
function archSvg(w, h, label, build) {
    const id = `arr${++svgUid}`;
    const box = (x, y, bw, bh, title, lines = []) => {
        const n = lines.length + 1, lh = 17;
        const first = y + bh / 2 - ((n - 1) * lh) / 2 + 5;
        return `<rect class="arch-box" x="${x}" y="${y}" width="${bw}" height="${bh}" rx="10"/>` +
            `<text class="arch-t" x="${x + bw / 2}" y="${first}">${esc(title)}</text>` +
            lines.map((l, i) => `<text class="arch-s" x="${x + bw / 2}" y="${first + (i + 1) * lh}">${esc(l)}</text>`).join('');
    };
    const link = (d, both = false) => `<path class="arch-line" d="${d}" marker-end="url(#${id})"${both ? ` marker-start="url(#${id})"` : ''}/>`;
    const line = d => `<path class="arch-line" d="${d}"/>`;
    const text = (x, y, s, cls = 'arch-lbl') => `<text class="${cls}" x="${x}" y="${y}">${esc(s)}</text>`;
    const group = (x, y, gw, gh) => `<rect class="arch-group" x="${x}" y="${y}" width="${gw}" height="${gh}" rx="14"/>`;
    return `<svg class="arch" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}" xmlns="http://www.w3.org/2000/svg">` +
        `<defs><marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="arch-head" d="M0 0L10 5L0 10z"/></marker></defs>` +
        build({ box, link, line, text, group }) + '</svg>';
}

const smartSystemSvg = archSvg(640, 450,
    'Smart Class Management System architecture: users use a React web app on Vercel, which talks to a Node.js and Express API on Render. The API uses PostgreSQL on Neon, a Python FastAPI AI service, Cloudinary media storage, and integrations such as Moodle, Twilio, PayHere or Stripe and Google Sheets.',
    ({ box, link, line }) =>
        box(170, 10, 300, 50, 'Users', ['Admin · Teacher · Student']) + link('M320 60V92') +
        box(170, 92, 300, 72, 'React.js web app', ['Vite · Tailwind CSS · Chart.js', 'hosted on Vercel']) + link('M320 164V196', true) +
        box(170, 196, 300, 72, 'Node.js / Express API', ['JWT · bcrypt · role-based access', 'hosted on Render']) +
        line('M320 268V298') + line('M80 298H560') +
        link('M80 298V328', true) + link('M240 298V328', true) + link('M400 298V328', true) + link('M560 298V328', true) +
        box(10, 328, 140, 112, 'PostgreSQL', ['hosted on Neon']) +
        box(170, 328, 140, 112, 'AI service', ['Python · FastAPI', 'YOLOv8 · OpenCV', 'dlib · MediaPipe']) +
        box(330, 328, 140, 112, 'Cloudinary', ['media storage']) +
        box(490, 328, 140, 112, 'Integrations', ['Moodle · Twilio', 'PayHere / Stripe', 'Google Sheets']));

const smartFlowSvg = archSvg(640, 330,
    'Layered attendance validation: students scan a QR code giving a scanned count, and a CCTV image is analysed by an AI model giving an estimated head count. The two counts are compared. If they match, attendance is accepted. If they differ, face verification runs.',
    ({ box, link, text }) =>
        box(10, 10, 210, 70, 'QR scan', ['students scan the class QR', 'scanned count']) +
        box(420, 10, 210, 70, 'CCTV + AI head count', ['YOLOv8 · OpenCV', 'estimated count']) +
        link('M115 80V108H270V132') + link('M525 80V108H370V132') +
        box(215, 132, 210, 56, 'Compare the two counts') +
        link('M270 188V214H120V240') + link('M370 188V214H520V240') +
        text(195, 207, 'match') + text(445, 207, 'mismatch') +
        box(10, 240, 220, 70, 'Counts match', ['attendance is accepted']) +
        box(410, 240, 220, 70, 'Counts differ', ['face verification runs', '(dlib · MediaPipe)']));

const rideSystemSvg = archSvg(640, 460,
    'RideProfit architecture: on the driver phone an accessibility service reads a ride request from the PickMe or Uber app, a profit engine uses commission, fuel and running cost, and an overlay card shows a green, amber or red rating. History is kept in a Room database. The app syncs with a Node.js API on Vercel that uses PostgreSQL on Neon. A Next.js admin dashboard uses the same API. GitHub Actions runs the tests.',
    ({ box, link, text, group }) =>
        group(10, 10, 290, 440) + text(24, 34, "Driver's phone: Android app", 'arch-gt') + text(24, 52, 'Kotlin · Jetpack Compose', 'arch-gs') +
        box(25, 68, 260, 50, 'PickMe / Uber driver app', ['ride request on screen']) + link('M155 118V146') +
        box(25, 146, 260, 50, 'Accessibility Service', ['reads the fare and distance']) + link('M155 196V224') +
        box(25, 224, 260, 60, 'Profit engine', ['commission · fuel · running cost', 'profit per km']) + link('M155 284V312') +
        box(25, 312, 260, 50, 'Overlay card', ['green / amber / red rating']) + link('M155 362V390') +
        box(25, 390, 260, 50, 'Room database', ['history · expenses · offline cache']) +
        box(360, 30, 270, 66, 'Next.js admin dashboard', ['payments · drivers · analytics', 'hosted on Vercel']) + link('M495 96V146', true) +
        box(360, 146, 270, 104, 'Node.js API', ['Express · TypeScript · Prisma', 'accounts (JWT) · Free / Pro plan', 'billing ledger · fuel prices', 'hosted on Vercel']) +
        link('M495 250V300', true) + box(360, 300, 270, 56, 'PostgreSQL', ['hosted on Neon']) +
        link('M300 198H360', true) + text(330, 188, 'sync') +
        box(360, 390, 270, 60, 'GitHub Actions CI', ['169 unit tests · signed builds']));

const osuthuruSvg = archSvg(640, 380,
    'Osuthuru architecture: the browser or installed app talks to a PHP 8.3 web application on Apache. The application uses a MySQL 8 database, a Python FastAPI service for recommendations and sales forecasts with a PHP fallback, the PayHere and Stripe payment gateways, and the Gemini API and email. The Python service reads the database with a read-only user.',
    ({ box, link, line, text }) =>
        box(170, 10, 300, 50, 'Browser / installed app', ['PWA · English and Sinhala']) + link('M320 60V92', true) +
        box(170, 92, 300, 72, 'PHP 8.3 + Apache', ['Bootstrap · vanilla JS · Chart.js', 'shop, admin and verify pages']) +
        line('M320 164V196') + line('M80 196H560') +
        link('M80 196V226', true) + link('M240 196V226', true) + link('M400 196V226', true) + link('M560 196V226', true) +
        box(10, 226, 140, 96, 'MySQL 8', ['orders · stock', 'product batches']) +
        box(170, 226, 140, 96, 'Python FastAPI', ['recommendations', 'sales forecast']) +
        box(330, 226, 140, 96, 'Payments', ['PayHere', 'Stripe']) +
        box(490, 226, 140, 96, 'Services', ['Gemini API', 'SMTP email']) +
        link('M240 322V350H80V322') + text(160, 370, 'read-only database user'));

/* ---------- Project data + modal ---------- */
const projects = {
    'smart-class': {
        title: 'Smart Class Management System (SCMS)',
        meta: 'Group Project · Uva Wellassa University',
        contribution: [
            'Contributed to system architecture (UML diagrams and system design).',
            'Authored frontend specifications and project documentation.'
        ],
        overview: 'Collaborated on an AI-powered class management system featuring QR attendance, CCTV headcount estimation, and face verification using React, Node.js/Express, PostgreSQL (Neon), FastAPI, and Docker/Render.',
        features: [
            'QR-based smart attendance',
            'CCTV headcount estimation',
            'Face verification for attendance validation',
            'Role-based access and class management'
        ],
        stack: [
            ['Frontend', 'React'],
            ['Backend', 'Node.js / Express, FastAPI'],
            ['Database', 'PostgreSQL (Neon)'],
            ['Deployment', 'Docker, Render']
        ],
        repo: 'Smart-Class-Management-System-IIT-Group-3',
        links: [['Source code on GitHub', 'https://github.com/Ishadhisl/Smart-Class-Management-System-IIT-Group-3', 'bxl-github']],
        shotsDir: 'images/projects/scms',
        shots: ['1.jpg', '2.jpg', '3.jpg', '4.jpg', '5.jpg', '6.jpg', '7.jpg', '8.jpg'],
        captions: [
            'Smart Class Management System — Screen 1',
            'Smart Class Management System — Screen 2',
            'Smart Class Management System — Screen 3',
            'Smart Class Management System — Screen 4',
            'Smart Class Management System — Screen 5',
            'Smart Class Management System — Screen 6',
            'Smart Class Management System — Screen 7',
            'Smart Class Management System — Screen 8'
        ]
    },
    'dodoo': {
        title: 'Dodoo',
        meta: 'Solo Full-Stack Project · Cloud-Deployed',
        overview: 'Built and deployed a pet-care platform using Next.js, TypeScript, PostgreSQL/Prisma, RBAC authentication, and S3-compatible storage (Supabase), containerized with Docker/Docker Compose and automated via GitHub Actions on Render/Neon.',
        features: [
            'Role-Based Access Control (RBAC) authentication',
            'S3-compatible media storage via Supabase',
            'Containerized with Docker and Docker Compose',
            'Automated CI/CD pipeline via GitHub Actions on Render/Neon'
        ],
        stack: [
            ['Frontend & Framework', 'Next.js, TypeScript'],
            ['Database & ORM', 'PostgreSQL (Neon), Prisma'],
            ['Storage & Auth', 'Supabase (S3-compatible), RBAC'],
            ['DevOps & Deployment', 'Docker, Docker Compose, GitHub Actions, Render']
        ],
        repo: 'Dodoo',
        links: [['Source code on GitHub', 'https://github.com/Ishadhisl/Dodoo', 'bxl-github']],
        shotsDir: 'images/projects/dodoo',
        shots: ['1.jpg', '2.jpg', '3.jpg', '4.jpg', '5.jpg', '6.jpg'],
        captions: [
            'Dodoo — Overview 1',
            'Dodoo — Overview 2',
            'Dodoo — Overview 3',
            'Dodoo — Overview 4',
            'Dodoo — Overview 5',
            'Dodoo — Overview 6'
        ]
    },
    'finpredict': {
        title: 'Finpredict',
        meta: 'ML & Web Project · Sri Lankan Credit Limit Predictor',
        overview: 'Developed a Sri Lankan credit limit predictor integrating a PHP/MySQL frontend with a Python Flask/Gunicorn ML API (scikit-learn RandomForest), achieving 97.53% classifier accuracy and R² = 0.9929 on 15,000 records.',
        features: [
            'Credit limit prediction using scikit-learn RandomForest',
            '97.53% classifier accuracy and R² = 0.9929 on 15,000 records',
            'PHP/MySQL web frontend integrated with Python Flask/Gunicorn ML API'
        ],
        stack: [
            ['Frontend', 'PHP, MySQL'],
            ['ML API', 'Python, Flask, Gunicorn, scikit-learn (RandomForest)']
        ],
        repo: 'Finpredict',
        links: [['Source code on GitHub', 'https://github.com/Ishadhisl/Finpredict', 'bxl-github']],
        video: 'images/projects/finpredict/demo.mp4',
        videoPoster: 'images/projects/finpredict/cover.webp',
        shotsDir: 'images/projects/finpredict',
        shots: [],
        captions: []
    }
};

const modal = $('#project-modal');
const modalContent = $('#modal-content');
let modalReturnFocus = null;

function openProject(id) {
    const p = projects[id];
    if (!p) return;
    modalReturnFocus = document.activeElement;

    const list = arr => `<ul class="modal-list">${arr.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
    const items = (p.shots || []).map((file, i) => ({
        src: `${p.shotsDir}/${file}`,
        caption: (p.captions && p.captions[i]) || `${p.title} - ${i + 1}`
    }));
    const videoHtml = p.video
        ? `<h4>Demo Video</h4><div class="modal-video"><video controls preload="metadata" poster="${esc(p.videoPoster || '')}" style="width:100%;border-radius:10px;max-height:420px;background:#000;"><source src="${esc(p.video)}" type="video/mp4">Your browser does not support the video tag.</video></div>`
        : '';
    const galleryHtml = items.length
        ? `<h4>${esc(t('m.shots'))}</h4><div class="gallery${p.portrait ? ' portrait' : ''}">${items.map((it, i) =>
            `<button type="button" class="gallery-item" data-i="${i}" title="${esc(it.caption)}" aria-label="Open screenshot: ${esc(it.caption)}"><img src="${esc(it.src)}" alt="${esc(it.caption)}" loading="lazy"></button>`).join('')}</div>`
        : '';
    const shotsHtml = (videoHtml || galleryHtml) ? `${videoHtml}${galleryHtml}` : `<p class="modal-empty">${esc(t('m.noshots'))}</p>`;
    modalContent.innerHTML = `
        <h3 id="modal-title">${esc(p.title)}</h3>
        <p class="project-meta">${esc(p.meta)}</p>
        <p class="modal-text">${esc(p.overview)}</p>
        <div class="modal-shots" id="modal-shots">${shotsHtml}</div>
        ${p.problem ? `<div class="case-study">
            <h4>${esc(t('m.problem'))}</h4><p class="modal-text">${esc(p.problem)}</p>
            <h4>${esc(t('m.approach'))}</h4>${list(p.approach)}
            <h4>${esc(t('m.outcome'))}</h4><p class="modal-text">${esc(p.outcome)}</p>
        </div>` : ''}
        ${p.diagrams ? `<h4>Architecture</h4>${p.diagrams.map(d =>
            `<p class="arch-cap">${esc(d.title)}</p><div class="arch-wrap">${d.svg}</div>`).join('')}<p class="arch-hint">Swipe sideways to see the whole diagram.</p>` : ''}
        ${p.contribution ? `<h4>My Contribution</h4>${list(p.contribution)}` : ''}
        <h4>${esc(t('m.features'))}</h4>
        ${list(p.features)}
        ${p.highlight ? `<div class="modal-highlight"><strong>${esc(p.highlight[0])}</strong><p>${esc(p.highlight[1])}</p></div>` : ''}
        ${p.challenges ? `<h4>${esc(t('m.challenges'))}</h4>${list(p.challenges)}` : ''}
        <h4>${esc(t('m.stack'))}</h4>
        <ul class="modal-stack">${p.stack.map(([k, v]) => `<li><strong>${esc(k)}:</strong> ${esc(v)}</li>`).join('')}</ul>
        ${p.learned ? `<p class="modal-text">${esc(p.learned)}</p>` : ''}
        ${p.links.length ? `<div class="project-links">${p.links.map(([label, href, icon]) =>
            `<a href="${esc(href)}" target="_blank" rel="noopener"><i class='bx ${icon}'></i> ${esc(label)}</a>`).join('')}</div>` : ''}
        ${p.note ? `<p class="project-note">${esc(p.note)}</p>` : ''}
    `;

    modal.hidden = false;
    document.body.classList.add('no-scroll');
    $('.overlay-close', modal).focus();
    $('.modal-box', modal).scrollTop = 0;

    $$('.gallery-item', modalContent).forEach(b => b.addEventListener('click', () => openLightbox(items, +b.dataset.i)));
}

function closeModal() {
    $$('video', modalContent).forEach(v => { v.pause(); });
    modal.hidden = true;
    document.body.classList.remove('no-scroll');
    if (modalReturnFocus) modalReturnFocus.focus();
}

modal.addEventListener('click', e => {
    if (e.target === modal || e.target.closest('[data-close]')) closeModal();
});

// Whole card is clickable with the mouse; keyboard users use the real "View Details" button inside it.
$$('.project-card').forEach(card => {
    card.addEventListener('click', () => openProject(card.dataset.project));
});

document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
        if (!lightbox.hidden) closeLightbox();
        else if (!modal.hidden) closeModal();
    } else if (!lightbox.hidden && lbItems.length > 1) {
        if (e.key === 'ArrowLeft') $('.lb-prev').click();
        if (e.key === 'ArrowRight') $('.lb-next').click();
    }
});

/* ---------- More from GitHub (auto-synced repositories tagged "portfolio") ---------- */
const featuredRepos = new Set(Object.values(projects).map(p => p.repo).filter(Boolean));
const syncedRepos = (window.REPOS || []).filter(r => !featuredRepos.has(r.name));
const isWebUrl = u => typeof u === 'string' && (u.startsWith('https://') || u.startsWith('http://'));

if (syncedRepos.length) {
    $('#repo-grid').innerHTML = syncedRepos.map(r => {
        const title = r.name.split('-').join(' ').split('_').join(' ');
        const chips = [r.language, ...(r.topics || []).slice(0, 3)].filter(Boolean);
        const updated = r.updated ? new Date(r.updated).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) : '';
        return `<article class="repo-card reveal">
            <h4><i class='bx bxl-github'></i> ${esc(title)}</h4>
            <p>${esc(r.description || 'No description yet.')}</p>
            ${chips.length ? `<div class="tags">${chips.map(c => `<span>${esc(c)}</span>`).join('')}</div>` : ''}
            <div class="repo-meta">${r.stars ? `<span>\u2605 ${r.stars}</span>` : ''}${updated ? `<span>Updated ${esc(updated)}</span>` : ''}</div>
            <div class="project-links">
                ${isWebUrl(r.url) ? `<a href="${esc(r.url)}" target="_blank" rel="noopener"><i class='bx bxl-github'></i> Code</a>` : ''}
                ${isWebUrl(r.homepage) ? `<a href="${esc(r.homepage)}" target="_blank" rel="noopener"><i class='bx bx-link-external'></i> Live demo</a>` : ''}
            </div>
        </article>`;
    }).join('');
    $('#github-projects').hidden = false;
}

/* ---------- Certificates ---------- */
// The list lives in data/certificates.js (instructions at the top of that file).
const certs = (window.CERTIFICATES || []).map(c => ({ ...c, base: c.file.slice(0, c.file.lastIndexOf('.')) }));
const certCountEl = $('#cert-count');
if (certCountEl) certCountEl.dataset.target = certs.length;

const CERT_VISIBLE = 6;
const certGrid = $('#cert-grid');
const certToggle = $('#cert-toggle');
let certsExpanded = false;

certGrid.innerHTML = certs.map((c, i) => `
    <article class="cert-card has-img${i >= CERT_VISIBLE ? ' cert-extra' : ''}" data-i="${i}">
        <button type="button" class="cert-thumb" aria-label="View certificate: ${esc(c.title)}"><i class='bx bx-award'></i><img src="images/certificates/thumbs/${esc(c.base)}.webp" alt="${esc(c.title)} certificate" width="600" height="424" loading="lazy" onerror="this.onerror=null;this.src='images/certificates/${esc(c.file)}'"></button>
        <div class="cert-body">
            <h3>${esc(c.title)}</h3>
            <p>${esc(c.issuer)}</p>
            <span class="cert-year">${esc(c.date)}</span>
        </div>
    </article>`).join('');

// The grid shows small WebP thumbnails (made automatically); the lightbox opens the full-size image.
const certItems = certs.map(c => ({ src: `images/certificates/${c.file}`, caption: c.title }));
$$('.cert-card', certGrid).forEach(card => {
    card.addEventListener('click', () => openLightbox(certItems, +card.dataset.i));
});

function updateCertToggle() {
    certGrid.classList.toggle('expanded', certsExpanded);
    certToggle.textContent = certsExpanded ? t('cert.less') : t('cert.more').replace('{n}', certs.length);
}

certToggle.addEventListener('click', () => {
    certsExpanded = !certsExpanded;
    updateCertToggle();
    if (!certsExpanded) $('#certificates').scrollIntoView({ behavior: 'smooth' });
});

const certHint = document.createElement('p');
certHint.id = 'cert-hint';
certHint.className = 'cert-hint';
certHint.textContent = t('cert.hint');
$('.cert-more').after(certHint);
updateCertToggle();

/* ---------- Scroll reveal, skill bars, counters ---------- */
$$('.about-content, .about-img, .education-content, .skill-group, .skill-extra, .project-card, .repo-card, .cert-card, .contact form, .stat')
    .forEach(el => el.classList.add('reveal'));

function animateCount(el) {
    const target = +el.dataset.target;
    const duration = 1500;
    const start = performance.now();
    (function step(now) {
        const p = Math.min((now - start) / duration, 1);
        el.textContent = Math.round(target * p);
        if (p < 1) requestAnimationFrame(step);
    })(start);
}

const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add('show');
        $$('.progress', el).forEach(p => p.classList.add('show'));
        $$('.count', el).forEach(animateCount);
        obs.unobserve(el);
    });
}, { threshold: 0.15 });

$$('.reveal').forEach(el => observer.observe(el));

/* ---------- Email (assembled in JS so scrapers do not harvest it) ---------- */
const emailLink = $('#email-text');
const emailAddr = `${emailLink.dataset.user}@${emailLink.dataset.domain}`;
emailLink.textContent = emailAddr;
emailLink.href = `mailto:${emailAddr}`;
$$('[data-mail]').forEach(a => { a.href = `mailto:${emailAddr}`; });

$('#copy-email').addEventListener('click', async () => {
    const status = $('#copy-status');
    try {
        await navigator.clipboard.writeText(emailAddr);
        status.textContent = 'Email address copied!';
    } catch (e) {
        const ta = document.createElement('textarea');
        ta.value = emailAddr;
        document.body.appendChild(ta);
        ta.select();
        let ok = false;
        try { ok = document.execCommand('copy'); } catch (err) {}
        ta.remove();
        status.textContent = ok ? 'Email address copied!' : emailAddr;
    }
    setTimeout(() => { status.textContent = ''; }, 2500);
});

/* ---------- Contact form (AJAX via Formspree) ---------- */
const form = $('#contact-form');
const statusEl = $('#form-status');
const submitBtn = $('#submit-btn');

form.addEventListener('submit', async e => {
    e.preventDefault();
    statusEl.className = '';
    statusEl.textContent = t('form.sending');
    submitBtn.disabled = true;

    try {
        const res = await fetch(form.action, {
            method: 'POST',
            body: new FormData(form),
            headers: { Accept: 'application/json' }
        });
        if (!res.ok) throw new Error('Request failed');
        form.reset();
        statusEl.className = 'success';
        statusEl.textContent = t('form.ok');
    } catch (err) {
        statusEl.className = 'error';
        statusEl.textContent = t('form.err');
    } finally {
        submitBtn.disabled = false;
    }
});


/* ---------- Command palette (Ctrl+K / Cmd+K, or the search button in the header) ---------- */
const palette = $('#palette');
const paletteInput = $('#palette-search');
const paletteList = $('#palette-list');
let paletteItemsShown = [], paletteActive = 0, paletteReturnFocus = null;

function showToast(message) {
    let toast = $('#toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast';
        toast.setAttribute('role', 'status');
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.remove('show'), 2200);
}

const goTo = id => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
};
const openUrl = url => window.open(url, '_blank', 'noopener');
// "?v=" makes browsers fetch the newest CV instead of an older cached copy (change it when the CV is updated)
const CV_URL = 'cv/Ishadhi_Paranage_CV.pdf';

const paletteItems = [
    { group: 'Go to', label: 'Home', icon: 'bx-home', keys: 'top start hero intro', run: () => goTo('home') },
    { group: 'Go to', label: 'About', icon: 'bx-user', keys: 'me bio who', run: () => goTo('about') },
    { group: 'Go to', label: 'Education and experience', icon: 'bx-book', keys: 'university degree internship leo club work', run: () => goTo('education') },
    { group: 'Go to', label: 'Skills', icon: 'bx-code-alt', keys: 'technologies stack tools react node', run: () => goTo('skills') },
    { group: 'Go to', label: 'Projects', icon: 'bx-briefcase', keys: 'work portfolio apps', run: () => goTo('projects') },
    { group: 'Go to', label: 'Certificates', icon: 'bx-award', keys: 'courses certifications workshops', run: () => goTo('certificates') },
    { group: 'Go to', label: 'Contact', icon: 'bx-envelope', keys: 'form message hire reach', run: () => goTo('contact') },
    { group: 'Projects', label: 'Smart Class Management System', icon: 'bx-qr-scan', keys: 'smart class attendance react ai thusitha', run: () => openProject('smart-class') },
    { group: 'Projects', label: 'RideProfit', icon: 'bx-car', keys: 'ride profit android kotlin overlay pickme uber', run: () => openProject('rideprofit') },
    { group: 'Projects', label: 'Osuthuru', icon: 'bx-server', keys: 'herbal ayurvedic shop ecommerce php mysql python', run: () => openProject('osuthuru') },
    { group: 'Actions', label: 'View CV', icon: 'bx-book', keys: 'resume pdf open read', run: () => openUrl(CV_URL) },
    { group: 'Actions', label: 'Download CV', icon: 'bx-download', keys: 'resume pdf save', run: () => {
        const a = document.createElement('a');
        a.href = CV_URL;
        a.download = 'Ishadhi_Paranage_CV.pdf';
        document.body.appendChild(a);
        a.click();
        a.remove();
    } },
    { group: 'Actions', label: 'Send an email', icon: 'bx-envelope', keys: 'mail contact', run: () => { window.location.href = `mailto:${emailAddr}`; } },
    { group: 'Actions', label: 'Copy email address', icon: 'bx-copy', keys: 'mail clipboard', run: async () => {
        try { await navigator.clipboard.writeText(emailAddr); showToast('Email address copied!'); }
        catch (e) { showToast(emailAddr); }
    } },
    { group: 'Actions', label: 'Toggle dark / light theme', icon: 'bx-sun', keys: 'theme mode colour', run: () => themeBtn.click() },
    { group: 'Links', label: 'GitHub', icon: 'bxl-github', keys: 'code repositories', run: () => openUrl('https://github.com/Ishadhisl') },
    { group: 'Links', label: 'LinkedIn', icon: 'bxl-linkedin', keys: 'profile network', run: () => openUrl('https://www.linkedin.com/in/ishadhi-paranage-7ab959274') },
    { group: 'Links', label: 'WhatsApp', icon: 'bxl-whatsapp', keys: 'chat message', run: () => openUrl('https://wa.me/94719062507') }
];

function renderPalette() {
    if (!paletteItemsShown.length) {
        paletteList.innerHTML = '<li class="palette-empty">No matches. Try "projects", "cv" or "github".</li>';
        paletteInput.removeAttribute('aria-activedescendant');
        return;
    }
    let lastGroup = '';
    paletteList.innerHTML = paletteItemsShown.map((it, i) => {
        const head = it.group !== lastGroup ? `<li class="palette-group" role="presentation">${esc(it.group)}</li>` : '';
        lastGroup = it.group;
        return `${head}<li id="pal-${i}" role="option" class="palette-item${i === paletteActive ? ' active' : ''}" aria-selected="${i === paletteActive}" data-i="${i}">` +
            `<i class='bx ${it.icon}'></i><span>${esc(it.label)}</span></li>`;
    }).join('');
    paletteInput.setAttribute('aria-activedescendant', `pal-${paletteActive}`);
    const active = $('.palette-item.active', paletteList);
    if (active) active.scrollIntoView({ block: 'nearest' });
}

function filterPalette() {
    const words = paletteInput.value.toLowerCase().split(' ').filter(Boolean);
    paletteItemsShown = paletteItems.filter(it => {
        const hay = `${it.label} ${it.keys} ${it.group}`.toLowerCase();
        return words.every(w => hay.includes(w));
    });
    paletteActive = 0;
    renderPalette();
}

function openPalette() {
    if (!palette.hidden) return;
    paletteReturnFocus = document.activeElement;
    paletteInput.value = '';
    filterPalette();
    palette.hidden = false;
    document.body.classList.add('no-scroll');
    paletteInput.focus();
}

function closePalette() {
    if (palette.hidden) return;
    palette.hidden = true;
    if (modal.hidden && lightbox.hidden) document.body.classList.remove('no-scroll');
    if (paletteReturnFocus && paletteReturnFocus.focus) paletteReturnFocus.focus();
}

function runPaletteItem(i) {
    const item = paletteItemsShown[i];
    if (!item) return;
    closePalette();
    // let the palette close (and focus return) before the action runs
    setTimeout(() => item.run(), 0);
}

paletteInput.addEventListener('input', filterPalette);
paletteInput.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (!paletteItemsShown.length) return;
        paletteActive = (paletteActive + (e.key === 'ArrowDown' ? 1 : -1) + paletteItemsShown.length) % paletteItemsShown.length;
        renderPalette();
    } else if (e.key === 'Enter') {
        e.preventDefault();
        runPaletteItem(paletteActive);
    } else if (e.key === 'Escape') {
        e.stopPropagation();
        closePalette();
    }
});
paletteList.addEventListener('click', e => {
    const li = e.target.closest('.palette-item');
    if (li) runPaletteItem(+li.dataset.i);
});
paletteList.addEventListener('mousemove', e => {
    const li = e.target.closest('.palette-item');
    if (li && +li.dataset.i !== paletteActive) {
        paletteActive = +li.dataset.i;
        $$('.palette-item', paletteList).forEach(n => {
            const on = +n.dataset.i === paletteActive;
            n.classList.toggle('active', on);
            n.setAttribute('aria-selected', on);
        });
        paletteInput.setAttribute('aria-activedescendant', `pal-${paletteActive}`);
    }
});
palette.addEventListener('click', e => { if (e.target === palette) closePalette(); });
$('#palette-btn').addEventListener('click', openPalette);
document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        palette.hidden ? openPalette() : closePalette();
    }
});
