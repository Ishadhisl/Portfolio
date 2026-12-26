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
const roles = ['IT Infrastructure', 'Software Development', 'System Administration', 'Full-Stack Web Development', 'Cloud Administration', 'Network Administration', 'Microsoft 365 & IT Support'];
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
        ['Microsoft Azure', 'azure/azure-original'], ['Oracle Cloud (OCI)', null, 'OCI'], ['Entra ID', null, 'EID'],
        ['Entra Connect', null, 'EC'], ['Microsoft 365', null, 'M365'], ['MFA', null, 'MFA'], ['Conditional Access', null, 'CA']]],
    ['Systems & Virtualization', 'bx-server', [
        ['Windows Server', 'windows8/windows8-original'], ['Active Directory', null, 'AD'], ['Group Policy', null, 'GPO'],
        ['WDS', null, 'WDS'], ['Hyper-V', null, 'HV'], ['File Server Security', null, 'FS'], ['Backup & DR', null, 'DR'],
        ['Linux', 'linux/linux-original']]],
    ['Networking & Support', 'bx-shield-quarter', [
        ['DNS', null, 'DNS'], ['DHCP', null, 'DHCP'], ['TCP/IP', null, 'IP'], ['IPv4 / IPv6', null, 'v6'],
        ['Routing Basics', null, 'RT'], ['VPN & Remote', null, 'VPN'], ['IT Support', null, 'ITS'],
        ['Proxy Control', null, 'PRX'], ['Endpoint Security', null, 'SEC']]],
    ['Scripting & Automation', 'bx-terminal', [
        ['PowerShell', 'powershell/powershell-original'], ['Bash', 'bash/bash-original'], ['Python', 'python/python-original'],
        ['Docker', 'docker/docker-original'], ['GitHub Actions', 'githubactions/githubactions-original'], ['Git', 'git/git-original'], ['GitHub', 'github/github-original']]],
    ['Web & Data', 'bx-code-alt', [
        ['Next.js', 'nextjs/nextjs-original'], ['React', 'react/react-original'], ['TypeScript', 'typescript/typescript-original'],
        ['Node.js', 'nodejs/nodejs-original'], ['PostgreSQL', 'postgresql/postgresql-original'], ['Prisma', 'prisma/prisma-original'],
        ['PHP', 'php/php-original'], ['MySQL', 'mysql/mysql-original'], ['Flask', 'flask/flask-original']]]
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
    'Smart Class Management System architecture: users use a React web app on Vercel, which talks to a Node.js and Express API on Render. The API uses PostgreSQL on Neon, a Python FastAPI AI service, and integrations with Moodle, PayHere and WhatsApp.',
    ({ box, link, line }) =>
        box(170, 10, 300, 50, 'Users', ['Admin · Teacher · Student · Parent']) + link('M320 60V92') +
        box(170, 92, 300, 72, 'React web app', ['Vite · Tailwind CSS', 'hosted on Vercel']) + link('M320 164V196', true) +
        box(170, 196, 300, 72, 'Node.js / Express API', ['JWT · role-based access', 'hosted on Render']) +
        line('M320 268V298') + line('M105 298H535') +
        link('M105 298V328', true) + link('M320 298V328', true) + link('M535 298V328', true) +
        box(10, 328, 190, 112, 'PostgreSQL', ['hosted on Neon']) +
        box(225, 328, 190, 112, 'AI service', ['Python · FastAPI', 'YOLOv8 · OpenCV', 'dlib · MediaPipe']) +
        box(440, 328, 190, 112, 'Integrations', ['Moodle LMS', 'PayHere payments', 'WhatsApp alerts']));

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

