(() => {
  // Preserve the official map and install its bundled tracker only once.
  const widget = document.createElement('div');
  widget.className = 'visitor-statable';
  let installed = false;
  window.initDebinVisitorMap = language => {
    const zh = language === 'zh';
    const section = document.getElementById('visitors');
    section.innerHTML = `<div class="visitor-heading"><h2 id="visitors-heading">${zh ? '访客地图' : 'Visitor map'}</h2></div>
      <div class="visitor-stage"><div class="visitor-flat"></div></div>
      <div class="visitor-status"><span>${zh ? '最近 90 天 · 国家分布' : 'Last 90 days · Countries'}</span></div>`;
    section.querySelector('.visitor-flat').append(widget);
    if (installed) return;
    installed = true;
    const script = document.createElement('script');
    script.src = 'https://statable.com/js/W8r6C0eBE2/t/mw.js';
    Object.assign(script.dataset, {id: '3566626', primaryColor: '#2D6BD5',
      period: '90d', outerRadius: '8', theme: 'auto'});
    script.onerror = () => { widget.textContent = 'Visitor map unavailable · 访客地图暂时无法加载'; };
    widget.append(script);
  };
})();
