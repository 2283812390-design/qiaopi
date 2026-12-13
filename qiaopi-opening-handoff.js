window.qiaopiOpeningHandoff = (() => {
  const root = document.documentElement;
  const params = new URLSearchParams(location.search);
  const returnEffect = params.get('reveal');
  const compactClouds = matchMedia('(pointer:coarse), (max-width:720px)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const clouds = [
    [1,14,31,78,-75,-27], [3,41,17,57,-8,-75], [1,83,28,81,77,-32],
    [3,12,72,70,-76,26], [1,49,66,85,-7,75], [3,89,70,72,75,35]
  ];
  const cloudSrc = number => 'images/qiaopi/clouds/cloud-' + number + (compactClouds.matches ? '-mobile.webp' : '.png');
  let preloaded = false;
  function warmClouds(){
    if(preloaded) return;
    preloaded = true;
    for(const number of [1,3]){
      const image = new Image();
      image.src = cloudSrc(number);
    }
  }
  if(returnEffect === 'black' || returnEffect === 'clouds'){
    root.dataset.openingReveal = returnEffect;
    if(returnEffect === 'clouds') warmClouds();
  }

  function create(effect, covered = false, id = ''){
    const layer = document.createElement('div');
    layer.className = 'opening-handoff opening-handoff--' + effect;
    if(id) layer.id = id;
    layer.setAttribute('aria-hidden','true');
    layer.dataset.phase = covered ? 'covered' : 'idle';
    const field = document.createElement('div');
    field.className = 'opening-handoff-field';
    field.style.opacity = covered ? 1 : 0;
    const compact = compactClouds.matches;
    const gatherMs = compact ? 440 : 940;
    const scatterMs = compact ? 410 : 880;
    const layers = compact ? clouds.filter((_,i) => i !== 2 && i !== 4) : clouds;
    const images = effect === 'clouds' ? layers.map(([number,x,y,width,dx,dy]) => {
      const image = new Image();
      image.alt = '';
      image.src = cloudSrc(number);
      image.style.left = x + '%';
      image.style.top = y + '%';
      image.style.width = 'max(' + width + 'vw, 68vh)';
      layer.appendChild(image);
      return {image,away:'translate(calc(-50% + '+dx+'vw), calc(-50% + '+dy+'vh)) scale(.82)'};
    }) : [];
    layer.appendChild(field);
    document.body.appendChild(layer);

    function animate(element, frames, duration){
      return element.animate(frames,{
        duration:reducedMotion.matches ? 0 : duration, easing:'ease-in-out', fill:'forwards'
      }).finished;
    }
    function soundCloud(scattering,duration){
      const sfx = window.__sfx;
      const phase = layer.dataset.phase;
      Promise.resolve(sfx?.ready?.()).then(() => {
        if(layer.isConnected && layer.dataset.phase === phase) sfx?.cloudTransition?.(scattering,duration / 1000);
      });
    }
    async function cover(){
      layer.dataset.phase = 'covering';
      window.__sfx?.fadeScene(effect === 'black' ? 390 : 620);
      if(effect === 'black'){
        await animate(field,[{opacity:0},{opacity:1}],420);
      } else {
        soundCloud(false,gatherMs);
        await Promise.all([
          animate(field,[{opacity:0},{opacity:0,offset:.4},{opacity:1}],gatherMs),
          ...images.map(({image,away}) => animate(image,[
            {transform:away,opacity:0}, {opacity:.94,offset:.39},
            {transform:'translate(-50%,-50%) scale(1.13)',opacity:1}
          ],gatherMs))
        ]);
      }
      layer.dataset.phase = 'covered';
    }
    async function reveal(){
      layer.dataset.phase = 'revealing';
      window.__sfx?.ready();
      if(effect === 'black'){
        await animate(field,[{opacity:1},{opacity:0}],680);
      } else {
        soundCloud(true,scatterMs);
        await Promise.all([
          animate(field,[{opacity:1},{opacity:.12,offset:.42},{opacity:0}],scatterMs),
          ...images.map(({image,away}) => animate(image,[
            {transform:'translate(-50%,-50%) scale(1.13)',opacity:1},
            {opacity:.86,offset:.53},{transform:away,opacity:0}
          ],scatterMs))
        ]);
      }
      layer.remove();
    }
    return {cover,reveal,remove:() => layer.remove()};
  }

  let outgoing;
  async function returnHome(effect){
    if(outgoing) return;
    outgoing = create(effect);
    await outgoing.cover();
    location.assign('qiaopi-60fps.html?home=1&reveal='+effect);
  }
  window.addEventListener('pageshow',event => {
    if(event.persisted && outgoing){
      outgoing.remove();
      outgoing = null;
    }
  });
  async function revealOpening(){
    if(!root.dataset.openingReveal) return;
    const curtain = create(returnEffect,true);
    delete root.dataset.openingReveal;
    params.delete('reveal');
    try{ history.replaceState(history.state,'',location.pathname+'?'+params+location.hash); }catch(_){}
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    await curtain.reveal();
  }
  return {create,returnHome,revealOpening,warmClouds};
})();