const adminKitSvg = archSvg(640, 450,
    'AdminKit architecture: a web interface with sign-in runs two engines. The People engine reads an HR CSV, shows a dry-run preview, and only after the preview is clean can Execute run the joiner, mover and leaver steps on Active Directory and the file server. The Server Health engine runs read-only checks and reports Green, Yellow or Red.',
    ({ box, link, line }) =>
        box(170, 10, 300, 56, 'Web interface', ['sign-in · on-screen guide']) +
        line('M320 66V82') + line('M160 82H480') + link('M160 82V98') + link('M480 82V98') +
        box(20, 98, 280, 70, 'People engine', ['Joiner · Mover · Leaver', 'driven by an HR CSV']) +
        box(340, 98, 280, 70, 'Server Health engine', ['read-only checks']) +
        link('M160 168V196') +
        box(20, 196, 280, 56, 'Dry-run preview', ['shows exactly what would change']) + link('M160 252V278') +
        box(20, 278, 280, 70, 'Execute', ['locked until the preview is clean', 'every step is logged']) + link('M160 348V376') +
        box(20, 376, 280, 62, 'Active Directory + file server', ['accounts · groups · home folders']) +
        link('M480 168V196') +
        box(340, 196, 280, 70, 'Checks', ['disk · DNS and time · services', 'event logs · AD replication · backups']) + link('M480 266V296') +
        box(340, 296, 280, 56, 'Report', ['Green / Yellow / Red']));

