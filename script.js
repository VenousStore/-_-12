// close modal on overlay click
  document.getElementById('supportModal').addEventListener('click', function(e){
    if(e.target === this) this.classList.remove('open');
  });

  // ---------- Vein network background animation ----------
  const canvas = document.getElementById('veinCanvas');
  const ctx = canvas.getContext('2d');
  let w, h, nodes = [];

  function resize(){
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  const NODE_COUNT = Math.min(70, Math.floor((w*h)/22000));
  for(let i=0;i<NODE_COUNT;i++){
    nodes.push({
      x: Math.random()*w,
      y: Math.random()*h,
      vx: (Math.random()-0.5)*0.25,
      vy: (Math.random()-0.5)*0.25,
      r: Math.random()*1.6+0.6
    });
  }

  function draw(){
    ctx.clearRect(0,0,w,h);
    const maxDist = 150;

    for(let i=0;i<nodes.length;i++){
      const n = nodes[i];
      n.x += n.vx; n.y += n.vy;
      if(n.x < 0 || n.x > w) n.vx *= -1;
      if(n.y < 0 || n.y > h) n.vy *= -1;
    }

    for(let i=0;i<nodes.length;i++){
      for(let j=i+1;j<nodes.length;j++){
        const a = nodes[i], b = nodes[j];
        const dx = a.x-b.x, dy = a.y-b.y;
        const dist = Math.sqrt(dx*dx+dy*dy);
        if(dist < maxDist){
          const alpha = (1 - dist/maxDist) * 0.35;
          const grad = ctx.createLinearGradient(a.x,a.y,b.x,b.y);
          grad.addColorStop(0, `rgba(14,165,233,${alpha})`);
          grad.addColorStop(1, `rgba(59,130,246,${alpha})`);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x,a.y);
          ctx.lineTo(b.x,b.y);
          ctx.stroke();
        }
      }
    }

    for(const n of nodes){
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI*2);
      ctx.fillStyle = 'rgba(56,189,248,0.6)';
      ctx.shadowBlur = 8;
      ctx.shadowColor = 'rgba(56,189,248,0.9)';
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    requestAnimationFrame(draw);
  }
  draw();

// ---------- Catalog filter logic (category pills + price range) ----------
function initCatalogFilters(){
  const grid = document.querySelector('[data-filter-grid]');
  if(!grid) return;

  const cards = [...grid.querySelectorAll('.card')];
  const pills = document.querySelectorAll('.filter-pill');
  const minRange = document.getElementById('priceMin');
  const maxRange = document.getElementById('priceMax');
  const minLabel = document.getElementById('priceMinLabel');
  const maxLabel = document.getElementById('priceMaxLabel');
  const fill = document.getElementById('priceRangeFill');
  const resultsCount = document.getElementById('resultsCount');
  const noResults = document.getElementById('noResults');
  let activeCategory = 'all';

  const ABS_MIN = 5, ABS_MAX = 100;

  function updateFill(){
    if(!fill || !minRange || !maxRange) return;
    const minPct = ((minRange.value - ABS_MIN) / (ABS_MAX - ABS_MIN)) * 100;
    const maxPct = ((maxRange.value - ABS_MIN) / (ABS_MAX - ABS_MIN)) * 100;
    fill.style.left = minPct + '%';
    fill.style.width = (maxPct - minPct) + '%';
  }

  function applyFilters(){
    const minV = minRange ? parseInt(minRange.value) : ABS_MIN;
    const maxV = maxRange ? parseInt(maxRange.value) : ABS_MAX;
    if(minLabel) minLabel.textContent = minV + '$';
    if(maxLabel) maxLabel.textContent = maxV + '$';
    updateFill();

    let visibleCount = 0;
    cards.forEach(card=>{
      const cat = card.dataset.category;
      const price = parseFloat(card.dataset.price);
      const matchCat = activeCategory === 'all' || cat === activeCategory;
      const matchPrice = price >= minV && price <= maxV;
      const show = matchCat && matchPrice;
      card.style.display = show ? '' : 'none';
      if(show) visibleCount++;
    });

    if(resultsCount) resultsCount.querySelector('span').textContent = visibleCount;
    if(noResults) noResults.classList.toggle('show', visibleCount === 0);
  }

  pills.forEach(p=>{
    p.addEventListener('click', ()=>{
      pills.forEach(x=>x.classList.remove('active'));
      p.classList.add('active');
      activeCategory = p.dataset.category;
      applyFilters();
    });
  });

  if(minRange && maxRange){
    minRange.addEventListener('input', ()=>{
      if(parseInt(minRange.value) > parseInt(maxRange.value) - 5){
        minRange.value = parseInt(maxRange.value) - 5;
      }
      applyFilters();
    });
    maxRange.addEventListener('input', ()=>{
      if(parseInt(maxRange.value) < parseInt(minRange.value) + 5){
        maxRange.value = parseInt(minRange.value) + 5;
      }
      applyFilters();
    });
  }

  applyFilters();
}
document.addEventListener('DOMContentLoaded', initCatalogFilters);

