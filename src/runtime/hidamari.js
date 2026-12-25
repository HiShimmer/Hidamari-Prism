/* Hidamari · Deep Autumn | Modified 2026-12-24 | GPL-3.0-only | See NOTICE */
/* Deep autumn: keep the native editor and project controls in their own tree. */
const hdGreeting = '[data-feature="game-source"].heading-xl,[data-dot-greeting],[data-headline],[data-page-title],h1';
let hidamariUI;
function mountHidamari(){
  let root,column,main,box,original,layer;
  const controls='a,button,[role="button"],[role="link"]';
  const sizeWatch=new ResizeObserver(layout);
  // Windows owns the caption buttons. Keep the light below them and never
  // create hit targets or hook system input.
  let wash,lightFrame=0,lightX=0,lightY=0,gain=0,captionWidth=138,captionHeight=36;
  function captionSize(){
    const overlay=navigator.windowControlsOverlay;
    const area=overlay?.visible && overlay.getTitlebarAreaRect();
    captionWidth=area?innerWidth-area.right:138;
    captionHeight=area?.height || 36;
  }
  function paintLight(){
    lightFrame=0;
    if(!wash)return;
    wash.style.opacity=String(gain);
    if(gain)wash.firstChild.style.transform='translate3d('+lightX+'px,'+lightY+'px,0)';
  }
  function dimLight(){
    if(!wash || !gain)return;
    gain=0;
    cancelAnimationFrame(lightFrame);
    paintLight();
  }
  function placeLight(dx,y){
    if(!wash)return;
    if(dx<0 || y<0 || y>captionHeight+65 || dx>captionWidth+82 || doc.hidden ||
      config.performanceMode || config.reduceCodexMotion || !moving())return dimLight();
    const distance=Math.hypot(Math.max(0,dx-captionWidth)/82,Math.max(0,y-captionHeight)/65);
    if(distance>=1)return dimLight();
    gain=1-distance*distance*(3-2*distance);
    lightX=Math.round(-dx);
    lightY=Math.round(y);
    if(!lightFrame)lightFrame=requestAnimationFrame(paintLight);
  }
  let lastPageMove=-Infinity;
  function moveLight(ev){
    if(!wash)return;
    lastPageMove=performance.now();
    placeLight(innerWidth-ev.clientX,ev.clientY);
  }
  function nativeLight(x,y){
    if(!wash || !Number.isFinite(x) || !Number.isFinite(y))return;
    if(x<0 || y<0)return dimLight();
    const scale=win.devicePixelRatio||1;
    // Client events are faster below the caption. Windows handles the
    // non-client buttons itself, so use the verified helper on that strip.
    if(y/scale>captionHeight && performance.now()-lastPageMove<35)return;
    placeLight(x/scale,y/scale);
  }
  function removeLight(){
    if(win.__codexPrismCaption===nativeLight)delete win.__codexPrismCaption;
    cancelAnimationFrame(lightFrame);
    lightFrame=gain=0;
    wash?.remove();wash=null;
  }
  listen(doc,'pointermove',moveLight,{passive:true,capture:true});
  listen(win,'blur',dimLight);
  listen(doc,'visibilitychange',dimLight);
  listen(win,'resize',captionSize);
  listen(navigator.windowControlsOverlay,'geometrychange',captionSize);
  function enabled(){
    const wp=config.wallpaper;
    return config.enabled && wp.enabled && !wp.scene && catalogs.autumnGallery.some(item=>item.media.file===wp.file);
  }
  function clear(){
    sizeWatch.disconnect();
    original?.removeAttribute('data-hd-original');
    main?.removeAttribute('data-hd-relative');
    root?.removeAttribute('data-hd-home');
    column?.removeAttribute('data-hd-column');
    layer?.remove();
    original=main=root=column=box=layer=null;
    setAttr(de,'data-codex-prism-start',null);
  }
  function findGreeting(){
    for(const node of column.querySelectorAll(hdGreeting)){
      if(node.closest('header,aside,nav,[role="dialog"],[data-home-below-composer],[data-home-suggestion-id],[data-turn-transcript],[data-app-shell-active-page="false"]') ||
        node.contains(box) || box.contains(node) || !node.getClientRects().length)continue;
      // ChatGPT renders two overlapping headline copies for its greeting transition.
      const group=node.closest('[class^="Greeting-"],[class*=" Greeting-"]');
      if(group && column.contains(group) && !group.contains(box))return group;
      const parent=node.parentElement;
      // Include the logo when it shares a small vertical group with the prompt.
      if(parent.matches('.flex.flex-col') && parent.childElementCount===2 && parent!==column &&
        !parent.contains(box) && !parent.querySelector('textarea,input,nav,[role="dialog"]') &&
        [...parent.children].every(c=>c===node||(!c.matches(controls) && !c.querySelector(controls) &&
          (c.matches('svg,img,canvas')||c.querySelector('svg,img,canvas')))))return parent;
      return node;
    }
    return null;
  }
  function part(tag,cls,parent){
    const el=doc.createElement(tag);
    el.className=cls;
    parent.append(el);
    return el;
  }
  function page(node,editor){
    const next=enabled() && node || null;
    if(next!==root || (next && (editor!==box || !layer?.isConnected))){
      clear();
      if(!next)return;
      main=next.closest('[data-app-shell-main-surface],main,[role=main],[data-app-shell-main-pane]');
      if(!main)return;
      root=next; box=editor;
      column=root.closest('[class~="[container-name:home-main-content]"]')||main;
      if(getComputedStyle(main).position==='static')main.setAttribute('data-hd-relative','');
      column.setAttribute('data-hd-column','');
      root.setAttribute('data-hd-home','');
      setAttr(de,'data-codex-prism-start','1');
      layer=part('div','hd-welcome',main);
      part('div','hd-brand',layer);
      const hero=part('div','hd-hero',layer);
      hero.setAttribute('role','heading');
      hero.setAttribute('aria-level','1');
      hero.setAttribute('aria-label','今天想做点什么？');
      part('div','hd-ginkgo',hero);
      part('div','hd-lettering',hero);
      sizeWatch.observe(main);
      sizeWatch.observe(box);
    }
    if(!root)return;
    const greeting=findGreeting();
    if(original!==greeting){
      if(original){original.removeAttribute('data-hd-original');sizeWatch.unobserve(original);}
      original=greeting;
      if(original)sizeWatch.observe(original);
    }
    layout();
  }
  function layout(){
    if(!root || !layer.isConnected)return;
    const pane=layer.getBoundingClientRect(), field=box.getBoundingClientRect();
    const interactive=original?.matches(controls) ? original : original?.querySelector(controls);
    const left=Math.max(12,field.left-pane.left);
    const width=Math.min(field.width,pane.width-left-10);
    const ceiling=Math.min(field.top-pane.top-45,interactive?interactive.getBoundingClientRect().top-pane.top-6:Infinity);
    const titleWidth=Math.min(454,width*.76,pane.width*.515,Math.max(0,ceiling-56)*2.12);
    const show=titleWidth>=170 && width>=215;
    if(original)setAttr(original,'data-hd-original',show?'':null);
    layer.toggleAttribute('data-compact',!show);
    if(!show)return;
    const gap=Math.min(96,width*.125,titleWidth*.22);
    const top=Math.max(53,Math.min(pane.height*.264,ceiling-titleWidth*.25-gap));
    const pad=Math.min(width*.052,48);
    const x=Math.min(left+pad,pane.width*.098);
    for(const [key,value] of Object.entries({x,top,titleWidth,brandX:Math.min(x,Math.max(24,pane.width*.078))})){
      const px=Math.round(value)+'px',keyName='--hd-'+key;
      if(layer.style.getPropertyValue(keyName)!==px)layer.style.setProperty(keyName,px);
    }
    layer.toggleAttribute('data-tight',top<109 || pane.width<425);
  }
  function sync(){
    setAttr(de,'data-codex-prism-hidamari',enabled()?'autumn':null);
    if(enabled() && de.dataset.codexOs==='win32' && moving() && !config.performanceMode && !config.reduceCodexMotion){
      if(!wash){
        captionSize();
        wash=el('div','hd-caption-wash',el('i'));
        wash.setAttribute('aria-hidden','true');
        doc.body.append(wash);
        win.__codexPrismCaption=nativeLight;
      }
    }else removeLight();
    if(!enabled())clear();
  }
  return {page,sync,destroy(){removeLight();clear();}};
}