/* ---------- Project data + modal ---------- */
const projects = {
    'adminkit': {
        title: 'AdminKit',
        meta: 'Personal Lab Project · PowerShell · Windows Server 2022 + Hyper-V',
        overview: 'A PowerShell framework that automates the repetitive parts of managing Active Directory. It reads a CSV from HR and handles new joiners, movers and leavers safely, and it adds read-only server health checks. A web interface with sign-in lets a non-expert run everything from a browser. Built and tested end to end against a Windows Server 2022 domain in a Hyper-V lab.',
        problem: 'Joiner, mover and leaver changes are repetitive. Done by hand they are slow, and one missed step (an account left enabled, a wrong group) becomes a security problem.',
        approach: [
            'A People engine reads an HR CSV and runs the joiner, mover and leaver steps against Active Directory and the file server.',
            'A Server Health engine runs read-only checks and shows each one as Green, Yellow or Red.',
            'A web interface with sign-in and an on-screen guide lets a non-expert run both engines from a browser.',
            'Every change is previewed with a dry run first, and Execute stays locked until the preview is clean.'
        ],
        outcome: 'Open source (MIT) and covered by 50 automated tests, each fix deliberately broken to prove a test catches it. It is a lab project: it has not been tested on a production domain and should not be pointed at one without much more testing.',
        features: [
            'Joiners: creates the account in the right OU, adds the department groups, sets the manager, creates a restricted home folder and a welcome sheet with a temporary password',
            'Movers: moves the person to the new department and swaps the old department groups for the new ones',
            'Leavers: disables the account, removes access and archives the home folder (nothing is ever deleted)',
            'Server health checks: disk space, DNS and time, services, event logs, AD replication and backups',
            'Safety rules: protected accounts can never be touched, rows with a future start date wait, and a home folder is removed only after the archived copy is verified',
            'Honest logging: a failure is never reported as a success'
        ],
        highlight: ['What I learned', 'The happy path was the easy part. The real work was what happens when a group add is denied halfway through, when a second user with the same name joins, and when the tool runs from a PC that is not on the domain.'],
        stack: [
            ['Automation', 'PowerShell'],
            ['Lab environment', 'Windows Server 2022, Active Directory Domain Services, Hyper-V'],
            ['Quality', '50 automated tests, dry-run-first design, audit logging'],
            ['Licence', 'MIT (open source)']
        ],
        repo: 'AdminKit',
        links: [['Source code on GitHub', 'https://github.com/Ishadhisl/AdminKit', 'bxl-github']],
        diagrams: [{ title: 'How AdminKit works', svg: adminKitSvg }],
        note: 'Lab project built and tested in Hyper-V. Not for production use without further testing.',
        hideShots: true,
        video: 'images/projects/adminkit/demo.mp4',
        videoPoster: 'images/projects/adminkit/cover.webp',
        shotsDir: 'images/projects/adminkit',
        shots: [],
        captions: []
    },
    'smart-class': {
        title: 'Smart Class Management System (SCMS)',
        meta: 'Group Project (team of 4) · Uva Wellassa University',
        contribution: [
            'Developed student management.',
            'Developed teacher and subject management.',
            'Developed the WhatsApp notification system for parents.'
        ],
        overview: 'An AI-powered, full-stack web platform built for Thusitha Academy to digitise daily tuition-class operations and tackle proxy attendance. Attendance is checked in three layers: a live QR scan, an AI headcount from CCTV images, and face verification only when the two counts do not match.',
        features: [
            'Live QR attendance with session-specific codes',
            'CCTV headcount with YOLOv8 and a dual face detector (dlib HOG + MediaPipe)',
            'Conditional face verification (128-D dlib encodings) when the QR and AI counts differ',
            'Student, teacher and parent portals with role-based access',
            'Study area booking with countdowns, exam results and automated receipts',
            'Moodle LMS integration (SSO and enrollment sync), PayHere payments and automated WhatsApp alerts'
        ],
        highlight: ['Layered attendance validation', 'Instead of relying on QR scanning alone, the system compares the QR count with an AI headcount of the hall, and runs face verification only when they do not match.'],
        stack: [
            ['Frontend', 'React 19, Vite, Tailwind CSS 4'],
            ['Backend', 'Node.js, Express.js (REST API, JWT, parameterized PostgreSQL queries)'],
            ['Database', 'PostgreSQL (Neon)'],
            ['AI microservice', 'Python, FastAPI, YOLOv8, OpenCV, dlib, MediaPipe'],
            ['Integrations', 'Moodle LMS, PayHere, WhatsApp (Baileys)'],
            ['Deployment', 'Vercel, Render, Docker']
        ],
        repo: 'Smart-Class-Management-System-IIT-Group-3',
        links: [
            ['Live demo', 'https://scms-frontend-lac.vercel.app', 'bx-link-external'],
            ['Source code on GitHub', 'https://github.com/Ishadhisl/Smart-Class-Management-System-IIT-Group-3', 'bxl-github']
        ],
        diagrams: [
            { title: 'System architecture', svg: smartSystemSvg },
            { title: 'Layered attendance validation', svg: smartFlowSvg }
        ],
        note: 'The web app runs on free-tier hosting, so the heavy AI vision service is limited in the live demo. See the repository for the AI features.',
        shotsDir: 'images/projects/scms',
        shots: ['4.jpg', '2.jpg', '1.jpg', '8.jpg', '6.jpg', '5.jpg', '7.jpg', '3.jpg'],
        captions: [
            'Public institute website (Sinhala)',
            'Admin dashboard: students, users, income and quick actions',
            'Student home: enrolled classes',
            'QR attendance: live session QR with present / absent counts',
            'AI attendance observation: CCTV upload and QR vs AI head-count mismatch alert',
            'Student exams and results with grades',
            'Learning materials (Moodle integration)',
            'Online class fee payment (PayHere sandbox)'
        ]
    },
    'dodoo': {
        title: 'Dodoo',
        meta: 'Solo Full-Stack Project · Evolving MVP · Cloud-Deployed',
        overview: 'A pet care platform that brings useful services together for pet owners across Sri Lanka. Owners can keep pet profiles and health records, get basic AI health guidance in English or Sinhala, browse moderator-reviewed adoption listings, find nearby care centers and shop for pet supplies with delivery to all 25 districts.',
        features: [
            'Pet profiles and health records',
            'Basic AI health guidance in English or Sinhala, with optional photos',
            'Moderator-reviewed adoption listings and a care center finder',
            'Pet supplies shop with cart and PayHere checkout (sandbox mode)',
            'Role-Based Access Control (RBAC) authentication',
            'Containerized with Docker and Docker Compose, with CI/CD through GitHub Actions on Render/Neon'
        ],
        stack: [
            ['Frontend & Framework', 'Next.js, React, TypeScript'],
            ['Database & ORM', 'PostgreSQL (Neon), Prisma'],
            ['Auth & Validation', 'Better Auth, Zod, RBAC'],
            ['Storage', 'Supabase (S3-compatible)'],
            ['DevOps & Deployment', 'Docker, Docker Compose, GitHub Actions, Render']
        ],
        repo: 'Dodoo',
        links: [
            ['Live demo', 'https://dodoo-lvti.onrender.com', 'bx-link-external'],
            ['Source code on GitHub', 'https://github.com/Ishadhisl/Dodoo', 'bxl-github']
        ],
        note: 'Dodoo is an evolving MVP. Payments currently use PayHere sandbox mode, so no real payments are taken.',
        shotsDir: 'images/projects/dodoo',
        shots: ['3.jpg', '2.jpg', '4.jpg', '1.jpg', '5.jpg', '6.jpg'],
        captions: [
            'Home page: find care near you',
            'Adoption listings',
            'Ask Dodoo: basic AI health guidance in English or Sinhala',
            'Articles and the pet supplies shop',
            'Shopping cart',
            'Checkout with PayHere (sandbox)'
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
    },
    'research': {
        title: 'Explainable Cloud Task Failure Prediction',
        meta: 'Final-Year Research Project (team of 3) · Uva Wellassa University · Proposal completed',
        overview: 'A research proposal for an explainable framework that detects cloud task failures before they terminate and points to the resource behind each alert (CPU, memory, disk I/O or network), so administrators can see why a task is at risk. It is designed to be evaluated on historical Google Cluster trace data through a chronological streaming simulation.',
        problem: 'Most cloud failure prediction is reactive: a failure is flagged only after the task has ended, and the model cannot explain what went wrong. The result is wasted computation, delayed workloads and SLA violations.',
        approach: [
            'Learn normal task behaviour from the Google Cluster Traces with OmniAnomaly, and compare it with other anomaly detectors.',
            'Use SHAP to show which resource is driving each alert.',
            'Evaluate on historical trace data through a chronological streaming simulation.'
        ],
        approachTitle: 'Planned Approach',
        outcomeTitle: 'Status',
        outcome: 'The proposal is complete. The research is still in progress, so no results are reported yet.',
        features: [
            'Early (pre-termination) detection of cloud task failures',
            'Resource-level root cause attribution (CPU, memory, disk I/O, network)',
            'Explainable alerts that administrators can act on'
        ],
        stack: [
            ['Data', 'Google Cluster Traces'],
            ['Detection', 'OmniAnomaly and other anomaly detectors for comparison'],
            ['Explainability', 'SHAP'],
            ['Lab', 'AI, Data Intelligence and Computational Analytics Laboratory, Department of Computer Science and Informatics']
        ],
        links: [],
        note: 'Research in progress. Group work with two teammates under academic supervision.',
        hideShots: true,
        shotsDir: 'images/projects/research',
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
    const shotsHtml = (videoHtml || galleryHtml) ? `${videoHtml}${galleryHtml}` : (p.hideShots ? '' : `<p class="modal-empty">${esc(t('m.noshots'))}</p>`);
    modalContent.innerHTML = `
        <h3 id="modal-title">${esc(p.title)}</h3>
        <p class="project-meta">${esc(p.meta)}</p>
        <p class="modal-text">${esc(p.overview)}</p>
        <div class="modal-shots" id="modal-shots">${shotsHtml}</div>
        ${p.problem ? `<div class="case-study">
            <h4>${esc(t('m.problem'))}</h4><p class="modal-text">${esc(p.problem)}</p>
            <h4>${esc(p.approachTitle || t('m.approach'))}</h4>${list(p.approach)}
            <h4>${esc(p.outcomeTitle || t('m.outcome'))}</h4><p class="modal-text">${esc(p.outcome)}</p>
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
const certs = (window.CERTIFICATES || []).map(c => ({ ...c, base: c.file ? c.file.slice(0, c.file.lastIndexOf('.')) : '' }));
const certCountEl = $('#cert-count');
if (certCountEl) certCountEl.dataset.target = certs.length;

const CERT_VISIBLE = 6;
const certGrid = $('#cert-grid');
const certToggle = $('#cert-toggle');
let certsExpanded = false;

certGrid.innerHTML = certs.map((c, i) => `
    <article class="cert-card has-img${i >= CERT_VISIBLE ? ' cert-extra' : ''}" data-i="${i}">
        <button type="button" class="cert-thumb" aria-label="${c.file ? 'View certificate' : 'Certificate'}: ${esc(c.title)}"><i class='bx bx-award'></i>${c.file ? `<img src="images/certificates/thumbs/${esc(c.base)}.webp" alt="${esc(c.title)} certificate" width="600" height="424" loading="lazy" onerror="this.onerror=null;this.src='images/certificates/${esc(c.file)}'">` : ''}</button>
        <div class="cert-body">
            <h3>${esc(c.title)}</h3>
            <p>${esc(c.issuer)}</p>
            <span class="cert-year">${esc(c.date)}</span>
        </div>
    </article>`).join('');

// The grid shows small WebP thumbnails (made automatically); the lightbox opens the full-size image.
// Certificates without an image yet (no "file") are shown as a card only; the lightbox lists the ones that have an image.
const certWithImg = certs.filter(c => c.file);
const certItems = certWithImg.map(c => ({ src: `images/certificates/${c.file}`, caption: c.title }));
$$('.cert-card', certGrid).forEach(card => {
    card.addEventListener('click', () => {
        const idx = certWithImg.indexOf(certs[+card.dataset.i]);
        if (idx >= 0) openLightbox(certItems, idx);
    });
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
const CV_URL = 'cv/Ishadhi_Paranage_CV.pdf?v=20261226';

const paletteItems = [
    { group: 'Go to', label: 'Home', icon: 'bx-home', keys: 'top start hero intro', run: () => goTo('home') },
    { group: 'Go to', label: 'About', icon: 'bx-user', keys: 'me bio who', run: () => goTo('about') },
    { group: 'Go to', label: 'Education and experience', icon: 'bx-book', keys: 'university degree internship work experience', run: () => goTo('education') },
    { group: 'Go to', label: 'Skills', icon: 'bx-code-alt', keys: 'technologies stack tools azure windows server powershell python', run: () => goTo('skills') },
    { group: 'Go to', label: 'Projects', icon: 'bx-briefcase', keys: 'work portfolio apps', run: () => goTo('projects') },
    { group: 'Go to', label: 'Certificates', icon: 'bx-award', keys: 'courses certifications workshops', run: () => goTo('certificates') },
    { group: 'Go to', label: 'Contact', icon: 'bx-envelope', keys: 'form message hire reach', run: () => goTo('contact') },
    { group: 'Projects', label: 'AdminKit', icon: 'bx-terminal', keys: 'powershell active directory joiner mover leaver server health automation', run: () => openProject('adminkit') },
    { group: 'Projects', label: 'Smart Class Management System', icon: 'bx-qr-scan', keys: 'smart class attendance react ai yolo qr', run: () => openProject('smart-class') },
    { group: 'Projects', label: 'Dodoo', icon: 'bx-cloud', keys: 'pet care nextjs typescript prisma docker', run: () => openProject('dodoo') },
    { group: 'Projects', label: 'Finpredict', icon: 'bx-line-chart', keys: 'credit limit machine learning flask scikit', run: () => openProject('finpredict') },
    { group: 'Projects', label: 'Explainable Cloud Task Failure Prediction', icon: 'bx-bulb', keys: 'research cloud failure shap omnianomaly anomaly', run: () => openProject('research') },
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