// ---------- Cart & Auth modal triggers ----------
(function(){
  const cartBtn = document.getElementById('cartBtn');
  const loginBtn = document.getElementById('loginBtn');
  const cartModal = document.getElementById('cartModal');
  const authModal = document.getElementById('authModal');

  if(cartBtn && cartModal){
    cartBtn.addEventListener('click', ()=> cartModal.classList.add('open'));
    cartModal.addEventListener('click', (e)=>{ if(e.target === cartModal) cartModal.classList.remove('open'); });
  }

  if(loginBtn && authModal){
    loginBtn.addEventListener('click', ()=> authModal.classList.add('open'));
    authModal.addEventListener('click', (e)=>{ if(e.target === authModal) authModal.classList.remove('open'); });
  }

  // Tab + link switching between login / signup / forgot views
  function showAuthView(viewId){
    document.querySelectorAll('.auth-view').forEach(v => v.classList.remove('active'));
    const target = document.getElementById(viewId);
    if(target) target.classList.add('active');

    document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
    const tab = document.querySelector(`.auth-tab[data-view="${viewId}"]`);
    if(tab) tab.classList.add('active');
  }

  document.querySelectorAll('[data-view]').forEach(el=>{
    el.addEventListener('click', ()=> showAuthView(el.dataset.view));
  });
})();

// ---------- Search modal ----------
(function(){
  const searchBtn = document.getElementById('searchBtn');
  const searchModal = document.getElementById('searchModal');
  const searchInput = document.getElementById('searchInput');
  const searchSubmit = document.getElementById('searchSubmit');

  if(searchBtn && searchModal){
    searchBtn.addEventListener('click', ()=>{
      searchModal.classList.add('open');
      setTimeout(()=> searchInput && searchInput.focus(), 100);
    });
    searchModal.addEventListener('click', (e)=>{ if(e.target === searchModal) searchModal.classList.remove('open'); });
  }

  function runSearch(){
    if(!searchInput) return;
    const q = searchInput.value.trim();
    if(!q) return;
    if(q.includes('لعب') || q.toLowerCase().includes('game')){
      window.location.href = 'games.html';
    } else if(q.includes('اداة') || q.includes('أداة') || q.includes('برنامج') || q.toLowerCase().includes('tool')){
      window.location.href = 'tools.html';
    } else if(q.includes('برمج') || q.includes('بوت') || q.includes('موقع') || q.toLowerCase().includes('code')){
      window.location.href = 'programming.html';
    } else {
      searchInput.placeholder = 'جرب كلمة مثل: العاب، ادوات، برمجة...';
      searchInput.value = '';
    }
  }

  if(searchSubmit) searchSubmit.addEventListener('click', runSearch);
  if(searchInput) searchInput.addEventListener('keydown', (e)=>{ if(e.key === 'Enter') runSearch(); });
})();

// ---------- Navbar auto-hide on scroll down ----------
(function(){
  const navWrap = document.querySelector('.navbar-wrap');
  if(!navWrap) return;

  let lastScrollY = window.scrollY;
  const SHOW_THRESHOLD = 70; // px scrolled down before hiding

  window.addEventListener('scroll', ()=>{
    const currentY = window.scrollY;

    if(currentY <= SHOW_THRESHOLD){
      navWrap.classList.remove('nav-hidden');
    } else if(currentY > lastScrollY){
      // scrolling down
      navWrap.classList.add('nav-hidden');
    } else if(currentY < lastScrollY){
      // scrolling up
      navWrap.classList.remove('nav-hidden');
    }

    lastScrollY = currentY;
  }, { passive: true });
})();