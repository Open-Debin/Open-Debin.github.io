'use strict';

(() => {
  const { profile, publications, cvFiles = {}, assetVersions = {} } = window.DEBIN_DATA;
  const assetURL = path => assetVersions[path] ? `${path}?v=${assetVersions[path]}` : path;
  const campusSelection = {
  "ucas": {
    "file": "ucas-yanqihu-winter.webp",
    "width": 1024,
    "height": 1536,
    "focus": "41%",
    "top": "-65%",
    "displayHeight": "175%"
  },
  "qmul": {
    "file": "qmul-clock-lawn.jpeg",
    "width": 2490,
    "height": 2815,
    "focus": "50%",
    "top": "0%",
    "displayHeight": "100%"
  }
};
  window.addEventListener('resize', setCampusPhotography, { passive: true });
  function setCampusPhotography() {
    Object.entries(campusSelection).forEach(([school, photo]) => {
      const img = document.querySelector(`.campus-side--${school} .campus-side-image img`);
      if (!window.matchMedia('(min-width: 1440px)').matches) return;
      img.src = assetURL(`assets/campus/${photo.file}`);
      img.width = photo.width; img.height = photo.height;
      Object.assign(img.style, { left: '0', top: photo.top, width: '100%', height: photo.displayHeight, objectFit: 'cover', objectPosition: `${photo.focus} center`, transform: 'none' });
    });
  }
  const validFilters = new Set(['selected', 'all', 'generation', 'evaluation', 'learning', 'affect']);
  let language = document.documentElement.lang === 'en' ? 'en' : 'zh';
  let filter = 'selected';
  let navigationFrame = 0;
  let cleanupNews = () => {};

  const strings = {
    zh: {
      about: '关于我', research: '研究方向', news: '近期动态', publications: '研究论文',
      experience: '科研与工作经历', education: '教育背景', service: '学术服务',
      skills: '专业技能', honors: '荣誉与科研资助', beyond: '科研之外',
      aboutKicker: 'COMPUTER VISION & GENERATIVE AI', researchKicker: 'Research interests',
      newsKicker: 'Recent updates', publicationsKicker: 'Publications', experienceKicker: 'Experience',
      educationKicker: 'Education', serviceKicker: 'Academic service', skillsKicker: 'Technical skills',
      honorsKicker: 'Honors & awards', beyondKicker: 'Beyond research',
      intro: '你好，我是 Debin。', advisors: '博士导师：',
      cv: '查看中文简历', otherCV: 'English CV', email: '邮箱', contact: '学术交流与研究合作',
      categories: { selected: '代表论文', all: '全部', generation: '生成与编辑', evaluation: '模型评估', learning: '高效学习', affect: '情感理解' },
      viewResearch: '查看相关论文', paper: '论文', publication: '出版页', code: '代码', details: '研究详情', technique: '核心技术', result: '结果与贡献',
      showing: (n, total) => `展示 ${n} / ${total} 篇论文 · 本人姓名加粗；* 表示共同第一作者`,
      conferenceReview: '会议审稿', journalReview: '期刊审稿', teaching: '课程助教', teachingExperience: '教学经历', teachingExperienceKicker: 'Teaching experience',
      moreAwards: n => `查看其余 ${n} 项荣誉、活动与资助`, updated: '最近更新',
      theme: '切换深浅色', menu: '打开导航', top: '返回顶部',
    },
    en: {
      about: 'About', research: 'Research interests', news: 'Latest news', publications: 'Publications',
      experience: 'Research & work experience', education: 'Education', service: 'Academic service',
      skills: 'Technical skills', honors: 'Honors & research support', beyond: 'Beyond research',
      aboutKicker: 'COMPUTER VISION & GENERATIVE AI', researchKicker: 'Research interests',
      newsKicker: 'Recent updates', publicationsKicker: 'Selected work', experienceKicker: 'Experience',
      educationKicker: 'Academic background', serviceKicker: 'Academic community', skillsKicker: 'Tools & methods',
      honorsKicker: 'Honors & awards', beyondKicker: 'A little more about me',
      intro: 'Hello, I’m Debin.', advisors: 'PhD advisors: ',
      cv: 'View English CV', otherCV: '中文简历', email: 'Email', contact: 'Research conversations & collaboration',
      categories: { selected: 'Selected Publications', all: 'All papers', generation: 'Generation & Editing', evaluation: 'Evaluation', learning: 'Efficient learning', affect: 'Affect understanding' },
      viewResearch: 'Related publications', paper: 'Paper', publication: 'Publication', code: 'Code', details: 'Research details', technique: 'Key techniques', result: 'Results & contribution',
      showing: (n, total) => `Showing ${n} of ${total} papers · My name is in bold; * denotes equal contribution`,
      conferenceReview: 'Conference reviewer', journalReview: 'Journal reviewer', teaching: 'Teaching assistant', teachingExperience: 'Teaching experience', teachingExperienceKicker: 'Teaching assistantships',
      moreAwards: n => `Show ${n} more honors, activities & grants`, updated: 'Updated',
      theme: 'Toggle light / dark theme', menu: 'Open navigation', top: 'Back to top',
    },
  };
  const paths = {
    language: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a17 17 0 0 1 0 18 17 17 0 0 1 0-18Z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
    spark: '<path d="m12 3 2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4L12 3Z"/><path d="m20 2 .5 1.5L22 4l-1.5.5L20 6l-.5-1.5L18 4l1.5-.5L20 2Z"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1.5"/><path d="m3 17 5-5 4 4 4-6 5 7"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5L16 8Z"/>',
    chart: '<path d="M4 3v17h17M8 15l4-5 4 2 5-7"/><path d="M17 5h4v4"/>',
    layers: '<path d="m12 3 10 5-10 5L2 8l10-5ZM2 12l10 5 10-5M2 16l10 5 10-5"/>',
    news: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4M12 2V1"/>',
    paper: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
    work: '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 12c5 4 13 4 18 0M10 14h4"/>',
    education: '<path d="m2 9 10-6 10 6-10 6L2 9ZM6 12v6c4 3 8 3 12 0v-6M22 9v9"/>',
    teaching: '<rect x="12" y="2" width="18" height="14" rx="1.5"/><path d="M18 6h8M18 10h5M23 16v3"/><circle cx="6" cy="6" r="2.5"/><path d="M2 18v-3a4 4 0 0 1 4-4h2l6-4M9 14v4"/><circle cx="6" cy="23" r="2.1"/><circle cx="16" cy="23" r="2.1"/><circle cx="26" cy="23" r="2.1"/><path d="M2 31v-1a4 4 0 0 1 8 0v1M12 31v-1a4 4 0 0 1 8 0v1M22 31v-1a4 4 0 0 1 8 0v1"/>',
    service: '<circle cx="9" cy="8" r="3"/><path d="M2 20v-2a7 7 0 0 1 14 0v2M17 5a3 3 0 0 1 0 6M19 20v-2a6 6 0 0 0-2-4"/>',
    code: '<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-3-15-2 18"/>',
    trophy: '<path d="M8 3h8v6a4 4 0 0 1-8 0V3ZM8 5H4v3a4 4 0 0 0 5 4m7-7h4v3a4 4 0 0 1-5 4M12 13v6m-4 2h8M8 19h8"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 6 10 7L22 6"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
    github: '<path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8" />\n',
    scholar: '<path d="M5.242 13.769L0 9.5 12 0l12 9.5-5.242 4.269C17.548 11.249 14.978 9.5 12 9.5c-2.977 0-5.548 1.748-6.758 4.269zM12 10a7 7 0 1 0 0 14 7 7 0 0 0 0-14z" />',
    linkedin: '<path d="M0 1.146C0 .513.526 0 1.175 0h13.65C15.474 0 16 .513 16 1.146v13.708c0 .633-.526 1.146-1.175 1.146H1.175C.526 16 0 15.487 0 14.854zm4.943 12.248V6.169H2.542v7.225zm-1.2-8.212c.837 0 1.358-.554 1.358-1.248-.015-.709-.52-1.248-1.342-1.248S2.4 3.226 2.4 3.934c0 .694.521 1.248 1.327 1.248zm4.908 8.212V9.359c0-.216.016-.432.08-.586.173-.431.568-.878 1.232-.878.869 0 1.216.662 1.216 1.634v3.865h2.401V9.25c0-2.22-1.184-3.252-2.764-3.252-1.274 0-1.845.7-2.165 1.193v.025h-.016l.016-.025V6.169h-2.4c.03.678 0 7.225 0 7.225z"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
    book: '<path d="M12 5c-4-2-7-2-10 0v15c3-2 6-2 10 0 4-2 7-2 10 0V5c-3-2-6-2-10 0Zm0 0v15"/>',
    cup: '<path d="M3 7h14v7a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V7Zm14 0h2a3 3 0 0 1 0 6h-2M3 22h16M7 2v2m4-2v2"/>',
    swimming: '<circle cx="17" cy="6" r="2"/><path d="m4 12 5-5 5 3 3 3M9 7l-1-4M2 17q2.5-3 5 0t5 0 5 0 5 0M2 21q2.5-3 5 0t5 0 5 0 5 0"/>',
    dumbbell: '<rect x="3" y="6" width="4" height="12" rx="1"/><rect x="17" y="6" width="4" height="12" rx="1"/><path d="M7 12h10M1 9v6M23 9v6"/>',
    hiking: '<circle cx="13" cy="4" r="2"/><path d="m12 8-2 6 5 3 2 5M10 14 6 22M12 8l4 4 4 1M20 10v12M7 8h2v6H5v-4a2 2 0 0 1 2-2Z"/>',
    incense: '<path d="M3 14h18M5 14a7 7 0 0 0 14 0M8 21h8M12 14V8M12 5c-3-2 3-2 0-4"/>',
    leaf: '<path d="M20 3C10 1 3 6 3 13a7 7 0 0 0 7 7c7 0 11-7 10-17ZM3 22 16 8M8 17v-6m0 6h6"/>',
  };
  const icon = name => `<svg viewBox="${['github', 'linkedin'].includes(name) ? '0 0 16 16' : name === 'teaching' ? '0 0 32 32' : '0 0 24 24'}" aria-hidden="true">${paths[name] || paths.paper}</svg>`;
  const escape = text => String(text ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const local = value => value && typeof value === 'object' && !Array.isArray(value) && 'zh' in value ? value[language] : value;
  const text = value => escape(local(value));
  const external = (url, label, className = '') => `<a href="${escape(url)}" class="${className}" target="_blank" rel="noopener noreferrer">${label}</a>`;
  const heading = (id, name, symbol) => `<div class="section-heading"><span class="section-icon">${icon(symbol)}</span><h2 id="${id}-heading">${strings[language][name]}</h2><span class="section-kicker">${strings[language][`${name}Kicker`]}</span></div>`;
  const institutionLogos = {
    UCL: 'assets/institutions/ucl.png',
    OX: 'assets/institutions/oxford-mark.webp',
    QM: 'assets/institutions/qmul-navy.svg',
    HW: 'assets/institutions/huawei.svg',
    ED: 'assets/institutions/edinburgh-mark.webp',
    UCAS: 'assets/institutions/ucas-mark.webp',
    SJ: 'assets/institutions/sjzu-mark.webp',
  };
  const mark = code => `<span class="institution-mark${institutionLogos[code] ? ' has-logo' : ''}" data-logo="${escape(code)}" aria-hidden="true">${institutionLogos[code] ? `<img data-institution-logo="${escape(code)}" src="${assetURL(institutionLogos[code])}" alt="" width="40" height="40">` : escape(code)}</span>`;

  function setSchoolBranding() {
    const dark = document.documentElement.dataset.theme === 'dark';
    const suffix = dark ? '-night' : '';
    for (const school of ['qmul', 'ucas']) {
      const stacked = school === 'qmul' && language === 'zh' && window.matchMedia('(min-width: 1600px) and (max-width: 1849px)').matches;
      document.getElementById(`campus-${school}-wordmark`).src = assetURL(`assets/institutions/${school}-wordmark-${language}${stacked ? '-stacked' : ''}${suffix}.svg`);
    }
    const nightMarks = {
      UCAS: 'assets/institutions/ucas-mark-night.webp',
      QM: 'assets/institutions/qmul-crown-night.svg',
      UCL: 'assets/institutions/ucl-night.webp',
    };
    document.querySelectorAll('[data-institution-logo]').forEach(img => {
      const code = img.dataset.institutionLogo;
      img.src = assetURL(dark && nightMarks[code] ? nightMarks[code] : institutionLogos[code]);
    });
    document.querySelectorAll('[data-campus-emblem]').forEach(img => {
      img.src = assetURL(dark ? 'assets/institutions/qmul-crown-night.svg' : 'assets/institutions/qmul.svg');
    });
    document.querySelectorAll('[data-campus-label]').forEach(label => {
      label.textContent = language === 'zh' ? (label.dataset.campusLabel === 'QM' ? '玛丽女王' : '国科大') : (label.dataset.campusLabel === 'QM' ? 'QMUL' : 'UCAS');
    });
    const themeButton = document.getElementById('theme-switch');
    const label = language === 'zh'
      ? (dark ? '切换浅色模式' : '切换深色模式')
      : (dark ? 'Switch to light mode' : 'Switch to dark mode');
    themeButton.setAttribute('aria-label', label);
    themeButton.setAttribute('aria-pressed', String(dark));
    themeButton.title = label;
    themeButton.innerHTML = dark
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="5"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 13.1A9 9 0 0 1 10.9 3.2 9 9 0 1 0 20.8 13.1Z"/></svg>';
    document.querySelector('meta[name="theme-color"]').content = dark ? '#414b5a' : '#f4f8ff';
  }

  function renderProfile() {
    const t = strings[language];
    const cv = language === 'zh' ? 'CN' : 'EN';
    const other = language === 'zh' ? 'EN' : 'CN';
    document.querySelector('#profile').innerHTML = `
      <div class="portrait-wrap"><picture>
        ${[['mobile', '(max-width: 650px)'], ['low', '(min-width: 851px) and (max-height: 700px)'], ['short', '(min-width: 851px) and (max-height: 850px)'], ['medium', '(min-width: 851px) and (max-height: 950px)'], ['tall', '(min-width: 851px)']].map(([name, media]) => `<source media="${media}" srcset="${assetURL(`assets/portrait-${name}-600.jpg`)} 600w, ${assetURL(`assets/portrait-${name}-1200.jpg`)} 1200w" sizes="${name === 'mobile' ? 'calc(100vw - 34px)' : '(max-width: 1120px) 263px, 298px'}">`).join('')}
        <img class="portrait" src="${assetURL('assets/portrait.jpg')}" alt="${language === 'zh' ? '孟锝斌的照片' : 'Portrait of Debin Meng'}" width="1500" height="1000" fetchpriority="high" decoding="async"></picture></div>
      <div class="profile-info">
        <div class="profile-names"><h1 class="profile-name">${text(profile.name)}</h1>
        <p class="profile-english">${language === 'zh' ? 'Debin Meng' : '孟锝斌'}</p></div>
        <div class="profile-actions" role="group" aria-label="${language === 'zh' ? '语言与简历' : 'Language and CV'}">
        <button type="button" class="profile-language" data-language="${language === 'zh' ? 'en' : 'zh'}" lang="${language === 'zh' ? 'en' : 'zh-CN'}">${icon('language')}${language === 'zh' ? 'View this page in English' : '查看中文主页'}</button>
        <div class="profile-cvs"><a class="cv-button" href="${escape(cvFiles[cv] || `files/CV_Debin_Meng_${cv}.pdf`)}" target="_blank" rel="noopener">${icon('download')}${t.cv}</a>
        <a class="cv-other" href="${escape(cvFiles[other] || `files/CV_Debin_Meng_${other}.pdf`)}" target="_blank" rel="noopener">${t.otherCV}</a></div>
        </div>
        <div class="profile-role">${text(profile.role)}</div>
        <div class="affiliation"><img class="affiliation-logo" data-institution-logo="QM" src="${assetURL(institutionLogos.QM)}" alt="" width="32" height="32"><span>${text(profile.institution)}${language === 'zh' ? ' <span class="institution-short">（QMUL）</span>' : ''}</span></div>
        <div class="profile-location">${icon('pin')}${text(profile.location)}</div>
        <div class="stats">${profile.stats.map(stat => `<div${stat.description ? ` title="${text(stat.description)}" aria-label="${text(stat.description)}"` : ''}><span class="stat-value">${escape(stat.value)}</span><span class="stat-label">${stat.labelLines ? local(stat.labelLines).map(line => `<span>${escape(line)}</span>`).join(' ') : text(stat.label)}</span></div>`).join('')}</div>
        <div class="social-links">${external(profile.links.scholar, `${icon('scholar')}<span>Google Scholar</span>`, 'social-pill social-pill--scholar')}${external(profile.links.github, `${icon('github')}<span>GitHub</span>`, 'social-pill social-pill--github')}${external(profile.links.linkedin, `${icon('linkedin')}<span>LinkedIn</span>`, 'social-pill social-pill--linkedin')}</div>
        <div class="profile-contacts"><a class="profile-email" href="mailto:${escape(profile.email)}">${icon('mail')}<span>${escape(profile.email)}</span></a><a class="profile-email profile-email--secondary" href="mailto:${escape(profile.secondaryEmail)}" aria-label="${language === 'zh' ? '国科大联系邮箱' : 'UCAS contact email'}">${icon('mail')}<span>${escape(profile.secondaryEmail)}</span></a></div>

      </div>`;
    document.querySelector('#sidebar-note').hidden = true;
  }

  function renderAbout() {
    const t = strings[language];
    const aboutParagraph = item => {
      let body = text(item);
      const emphases = language === 'zh'
        ? ['具备独立开展科研的能力', '具备全英文环境下的科研、协作与教学能力']
        : ['I have developed the ability to conduct independent research.', 'I work effectively in English'];
      emphases.forEach(phrase => { body = body.replace(phrase, `<strong>${phrase}</strong>`); });
      body = body.replace('RAIDO', '<a href="https://raido-project.eu/consortium/" target="_blank" rel="noopener noreferrer">RAIDO</a>');
      return `<p class="about-copy">${body}</p>`;
    };
    document.querySelector('#about').innerHTML = `
      <h2 class="intro-eyebrow" id="about-heading">${icon('spark')}${t.intro}</h2>
      ${profile.about.filter(item => local(item)?.trim()).map(aboutParagraph).join('')}
      <p class="advisor-line">${t.advisors}${profile.advisors.map(a => external(a.url, escape(a.name))).join(language === 'zh' ? '、' : ' &amp; ')}</p>`;
  }

  function renderResearch() {
    document.querySelector('#research').innerHTML = `${heading('research', 'research', 'compass')}<div class="research-grid">${profile.research.map(item => `
      <article class="research-item">${icon(item.icon)}<h3>${text(item.title)}</h3><p>${text(item.text)}</p>
      <div class="tag-row">${item.tags.map(tag => `<span class="tag">${escape(tag)}</span>`).join('')}</div>
      <button class="research-link" type="button" data-research="${escape(item.category)}">${strings[language].viewResearch}</button></article>`).join('')}</div>`;
  }

  function newsSummary(item) {
    let title = text(item.title);
    (item.emphasis?.[language] || []).forEach(phrase => {
      const escaped = escape(phrase);
      title = title.replace(escaped, `<strong>${escaped}</strong>`);
    });
    if (item.paperId) return `<a href="#paper-${item.paperId}" data-paper-jump="${item.paperId}">${title}</a>`;
    if (item.url) return `<a href="${escape(item.url)}" target="_blank" rel="noopener noreferrer">${title}</a>`;
    return title;
  }

  function renderNews() {
    cleanupNews();
    const zh = language === 'zh';
    const label = zh ? '近期动态时间轴，可上下滚动' : 'Recent updates timeline, scroll to browse';
    document.querySelector('#news').innerHTML = `${heading('news', 'news', 'news')}
      <div class="news-viewport"><div class="news-scroll" tabindex="0" role="region" aria-label="${label}"><div class="news-list">${profile.news.map((item, index) => `
        <article class="news-item${index === 0 ? ' news-item--latest' : ''}"><time class="news-date">${escape(item.date)}</time><div>
        <p class="news-title">${newsSummary(item)}</p>
        ${index === 0 ? '<span class="news-new">New</span>' : ''}</div></article>`).join('')}</div></div><input class="news-slider" type="range" min="0" max="100" step="0.1" value="0" aria-label="${zh ? '滚动近期动态' : 'Scroll recent updates'}" aria-orientation="vertical"></div>
      <div class="news-controls"><span>${zh ? '可上下滚动 · 移入暂停' : 'Scroll to browse · Hover to pause'}</span><button class="news-autoscroll" type="button"></button></div>`;
    const scroller = document.querySelector('#news .news-scroll');
    const button = document.querySelector('#news .news-autoscroll');
    const slider = document.querySelector('#news .news-slider');
    let running = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let hovered = false, focused = false, visible = false;
    let frame = 0, lastTime = 0, endTime = 0, scrollPosition = 0, manualUntil = performance.now() + 2500;
    const updateButton = () => {
      button.textContent = running ? (zh ? '暂停自动滚动' : 'Pause auto-scroll') : (zh ? '开启自动滚动' : 'Start auto-scroll');
      button.setAttribute('aria-pressed', String(running));
    };
    const animate = now => {
      const elapsed = Math.min(now - lastTime, 100);
      lastTime = now;
      if (running && !hovered && !focused && !document.hidden && now >= manualUntil && scroller.scrollHeight > scroller.clientHeight + 1) {
        if (scroller.scrollTop >= scroller.scrollHeight - scroller.clientHeight - 1) {
          if (!endTime) endTime = now;
          if (now - endTime > 3500) { scroller.scrollTop = 0; scrollPosition = 0; endTime = 0; manualUntil = now + 2500; }
        } else { scrollPosition += elapsed * 0.005; scroller.scrollTop = scrollPosition; endTime = 0; }
      } else { scrollPosition = scroller.scrollTop; }
      if (visible) frame = requestAnimationFrame(animate);
    };
    const observer = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      cancelAnimationFrame(frame);
      if (visible) { lastTime = performance.now(); frame = requestAnimationFrame(animate); }
    }, { threshold: 0.15 });
    observer.observe(scroller);
    scroller.addEventListener('mouseenter', () => { hovered = true; });
    scroller.addEventListener('mouseleave', () => { hovered = false; lastTime = performance.now(); });
    scroller.addEventListener('focusin', () => { focused = true; });
    scroller.addEventListener('focusout', event => { focused = scroller.contains(event.relatedTarget); });
    ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(type => scroller.addEventListener(type, () => { manualUntil = performance.now() + 12000; endTime = 0; }, { passive: true }));
    scroller.addEventListener('scroll', () => {
      const max = scroller.scrollHeight - scroller.clientHeight;
      slider.value = max > 0 ? String(scroller.scrollTop / max * 100) : '0';
    }, { passive: true });
    slider.addEventListener('input', () => {
      manualUntil = performance.now() + 12000;
      scroller.scrollTop = Number(slider.value) / 100 * (scroller.scrollHeight - scroller.clientHeight);
      scrollPosition = scroller.scrollTop;
    });
    slider.addEventListener('focus', () => { focused = true; });
    slider.addEventListener('blur', () => { focused = false; });
    button.addEventListener('click', () => { running = !running; manualUntil = performance.now(); lastTime = performance.now(); updateButton(); });
    updateButton();
    cleanupNews = () => { cancelAnimationFrame(frame); observer.disconnect(); };
  }

  function renderPublications() {
    const t = strings[language];
    const shown = publications.filter(p => filter === 'all' || (filter === 'selected' ? p.selected : (p.categories || [p.category]).includes(filter)));
    document.querySelector('#publications').innerHTML = `${heading('publications', 'publications', 'paper')}
      <div class="publication-toolbar"><div class="filters" role="group" aria-label="${language === 'zh' ? '论文分类' : 'Publication categories'}">
      ${Object.entries(t.categories).map(([key, label]) => `<button class="filter-button" type="button" data-filter="${key}" aria-pressed="${filter === key}">${label}</button>`).join('')}</div></div>
      <p class="publication-count" aria-live="polite">${t.showing(shown.length, publications.length)}</p>
      <div class="publication-list">${shown.map(p => {
        const symbol = p.category === 'generation' ? 'spark' : p.category === 'evaluation' ? 'chart' : p.category === 'learning' ? 'layers' : 'user';
        const figure = p.image
          ? `<a class="paper-visual" href="assets/papers/${escape(p.image)}" target="_blank" rel="noopener" title="${language === 'zh' ? '查看原图' : 'View full-size figure'}" aria-label="${escape(p.short)} · ${language === 'zh' ? '查看论文插图原图' : 'View full-size paper figure'}"><img src="assets/papers/thumbnails/${escape(p.image.replace(/\.[^.]+$/, '-small.webp'))}" srcset="assets/papers/thumbnails/${escape(p.image.replace(/\.[^.]+$/, '-small.webp'))} 480w, assets/papers/thumbnails/${escape(p.image.replace(/\.[^.]+$/, '.webp'))} 900w" sizes="(max-width: 650px) calc(100vw - 100px), (max-width: 1120px) 145px, 180px" alt="${escape(p.short)} ${language === 'zh' ? '论文插图' : 'paper illustration'}" loading="lazy"></a>`
          : `<div class="paper-visual symbolic" aria-hidden="true">${icon(symbol)}<span>${escape(p.short)}</span></div>`;
        const authors = escape(p.authors).replace(/Debin Meng/g, '<strong>Debin Meng</strong>');
        const publicationLabel = p.publicationLabel ? text(p.publicationLabel) : t.publication;
        return `<article class="paper" id="paper-${p.id}">${figure}<div>
          <h3 class="paper-title">${external(p.publication || p.arxiv || p.paper, escape(p.title))}</h3>
          <p class="paper-authors">${authors}</p>
          <div class="paper-meta"><div class="paper-badges"><span class="venue">${escape(p.venue)}</span><span class="authorship">${text(p.role)}</span></div>
          <div class="paper-links">${p.publication ? external(p.publication, `${icon('book')}${publicationLabel}`, 'paper-link') : ''}${p.arxiv ? external(p.arxiv, `${icon('paper')}arXiv`, 'paper-link') : ''}${p.code ? external(p.code, `${icon('code')}${t.code}`, 'paper-link paper-link--code') : ''}</div></div>
          <p class="paper-desc">${text(p.description)}</p>
          <details class="paper-details"><summary>${t.details}</summary><p><strong>${t.technique}：</strong>${text(p.tech)}</p><p><strong>${t.result}：</strong>${text(p.result)}</p>${p.detailImage ? `<figure class="paper-method-figure"><a href="assets/papers/${escape(p.detailImage)}" target="_blank" rel="noopener" aria-label="${language === 'zh' ? '查看方法图原图' : 'View full-size method figure'}"><img src="assets/papers/${escape(p.detailImage)}" alt="${text(p.figureCaption)}" loading="lazy"></a><figcaption>${text(p.figureCaption)}</figcaption></figure>` : ''}</details>
        </div></article>`;
      }).join('')}</div>`;
  }

  function renderExperience() {
    document.querySelector('#experience').innerHTML = `${heading('experience', 'experience', 'work')}<ol class="timeline">${profile.experience.map(item => `
      <li class="timeline-item">${mark(item.logo)}<div><div class="entry-top"><h3 class="entry-title">${text(item.institution)}</h3><span class="entry-period">${escape(item.period)}</span></div>
      <p class="entry-role">${text(item.role)}${item.badge ? `<span class="entry-badge">${text(item.badge)}</span>` : ''}</p>
      <span class="entry-location">${text(item.location)}</span>
      ${local(item.description).length ? `<ul class="entry-desc">${local(item.description).map(d => `<li>${escape(d)}</li>`).join('')}</ul>` : ''}
      ${item.paperIds?.length ? `<div class="experience-papers"><span>${language === 'zh' ? '相关论文：' : 'Related publications:'}</span>${item.paperIds.map(id => { const paper = publications.find(p => p.id === id); return paper ? `<a href="#paper-${paper.id}" data-paper-jump="${paper.id}" title="${escape(paper.title)}">${escape(paper.venue)}</a>` : ''; }).join('')}</div>` : ''}</div></li>`).join('')}</ol>`;
  }

  function educationDetails(item) {
    let details = text(item.details).replace(/\n/g, '<br>');
    for (const advisor of item.advisors || []) {
      const name = text(advisor.name);
      details = details.replace(name, external(advisor.url, name, 'advisor-link'));
    }
    return details;
  }

  function renderEducation() {
    document.querySelector('#education').innerHTML = `${heading('education', 'education', 'education')}<ol class="timeline">${profile.education.map(item => `
      <li class="timeline-item">${mark(item.logo)}<div><div class="entry-top"><h3 class="entry-title">${text(item.institution)}${item.logo === 'QM' && language === 'zh' ? ' <span class="institution-short">（QMUL）</span>' : ''}</h3><span class="entry-period">${escape(item.period)}</span></div>
      <p class="entry-role">${text(item.degree)}${item.note ? `<span class="entry-badge">${text(item.note)}</span>` : ''}</p>
      ${item.compact ? '' : `<p class="education-details">${educationDetails(item)}</p>`}</div></li>`).join('')}</ol>`;
  }

  function renderTeaching() {
    const groups = [
      { code: 'UCL', logo: 'UCL', name: { zh: '伦敦大学学院（UCL）', en: 'University College London (UCL)' } },
      { code: 'QMUL', logo: 'QM', name: { zh: '伦敦玛丽女王大学（QMUL）', en: 'Queen Mary University of London (QMUL)' } },
    ];
    document.querySelector('#teaching').innerHTML = `${heading('teaching', 'teachingExperience', 'teaching')}<div class="teaching-groups">${groups.map(group => `
      <article class="teaching-group"><div class="teaching-school-heading">${mark(group.logo)}<div><h3 class="entry-title">${text(group.name)}</h3><p class="entry-role">${strings[language].teaching}</p></div></div>
      <ul class="teaching-courses">${profile.teaching.filter(item => item.institution === group.code).map(item => `<li><span>${text(item.course)}</span><time>${escape(item.period)}</time></li>`).join('')}</ul></article>`).join('')}</div>`;
  }

  function renderService() {
    const t = strings[language];
    document.querySelector('#service').innerHTML = `${heading('service', 'service', 'service')}
      <h3 class="service-label">${t.conferenceReview}</h3><div class="service-tags">${profile.service.conferences.map(x => `<span>${escape(x)}</span>`).join('')}</div>
      <h3 class="service-label">${t.journalReview}</h3><div class="service-tags">${profile.service.journals.map(x => `<span>${escape(x)}</span>`).join('')}</div>`;
  }

  function renderSkills() {
    document.querySelector('#skills').innerHTML = `${heading('skills', 'skills', 'code')}<div class="skills-grid">${profile.skills.map(item => `<div class="skill-item"><h3>${escape(local(item).title)}</h3><p>${escape(local(item).text)}</p></div>`).join('')}</div>`;
  }

  function renderHonors() {
    const featured = profile.awards.filter(a => a.featured);
    const other = profile.awards.filter(a => !a.featured);
    const list = items => `<ul class="award-list">${items.map(item => `<li class="award-item"><span class="award-year">${escape(item.year)}</span><div><h3>${text(item.title)}</h3><p>${text(item.detail)}</p></div></li>`).join('')}</ul>`;
    document.querySelector('#honors').innerHTML = `${heading('honors', 'honors', 'trophy')}${list(featured)}<details class="more-awards"><summary>${strings[language].moreAwards(other.length)}</summary>${list(other)}</details>`;
  }

  function renderBeyond() {
    document.querySelector('#beyond').innerHTML = `${heading('beyond', 'beyond', 'heart')}<p class="beyond-intro">${text(profile.interestIntro)}</p><div class="interest-list">${profile.interests.map(item => `<span class="interest">${icon(item.icon)}${text(item)}</span>`).join('')}</div>`;
  }

  function setNavigation() {
    const t = strings[language];
    const ids = ['about', 'publications', 'experience', 'education', 'teaching', 'service', 'honors'];
    document.querySelector('#nav-links').innerHTML = ids.map(id => `<a href="#${id}" data-nav="${id}">${id === 'teaching' ? (language === 'zh' ? '教学经历' : 'Teaching') : id === 'service' && language === 'en' ? 'Service' : id === 'experience' ? (language === 'zh' ? '科研经历' : 'Experience') : id === 'honors' ? (language === 'zh' ? '荣誉' : 'Honors') : id === 'publications' && language === 'en' ? 'Papers' : t[id]}</a>`).join('');
    document.querySelectorAll('.language-switch [data-language]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.language === language)));
    document.querySelector('#theme-switch').setAttribute('aria-label', t.theme);
    document.querySelector('#menu-switch').setAttribute('aria-label', t.menu);
    document.querySelector('#back-top').setAttribute('aria-label', t.top);
    scheduleNavigationUpdate();
  }

  function updateNavigation() {
    navigationFrame = 0;
    const headerHeight = document.querySelector('.topbar').offsetHeight;
    document.documentElement.style.setProperty('--header-height', `${headerHeight}px`);
    const links = [...document.querySelectorAll('[data-nav]')];
    // Follow the section at the reading line, including long sections and gaps.
    const readingLine = headerHeight + Math.min(110, window.innerHeight * .12);
    let active = links[0]?.dataset.nav;
    for (const link of links) {
      if (document.getElementById(link.dataset.nav).getBoundingClientRect().top <= readingLine) {
        active = link.dataset.nav;
      }
    }
    for (const link of links) {
      const selected = link.dataset.nav === active;
      link.classList.toggle('is-active', selected);
      if (selected) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }

  function scheduleNavigationUpdate() {
    if (!navigationFrame) navigationFrame = requestAnimationFrame(updateNavigation);
  }

  window.addEventListener('scroll', scheduleNavigationUpdate, { passive: true });
  window.addEventListener('resize', scheduleNavigationUpdate, { passive: true });
  new ResizeObserver(scheduleNavigationUpdate).observe(document.querySelector('.topbar'));
  new ResizeObserver(scheduleNavigationUpdate).observe(document.querySelector('.main-content'));

  function render() {
    document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en';
    document.title = language === 'zh' ? '孟锝斌 · Debin Meng | 学术主页' : 'Debin Meng | Academic Homepage';
    renderProfile(); renderAbout(); renderResearch(); renderNews(); renderPublications();
    renderExperience(); renderEducation(); renderTeaching(); renderService(); renderSkills(); renderHonors(); renderBeyond();
    setNavigation();
    setSchoolBranding();
    setCampusPhotography();
    window.initDebinVisitorMap(language);
    const campusLabels = language === 'zh'
      ? ['伦敦玛丽女王大学 Mile End 校区', '中国科学院大学雁栖湖校区']
      : ['Queen Mary University of London, Mile End Campus', 'University of Chinese Academy of Sciences, Yanqihu Campus'];
    const campusLinks = [
      external('https://www.qmul.ac.uk/about/howtofindus/mileend/', campusLabels[0]),
      external('https://english.ucas.edu.cn/index.php/campus-life1/transportation', campusLabels[1])
    ];
    const photoCredit = language === 'en'
      ? `<span class="campus-credit campus-credit--stacked"><span>Campus backgrounds:</span><span class="campus-credit-links">${campusLinks.join('')}</span></span>`
      : `<span class="campus-credit">校园背景：${campusLinks.join(' &amp; ')}</span>`;
    document.querySelector('#footer').innerHTML = `<p>© ${new Date().getFullYear()} Debin Meng · 孟锝斌</p><p>${strings[language].updated} ${escape(profile.updated)} · <a href="mailto:${escape(profile.email)}">${strings[language].email}</a>${photoCredit}</p>`;
  }

  document.addEventListener('click', event => {
    const languageButton = event.target.closest('[data-language]');
    if (languageButton) {
      const next = languageButton.dataset.language;
      if (next === language) return;
      const readingLine = document.querySelector('.topbar').offsetHeight + 110;
      const anchorSection = [...document.querySelectorAll('.main-content > section[id]')]
        .find(section => section.getBoundingClientRect().bottom > readingLine);
      const anchor = anchorSection?.id;
      const anchorOffset = anchorSection?.getBoundingClientRect().top;
      language = next;
      try {
        localStorage.setItem('debin-language', language);
        const url = new URL(location.href); url.searchParams.set('lang', language); history.replaceState(null, '', url);
      } catch (_) {}
      render();
      document.querySelector(`.language-switch [data-language="${language}"]`).focus({ preventScroll: true });
      if (anchor) {
        const target = document.getElementById(anchor);
        window.scrollTo({ top: window.scrollY + target.getBoundingClientRect().top - anchorOffset, behavior: 'instant' });
      }
      return;
    }
    const filterButton = event.target.closest('[data-filter]');
    if (filterButton && validFilters.has(filterButton.dataset.filter)) {
      const chosen = filterButton.dataset.filter;
      filter = chosen; renderPublications();
      document.querySelector(`[data-filter="${chosen}"]`)?.focus({ preventScroll: true });
    }
    const research = event.target.closest('[data-research]');
    if (research && validFilters.has(research.dataset.research)) {
      filter = research.dataset.research; renderPublications(); document.getElementById('publications').scrollIntoView();
    }
    const jump = event.target.closest('[data-paper-jump]');
    if (jump) {
      event.preventDefault(); filter = 'all'; renderPublications();
      const id = `paper-${jump.dataset.paperJump}`;
      document.getElementById(id)?.scrollIntoView();
      try { history.replaceState(null, '', `${location.pathname}${location.search}#${id}`); } catch (_) {}
    }
    if (event.target.closest('[data-nav]')) {
      document.getElementById('nav-links').classList.remove('is-open');
      document.getElementById('menu-switch').setAttribute('aria-expanded', 'false');
    }
  });
  document.getElementById('theme-switch').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    setSchoolBranding();
    try { localStorage.setItem('debin-theme', next); } catch (_) {}
  });
  document.getElementById('menu-switch').addEventListener('click', () => {
    const open = document.getElementById('nav-links').classList.toggle('is-open');
    document.getElementById('menu-switch').setAttribute('aria-expanded', String(open));
  });
  document.getElementById('back-top').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  window.addEventListener('scroll', () => { document.getElementById('back-top').hidden = window.scrollY < 600; }, { passive: true });
  render();
  window.matchMedia('(min-width: 1600px) and (max-width: 1849px)').addEventListener('change', setSchoolBranding);
  const paperMatch = location.hash.match(/^#paper-(\d+)$/);
  if (paperMatch) { filter = 'all'; renderPublications(); }
  // Desktop visits and reloads open at Experience with a little preceding
  // content visible. Shared links still work on arrival, as does history Back.
  const initialHash = location.hash;
  const navigation = performance.getEntriesByType('navigation')[0];
  const openAtExperience = window.matchMedia('(min-width: 851px)').matches
    && navigation?.type !== 'back_forward'
    && !initialHash;
  let visitorMoved = false;
  const recordMovement = () => { visitorMoved = true; };
  const movementKeys = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ']);
  const recordKey = event => { if (movementKeys.has(event.key)) recordMovement(); };
  window.addEventListener('wheel', recordMovement, { passive: true, once: true });
  window.addEventListener('touchstart', recordMovement, { passive: true, once: true });
  window.addEventListener('pointerdown', recordMovement, { passive: true, once: true });
  window.addEventListener('keydown', recordKey);
  const positionInitialView = () => {
    if (!visitorMoved && location.hash === initialHash && navigation?.type !== 'back_forward') {
      const target = openAtExperience ? document.getElementById('experience')
        : initialHash ? document.getElementById(initialHash.slice(1)) : null;
      if (target) {
        const headerHeight = document.querySelector('.topbar').offsetHeight;
        const contextSpace = openAtExperience ? Math.round((window.innerHeight - headerHeight) * .18) : 18;
        if (openAtExperience && initialHash) {
          history.replaceState(history.state, '', location.pathname + location.search);
        }
        window.scrollTo({ top: window.scrollY + target.getBoundingClientRect().top - headerHeight - contextSpace, behavior: 'instant' });
      }
    }
    window.removeEventListener('wheel', recordMovement);
    window.removeEventListener('touchstart', recordMovement);
    window.removeEventListener('pointerdown', recordMovement);
    window.removeEventListener('keydown', recordKey);
  };
  const pageLoaded = document.readyState === 'complete'
    ? Promise.resolve() : new Promise(resolve => window.addEventListener('load', resolve, { once: true }));
  Promise.all([pageLoaded, document.fonts.ready]).then(() => requestAnimationFrame(positionInitialView));
})();
