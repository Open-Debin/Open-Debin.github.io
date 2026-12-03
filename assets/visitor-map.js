(() => {
  // Preserve the official map and install its bundled tracker only once.
  const widget = document.createElement('div');
  widget.className = 'visitor-statable';
  let installed = false;
  let currentLanguage = 'zh';
  let mapData = null;
  const smallRegions = [
    { id: '344', coordinates: [114.17, 22.32], zh: '中国香港', en: 'Hong Kong', dy: -7 },
    { id: '702', coordinates: [103.82, 1.35], zh: '新加坡', en: 'Singapore', dy: 13 }
  ];
  function markSmallRegions() {
    const svg = widget.querySelector('svg[viewBox]');
    if (!svg || !mapData || !window.d3 || !window.topojson) return;
    const { world, counts } = mapData;
    const shapes = window.topojson.feature(world, world.objects.countries).features
      .filter(feature => !String(feature.properties?.name || '').includes('Antarctica')
        && !['010', '260'].includes(String(feature.id)));
    const present = new Set(shapes.map(feature => String(Number(feature.id))));
    const regions = smallRegions.filter(region => counts[region.id]?.v > 0 && !present.has(region.id));
    const size = svg.viewBox.baseVal;
    const projection = window.d3.geoNaturalEarth1().fitSize([size.width, size.height],
      { type: 'FeatureCollection', features: shapes });
    const ns = 'http://www.w3.org/2000/svg';
    let layer = svg.querySelector('.visitor-small-regions');
    if (!layer) {
      layer = document.createElementNS(ns, 'g');
      layer.setAttribute('class', 'visitor-small-regions');
      for (const region of regions) {
        const [x, y] = projection(region.coordinates);
        const group = document.createElementNS(ns, 'g');
        group.setAttribute('data-region', region.id);
        group.setAttribute('transform', `translate(${x},${y})`);
        const dot = document.createElementNS(ns, 'circle');
        dot.setAttribute('r', '3');
        const label = document.createElementNS(ns, 'text');
        label.setAttribute('x', '7');
        label.setAttribute('y', String(region.dy));
        const title = document.createElementNS(ns, 'title');
        group.append(dot, label, title);
        layer.append(group);
      }
      svg.append(layer);
    }
    for (const region of regions) {
      const group = layer.querySelector(`[data-region="${region.id}"]`);
      const label = `${region[currentLanguage]} · ${counts[region.id].v}`;
      if (group.querySelector('text').textContent !== label) {
        group.querySelector('text').textContent = label;
        group.querySelector('title').textContent = label;
      }
    }
  }
  new MutationObserver(markSmallRegions).observe(widget, { childList: true, subtree: true });
  window.initDebinVisitorMap = language => {
    currentLanguage = language;
    const zh = language === 'zh';
    const section = document.getElementById('visitors');
    section.innerHTML = `<div class="visitor-heading"><h2 id="visitors-heading">${zh ? '访客地图' : 'Visitor map'}</h2></div>
      <div class="visitor-stage"><div class="visitor-flat"></div></div>
      <div class="visitor-status"><span>${zh ? '最近 90 天 · 国家／地区分布' : 'Last 90 days · Countries / regions'}</span></div>`;
    section.querySelector('.visitor-flat').append(widget);
    markSmallRegions();
    if (installed) return;
    installed = true;
    Promise.all([
      fetch('https://statable.com/maps/world-110m.json').then(response => {
        if (!response.ok) throw new Error('Map unavailable');
        return response.json();
      }),
      fetch('https://statable.com/api/widget/countries?hash=W8r6C0eBE2&p=90d').then(response => {
        if (!response.ok) throw new Error('Counts unavailable');
        return response.json();
      })
    ]).then(([world, counts]) => { mapData = { world, counts }; markSmallRegions(); }).catch(() => {});
    const script = document.createElement('script');
    script.src = 'https://statable.com/js/W8r6C0eBE2/t/mw.js';
    Object.assign(script.dataset, {id: '3566626', primaryColor: '#2D6BD5',
      period: '90d', outerRadius: '8', theme: 'auto'});
    script.onerror = () => { widget.textContent = 'Visitor map unavailable · 访客地图暂时无法加载'; };
    widget.append(script);
  };
})();
