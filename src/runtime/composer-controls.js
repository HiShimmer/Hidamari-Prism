/* Hidamari · Deep Autumn | Modified 2026-12-24 | GPL-3.0-only | See NOTICE */
/* Codex Prism · GPL-3.0-only · 2026-12-14
 * Keep native editing, removal, slider and model actions. Observe only the
 * visible composer and the tooltip that its context gauge actually describes. */
const menuTrigger='[aria-haspopup="menu"],[aria-haspopup="listbox"],[data-selected-reasoning-effort],[data-composer-navigation-target="reasoning"]';
const menuSurface='[data-radix-popper-content-wrapper],[role="menu"],[role="listbox"],[role="tooltip"],[data-model-picker-view]';
const menuTarget=menuTrigger+','+menuSurface+',[data-model-picker-view-toggle],[data-cp-context],.cp-usage';
const autumnControls=()=>de.dataset.codexPrismHidamari==='autumn' && mode()==='dark';
const autumnFeedback=()=>autumnControls() && moving() && !config.reduceCodexMotion &&
  !config.performanceMode && !doc.hidden && doc.hasFocus() && !win.matchMedia('(forced-colors: active)').matches;
// Only consume usage counters already delivered to this window. Do not read
// transcripts or request session history. No timer, network, or host writes.
function mountUsageCapsule(schedule) {
  let box, bar, fields, anchor, listener=false, flags='', sample=null, owner=null;
  let limits=null;
  let activity=null;
  const selected='[data-app-action-sidebar-thread-selected="true"][data-app-action-sidebar-thread-id]';
  const size=new ResizeObserver(schedule);
  const identity=new MutationObserver(()=>{
    if(owner && !owns(owner)){reset();schedule();}
  });
  function reset(){
    closeDetails();
    cached=null;
    identity.disconnect();
    activity=sample=owner=limits=null;
    bar?.style.removeProperty('--hd-cache');
    // Never keep another thread's counters visible while layout is deferred.
    for(const field of [fields?.cache,fields?.speed]){
      if(field && field.textContent!=='—')field.textContent='—';
    }
  }
  function owns(ref){
    if(!ref.node.isConnected || ref.node.closest('[data-app-shell-active-page="false"]'))return false;
    if(ref.key)return ref.node.dataset.contentSearchTurnKey===ref.key;
    return ref.node.matches(selected) && ref.node.dataset.appActionSidebarThreadId===ref.thread;
  }
  function resolve(host,id,turn){
    const page=box.closest('[data-app-shell-active-page],main') || box.parentElement;
    if(!page || page.closest('[data-app-shell-active-page="false"]'))return null;
    const row=(box.closest('[data-app-shell-frame]')||doc).querySelector(selected);
    const thread=row?.dataset.appActionSidebarThreadId;
    if(row && (!row.dataset.appActionSidebarThreadHostId || row.dataset.appActionSidebarThreadHostId===host) &&
        (thread===id || thread===host+':'+id))return {node:row,thread};
    // Detached windows and virtualized sidebars can have no matching row.
    const node=page.querySelector('[data-content-search-turn-key="'+CSS.escape(turn)+'"]');
    return node && !node.closest('[data-app-shell-active-page="false"]') ? {node,key:turn} : null;
  }
  function cacheData(counts){
    if(!config.cacheHitRate)return null;
    const input=counts?.inputTokens, cached=counts?.cachedInputTokens;
    if(!Number.isSafeInteger(input) || !Number.isSafeInteger(cached) || cached<0 || cached>input)return null;
    return {input,cached,rate:input>0?cached/input*100:null};
  }
  const format=v=>v==null?'—':Math.round(v*10)/10+'%';
  const tokens=v=>Number.isSafeInteger(v) && v>=0?v.toLocaleString('en-US'):'—';
  // Only count changes observed in this window. A selected model is a hint,
  // not a verified route. Never attribute a whole request to its last tool.
  function observeUsage(msg,id,key,ref){
    if(!autumnControls() || !config.cacheHitRate)return;
    if(!activity || activity.thread!==id || activity.host!==msg.hostId || !owns(activity.ref)){
      activity={thread:id,host:msg.hostId,ref,models:new Map(),tools:new Map(),seen:new Set(),baseline:null};
    }
    const a=activity;
    const {turn,tokenUsage,item}=msg.params;
    const short=v=>typeof v==='string' && /^[\w.:/-]{1,72}$/.test(v)?v:null;
    if(a.key!==key || msg.method==='turn/started'){
      a.key=key;
      const trigger=box.querySelector('[data-selected-reasoning-effort]');
      const selected=trigger?.querySelector('[data-model-selection-label]')?.textContent || trigger?.innerText;
      const label=selected?.trim().match(/^(?:gpt[- ]?[\d.]+|o\d)(?:[- ](?:[\w.]+)(?![\w.]))*/i)?.[0];
      a.model=short(turn?.model) || (label?'≈ '+label.slice(0,48):null);
    }
    if(item){
      const type={commandExecution:text('命令','Shell'),fileChange:text('文件编辑','File edit'),
        webSearch:text('网页搜索','Web search'),imageView:text('查看图片','View image'),
        imageGeneration:text('生成图片','Image generation'),collabAgentToolCall:text('协作','Agent'),
        mcpToolCall:short(item.tool)||'MCP',dynamicToolCall:short(item.tool)||text('动态工具','Dynamic tool')}[item.type];
      if(typeof type!=='string'||typeof item.id!=='string'||!item.id||a.seen.has(item.id))return;
      if(a.seen.size>=1024)a.seen.delete(a.seen.values().next().value);
      a.seen.add(item.id);
      a.tools.set(type,(a.tools.get(type)||0)+1);
      if(details)schedule();
    }
    if(msg.method!=='thread/tokenUsage/updated')return;
    const total=tokenUsage?.total?.totalTokens;
    if(Number.isSafeInteger(total) && total>=0){
      const model=short(tokenUsage.model)||a.model;
      if(model && a.baseline!=null && total>a.baseline)
        a.models.set(model,(a.models.get(model)||0)+total-a.baseline);
      a.baseline=Math.max(total,a.baseline??0);
    }
  }
  function breakdown(data){
    if(!autumnControls() || !config.cacheHitRate || !data)return null;
    const {inputTokens:input,cachedInputTokens:cached,outputTokens:output,reasoningOutputTokens:reasoning}=data;
    const valid=v=>Number.isSafeInteger(v) && v>=0;
    return {fresh:valid(input)&&valid(cached)&&input>=cached?input-cached:null,
      output:valid(output)?output:null,reasoning:valid(reasoning)&&reasoning<=output?reasoning:null};
  }
  function putText(node,value){
    if(node.textContent!==value)node.textContent=value;
  }
  function updateAnalysis({analysis}){
    if(!analysis)return;
    const {grid,quota,capacity,log}=analysis;
    const {fresh,output,reasoning}=sample?.stats||{};
    for(const [i,value] of [fresh,output,reasoning].entries())putText(grid.children[i].lastElementChild,tokens(value));
    capacity.hidden=!sample?.capacity || !fields.context;
    putText(capacity,capacity.hidden?'':text('上下文上限 ','Context limit ')+tokens(sample.capacity));
    if(activity && owns(activity.ref) && (activity.tools.size || activity.models.size)){
      if(analysis.source!==activity){
        analysis.source=activity;
        analysis.models=new Map();analysis.tools=new Map();
        analysis.list=el('div','hd-tools');
        log.replaceChildren(el('div','hd-caption',el('strong','',text('本次观察','Since tracking began')),
          el('span','',text('≈ 按所选模型归类','≈ Based on selected model'))),analysis.list);
      }
      for(const [label,count] of activity.models){
        let value=analysis.models.get(label);
        if(!value){
          value=el('b');analysis.models.set(label,value);
          analysis.list.before(el('div','hd-model-usage',el('span','',label),value));
        }
        putText(value,tokens(count)+' token');
      }
      for(const [name,count] of activity.tools){
        let value=analysis.tools.get(name);
        if(!value){value=el('span');analysis.tools.set(name,value);analysis.list.append(value);}
        putText(value,name+' × '+count);
      }
    }else if(analysis.source){
      log.replaceChildren();analysis.source=null;
    }
    const active=limits && sample?.host===limits.host?limits:null;
    const now=Date.now();
    if(analysis.limits===active && now<analysis.expires)return;
    analysis.limits=active;analysis.expires=Infinity;
    quota.replaceChildren();
    if(active){
      for(const {minutes,used,resetAt} of limits.windows){
        if(resetAt && resetAt<=now)continue;
        if(resetAt)analysis.expires=Math.min(analysis.expires,resetAt);
        const duration=minutes%1440===0?minutes/1440+text(' 天','d'):minutes%60===0?minutes/60+text(' 小时','h'):minutes+text(' 分钟','m');
        const fill=el('i');
        fill.style.width=used+'%';
        const label=el('span','',duration+text('额度已用',' used'));
        const reset=resetAt?text('重置 ','Resets ')+new Date(resetAt).toLocaleString(undefined,{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}):'';
        quota.append(el('div','cp-cache-line',label,el('strong','',format(used)),el('span','cp-cache-tokens',reset),el('span','cp-cache-track',fill)));
      }
    }
  }
  let details=null,cached=null;
  function closeDetails(){
    if(!details)return;
    details.trigger.removeAttribute('aria-describedby');
    details.panel.remove();
    cached=details;
    details=null;
    win.removeEventListener('keydown',dismiss,true);
    win.removeEventListener('resize',positionDetails);
    win.removeEventListener('blur',closeDetails);
    box?.removeEventListener('scroll',closeDetails);
  }
  function dismiss(ev){
    if(ev.key==='Escape' && !ev.isComposing){
      ev.preventDefault();ev.stopPropagation();closeDetails();
    }
  }
  function positionDetails(){
    if(!details)return;
    const {trigger,panel}=details;
    const r=trigger.getBoundingClientRect();
    if(!r.width || !r.height)return closeDetails();
    if(details.analysis){
      const room=Math.max(100,Math.max(r.top,innerHeight-r.bottom)-18);
      panel.style.maxHeight=room+'px';
      panel.style.overflowY=panel.scrollHeight>room?'auto':'visible';
    }
    const w=panel.offsetWidth, h=panel.offsetHeight;
    const bounds=box.getBoundingClientRect();
    const start=bounds.width>=w?Math.max(8,bounds.left):8;
    const end=bounds.width>=w?Math.min(innerWidth-8,bounds.right):innerWidth-8;
    // In row mode leave the whole native toolbar accessible above the strip.
    const toolbar=bar.dataset.cpStats==='row' && anchor?.getBoundingClientRect();
    const top=toolbar?.height?Math.min(r.top,toolbar.top-8):r.top;
    const above=top>=h+16 || top>innerHeight-r.bottom;
    panel.dataset.side=above?'top':'bottom';
    panel.style.left=Math.max(start,Math.min(r.left+(r.width-w)/2,end-w))+'px';
    const gap=panel.style.overflowY==='auto'?0:8;
    panel.style.top=Math.max(8,Math.min(above?top-h-gap:r.bottom+gap,innerHeight-h-8))+'px';
  }
  function updateDetails(){
    if(!details)return;
    const {vial,panel}=details;
    if(vial){
      const value=fields.context.textContent;
      vial.hidden=value==='—';
      putText(vial.lastElementChild,value);
      panel.style.setProperty('--cp-pct',bar.style.getPropertyValue('--cp-pct'));
      setAttr(panel,'data-cp-band',bar.dataset.cpBand);
      setAttr(vial,'data-empty',value==='0%'?'':null);
      for(const tick of vial.querySelectorAll('[data-tick]')){
        const pct=Number(tick.dataset.tick),amount=sample?.capacity*pct/100;
        putText(tick,amount>=1000?Number((amount/1000).toFixed(1))+'k':amount?String(Math.round(amount)):pct+'%');
        tick.toggleAttribute('data-reached',parseFloat(value)>=pct);
      }
    }
    for(const [scope,row] of Object.entries(details.rows)){
      const data=sample?.[scope];
      putText(row.value,format(data?.rate));
      putText(row.tokens,data ? tokens(data.cached)+' / '+tokens(data.input) : '— / —');
      row.fill.style.width=(data?.rate??0)+'%';
      setAttr(row.item,'data-current',config.cacheScope===scope?'true':null);
    }
    updateAnalysis(details);
    positionDetails();
  }
  function bindDetails(trigger){
    trigger.tabIndex=0;
    const leave=ev=>{
      if(!details || trigger.matches(':focus-visible'))return;
      const next=ev.relatedTarget;
      if(!(next instanceof Node) || (!details.panel.contains(next) && !trigger.contains(next)))closeDetails();
    };
    function buildDetails(){
      const panel=el('div','cp-cache-details',el('div','cp-cache-heading',
        el('strong','',text('缓存命中率','Cache hit rate')),
        el('span','',text('已缓存 / 总输入 · token','Cached / input · tokens'))));
      panel.id='codex-prism-cache-details';
      panel.setAttribute('role','tooltip');
      const rows={};
      for(const [scope,label] of [['session',text('会话累计','Session')],['request',text('本次请求','Latest request')]]){
        const value=el('strong'), tokens=el('span','cp-cache-tokens'), fill=el('i');
        const item=el('div','cp-cache-line',el('span','',label),value,tokens,el('span','cp-cache-track',fill));
        rows[scope]={item,value,tokens,fill};
        panel.append(item);
      }
      let vial;
      if(autumnControls() && fields.context){
        const scale=el('div','hd-scale',el('i','',el('span','hd-water',el('span','hd-bubbles'))));
        for(const pct of [75,50,25]){
          const tick=el('span','hd-tick');
          tick.dataset.tick=String(pct);tick.style.bottom=pct+'%';scale.append(tick);
        }
        vial=el('div','hd-vial',el('span','',text('上下文','Context')),scale,el('b'));
        panel.prepend(vial);
      }
      let analysis;
      if(autumnControls()){
        const grid=el('div','hd-token-grid');
        for(const label of [text('未缓存输入','Uncached input'),text('总输出','Output'),text('其中推理','Of which reasoning')])
          grid.append(el('div','',el('span','',label),el('b')));
        const capacity=el('span','hd-capacity'),quota=el('div','hd-quota');
        panel.append(el('div','hd-analysis',el('div','hd-caption',el('strong','',text('会话累计 · token','Session · tokens')),capacity),grid,quota));
        const log=el('div','hd-log');
        panel.append(log);
        analysis={grid,quota,capacity,log};
      }
      return {trigger,panel,rows,vial,analysis};
    }
    function show(){
      if(details || disposed || !trigger.isConnected)return;
      details=cached || buildDetails();
      cached=null;
      details.trigger=trigger;
      const {panel}=details;
      doc.body.append(panel);
      trigger.setAttribute('aria-describedby',panel.id);
      panel.onpointerleave=leave;
      win.addEventListener('keydown',dismiss,true);
      win.addEventListener('resize',positionDetails);
      win.addEventListener('blur',closeDetails);
      box.addEventListener('scroll',closeDetails,{passive:true});
      updateDetails();
    }
    trigger.onpointerenter=trigger.onfocus=show;
    trigger.onpointerleave=leave;
    trigger.onblur=closeDetails;
  }
  function onUsage(event){
    const msg=event.data;
    if(msg?.type!=='mcp-notification')return;
    if(event.source!==win || event.origin!==win.location.origin || doc.hidden ||
       !box?.isConnected || disposed || !config.enabled)return;
    if(msg.method==='account/updated'){limits=null;reset();schedule();return;}
    if(msg.method==='account/rateLimits/updated' && autumnControls() && config.cacheHitRate){
      const data=msg.params?.rateLimits;
      if(data?.limitId!=='codex' || typeof msg.hostId!=='string')return;
      const windows=[];
      for(const item of [data.primary,data.secondary]){
        const {usedPercent:used,windowDurationMins:minutes,resetsAt}=item||{};
        if(!Number.isFinite(used)||used<0||used>100||!Number.isSafeInteger(minutes)||minutes<=0)continue;
        windows.push({minutes,used,resetAt:Number.isSafeInteger(resetsAt)?resetsAt*1000:null});
      }
      limits={host:msg.hostId,windows};
      if(details)schedule();
      return;
    }
    if(msg.method!=='thread/tokenUsage/updated' && msg.method!=='turn/started' && msg.method!=='item/started')return;
    const {threadId:id,turnId,turn,tokenUsage}=msg.params||{};
    const key=turnId || turn?.id;
    if(![id,key].every(s=>typeof s==='string' && /^[\w-]{1,100}$/.test(s)))return;
    if(msg.method==='item/started'){
      if(!config.cacheHitRate || !autumnControls())return;
      const ref=resolve(msg.hostId,id,key);
      if(ref)observeUsage(msg,id,key,ref);
      return;
    }
    if(msg.method==='turn/started' && sample?.thread===id && sample.host===msg.hostId && owner && owns(owner)){
      observeUsage(msg,id,key,owner);
      // The session survives a new turn. Its request and timing baseline do not.
      sample={...sample,turn:key,request:null,total:null,speed:null};
      schedule();return;
    }
    const ref=resolve(msg.hostId,id,key);
    if(!ref)return;
    if(msg.method==='turn/started'){
      reset();observeUsage(msg,id,key,ref);schedule();return;
    }
    observeUsage(msg,id,key,ref);
    // The host supplies an inclusive cumulative total. Never add snapshots
    // or average percentages across requests of different sizes.
    const session=cacheData(tokenUsage?.total), request=cacheData(tokenUsage?.last);
    const total=tokenUsage?.total?.outputTokens;
    const count=v=>Number.isSafeInteger(v) && v>=0;
    let at=performance.now();
    const prev=sample?.turn===key && sample.thread===id ? sample : null;
    let speed=null;
    if(config.outputTps && count(total) && count(prev?.total)){
      const elapsed=at-prev.at;
      // A cache-only update must not restart the output timer.
      if(total===prev.total){at=prev.at;speed=prev.speed;}
      // Bursts during reconnect are not meaningful timing samples.
      if(total>prev.total && elapsed>=250)speed=(total-prev.total)*1000/elapsed;
    }
    if(owner?.node!==ref.node){
      identity.disconnect();
      identity.observe(ref.node,{attributes:true,attributeFilter:['data-app-action-sidebar-thread-id',
        'data-app-action-sidebar-thread-selected','data-content-search-turn-key']});
    }
    owner=ref;
    const capacity=tokenUsage?.modelContextWindow;
    sample={thread:id,turn:key,session,request,speed,total:config.outputTps?total:null,at,
      host:msg.hostId,stats:breakdown(tokenUsage?.total),capacity:config.contextCapsule&&count(capacity)?capacity:null};
    schedule();
  }
  function unmount(){
    closeDetails();
    cached=null;
    size.disconnect();
    bar?.remove();
    bar=fields=anchor=null;
  }
  function visibility(){
    if(doc.hidden)reset();
    else schedule();
  }
  function release(){
    if(listener)win.removeEventListener('message',onUsage);
    doc.removeEventListener('visibilitychange',visibility);
    listener=false;
    reset();unmount();box=null;flags='';
  }
  function apply(next){
    const options=[config.contextCapsule,config.cacheHitRate,config.cacheScope,config.outputTps,config.language,de.lang,autumnControls()].join('/');
    if(box===next && flags===options){
      if(owner && !owns(owner)){reset();schedule();}
      return;
    }
    if(box!==next)release();
    else unmount();
    box=next;flags=options;
    if(!box)return;
    if(!config.outputTps && sample){sample.total=null;sample.speed=null;}
    if(!autumnControls())activity=null;
    if(!config.cacheHitRate){
      activity=null;
      limits=null;
      if(sample)sample.session=sample.request=sample.stats=null;
    }
    const needed=config.cacheHitRate || config.outputTps;
    if(needed!==listener){
      listener=needed;
      if(needed){
        win.addEventListener('message',onUsage);
        doc.addEventListener('visibilitychange',visibility);
      }else{
        win.removeEventListener('message',onUsage);
        doc.removeEventListener('visibilitychange',visibility);
        reset();
      }
    }
    schedule();
  }
  function build(){
    fields={};
    bar=el('span','cp-usage');
    bar.setAttribute('role','group');
    bar.setAttribute('aria-label',text('对话用量','Conversation usage'));
    const add=(name,label,hint,suffix=false)=>{
      const value=el('b','', '—');
      const caption=el('span','',label);
      const part=el('span','cp-usage-'+name,...(suffix?[value,caption]:[caption,value]));
      if(name==='cache' || (name==='context' && config.cacheHitRate && autumnControls()))bindDetails(part);
      else part.title=hint;
      fields[name]=value;
      bar.append(part);
    };
    if(config.cacheHitRate)add('cache',text('缓存','Cache'));
    if(config.outputTps)add('speed','TPS',text(
      '最近两次用量回报之间的平均输出速度，含等待时间','Output tokens per second between the latest two reports, including waits'),true);
    if(config.contextCapsule)add('context',text('上下文','Context'),text('当前上下文用量','Current context usage'));
    box.append(bar);
    size.observe(bar);
  }
  function render(meter,model,percent,band){
    if(!box || !(config.contextCapsule || config.cacheHitRate || config.outputTps))return;
    if(!meter && ((!model && !sample) || !box.closest('[data-composer-placement="thread"],[data-thread-scroll-footer],[data-thread-find-composer]'))){
      unmount();return;
    }
    if(owner && !owns(owner))reset();
    if(!bar?.isConnected){unmount();build();}
    const put=(field,value)=>{
      if(!field || field.textContent===value)return;
      field.textContent=value;
      if(value!=='—' && autumnFeedback() && !field.getAnimations().length)
        field.animate([{color:'#fff5d1',textShadow:'0 0 6px #ffc772'},{}],{duration:440,easing:'ease-out'});
    };
    put(fields.context,format(percent));
    const cache=sample?.[config.cacheScope]?.rate;
    put(fields.cache,format(cache));
    if(fields.cache)bar.style.setProperty('--hd-cache',(cache??0)+'%');
    const rate=sample?.speed;
    put(fields.speed,rate==null?'—':rate<0.1?'<0.1':rate.toFixed(rate<100?1:0));
    setAttr(bar,'data-cp-band',band);
    if(fields.context)bar.style.setProperty('--cp-pct',(percent??0)+'%');
    const target=meter || model;
    if(anchor!==target){
      if(anchor)size.unobserve(anchor);
      anchor=target;
      if(target)size.observe(target);
    }
    // Use the free gap before the native controls. Never change their widths,
    // reparent the ring or intercept its tooltip. Narrow boxes get a new row.
    const slot=anchor?.getBoundingClientRect();
    const rect=box.getBoundingClientRect();
    let inline=false;
    if(slot?.width && slot.height && getComputedStyle(box).position!=='static'){
      const y=slot.top+slot.height/2;
      const left=slot.left-9-bar.offsetWidth;
      inline=left>rect.left+9 && y>rect.top+11 && y<rect.bottom-11;
      if(inline)for(const item of box.querySelectorAll('button,[role="button"],[data-composer-leading-controls]')){
        const r=item.getBoundingClientRect();
        if(r.width && r.right>left-6 && r.left<slot.left && r.bottom>y-11 && r.top<y+11){
          inline=false;break;
        }
      }
      if(inline){
        bar.style.left=slot.left-rect.left-box.clientLeft-9+'px';
        bar.style.top=y-rect.top-box.clientTop+box.scrollTop+'px';
      }
    }
    setAttr(bar,'data-cp-stats',inline?'inline':'row');
    updateDetails();
  }
  return {apply,render,release};
}

