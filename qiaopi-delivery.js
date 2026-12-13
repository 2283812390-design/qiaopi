const qiaopiDelivery = (() => {
  const dialog = document.getElementById('jpDelivery');
  const shots = [...dialog.querySelectorAll('[data-shot]')];
  const seaCanvas = dialog.querySelector('.jp-sea-gl');
  const seaStatus = dialog.querySelector('.jp-sea-status');
  const road = dialog.querySelector('.jp-delivery-road');
  const rider = road.querySelector('.jp-delivery-rider');
  const relay = road.querySelector('.jp-delivery-relay');
  const landscape = road.querySelector('.jp-delivery-landscape');
  const roadPanels=Array.from(landscape.querySelectorAll('img'));
  let loadedRoadPanels=0;
  const parkedTrain = road.querySelector('.jp-parked-train');
  const roadSigns = road.querySelectorAll('.jp-road-sign');
  const tracks = road.querySelector('.jp-road-tracks');
  const station = road.querySelector('.jp-rail-station');
  const stationImage = station.querySelector('img');
  const signs = road.querySelector('.jp-road-signs');
  const roadRig = createQiaopiRoadRig(rider);
  const lanes = road.querySelectorAll('[data-lane]');
  const transfer = dialog.querySelector('.jp-road-transfer');
  const homeFront = road.querySelector('.jp-delivery-home-front');
  const homeCast = road.querySelector('.jp-delivery-family-group');
  const homeRelatives = road.querySelector('.jp-delivery-home-relatives');
  const tallerRelative = road.querySelector('.jp-delivery-taller-relative');
  const bubble = road.querySelector('.jp-road-bubble');
  const bubbleSpeaker = bubble.querySelector('.jp-road-bubble-speaker');
  const bubbleText = bubble.querySelector('.jp-road-bubble-text');
  const rain = dialog.querySelector('.jp-sea-rain');
  const sound = dialog.querySelector('.jp-delivery-sound');
  const weatherLabel = dialog.querySelector('.jp-sea-weather');
  const routeNotice = dialog.querySelector('.jp-sea-route-notice');
  const seaMission = dialog.querySelector('.jp-sea-mission');
  const damageMeter = seaMission.querySelector('meter');
  const damageValue = seaMission.querySelector('.jp-sea-damage-value');
  const wreck = dialog.querySelector('.jp-sea-wreck');
  const retrySea = wreck.querySelector('button');
  const navigation = dialog.querySelector('.jp-sea-navigation');
  const portNeedle = navigation.querySelector('.jp-sea-bearing span');
  const compassRose = navigation.querySelector('.jp-sea-rose');
  const resetView = navigation.querySelector('.jp-sea-recenter');
  const heading = dialog.querySelector('.jp-delivery-name');
  const context = dialog.querySelector('.jp-delivery-context');
  const step = dialog.querySelector('.jp-delivery-step');
  const shade = dialog.querySelector('.jp-delivery-shade');
  const subtitle = dialog.querySelector('.jp-delivery-subtitle');
  const end = dialog.querySelector('.jp-delivery-end');
  const credits = dialog.querySelector('.jp-delivery-credits');
  const archivePhotos = [...credits.querySelectorAll('.jp-delivery-archive')];
  const caption = credits.querySelector('.jp-delivery-caption');
  const family = dialog.querySelector('.jp-delivery-family');
  const envelopeInk = dialog.querySelector('.jp-handoff-ink g');
  const controls = dialog.querySelector('.jp-delivery-controls');
  const steer = dialog.querySelector('.jp-delivery-steer');
  const driveButtons = [...steer.querySelectorAll('[data-drive]')];
  const touchControls = dialog.querySelector('.jp-delivery-touch');
  const stick = touchControls.querySelector('.jp-touch-stick');
  const boost = touchControls.querySelector('.jp-touch-boost');
  const mobile = navigator.maxTouchPoints>0 && (matchMedia('(pointer: coarse)').matches || navigator.userAgentData?.mobile ||
    /Android|Mobi|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1));
  if(mobile) dialog.dataset.input='touch';
  const keys = new Set();
  const pointers = new Map();
  let stickPointer=null, boostPointer=null, stickX=0, stickY=0;
  const pause = dialog.querySelector('.jp-delivery-pause');
  const replay = dialog.querySelector('.jp-delivery-replay');
  const skip = dialog.querySelector('.jp-delivery-skip');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let mapReturnFade;
  const compactRoad = matchMedia('(max-aspect-ratio: 3/4)');
  // ⭐2026-12-10：进门黑场幕（压住海景首帧的初始化卡顿）——动态挂一个 div，避免改 HTML 结构
  const enterVeil = document.createElement('div');
  enterVeil.className = 'jp-delivery-enter';
  enterVeil.setAttribute('aria-hidden', 'true');
  dialog.appendChild(enterVeil);
  const ships = [
    {id:'wood', name:'带篷木船'},
    {id:'sail', name:'潮汕红头船'},
    {id:'steam', name:'蒸汽轮船'}
  ];
  const periodFor = year => year < 1910 ? 0 : year < 1930 ? 1 : 2;
  const sea=95600;
  const roadDurations={train:14400,cart:11300,cycle:10000};
  const roadLengths={train:4.3,cart:3.35,cycle:2.3};
  const transferDuration=2800;
  const home=5200, card=5600;
  const bikeCadence=70*2*Math.PI/60000;
  const texts = [
    '一封家书，一笔汇款，从海外寄回故乡。\n亲人收下的不只是钱，还有远方那句平安。',
    '寄回去的钱，除了贴补家用，也办起了学校。\n侨批档案里，还留着捐给锦宅学校的记录。',
    '这些家书，记下了华侨的迁徙与谋生，也记下中外民间的往来。\n2013 年，侨批档案入选联合国教科文组织《世界记忆名录》。'
  ];
  // Start and end points of the red strip between the two hands, in photo pixels.
  // The last three values locate the side columns and follow the paper's tilt.
  const handoffPaper={
    1890:[717,478,731,627,36,42,-.085],
    1900:[691,530,705,659,37,38,-.11],
    1910:[716,519,738,666,38,45,-.12],
    1920:[753,506,751,648,42,42,-.025],
    1930:[717,499,740,641,42,40,-.09],
    1938:[760,506,752,640,40,41,.01],
    '1938-aliang':[784,552,775,678,41,42,-.11],
    'kuala-lumpur-1930':[720,546,740,682,37,36,-.09],
    'penang-1938':[743,546,746,668,29,32,-.08]
  };
  const doorTalk={
    1890:['请问是蔡文彬家吗？','是，他是我儿子。他在马尼拉还好吗？','他托我送来十五元和药包。家书就在批封里。','好，我这就拆信看看。一路辛苦了。'],
    1900:['这封是陈阿水从暹罗寄回来的。','阿水来信了？孩子还没见过他呢。','他捎了三元银款和一块素布，留给孩子。','我替他先收好，等孩子大些再讲给他听。'],
    1910:['请问是阿珍家吗？有她从新加坡寄来的批。','是。孩子在这儿，她娘捎了什么话？','她请你们照看好女儿，还捎了块花布给她裁衣。','孩子，过来。咱们看看你娘写了什么。'],
    1920:['您是林阿福的兄长吧？这是他从海防寄回来的。','是我。家里的事，让他在外头挂心了。','他托寄了银款和白布，信里也写了要办的事。','劳你送来。我先看看他怎么交代。'],
    1930:['大娘，这是王春生从暹罗寄回来的侨批。','春生最近怎样？米行的活还顺当吗？','他在信里说，最近能帮东家记账了。信里还附了张合照。','那我先看看合照。进屋歇会儿吧。'],
    1938:['请问是郑大头家吗？这封从仰光来。','是。大头可有捎话回来？','他给家里的话写在这封里。还有一封，我要送到阿良家。','我替家里收下。你沿村道再往前走，就到阿良家了。'],
    '1938-aliang':['二老好。阿良托郑大头捎了一封侨批回来。','是阿良捎来的？快让我看看。','这封是单独封好的，里面有阿良留给二老的十块钱。','好，我们自己拆开。谢谢你送到门口。'],
    'kuala-lumpur-1930':['这是刘阿坤从吉隆坡托寄的侨批。','听说矿上出了事，他可平安？','他来信说，当时在另一头做工，没伤着。信和东西都送到了。','平安就好。孩子，咱们回屋看你爹的信。'],
    'penang-1938':['请问是黄亚发家吗？他从槟城寄东西回来了。','我是他爹，他弟弟也在这儿。','批款和咖啡粉是给您的，里头还有给他弟弟的新胶鞋。','好，我们收下。多谢你跑这一趟。']
  };
  let roadPlan={}, roadLeg, homeAt, blackAt, creditAt, total;
  let stops=[], stopIndex=0, dialogueTurn=-1, dialogueLines=[], bubbleAnimation, delivered=false;
  let scene3D, seaPreparation, elapsed=0, lastFrame, frameId=0, seaCoverId=0, paused=false, phase=null, onClose;
  let seaPainted=false, seaReady=false, period=0, seaTime=0, warmKey='', warmJob;
  let boatX=0, boatZ=0, bearing=0, rudder=0, throttle=0, facing=1, nearLand=false, atBoundary=false;
  let wrongCourseTime=0;
  let viewYaw=0, viewPitch=0, targetYaw=0, targetPitch=0, drag=null;
  let unlockedAt=-Infinity;
  let seaAudioStep=-1;
  let lastBoatBump=-Infinity, landfallAt=null, recoilX=0, recoilZ=0;
  let damage=0, lastDamageAt=-Infinity, damageNotice='', wreckTime=null;
  let departure='', voyage=qiaopiSeaVoyage('马尼拉',1890,1890), engineBoost=1;
  let roadScale=0, roadInset=0, bikeStop=0, roadDistance=0, roadPosition=null, bellRung=false, horseCalled=false;
  let roadTransfer=null, roadBase=0, roadCamera=0, roadPaintAt=0;
  let bikeMotionTime=0, lastBikeMotionTime=0;
  let trainWheelTravel=0;
  const held = key => keys.has(key) || (key==='shift' && boostPointer!==null) ||
    [...pointers.values()].some(button=>button.dataset.drive===key);
  const axis = (positive,negative,touchValue) => held(positive)||held(negative)
    ? Number(held(positive))-Number(held(negative)) : touchValue;
  const roadDirection = () => axis('d','a',stickX);
  const roadPace = () => held('shift') ? 1.75 : 1;
  const roadInstructions=mobile ? '左右拨动摇杆，按住右侧按钮加速。' : '按 D 前进，按 A 往回走，按住 Shift 加速。';
  const prompt = text => mobile ? text : '按 Enter '+text;

  function releaseStick(){
    const id=stickPointer;
    stickPointer=null;
    stickX=stickY=0;
    stick.style.removeProperty('--stick-x');
    stick.style.removeProperty('--stick-y');
    if(id!==null && stick.hasPointerCapture(id)) stick.releasePointerCapture(id);
  }

  function releaseBoost(){
    const id=boostPointer;
    boostPointer=null;
    boost.classList.remove('is-held');
    if(id!==null && boost.hasPointerCapture(id)) boost.releasePointerCapture(id);
  }

  function clearInput(){
    window.__sfx?.roadStop?.();
    keys.clear();
    pointers.clear();
    driveButtons.forEach(button => button.classList.remove('is-held'));
    releaseStick();
    releaseBoost();
  }

  function resetTravel(){
    elapsed=seaTime=boatX=boatZ=rudder=throttle=0;
    bearing=qiaopiSeaHeading(0,voyage.curve);
    viewYaw=viewPitch=targetYaw=targetPitch=0;
    nearLand=atBoundary=false;
    wrongCourseTime=0;
    routeNotice.textContent='';
    engineBoost=1;
    seaAudioStep=-1;
    lastBoatBump=lastDamageAt=-Infinity;
    damage=damageMeter.value=0;
    damageValue.textContent='0%';
    damageNotice='';
    wreckTime=null;
    wreck.hidden=true;
    recoilX=recoilZ=0;
    landfallAt=null;
    enterVeil.style.removeProperty('opacity');
    scene3D?.resetBoatBumps();
    roadScale=roadDistance=0;
    roadPosition=null;
    roadTransfer=null;
    roadBase=roadCamera=roadPaintAt=0;
    bikeMotionTime=lastBikeMotionTime=0;
    roadLeg=roadPlan.train?'train':'cart';
    bellRung=horseCalled=delivered=false;
    setHomeStop(0);
    transfer.hidden=true;
    facing=1;
    clearInput();
  }

  function damageShip(amount, obstacle){
    if(seaTime-lastDamageAt<.85) return;
    lastDamageAt=seaTime;
    damage=Math.min(100,damage+amount);
    damageMeter.value=damage;
    damageValue.textContent=damage+'%';
    damageNotice=obstacle+'，船体破损 '+damage+'%。';
    if(damage<100) return;
    wreckTime=0;
    clearInput();
    releaseView();
    window.__sfx?.seaStop?.(380);
    window.__sfx?.boatBreak?.();
    controls.hidden=steer.hidden=touchControls.hidden=subtitle.hidden=true;
    skip.disabled=true;
  }

  function releaseView(){
    drag=null;
    seaCanvas.classList.remove('is-dragging');
    if(document.pointerLockElement===seaCanvas) document.exitPointerLock();
  }

  function liftCover(){
    seaCoverId=0;
    dialog.classList.remove('enter-cover');
  }

  function writeHandoffEnvelope(stop){
    const {to,money,sign}=stop.envelope;
    const [x,y,bottomX,bottomY,left,right,tilt]=handoffPaper[stop.id];
    const height=bottomY-y;
    envelopeInk.setAttribute('transform',`matrix(1 ${tilt} ${(bottomX-x)/height} 1 ${x} ${y})`);
    const columns=[
      {lines:[money,sign],x:-left,maxSize:13,top:8},
      {lines:[to],x:0,maxSize:23},
      {lines:[qiaopiEnvelopeReference],x:right,maxSize:13}
    ];
    const svg='http://www.w3.org/2000/svg';
    envelopeInk.replaceChildren(...columns.map(column=>{
      const text=document.createElementNS(svg,'text');
      const letters=Array.from(column.lines.join('　'));
      const top=column.top??0;
      const pitch=Math.min(column.maxSize*1.14,(height-top)/(letters.length+.35));
      text.setAttribute('font-size',String(pitch/1.14));
      const leading=(height+top-(letters.length-1)*pitch)/2;
      for(const [index,char] of letters.entries()){
        if(char==='　') continue;
        const letter=document.createElementNS(svg,'tspan');
        letter.setAttribute('x',String(column.x));
        letter.setAttribute('y',String(leading+index*pitch));
        letter.textContent=char;
        text.append(letter);
      }
      return text;
    }));
    return [to,money,sign,qiaopiEnvelopeReference].join('，');
  }

  function setHomeStop(index){
    stopIndex=index;
    dialogueTurn=-1;
    bubble.hidden=true;
    const stop=stops[index];
    dialogueLines=doorTalk[stop.id].flatMap((turn,i)=>turn.match(/[^。！？]+[。！？]?/g)
      .map(text=>({text,family:i%2===1})));
    homeFront.src='images/delivery/arrival-angled-'+stop.id+'.webp';
    homeRelatives.src='images/delivery/relatives-facing-'+stop.id+'.webp';
    homeRelatives.alt=stop.recipient+'在老屋左侧等候';
    const taller={1910:'uncle',1920:'older-brother','penang-1938':'younger-brother'}[stop.id] || '';
    homeCast.dataset.taller=taller;
    tallerRelative.hidden=taller!=='uncle' && taller!=='younger-brother';
    if(!tallerRelative.hidden) tallerRelative.src=homeRelatives.src;
    family.src='images/delivery/handoff-'+stop.id+'.webp';
    const inscription=writeHandoffEnvelope(stop);
    shots[2].setAttribute('aria-label',stop.recipient+'在老屋门前接过侨批。批封题字：'+inscription);
  }

  function placeBubble(){
    if(bubble.hidden) return;
    const isFamily=dialogueLines[dialogueTurn].family;
    const box=(isFamily?homeRelatives:rider).getBoundingClientRect();
    const x=isFamily ? box.left+box.width*(stops[stopIndex].group ? .33 : .5) : box.left+box.width*.52;
    const y=isFamily
      ? (homeCast.dataset.taller==='uncle' ? tallerRelative.getBoundingClientRect().top : box.top)
      : box.bottom-500*roadScale;
    const margin=bubble.offsetWidth/2+12;
    const center=Math.max(margin,Math.min(dialog.clientWidth-margin,x));
    bubble.style.setProperty('--bubble-x',center+'px');
    bubble.style.setProperty('--bubble-y',(y-16)+'px');
    bubble.style.setProperty('--bubble-tail',Math.max(13,Math.min(bubble.offsetWidth-13,x-center+bubble.offsetWidth/2))+'px');
  }

  function advanceTalk(){
    const stop=stops[stopIndex];
    const line=dialogueLines[++dialogueTurn];
    if(!line){
      window.__sfx?.roadDialogue?.();
      delivered=true;
      return true;
    }
    const speaker=line.family?stop.recipient:'批局伙计';
    bubble.dataset.speaker=line.family?'family':'courier';
    bubble.hidden=false;
    bubbleSpeaker.textContent=speaker+'说。';
    bubbleText.textContent=line.text;
    subtitle.textContent='';
    transfer.textContent=prompt(dialogueTurn===dialogueLines.length-1?'交付侨批':'继续对话');
    placeBubble();
    bubbleAnimation?.cancel();
    if(!reduce.matches) bubbleAnimation=bubble.animate([{opacity:0,marginTop:'4px'},{opacity:1,marginTop:0}],
      {duration:145,easing:'ease-out'});
    window.__sfx?.roadDialogue?.(stop.id,dialogueTurn);
    return false;
  }

  function preloadRoadPanels(count){
    while(loadedRoadPanels<Math.min(count,roadPanels.length)){
      const panel=roadPanels[loadedRoadPanels++];
      panel.src=panel.dataset.src;
    }
  }

  function prepare(year,story){
    if(story){
      voyage=qiaopiSeaVoyage(story.port,story.id,year);
      const ids=String(story.id)==='1938' ? ['1938','1938-aliang'] : [story.id];
      for(const id of ids){
        for(const type of ['arrival-angled','relatives-facing','handoff']){
          const image=new Image();
          image.src='images/delivery/'+type+'-'+id+'.webp';
        }
      }
    }
    window.__sfx?.prepareRoad?.();
    document.fonts.load('16px "Qiaopi Dialogue"').catch(()=>{});
    roadRig.prepare(year>=1930);
    if(year>=1930 && !stationImage.hasAttribute('src')) stationImage.src='images/delivery/railway-station.webp';
    preloadRoadPanels(4);
    for(const img of dialog.querySelectorAll('img[data-src]:not(.jp-delivery-landscape img)')){
      img.src = img.dataset.src;
      img.removeAttribute('data-src');
    }
    return prewarm(year,voyage);
  }

  function loadThree(){
    if(window.THREE) return Promise.resolve(window.THREE);
    return new Promise(resolve => {
      const script = document.createElement('script');
      script.src = 'vendor/three.min.js';
      script.onload = () => resolve(window.THREE);
      script.onerror = () => resolve(null);
      document.head.append(script);
    });
  }

  function prewarm(year,route=voyage){
    if(!seaPreparation){
      seaPreparation = loadThree().then(three => {
        // The scene has built-in materials for its first frame while photos are still loading.
        if(three) scene3D = createQiaopiDeliverySea(seaCanvas, three);
      }).catch(() => {}).finally(() => { seaReady=true; });
    }
    return seaPreparation.then(async ()=>{
      if(!scene3D || dialog.open) return;
      await scene3D.ready;
      if(warmJob) await warmJob;
      const selected=periodFor(year??1890);
      const key=selected+'-'+route.id;
      if(dialog.open || key===warmKey || warmJob) return;
      const args=[0,0,false,selected,160,90,0,qiaopiSeaHeading(0,route.curve),0,0,0,0,route];
      // A small draw also uploads textures, geometry and shadows while the sea is offscreen.
      warmJob=Promise.resolve().then(async ()=>{
        await scene3D.render(...args,true);
        if(!dialog.open) scene3D.render(...args);
        warmKey=key;
      }).catch(()=>{}).finally(()=>{warmJob=null;});
      return warmJob;
    });
  }

  const clamp = (value) => Math.min(1,Math.max(0,value));
  const ease = (p) => p*p*(3-2*p);
  function fade(p, edge=.16){
    return ease(clamp(p/edge))*ease(clamp((1-p)/edge));
  }
  function goTo(scene){
    if(phase===scene) return;
    const onRoad=Boolean(roadPlan[scene]);
    releaseStick();
    releaseBoost();
    if(phase==='sea' && scene!=='sea'){
      releaseView();
      // 点击切换场景：海声渐隐，不再瞬断。
      window.__sfx?.seaStop?.(480);
      if(onRoad) window.__sfx?.landfall?.();
    }
    if(roadPlan[phase]) window.__sfx?.roadStop?.(480);
    if(phase==='credits') window.__sfx?.creditsStop?.(180);
    phase=scene;
    stick.setAttribute('aria-label',onRoad?'左右方向摇杆':'四向航行摇杆');
    if(!onRoad) roadTransfer=null;
    if(roadTransfer) road.dataset.departing=roadTransfer.from;
    else delete road.dataset.departing;
    if(scene!=='sea') routeNotice.textContent='';
    transfer.hidden=true;
    bubble.hidden=true;
    dialog.dataset.scene=scene;
    for(const shot of shots) shot.hidden=shot.dataset.shot!==(onRoad?'road':scene);
    if(onRoad){
      rider.dataset.asset=scene;
      for(const lane of lanes) lane.hidden=!lane.dataset.lane.split(' ').includes(scene);
      relay.hidden=scene!=='cart' && roadTransfer?.from!=='cart';
      tracks.hidden=station.hidden=scene!=='train' && roadTransfer?.from!=='train';
      parkedTrain.hidden=roadTransfer?.from!=='train';
      roadScale=roadDistance=0;
      roadPosition=null;
      trainWheelTravel=0;
      bikeMotionTime=lastBikeMotionTime=0;
      rider.setAttribute('aria-label',{cycle:'递送人骑自行车过村道',cart:'递送人驾马车入村',train:'蒸汽火车运送侨批'}[rider.dataset.asset]);
    }
    end.hidden=scene!=='end';
    credits.hidden=scene!=='credits';
    const epilogue=scene==='black'||scene==='credits'||scene==='end';
    heading.hidden=context.hidden=step.hidden=shade.hidden=subtitle.hidden=epilogue;
    controls.hidden=skip.disabled=scene==='end';
    const driving=scene==='sea'||onRoad;
    steer.hidden=mobile||!driving||Boolean(roadTransfer);
    touchControls.hidden=!mobile||!driving||Boolean(roadTransfer);
    navigation.hidden=scene!=='sea'||!scene3D;
    seaMission.hidden=scene!=='sea';
    if(scene!=='sea') wreck.hidden=true;
    weatherLabel.hidden=scene!=='sea';
    sound.hidden=!(driving || scene==='credits');
    pause.hidden=driving;
    driveButtons.filter(button=>button.dataset.drive==='w'||button.dataset.drive==='s')
      .forEach(button=>{button.hidden=scene!=='sea';});
    context.textContent=scene==='sea'?departure:'侨批陆路递送情景';
    const bicycleTitle=stops.length===2 ? (stopIndex===0?'骑车前往郑大头家':'骑车前往阿良家') : '换乘自行车';
    step.textContent={sea:ships[period].name,train:'火车开往车站',cycle:bicycleTitle,cart:'马车送抵批局',home:'送到家门'}[scene] || '';
    if(scene==='sea'){
      dialog.dataset.leg=ships[period].id;
      dialog.style.setProperty('--jp-sea-boat-scale',String([.72,1,1.38][period]));
    }
    if(scene!=='sea'){
      delete dialog.dataset.leg;
      subtitle.textContent=epilogue ? '' :
        roadTransfer ? '' : driving ? roadInstructions : '到家门口了。';
    }
    if(scene==='end') replay.focus({preventScroll:true});
  }
  function paint(){
    if(phase==='home' && elapsed>=blackAt && stopIndex+1<stops.length){
      roadBase=roadCamera+.72;
      setHomeStop(stopIndex+1);
      delivered=false;
      elapsed=roadPlan.cycle.start;
    }
    if(elapsed>=total){
      goTo('end');
      return;
    }
    if(elapsed>=creditAt){
      goTo('credits');
      const time=elapsed-creditAt;
      if(!paused) window.__sfx?.creditsMix?.(time/1000);
      const index=Math.floor(time/card);
      if(caption.textContent!==texts[index]){
        caption.textContent=texts[index];
        archivePhotos.forEach((figure,i) => {figure.hidden=i!==index;});
      }
      credits.style.setProperty('--caption-opacity',fade((time%card)/card,.14));
      return;
    }
    if(elapsed>=blackAt){
      goTo('black');
      return;
    }
    if(elapsed<sea){
      goTo('sea');
      const drawSea=scene3D && !warmJob;
      seaStatus.hidden=!seaReady || Boolean(scene3D);
      const p=clamp(-boatZ/voyage.berth.along);
      navigation.hidden=!drawSea||wreckTime!==null;
      const warning=wreckTime!==null ? (wreck.hidden?damageNotice:'')
        : seaTime-lastDamageAt<1.6 ? damageNotice
        : atBoundary ? '已到航行边界，请调头回到金色航线。'
        : wrongCourseTime>=380 ? '走错方向了，请沿金色航线的箭头驶向港口。' : '';
      if(routeNotice.textContent!==warning) routeNotice.textContent=warning;
      const freeLook=document.pointerLockElement===seaCanvas;
      const instructions=nearLand ? '前方是浅滩。转动船头，绕过岸边。'
        : mobile ? '拨动摇杆行船，按住右侧按钮加速。'
        : freeLook ? 'W 朝视角方向航行，Shift 加速，Esc 释放鼠标。'
        : 'W 随视角前进，S 后退，A / D 转向，Shift 加速。';
      if(subtitle.textContent!==instructions) subtitle.textContent=instructions;
      const along=-boatZ;
      const marker=along<72 ? voyage.departure
        : voyage.transit && Math.abs(along-voyage.transitAt)<38 ? voyage.transit+' · 经过'
        : Math.abs(along-223)<38 ? '沿岸商港 · 经过'
        : Math.abs(along-555)<38 ? '沿海港埠 · 经过' : '';
      const place=marker ? departure+' · '+marker : along>qiaopiSeaDistance-47 ? voyage.landing+'近岸' : departure;
      if(context.textContent!==place) context.textContent=place;
      const conditions=qiaopiSeaWeather(p,boatX);
      if(weatherLabel.textContent!==conditions.name) weatherLabel.textContent=conditions.name;
      rain.hidden=conditions.rain<.015 || reduce.matches;
      if(!rain.hidden) rain.style.opacity=String(conditions.rain*.72);
      const audioStep=Math.floor(seaTime*10);
      if(wreckTime===null && landfallAt===null && seaReady && seaPainted && !document.hidden && audioStep!==seaAudioStep){
        seaAudioStep=audioStep;
        const motion=nearLand||atBoundary ? 0 : Math.abs(throttle)*engineBoost;
        window.__sfx?.seaMix?.(conditions.wind,conditions.rain,motion,period,seaTime);
      }
      const cameraYaw=bearing+viewYaw;
      compassRose.style.transform='rotate('+(cameraYaw-voyage.course)+'rad)';
      const lookAhead=Math.max(0,Math.min(voyage.berth.along,along+26));
      portNeedle.style.transform='rotate('+(Math.atan2(qiaopiSeaRouteX(lookAhead/qiaopiSeaDistance,voyage.curve,voyage.berth)-boatX,lookAhead-along)+cameraYaw)+'rad)';
      if(drawSea){
        seaCanvas.hidden=false;
        scene3D.render(seaTime,p,reduce.matches,period,undefined,undefined,boatX,bearing,
          wreckTime!==null||nearLand||atBoundary ? 0 : throttle*engineBoost,viewYaw,viewPitch,boatZ,voyage,false,wreckTime);
      }else seaCanvas.hidden=true;
      if(seaReady && !warmJob && (drawSea || !scene3D) && !seaPainted){
        seaPainted=true;
        if(dialog.classList.contains('enter-cover')) seaCoverId=requestAnimationFrame(liftCover);
      }
      return;
    }
    context.style.opacity=step.style.opacity=subtitle.style.opacity=1;
    const receipt=stops[stopIndex];
    if(!delivered){
      goTo(roadLeg);
      const bicycle=roadLeg==='cycle', train=roadLeg==='train';
      const departing=Boolean(roadTransfer);
      const {start,end}=roadPlan[roadLeg];
      const p=(elapsed-start)/(end-start);
      if(p>=1 && transfer.hidden){
        if(train) step.textContent='火车抵达车站';
        transfer.textContent=prompt(bicycle?'交谈':train?'换乘马车':'换乘自行车');
        transfer.hidden=false;
        touchControls.hidden=true;
        releaseStick();
        releaseBoost();
        subtitle.textContent=bicycle ? receipt.recipient+'在门前等候。'
          : train ? '火车已到站。换马车把侨批送到批局。'
          : '侨批已送到批局。换自行车送往收批人家。';
        transfer.focus({preventScroll:true});
      }
      const travel=clamp(p);
      const stageWidth=road.clientWidth;
      const width=bicycle?585:train?1100:900;
      const narrowBike=bicycle && compactRoad.matches;
      const actorStart=bicycle ? (narrowBike?.16:.165) : train?.27:.24;
      if(!roadScale){
        const size=rider.getBoundingClientRect();
        roadScale=Math.min(size.width/width,size.height/(bicycle?500:train?415:429));
        roadInset=width*roadScale/stageWidth/2;
        if(bicycle){
          road.style.setProperty('--home-slide','0%');
          road.style.setProperty('--home-nudge','0%');
          const familyLeft=homeCast.getBoundingClientRect().left/stageWidth;
          const limit=familyLeft-roadInset-.03;
          bikeStop=Math.max(actorStart+.055,Math.min(.53,limit));
          road.style.setProperty('--home-nudge',(Math.max(0,bikeStop-limit)*100)+'%');
        }
      }
      const actorEnd=bicycle?bikeStop:train?.71:.58;
      const length=roadLengths[roadLeg];
      const actorDelta=actorEnd-actorStart;
      const parkAt=roadBase+length-actorDelta;
      const stationAt=parkAt+.70;
      const officeAt=parkAt+.60;
      const bikeLead=bicycle?.2*Math.sin(Math.PI*travel):0;
      let actorX=actorStart+actorDelta*travel+bikeLead;
      roadCamera=roadBase+length*travel-(actorX-actorStart);
      let stationX=stationAt-roadCamera, officeX=officeAt-roadCamera;
      roadPaintAt=roadBase+actorStart+length*travel;

      if(departing){
        const {from,time,camera,building,half,parked}=roadTransfer;
        const right=building+half;
        const pan=ease(time);
        roadCamera=camera+(roadBase-camera)*pan;
        const ride=ease(clamp((time-.48)/.52));
        const launchAt=right-Math.min(half*1.1,roadInset*1.55+.04);
        roadPaintAt=launchAt+(roadBase+actorStart-launchAt)*ride;
        actorX=roadPaintAt-roadCamera;
        road.style.setProperty('--transfer-clip',Math.max(0,(right-roadPaintAt+roadInset)*stageWidth)+'px');
        if(from==='train'){
          stationX=building-roadCamera;
          road.style.setProperty('--parked-x',((parked-roadCamera)*100)+'%');
        }else officeX=building-roadCamera;
      }else{
        road.style.removeProperty('--transfer-clip');
      }

      if(bicycle){
        road.style.setProperty('--home-slide',((parkAt-roadCamera)*100)+'%');
        if(p<1){
          const message=departing?'':travel>.84?'前面就是收批人家。':roadInstructions;
          if(subtitle.textContent!==message) subtitle.textContent=message;
        }
      }
      signs.hidden=departing || travel>=.96;
      roadSigns.forEach((sign,index)=>{
        sign.style.left=((roadBase+actorStart+length*(index?.73:.34)-roadCamera)*100)+'%';
      });
      road.style.setProperty('--actor-x',(actorX*100)+'%');
      if(!relay.hidden) road.style.setProperty('--relay-x',(officeX*100)+'%');
      if(!station.hidden) road.style.setProperty('--station-x',(stationX*100)+'%');

      preloadRoadPanels(Math.ceil(roadCamera/1.107)+4);
      landscape.style.setProperty('--road-pan',(-roadCamera*stageWidth)+'px');
      const previousDistance=roadDistance;
      const distanceStep=(roadPaintAt-(roadPosition??roadPaintAt))*stageWidth/Math.max(roadScale,.01);
      roadDistance+=Math.abs(distanceStep);
      if(train) trainWheelTravel+=distanceStep;
      roadPosition=roadPaintAt;
      if(bicycle && departing){
        const millisPerPixel=roadDurations.cycle*roadScale/(roadLengths.cycle*stageWidth);
        bikeMotionTime+=Math.abs(distanceStep)*millisPerPixel*.62;
      }
      const rolling=bicycle ? bikeMotionTime>lastBikeMotionTime : roadDistance>previousDistance;
      lastBikeMotionTime=bikeMotionTime;
      const sfx=window.__sfx;
      if(rolling){
        if(!train) sfx?.roadRoll?.(bicycle,departing?.75:Math.abs(roadDirection())*roadPace());
        if(bicycle && !bellRung) bellRung=Boolean(sfx?.bicycleBell?.());
        if(train){
          sfx?.trainRoll?.(roadDistance,Math.abs(roadDirection())*roadPace());
        }else if(!bicycle){
          const stepLength=qiaopiHorseStride/4;
          if(Math.floor(previousDistance/stepLength)!==Math.floor(roadDistance/stepLength)) sfx?.hoof?.();
          if(!horseCalled && travel>.24) horseCalled=Boolean(sfx?.horseNeigh?.());
        }
      } else sfx?.roadStop?.();
      const distance=roadDistance;
      const angle=bicycle ? bikeMotionTime*bikeCadence : train ? trainWheelTravel : distance/92;
      const bob=bicycle ? Math.sin(angle*.84)*.6 : 0;
      road.style.setProperty('--actor-bob',reduce.matches?'0px':bob+'px');
      road.style.setProperty('--actor-facing',facing);
      roadRig.paint(rider.dataset.asset,reduce.matches?0:angle,reduce.matches?0:distance);
      return;
    }
    goTo('home');
    const p=(elapsed-homeAt)/home;
    const shot=shots[2];
    const signOff=receipt.recipient+'签收';
    if(step.textContent!==signOff){
      context.textContent=departure+' · '+voyage.landing+' · 家人接批（剧情复原）';
      step.textContent=signOff;
      subtitle.textContent=receipt.line;
    }
    shot.style.setProperty('--shot-opacity',fade(p,.08));
    shot.style.setProperty('--home-zoom',reduce.matches?1.02:1.02+p*.095);
  }
  function tick(now){
    frameId=0;
    if(!dialog.open || paused) return;
    // A stalled render should not jump over a delivery scene.
    if(lastFrame!==undefined && !document.hidden){
      const dt=Math.min(100,now-lastFrame);
      if(phase==='sea'){
        if(wreckTime!==null){
          wreckTime=Math.min(2.4,wreckTime+dt/1000);
          if(wreck.hidden && wreckTime>=(reduce.matches?.15:1.35)){
            wreck.hidden=false;
            retrySea.focus({preventScroll:true});
          }
        }else if(landfallAt!==null){
          landfallAt+=dt;
          enterVeil.style.opacity=String(ease(clamp(landfallAt/260)));
          if(landfallAt>=360){
            elapsed=sea;
            requestAnimationFrame(()=>{
              enterVeil.classList.remove('berthing');
              enterVeil.style.removeProperty('opacity');
            });
          }
        }else if(seaReady && seaPainted){
          seaTime+=dt/1000;
          const recovering=seaTime-lastBoatBump<.43;
          const ahead=recovering?0:axis('w','s',-stickY);
          const across=recovering?0:axis('a','d',-stickX);
          const blend=1-Math.exp(-dt/125);
          throttle+=(ahead-throttle)*blend;
          rudder+=(across-rudder)*blend;
          viewYaw+=(targetYaw-viewYaw)*blend;
          viewPitch+=(targetPitch-viewPitch)*blend;
          bearing+=rudder*dt*.00105;
          let alignment=1;
          if(ahead>0){
            const offset=Math.atan2(Math.sin(viewYaw),Math.cos(viewYaw));
            const turn=Math.sign(offset)*Math.min(Math.abs(offset),dt*.00295);
            bearing+=turn;
            viewYaw-=turn;
            targetYaw-=turn;
            alignment=clamp(Math.cos(offset));
          }
          engineBoost+=((ahead>0 && held('shift') ? 2.85 : 1)-engineBoost)*blend;
          const distance=throttle*dt*qiaopiSeaDistance/sea*(throttle<0?.58:engineBoost*alignment);
          const seconds=dt/1000;
          const {wind,rain}=qiaopiSeaWeather(clamp(-boatZ/voyage.berth.along),boatX);
          // Weather nudges the course through the water by a few degrees.
          const drift=wind*(.026+.013*Math.sin(seaTime*.7))+rain*.022*Math.sin(seaTime*1.8);
          const course=bearing+drift;
          const x=boatX-Math.sin(course)*distance+recoilX*seconds;
          const z=boatZ-Math.cos(course)*distance+recoilZ*seconds;
          const friction=Math.exp(-seconds*4.2);
          recoilX*=friction;
          recoilZ*=friction;
          const radius=[2.3,3.5,5][period];
          const moving=Math.hypot(x-boatX,z-boatZ)>.002;
          atBoundary=moving && qiaopiSeaOutside(x,z,radius);
          nearLand=moving && !atBoundary && qiaopiSeaShallows(x,z,radius,voyage);
          const blocked=(px,pz)=>qiaopiSeaOutside(px,pz,radius)||qiaopiSeaShallows(px,pz,radius,voyage);
          const contact=scene3D?.bumpBoats(atBoundary||nearLand?boatX:x,atBoundary||nearLand?boatZ:z,bearing,period,dt,
            {time:seaTime,still:reduce.matches,blocked,previousX:boatX,previousZ:boatZ});
          if(contact && !qiaopiSeaOutside(contact.x,contact.z,radius) && !qiaopiSeaShallows(contact.x,contact.z,radius,voyage)){
            boatX=contact.x;
            boatZ=contact.z;
          }else if(!contact && moving && !atBoundary && !nearLand){
            boatX=x;
            boatZ=z;
          }
          if(nearLand && !recovering && qiaopiSeaShallows(x,z,radius,voyage,true)){
            const length=Math.max(.002,Math.hypot(x-boatX,z-boatZ));
            recoilX=(boatX-x)*9/length;
            recoilZ=(boatZ-z)*9/length;
            lastBoatBump=seaTime;
            throttle=0;
            window.__sfx?.boatBump?.();
            damageShip(15,'撞到礁石');
          }else if(contact?.impact && seaTime-lastBoatBump>.38){
            recoilX=contact.impact.x;
            recoilZ=contact.impact.z;
            lastBoatBump=seaTime;
            throttle=0;
            rudder=0;
            window.__sfx?.boatBump?.();
            damageShip(10,'撞到船只');
          }
          const progress=clamp(-boatZ/qiaopiSeaDistance);
          const offCourse=Math.abs(boatX-qiaopiSeaRouteX(progress,voyage.curve,voyage.berth))>18 || boatZ>16 || boatZ<-qiaopiSeaDistance-15;
          const headingBack=Math.abs(distance)>.004 && Math.sign(distance)*Math.cos(bearing)<-.26;
          wrongCourseTime=offCourse||headingBack ? Math.min(380,wrongCourseTime+dt) : 0;
          if(wreckTime===null && Math.abs(boatX-voyage.berth.x)<2.55 && Math.abs(boatZ+voyage.berth.along)<2.5){
            landfallAt=0;
            enterVeil.classList.add('berthing');
            clearInput();
            releaseView();
            window.__sfx?.seaStop?.();
            steer.hidden=touchControls.hidden=true;
          }
        }
      } else if(roadTransfer){
        roadTransfer.time=Math.min(1,roadTransfer.time+dt/transferDuration);
        if(roadTransfer.time===1){
          roadTransfer=null;
          delete road.dataset.departing;
          tracks.hidden=station.hidden=parkedTrain.hidden=true;
          relay.hidden=phase!=='cart';
          clearInput();
          steer.hidden=mobile;
          touchControls.hidden=!mobile;
          subtitle.textContent=roadInstructions;
        }
      } else if(roadPlan[phase]){
        const direction=roadDirection();
        const {start,end:finish}=roadPlan[phase];
        if(transfer.hidden){
          if(direction) facing=phase==='train'?1:Math.sign(direction);
          const previous=elapsed;
          elapsed=Math.min(finish,Math.max(start,elapsed+direction*dt*roadPace()));
          if(phase==='cycle') bikeMotionTime+=Math.abs(elapsed-previous);
        }
        if(elapsed>=finish) facing=1;
      } else elapsed+=dt;
    }
    lastFrame=now;
    paint();
    if(phase!=='end') frameId=requestAnimationFrame(tick);
  }
  function run(){
    lastFrame=undefined;
    paused=false;
    pause.textContent='暂停';
    if(!frameId) frameId=requestAnimationFrame(tick);
  }
  function stop(){
    releaseView();
    enterVeil.classList.remove('berthing');
    enterVeil.style.removeProperty('opacity');
    // 关闭/退出部件：语音与海声渐隐后再停。
    window.__sfx?.roadSpeechStop?.(480);
    window.__sfx?.seaStop?.(480);
    window.__sfx?.creditsStop?.(160);
    seaAudioStep=-1;
    if(frameId) cancelAnimationFrame(frameId);
    if(seaCoverId) cancelAnimationFrame(seaCoverId);
    frameId=seaCoverId=0;
    lastFrame=undefined;
    clearInput();
  }
  pause.addEventListener('click',() => {
    if(paused) run();
    else{
      paused=true;
      pause.textContent='继续';
      stop();
    }
  });
  skip.addEventListener('click',() => {
    stop();
    elapsed=phase==='credits' ? total : creditAt;
    liftCover();
    paint();
    if(phase!=='end') run();
  });
  function restartDelivery(){
    phase=null;
    resetTravel();
    paused=false;
    paint();
    heading.focus({preventScroll:true});
    run();
  }
  replay.addEventListener('click',restartDelivery);
  retrySea.addEventListener('click',restartDelivery);
  function closeDelivery(toMap=false){
    if(!dialog.open) return;
    const exit=onClose;
    onClose=null;
    if(!mapReturnFade) stop();
    dialog.classList.remove('enter-cover');
    dialog.close();
    mapReturnFade?.cancel();
    mapReturnFade=null;
    dialog.inert=false;
    if(toMap){
      exit?.();
      if(!reduce.matches) qiaopiOpeningHandoff.create('black',true).reveal();
    }
  }
  function returnMap(){
    if(!dialog.open || dialog.inert) return;
    if(reduce.matches){ closeDelivery(true); return; }
    const opacity=getComputedStyle(enterVeil).opacity;
    dialog.inert=true;
    window.__sfx?.roadStop?.(360);
    stop();
    const fade=enterVeil.animate([{opacity},{opacity:1}],{duration:360,easing:'ease-in',fill:'forwards'});
    mapReturnFade=fade;
    fade.onfinish=()=>{if(mapReturnFade===fade) closeDelivery(true);};
  }
  for(const button of dialog.querySelectorAll('[data-delivery-close]')){
    button.addEventListener('click',returnMap);
  }
  window.addEventListener('resize',() => {
    roadScale=0;
    if(dialog.open && !dialog.inert && (paused || !bubble.hidden)){
      paint();
      placeBubble();
    }
  });
  homeRelatives.addEventListener('load',()=>{ if(phase==='cycle') roadScale=0; });
  window.addEventListener('blur',clearInput);
  document.addEventListener('visibilitychange',() => {
    lastFrame=undefined;
    clearInput();
    seaAudioStep=-1;
    if(document.hidden){
      window.__sfx?.creditsStop?.();
      window.__sfx?.seaStop?.();
      window.__sfx?.roadSpeechStop?.();
    }
  });
  let soundHost=window;
  try {if(window.parent!==window && window.parent.__isMuted) soundHost=window.parent;} catch (_) {}
  function updateSound(){
    const muted=Boolean(soundHost.__isMuted?.());
    sound.textContent=muted?'开启声音':'关闭声音';
    sound.setAttribute('aria-pressed',String(!muted));
    seaAudioStep=-1;
    if(muted){
      window.__sfx?.creditsStop?.();
      window.__sfx?.roadStop?.();
      window.__sfx?.roadSpeechStop?.();
      window.__sfx?.seaStop?.();
    }
  }
  sound.addEventListener('click',()=>{
    if(soundHost.__toggleMute) soundHost.__toggleMute();
    else document.getElementById('journey-sound-toggle')?.click();
    updateSound();
  });
  soundHost.addEventListener('qiaopi-sound-change',updateSound);
  updateSound();
  function look(dx,dy,locked=false){
    // Pointer Lock deltas can be much larger than CSS-pixel drag deltas on high DPI mice.
    const gain=locked?.00155:.0031;
    if(locked){
      dx=Math.max(-40,Math.min(40,dx));
      dy=Math.max(-32,Math.min(32,dy));
    }
    targetYaw-=dx*gain;
    targetPitch=Math.max(-.14,Math.min(.91,targetPitch+dy*gain*.76));
  }
  function centerView(){
    // Pick the closest complete revolution to avoid spinning around on reset.
    targetYaw=Math.round(viewYaw/(Math.PI*2))*Math.PI*2;
    targetPitch=0;
  }
  resetView.addEventListener('click',centerView);
  seaCanvas.addEventListener('pointerdown',e=>{
    if(phase!=='sea'||drag||wreckTime!==null||e.button!==0||document.pointerLockElement===seaCanvas) return;
    seaCanvas.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
    seaCanvas.classList.add('is-dragging');
  });
  seaCanvas.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId) return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(Math.abs(dx)+Math.abs(dy)>1) drag.moved=true;
    drag.x=e.clientX;
    drag.y=e.clientY;
    look(dx,dy);
  });
  seaCanvas.addEventListener('pointerup',e=>{
    if(drag?.id!==e.pointerId) return;
    if(!drag.moved && e.pointerType==='mouse' && seaCanvas.requestPointerLock){
      try {
        seaCanvas.requestPointerLock({unadjustedMovement:true})?.catch(()=>
          seaCanvas.requestPointerLock()?.catch(()=>{}));
      } catch (_) {}
    }
    drag=null;
    seaCanvas.classList.remove('is-dragging');
  });
  seaCanvas.addEventListener('lostpointercapture',e=>{
    if(drag?.id!==e.pointerId) return;
    drag=null;
    seaCanvas.classList.remove('is-dragging');
  });
  document.addEventListener('mousemove',e=>{
    if(dialog.open && phase==='sea' && document.pointerLockElement===seaCanvas) look(e.movementX,e.movementY,true);
  });
  document.addEventListener('pointerlockchange',()=>{
    if(!document.pointerLockElement) unlockedAt=performance.now();
  });
  dialog.addEventListener('cancel',e=>{
    e.preventDefault();
    if(phase==='sea' && (document.pointerLockElement===seaCanvas || performance.now()-unlockedAt<260)){
      releaseView();
      return;
    }
    returnMap();
  });
  transfer.addEventListener('click',()=>{
    if(transfer.hidden) return;
    if(phase==='train' || phase==='cart'){
      const from=phase;
      const building=roadCamera+(from==='train'?.70:.60);
      const half=(from==='train'?station:relay).offsetWidth/road.clientWidth/2;
      if(from==='train' && !reduce.matches){
        parkedTrain.width=rider.width;
        parkedTrain.height=rider.height;
        parkedTrain.getContext('2d').drawImage(rider,0,0);
      }
      roadTransfer=reduce.matches?null:{from,time:0,camera:roadCamera,building,half,parked:roadPaintAt};
      roadBase=building+half+.045;
      roadLeg=from==='train'?'cart':'cycle';
      elapsed=roadPlan[roadLeg].start;
      facing=1;
    }else if(phase==='cycle'){
      if(!advanceTalk()) return;
    }
    else return;
    clearInput();
    window.__sfx?.paperReturn?.();
    paint();
    heading.focus({preventScroll:true});
  });
  for(const event of ['keydown','keyup']) window.addEventListener(event,e => {
    const key=e.key.toLowerCase();
    if(!dialog.open || dialog.inert || (phase==='sea' && (landfallAt!==null || wreckTime!==null))) return;
    if(key==='enter' && event==='keydown' && !transfer.hidden){
      e.preventDefault();
      if(!e.repeat) transfer.click();
      return;
    }
    if(key==='r' && event==='keydown' && phase==='sea' && !e.ctrlKey && !e.metaKey){
      centerView();
      return;
    }
    if(!/^(w|a|s|d|shift)$/.test(key)) return;
    if(event==='keyup'){
      keys.delete(key);
      return;
    }
    if(paused || (steer.hidden && touchControls.hidden) || e.altKey || e.ctrlKey || e.metaKey) return;
    if(key!=='shift') e.preventDefault();
    if(!e.repeat) window.__sfx?.ready?.();
    keys.add(key);
  });
  for(const button of driveButtons){
    button.addEventListener('pointerdown',e => {
      if(e.button!==0) return;
      e.preventDefault();
      window.__sfx?.ready?.();
      button.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId,button);
      button.classList.add('is-held');
    });
    button.addEventListener('lostpointercapture',e => {
      pointers.delete(e.pointerId);
      if(![...pointers.values()].includes(button)) button.classList.remove('is-held');
    });
    button.addEventListener('keydown',e => {
      if(e.code!=='Space' && e.code!=='Enter') return;
      e.preventDefault();
      keys.add(button.dataset.drive);
      button.classList.add('is-held');
    });
    button.addEventListener('keyup',e => {
      if(e.code!=='Space' && e.code!=='Enter') return;
      keys.delete(button.dataset.drive);
      button.classList.remove('is-held');
    });
    button.addEventListener('blur',() => {
      keys.delete(button.dataset.drive);
      button.classList.remove('is-held');
    });
  }
  if(mobile){
    function moveStick(e){
      if(e.pointerId!==stickPointer) return;
      const bounds=stick.getBoundingClientRect();
      const radius=bounds.width*.35;
      const x=e.clientX-bounds.left-bounds.width/2;
      const y=phase==='sea' ? e.clientY-bounds.top-bounds.height/2 : 0;
      const distance=Math.hypot(x,y);
      const angle=Math.atan2(y,x);
      const visible=Math.min(distance,radius);
      const strength=clamp((distance/radius-.16)/.84);
      stickX=Math.cos(angle)*strength;
      stickY=Math.sin(angle)*strength;
      stick.style.setProperty('--stick-x',Math.cos(angle)*visible+'px');
      stick.style.setProperty('--stick-y',Math.sin(angle)*visible+'px');
    }
    stick.addEventListener('pointerdown',e=>{
      if(e.button!==0 || stickPointer!==null || touchControls.hidden || paused) return;
      e.preventDefault();
      window.__sfx?.ready?.();
      stickPointer=e.pointerId;
      stick.setPointerCapture(e.pointerId);
      moveStick(e);
    });
    stick.addEventListener('pointermove',moveStick);
    boost.addEventListener('pointerdown',e=>{
      if(e.button!==0 || boostPointer!==null || touchControls.hidden || paused) return;
      e.preventDefault();
      window.__sfx?.ready?.();
      boostPointer=e.pointerId;
      boost.setPointerCapture(e.pointerId);
      boost.classList.add('is-held');
    });
    for(const event of ['pointerup','pointercancel','lostpointercapture']){
      stick.addEventListener(event,e=>{if(e.pointerId===stickPointer) releaseStick();});
      boost.addEventListener(event,e=>{if(e.pointerId===boostPointer) releaseBoost();});
    }
    touchControls.addEventListener('contextmenu',e=>e.preventDefault());
  }
  return {
    prepare,
    prewarm,
    prewarmStory(story,year){return prewarm(year,qiaopiSeaVoyage(story.port,story.id,year));},
    start(story,year,exit,opts){
      if(dialog.open) return;
      stop();
      const letter=qiaopiLetters[story.id];
      voyage=qiaopiSeaVoyage(story.port,story.id,year);
      let nextAt=sea;
      const legs=year>=1930?['train','cart','cycle']:['cart','cycle'];
      roadPlan=Object.fromEntries(legs.map(leg=>{
        const start=nextAt;
        nextAt+=roadDurations[leg];
        return [leg,{start,end:nextAt}];
      }));
      homeAt=nextAt;
      blackAt=homeAt+home;
      creditAt=blackAt+850;
      total=creditAt+texts.length*card;
      stops=[{id:story.id, envelope:letter, recipient:letter.recipient, line:letter.recipient+'收下了'+letter.parcel+'。'}];
      if(String(story.id)==='1938'){
        stops[0].id='1938-aliang';
        stops.unshift({id:'1938',envelope:letter.firstEnvelope,recipient:letter.firstEnvelope.recipient,
          line:'郑大头的父母收下了他寄来的六块银元和咸鱼干。接下来，把另一封送到阿良家。'});
      }
      for(const stop of stops) stop.group=!['1890','1920','1930'].includes(String(stop.id));
      departure=year+' 年 · '+story.port+'启程';
      period=periodFor(year);
      prepare(year,story);
      onClose=exit;
      phase=null;
      resetTravel();
      paused=false;
      seaPainted=false;
      dialog.classList.toggle('enter-cover', Boolean(opts?.cover) && !reduce.matches);
      goTo('sea');
      dialog.showModal();
      heading.focus({preventScroll:true});
      run();
    },
    close(){closeDelivery();}
  };

})();