function mountComposerControls(onPicker) {
  const usageBar=mountUsageCapsule(schedule);
  let addFlash;
  // Older pickers expose discrete effort items. Only mirror options from the
  // linked, visible menu, and delegate a committed change to its native item.
  let picker,slider,retry=0;
  const pickerChanges=new MutationObserver(events=>{
    if(!retry && events.some(e=>!slider?.contains(e.target) &&
      !e.target.closest?.('[data-reasoning-slider],[role="slider"]') &&
      (e.type==='attributes'||[...e.addedNodes,...e.removedNodes].some(n=>n.nodeType===1 && n!==slider))))
      retry=requestAnimationFrame(refreshPicker);
  });
  function detachPicker(){
    pickerChanges.disconnect();
    cancelAnimationFrame(retry);retry=0;
    slider?.remove();
    picker?.removeAttribute('data-hd-picker');
    slider=picker=null;
  }
  function refreshPicker(){
    retry=0;
    const model=box?.querySelector('[data-selected-reasoning-effort][aria-expanded="true"]');
    if(!model || !autumnControls())return detachPicker();
    const controlled=doc.getElementById(model.getAttribute('aria-controls')||'');
    const menu=controlled || (model.id && doc.querySelector('[role="menu"][aria-labelledby="'+CSS.escape(model.id)+'"]'));
    if(!menu?.isConnected)return detachPicker();
    if(menu!==picker){
      detachPicker();picker=menu;
      setAttr(menu,'data-hd-picker','');
      pickerChanges.observe(menu,{childList:true,subtree:true,attributes:true,attributeFilter:['data-active','aria-checked','aria-disabled','hidden']});
    }
    const native=Array.from(menu.querySelectorAll('[data-reasoning-slider],[data-model-picker-power-slider],[role="slider"],input[type="range"]:not(.hd-menu-rail input)'))
      .some(n=>n.offsetWidth && !n.closest('[data-active="false"]'));
    const labels={minimal:'极低',low:'低',medium:'中',high:'高',xhigh:'极高'};
    const aliases={minimal:'minimal',low:'low',medium:'medium',high:'high','extra high':'xhigh',xhigh:'xhigh','极低':'minimal','轻度':'low','低':'low','中':'medium','中等':'medium','高':'high','极高':'xhigh','超高':'xhigh'};
    const options=new Map();
    if(!native)for(const item of menu.querySelectorAll('[role="menuitemradio"],[role="menuitem"],[role="option"],button[data-reasoning-effort]')){
      if(!item.offsetWidth || item.matches(':disabled,[aria-disabled=true],[aria-haspopup]') ||
         item.closest('[data-active=false],[hidden],[aria-hidden=true],[data-model-picker-list]'))continue;
      const name=(item.getAttribute('aria-label')||item.innerText||'').trim().split('\n')[0].trim().toLowerCase();
      const key=item.dataset.reasoningEffort || item.querySelector('[data-reasoning-effort]')?.dataset.reasoningEffort || aliases[name];
      if(Object.hasOwn(labels,key))options.set(key,item);
    }
    const levels=Object.keys(labels).filter(k=>options.has(k));
    const index=levels.indexOf(model.dataset.selectedReasoningEffort);
    if(index<0 || levels.length<2){slider?.remove();slider=null;return;}
    if(slider?.isConnected && slider.signature===levels.join() && levels.every(k=>options.get(k)===slider.items.get(k))){
      slider.sync(index);
      return;
    }
    slider?.remove();
    const title=el('b'),input=el('input'),fill=el('span','hd-level-fill',el('i'));
    const track=el('div','hd-level-track',fill,input);
    const label=text('推理强度','Reasoning effort');
    const rail=el('div','hd-menu-rail',el('div','hd-level-title',label,title),track);
    rail.items=options;rail.signature=levels.join();
    input.type='range';input.min='0';input.max=String(levels.length-1);input.step='1';input.value=String(index);
    input.setAttribute('aria-label',label);
    let drag=null;
    function moveThumb(fraction){
      fill.style.transform='translateX(calc('+((fraction-1)*100)+'% + '+(11-22*fraction)+'px))';
    }
    function paint(){
      const key=levels[input.valueAsNumber];
      title.textContent=text(labels[key],key==='xhigh'?'Extra high':key[0].toUpperCase()+key.slice(1));
      input.setAttribute('aria-valuetext',title.textContent);
      if(!drag)moveThumb(input.valueAsNumber/(levels.length-1));
    }
    input.oninput=paint;
    rail.effort=levels[index];
    rail.sync=i=>{
      if(input.matches(':active'))return;
      rail.effort=levels[i];
      if(input.valueAsNumber!==i){input.value=String(i);paint();}
    };
    input.onchange=ev=>{
      const key=levels[input.valueAsNumber],item=options.get(key);
      if(!ev.isTrusted || !rail.isConnected || !menu.contains(item) || !item.offsetWidth ||
         item.matches(':disabled,[aria-disabled=true]') || model.getAttribute('aria-expanded')!=='true' ||
         key===model.dataset.selectedReasoningEffort)return;
      item.click();
    };
    input.onkeydown=ev=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(ev.key))ev.stopPropagation();};
    // Keep native range semantics. Move just the visual layer between stops.
    input.onpointermove=ev=>{
      if(drag && ev.pointerId===drag.id)
        moveThumb(Math.max(0,Math.min(1,(ev.clientX-drag.left)/drag.width)));
    };
    input.onpointerdown=ev=>{
      ev.stopPropagation();
      if(ev.button!==0 || !ev.isPrimary || !autumnFeedback())return;
      const r=input.getBoundingClientRect();
      drag={id:ev.pointerId,left:r.left+11,width:Math.max(1,r.width-22)};
      input.onpointermove(ev);
    };
    input.onpointerup=input.onpointercancel=input.onlostpointercapture=ev=>{
      if(drag?.id===ev.pointerId){drag=null;paint();}
    };
    paint();slider=rail;
    const first=options.get(levels[0]);
    first.before(rail);
  }
  function feedback(ev){
    const add=ev.target.closest?.('button[data-composer-navigation-target="add-context"]');
    if(!add || add.disabled || !autumnFeedback())return;
    addFlash?.cancel();
    addFlash=add.animate([
      {boxShadow:'0 0 0 1px #ffda8b',scale:'.86'},
      {boxShadow:'0 0 0 5px #f9b44970',scale:'1.09',offset:.4},
      {boxShadow:'0 0 0 9px #f9b44900',scale:'1'}
    ],{duration:380,easing:'ease-out'});
  }
  let expanded=false, held=false, pending=false;
  let box, meter, tip, strip, frame=0, railDirty=false;
  const traySel='[data-composer-attachments]';
  const tileSel='[class~="group/composer-attachment"],[data-composer-attachment],.composer-attachment-surface';
  const controls='[data-composer-trailing-controls],'+menuTrigger;
  const removeSel=':is(button,[role="button"]):is([aria-label*="移除"],[aria-label*="删除"],[aria-label*="刪除"],[aria-label*="Remove" i],[aria-label*="Delete" i],[title^="移除"],[title^="删除"],[title^="Remove" i],[data-attachment-remove],[data-testid*="remove-attachment"])';
  const marked=new Set();
  const resize=new ResizeObserver(()=>{railDirty=true;schedule();});
  const changes=new MutationObserver(events=>{
    for(const ev of events) {
      if (ev.target.closest?.('.ProseMirror,.cp-rig-mascot-actor,.cp-usage')) continue;
      const nodes=[...ev.addedNodes,...ev.removedNodes];
      const affects=selector=>ev.target.closest?.(selector) ||
        nodes.some(n=>n.nodeType===1 && (n.matches(selector)||n.querySelector(selector)));
      if (affects(traySel)) {railDirty=true;schedule();}
      else if(ev.target===meter || affects(controls)) schedule();
    }
  });
  function schedule(){
    if(held){pending=true;return;}
    if(box && !frame && !disposed) frame=requestAnimationFrame(update);
  }
  function scrollHold(value){
    held=value;
    if(held && frame){
      cancelAnimationFrame(frame);frame=0;pending=true;
    }else if(!held && pending){
      pending=false;schedule();
    }
  }
  function unmarkTip(){
    tip?.removeAttribute('data-cp-context-panel');
    tip?.style.removeProperty('--cp-usage');
    tip=null;
  }
  function gauge() {
    const model=box.querySelector('[data-selected-reasoning-effort],[data-composer-navigation-target="reasoning"]');
    if(model?.getAttribute('aria-expanded')==='true'){
      if(!retry && (!picker?.isConnected || (slider && slider.effort!==model.dataset.selectedReasoningEffort)))
        retry=requestAnimationFrame(refreshPicker);
    }else if(picker || retry)detachPicker();
    const trigger=model?.parentElement?.querySelector('span[aria-label]:has(svg circle[stroke-dasharray])') ||
      box.querySelector('[aria-label^="上下文用量"],[aria-label^="Context usage" i],[data-context-usage]');
    if (meter!==trigger) {
      meter?.removeAttribute('data-cp-context');
      meter=trigger;
    }
    const label=meter?.getAttribute('aria-label') || '';
    const percentage=label.match(/(\d{1,3}(?:[.,]\d+)?)\s*[%％]/);
    const usage=percentage ? Math.min(100,Number(percentage[1].replace(',','.'))) : null;
    const band=usage>=92?'high':usage>=80?'near':'normal';
    if (meter) setAttr(meter,'data-cp-context',band);
    usageBar.render(meter,model,usage,band);
    const current=usage==null ? null : (meter.getAttribute('aria-describedby')||'').split(/\s+/).filter(Boolean)
      .map(id=>doc.getElementById(id)).find(n=>n?.matches('[role="tooltip"]:not([hidden])')) || null;
    // Read expansion from the current box so dismissed or replaced triggers
    // (including keyboard-opened permissions) cannot leave the optics on hold.
    // Descriptions may persist after hover. Only expanded menus warrant
    // a sustained hold. Tooltip changes get the short transition budget.
    const open=!!box.querySelector(':is('+menuTrigger+')[aria-expanded="true"]');
    if (open!==expanded || tip!==current) {expanded=open;onPicker(open);}
    if (tip!==current) { unmarkTip(); tip=current; }
    if (!tip) return;
    setAttr(tip,'data-cp-context-panel',band);
    tip.style.setProperty('--cp-usage',usage+'%');
  }

  function mark(el,attr){
    marked.add(el);
    setAttr(el,'data-cp-'+attr,'');
  }
  function clearRail(){
    for(const el of marked) {
      for(const key of ['rail','tile','thumb','remove','remove-wrap']) el.removeAttribute('data-cp-'+key);
      el.style.removeProperty('--cp-thumb-size');
    }
    marked.clear();
  }
  function reveal(tile){
    if(!strip || !tile || strip.scrollWidth<=strip.clientWidth) return;
    const outer=strip.getBoundingClientRect(), inner=tile.getBoundingClientRect();
    const shift=inner.right>outer.right-9 ? inner.right-outer.right+10 :
      inner.left<outer.left+9 ? inner.left-outer.left-10 : 0;
    if (Math.abs(shift)>1) strip.scrollBy({left:shift,behavior:'instant'});
  }
  function rail() {
    const tray=box.querySelector(traySel);
    const nodes=tray?[...tray.querySelectorAll(tileSel)]:[];
    const markers=nodes.filter(n=>!n.parentElement?.closest(tileSel) && n.getClientRects().length);
    if (!markers.length && tray) {
      for(const img of tray.querySelectorAll('img,video')) {
        const card=img.parentElement;
        if(img.offsetWidth>=60 && card && card!==tray &&
          !card.hasAttribute('data-composer-attachments-scroll-container') &&
          card.querySelectorAll('img,video').length===1) markers.push(card);
      }
    }
    // A preview and its remove button can be siblings. Use a separate
    // containing block per card, never the row shared by multiple previews.
    const tiles=[...new Set(markers.map(n=>{
      for(let outer=n.parentElement;outer && outer!==tray && !outer.hasAttribute('data-composer-attachments-scroll-container');outer=outer.parentElement){
        if (n.querySelector(removeSel) || markers.some(m=>m!==n && outer.contains(m))) break;
        if (outer.querySelector(removeSel) && outer.offsetWidth<=n.offsetWidth+18) return outer;
      }
      return n;
    }))];
    const tail=tiles.at(-1);
    // A removal or a responsive resize can change the last visible card
    // without adding a new attachment. Preserve the user's scroll position.
    const added=tail && !marked.has(tail);
    // Width measurements must start from the host's own boxes after removal.
    clearRail();
    if(!tail) {
      if(strip) resize.unobserve(strip);
      strip=null;
      return;
    }
    let row=tail.parentElement;
    while (row!==tray && !tiles.every(el=>row.contains(el))) row=row.parentElement;
    let viewport=tray.querySelector('[data-composer-attachments-scroll-container]');
    for(let el=row;el && el!==tray;el=el.parentElement) {
      if (/^(auto|scroll)$/.test(getComputedStyle(el).overflowX)) {viewport=el;break;}
    }
    viewport ||= row;
    if(strip!==viewport) {
      if(strip) resize.unobserve(strip);
      strip=viewport;
      resize.observe(strip);
    }
    const rowStyle=getComputedStyle(row);
    const gap=parseFloat(rowStyle.columnGap)||8;
    const inset=Math.max(12,parseFloat(rowStyle.paddingInlineStart)||0,parseFloat(rowStyle.paddingInlineEnd)||0);
    const count=Math.min(6,tiles.length);
    const space=Math.min(strip.clientWidth||box.clientWidth,tray.clientWidth||box.clientWidth,box.clientWidth);
    const dim=Math.max(76,Math.floor((space-2*inset-gap*(count-1)-4)/count));
    const records=tiles.map(tile=>{
      const rect=tile.getBoundingClientRect();
      const square=rect.width>=60 && rect.width<190 && Math.abs(rect.width-rect.height)<16;
      const staticTile=getComputedStyle(tile).position==='static';
      const targets=[];
      // Only shrink square media, never a rectangular file name, chip or control.
      if (square && rect.width>dim) {
        for(let el=tile;el && el!==row;el=el.parentElement) {
          const r=el.getBoundingClientRect();
          if(Math.abs(r.width-rect.width)<6 && Math.abs(r.height-rect.height)<6) targets.push(el);
        }
      }
      const remove=tile.querySelector(removeSel) ||
        [...tile.querySelectorAll('button[aria-label],[role="button"][aria-label]')].find(n=>{
          const r=n.getBoundingClientRect();
          return r.width>0 && r.width<=32 && r.height<=32 && getComputedStyle(n).position==='absolute';
        });
      const wrapper=remove?.parentElement;
      const absolute=wrapper && wrapper!==tile && getComputedStyle(wrapper).position==='absolute' &&
        wrapper.offsetWidth<=40 && wrapper.offsetHeight<=40;
      return {tile,targets,remove,staticTile,cover:absolute?wrapper:null};
    });
    mark(strip,'rail');
    for(const {tile,targets,remove,cover,staticTile} of records) {
      mark(tile,'tile');
      if (staticTile) setAttr(tile,'data-cp-tile','relative');
      for(const node of targets) {
        mark(node,'thumb');
        node.style.setProperty('--cp-thumb-size',dim+'px');
      }
      if(remove) mark(remove,'remove');
      if(cover) mark(cover,'remove-wrap');
    }
    if (added) reveal(tail);
  }
  function update(){
    frame=0;
    if (!box?.isConnected || disposed) return;
    gauge();
    if (railDirty) {railDirty=false;rail();}
  }
  function focus(ev) {
    const tile=ev.target.closest?.('[data-cp-tile]');
    if(tile && strip?.contains(tile)) reveal(tile);
  }
  function release(){
    cancelAnimationFrame(frame);frame=0;
    usageBar.release();
    changes.disconnect();resize.disconnect();
    box?.removeEventListener('focusin',focus);
    box?.removeEventListener('click',feedback,true);
    detachPicker();
    addFlash?.cancel();addFlash=null;
    meter?.removeAttribute('data-cp-context');
    clearRail();unmarkTip();
    box=meter=strip=null;expanded=false;
  }
  function apply(next) {
    if (box===next) {if(box)usageBar.apply(box);return;}
    release();
    if(!next) return;
    box=next;
    usageBar.apply(box);
    railDirty=true;
    changes.observe(box,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-describedby','aria-label','aria-expanded','data-visible-attachments','data-selected-reasoning-effort']});
    resize.observe(box);
    box.addEventListener('focusin',focus);
    box.addEventListener('click',feedback,true);
    update();
  }
  return {apply,scrollHold,destroy:release};
}
