const qiaopiEnvelopeReference = '內信壹函';
const qiaopiLetters = {
  1890: {
    sender: '蔡文彬', to: '父親大人親啟', money: '外付銀拾伍元', sign: '蔡文彬謹上',
    recipient:'蔡文彬的父亲', parcel:'蔡文彬寄回的十五元银款和药包',
    letter: ['父親大人尊前','兒在外一時未能返鄉','今奉銀拾伍元','藥包一併寄回','已託批局速送','望父親安心收用','恭請福安'],
    tasks: [
      {type:'count', label:'清点批款', title:'把银元数清，记进批账', answer:15},
      {type:'pack', label:'拣选包裹', title:'把随寄物品装进包裹', options:[['素布','cloth'],['纸包药材','medicine'],['咖啡粉','coffee-powder'],['针线包','sewing']], answer:[1]},
      {type:'note', label:'核对托付', title:'临封前，留下他的嘱托', options:['请兄长收银，药包留在批局。','请父亲收银和药包，待有便船再送。','请父亲收银和药包，托批局尽快送到。'], answer:2}
    ]
  },
  1900: {
    sender: '陈阿水', to: '母親大人親啟', money: '外付銀參元', sign: '陳阿水謹上',
    recipient:'陈阿水的妻子和母亲', parcel:'陈阿水留给孩子的三元银款和素布',
    letter: ['母親大人尊前','兒寄銀參元回家','請母親先替孩子收著','另寄素布一塊','留與孩子裁件衣裳','恭請慈安'],
    tasks: [
      {type:'count', label:'清点批款', title:'替孩子备下这一笔银元', answer:3},
      {type:'match', label:'分配钱物', title:'给素布和银元找好去处', items:[['素布','cloth'],['银元','coin']], options:['母亲暂收，留给孩子日後用','裁件衣裳给孩子','拿去折换家用'], answer:[1,0]},
      {type:'note', label:'核对托付', title:'把「先备着」写进家书', options:['钱先留着，等孩子有需要再用。','钱先用完，下次再替孩子存。','先把素布拿去换钱，银元留在批局。'], answer:0}
    ]
  },
  1910: {
    sender: '阿珍', to: '家中諸人親啟', money: '外付銀拾元', sign: '阿珍謹上',
    recipient:'阿珍的女儿和门前的大叔', parcel:'阿珍寄回的十元银款和给女儿的花布',
    letter: ['家中親人見字','今先寄銀拾元','還些欠賬留些度日','花布留給女兒裁衣','花露水及針線家用','萬勿將女兒送人','我自會設法接她來','願一家平安'],
    tasks: [
      {type:'count', label:'清点批款', title:'记下阿珍先寄回家的银元', answer:10},
      {type:'pack', label:'拣选包裹', title:'替阿珍收拾捎回家的包裹', options:[['花露水','scent'],['布偶','doll'],['针线包','sewing'],['咖啡粉','coffee-powder'],['花布','flower-cloth']], answer:[0,2,4]},
      {type:'note', label:'核对托付', title:'把阿珍没说完的话写下来', options:['把钱全拿去还债，女儿的事请亲友作主。','先还一点欠账，留些养孩子，千万别送走女儿。','钱都留给女儿，花布先给亲友抵债。'], answer:1}
    ]
  },
  1920: {
    sender: '林阿福', to: '兄長大人親啟', money: '外附銀款', sign: '弟林阿福謹託',
    recipient:'林阿福的兄长', parcel:'林阿福托寄的丧葬银款和白布',
    letter: ['兄長大人尊前','驚聞父親辭世','弟未能趕回深以為憾','奉銀先辦父親後事','棺木之費若尚欠請先結清','白布留與家人裁孝服','蝦乾一包用待來幫忙的親友','勞兄費心'],
    tasks: [
      {type:'match', label:'登记钱物', title:'把阿福的钱物逐样登记', items:[['丧葬钱封','afu-money'],['白布','afu-cloth'],['干虾包','afu-shrimp'],['父亲旧照','afu-photo']], options:['随信带回给家人做孝服','寄给兄长料理父亲后事','捎回家招待来帮忙的亲友','留在阿福身边'], answer:[1,0,2,3]},
      {type:'note', label:'核对托付', title:'把阿福临走前的嘱托留下', options:['先把钱寄给兄长办后事。若棺木钱还欠着，请先结清。','先把钱寄给兄长，等阿福回乡再一道商量后事。','请兄长把钱先留作日常家用，棺木的事以后再说。'], answer:0}
    ]
  },
  1930: {
    sender: '王春生', to: '母親大人親啟', money: '外附銀款', sign: '王春生謹上',
    recipient:'王春生的母亲', parcel:'王春生寄回的家用银款、布匹和合照',
    letter: ['母親大人尊前','兒如今能幫東家記賬','工錢比從前好些','此款一份補修屋頂','一份留與母親辦壽','深色布為母親裁衣','合照奉寄以解思念','恭請慈安'],
    tasks: [
      {type:'match', label:'分配钱物', title:'把春生的钱物逐样登记', items:[['母子合影','portrait'],['汇款钱封','cash'],['深色布匹','dark-cloth']], options:['替母亲裁一身新衣','寄给母亲，想念时看看','分作修屋顶与办寿两份','先替米行垫付货款'], answer:[1,2,0]},
      {type:'note', label:'核对托付', title:'写下春生在外的近况', options:['已经发了财，家里可以把这次的钱全拿去办寿。','还是只做搬米，这次寄款只够修屋顶。','能帮东家记账，工钱好了些，钱仍要分开用。'], answer:2}
    ]
  },
  1938: {
    sender: '郑大头代阿良', to: '阿良父母親啟', money: '外付銀拾塊', sign: '鄭大頭代託',
    firstEnvelope: {
      to:'父母大人親啟', money:'外付銀陸塊', sign:'鄭大頭謹上',
      recipient:'郑大头的父母',
      letter:['父母大人尊前','兒寄銀陸塊回家','另附鹹魚乾','留作家中用度','阿良的十塊已另封','敬請平安']
    },
    recipient:'阿良的父母', parcel:'郑大头替阿良捎回的那十块钱和咖啡豆',
    letter: ['阿良父母大人尊前','阿良託寄銀拾塊','此銀留奉二老收用','咖啡豆一併寄上','與我家錢物另封','敬請平安'],
    tasks: [
      {type:'count', label:'清点批款', title:'数一数灰色钱袋里的银元', unit:'块', answer:10},
      {type:'match', label:'分配钱物', title:'把两份钱物分送到两家', items:[['咖啡豆','coffee-beans'],['棕色钱袋','brown-bag'],['咸鱼乾','fish'],['灰色钱袋','gray-bag']], options:['寄郑大头家里','寄阿良的爹娘','留在批局'], answer:[1,0,0,1]},
      {type:'note', label:'核对托付', title:'给两家的托付分别封好', options:['两份分别登记，各封各寄。','两份先合在一封，再请两家分。','钱分两份，两样物品都寄给阿良家。'], answer:0}
    ]
  },
  'kuala-lumpur-1930': {
    sender: '刘阿坤', to: '妻兒親啟', money: '外付伍元', sign: '劉阿坤謹上',
    recipient:'刘阿坤的妻儿', parcel:'刘阿坤寄回的五元钱、肥皂和旧衣',
    letter: ['妻兒見字','礦上出了事','我那天在另一頭做工','身上並無傷處','近來礦上停工檢查','工錢比從前少些','先寄伍元回家買米','肥皂給孩子洗澡洗衣','舊衣拆改給孩子穿','我在外平安請你們寬心'],
    tasks: [
      {type:'match', label:'登记钱物', title:'替阿坤把寄回家的钱物登记清楚', items:[['五元纸币','akun-money'],['肥皂','akun-soap'],['旧衣物','akun-clothes']], options:['寄回家先买米','给孩子洗澡、洗衣','拆开改小给孩子穿','留在批局'], answer:[0,1,2]},
      {type:'note', label:'核对口信', title:'把阿坤最想告诉妻儿的话写下来', options:['矿上出了事，我在另一头做工，没受伤。只是停工检查，近来工钱少了些。','矿上出了事，我受了伤，这段日子靠家里接济。','矿上出了事，我平安，近来做工的日子反而多了。'], answer:0}
    ]
  },
  'penang-1938': {
    sender: '黄亚发', to: '父親大人親啟', money: '外附銀款', sign: '黃亞發謹上',
    recipient:'黄亚发的父亲和弟弟', parcel:'黄亚发寄回的家用银款、咖啡粉和给弟弟的新胶鞋',
    letter: ['父親大人尊前','兒在外尚好','只是雨季做工少些','所寄銀錢作藥費家用','餘下請父親收著','咖啡粉奉父親日用','新膠鞋給弟弟下田','恭請福安'],
    tasks: [
      {type:'match', label:'分配钱物', title:'把黄亚发带来的钱物分好', items:[['新胶鞋','shoes'],['汇款钱封','cash'],['咖啡粉','coffee-powder']], options:['父亲收作家用及药费，余下留着','弟弟下田穿用','父亲留作日常饮用','请家人变卖，全部换成现钱'], answer:[1,0,2]},
      {type:'note', label:'斟酌口信', title:'把黄亚发想说的话写进信里', options:['儿雨后摔伤，近日全靠家中接济。','儿在外尚好，只是雨季活少，请家中宽心。','儿近来活多，工钱也比先前多。'], answer:1}
    ]
  }
};

const qiaopiLetterDesk = (() => {
  const localCoins = {
    1890:'manila',
    1900:'siam',
    1910:'straits',
    1938:'rangoon'
  };
  const dialog = document.getElementById('jpLetterDesk');
  const form = dialog.querySelector('form');
  const progress = dialog.querySelector('.jp-letter-progress');
  const title = dialog.querySelector('.jp-task-title');
  const field = dialog.querySelector('.jp-letter-fields');
  const feedback = dialog.querySelector('.jp-letter-feedback');
  const forward = dialog.querySelector('.jp-letter-next');
  const back = dialog.querySelector('.jp-letter-back');
  const paper = dialog.querySelector('.jp-letter-paper');
  const heading = paper.querySelector('h3');
  const writing = dialog.querySelector('.jp-letter-writing');
  const finish = dialog.querySelector('.jp-letter-finish');
  const send = dialog.querySelector('.jp-letter-send');
  let activeLetter, draft;
  let deliveryStory;
  let deliveryYear;
  let onClose;
  let step = 0;
  let selections = [];
  let writeFrame = 0;
  let finishWriting, strokeData;
  let sealing = false;      // 折纸转场进行中：屏蔽重复点击
  let sealUndo = null;      // 撤舞台 + 还原原件可见性（关窗/中断时兜底）

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function propImage(id) {
    if (id === 'coin') return element('span', 'jp-silver-coin jp-silver-prop');
    const cutout = element('span', 'jp-placement-cutout');
    if (id !== 'cloth') {
      cutout.style.setProperty('--jp-item-mask', `url("images/letter-desk/masks/${id}.webp")`);
    }
    const image = element('img', 'jp-prop-image');
    image.src = 'images/letter-desk/' + id + '.webp';
    image.alt = '';
    image.draggable = false;
    cutout.append(image);
    return cutout;
  }

  function button(text, className) {
    const node = element('button', className, text);
    node.type = 'button';
    return node;
  }

  function choose(value) {
    selections[step] = value;
    feedback.textContent = '';
  }

  function renderCount(task) {
    const display = element('div', 'jp-count-display');
    const count = element('output', 'jp-count-total');
    count.setAttribute('aria-label', '已清点的金额');
    const tray = element('div', 'jp-count-tray');
    tray.setAttribute('aria-hidden', 'true');
    const controls = element('div', 'jp-count-controls');
    const changes = [[-1, '减一'], [1, '加一'], [5, '加五']];
    const adjusters = changes.map(([delta, label]) => {
      const control = button(label);
      control.addEventListener('click', () => {
        choose((selections[step] ?? 0) + delta);
        window.__sfx?.coin?.(Math.abs(delta));
        update();
      });
      controls.append(control);
      return control;
    });
    function update() {
      const value = selections[step] ?? 0;
      count.textContent = value + ' ' + (task.unit ?? '枚');
      while (tray.childElementCount > value) tray.lastElementChild.remove();
      while (tray.childElementCount < value) tray.append(element('span', 'jp-silver-coin'));
      changes.forEach(([delta], index) => {
        adjusters[index].disabled = value + delta < 0 || value + delta > 20;
      });
    }
    display.append(count, tray);
    field.append(display,controls);
    update();
  }

  function renderNote(task) {
    const slips = element('div', 'jp-note-slips');
    const draft = element('div', 'jp-note-draft');
    draft.setAttribute('aria-live', 'polite');
    const picks = task.options.map((option, index) => {
      const slip = button(option);
      slip.addEventListener('click', () => {
        if(selections[step]!==index) window.__sfx?.paperReturn?.();
        choose(index);
        refresh();
      });
      slips.append(slip);
      return slip;
    });
    function refresh() {
      const index = selections[step];
      draft.replaceChildren(
        element('span', '', '批笺上的口信'),
        element('p', index === undefined ? 'jp-note-empty' : '', task.options[index] || '点一张口信，放到批笺上。')
      );
      picks.forEach((pick, i) => pick.setAttribute('aria-pressed', String(i === index)));
    }
    refresh();
    field.append(slips, draft);
  }

  function renderPlacement(task) {
    const packing = task.type === 'pack';
    const items = packing ? task.options : task.items;
    const labels = packing ? ['随批寄出'] : task.options;
    let picked = null;
    let dragged = null;
    const guide = element('p', 'jp-placement-guide', '把桌上的东西拖过去，也可以先点物件，再点它的去处。');
    guide.setAttribute('aria-live', 'polite');
    const board = element('div', 'jp-placement-board');
    const tray = element('section', 'jp-placement-tray');
    const destinations = element('div', 'jp-placement-destinations');
    if (packing) destinations.dataset.packing = '';

    const slots = [makeZone(packing ? '桌面' : '待登记', null, tray)];
    labels.forEach((label, destination) => {
      slots.push(makeZone(label, destination, destinations));
    });

    const tokens = items.map(([name, image], index) => {
      const piece = button(undefined, 'jp-placement-piece');
      piece.dataset.item = index;
      piece.draggable = true;
      const cutout = propImage(image);
      piece.append(cutout, element('span', '', name));
      piece.addEventListener('click', () => {
        picked = picked === index ? null : index;
        if(picked !== null) window.__sfx?.deskPick?.();
        refresh();
      });
      piece.addEventListener('dragstart', event => {
        dragged = index;
        window.__sfx?.deskPick?.();
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', name);
        event.dataTransfer.setDragImage(cutout, cutout.offsetWidth/2, cutout.offsetHeight/2);
        // Let the browser capture the cutout before hiding the source.
        requestAnimationFrame(() => {
          if (dragged === index) piece.classList.add('is-dragging');
        });
      });
      piece.addEventListener('dragend', finishDrag);
      return piece;
    });

    function finishDrag() {
      if (dragged === null) return;
      tokens[dragged].classList.remove('is-dragging');
      dragged = null;
    }

    function makeZone(label, destination, parent) {
      const zone = element('section', 'jp-placement-zone');
      zone.dataset.destination = destination === null ? 'desk' : destination;
      const bin = element('div', 'jp-placement-bin');
      const target = button(label, 'jp-placement-target');
      target.addEventListener('click', () => {
        if (picked === null) {
          guide.textContent = '先点一下要放置的物件。';
          return;
        }
        move(picked, destination);
      });
      zone.addEventListener('dragover', event => {
        if (dragged === null) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
      });
      zone.addEventListener('drop', event => {
        if (dragged === null) return;
        event.preventDefault();
        const index = dragged;
        finishDrag();
        move(index, destination);
      });
      zone.append(target, bin);
      parent.append(zone);
      return bin;
    }

    function move(index, destination) {
      const assignments = [...(selections[step] || Array(items.length).fill(null))];
      if(assignments[index] !== destination) window.__sfx?.deskDrop?.();
      assignments[index] = destination;
      choose(assignments);
      picked = null;
      refresh();
      tokens[index].focus({preventScroll:true});
    }

    function refresh() {
      const assignments = selections[step] || [];
      guide.textContent = picked === null ? '把桌上的东西拖过去，也可以先点物件，再点它的去处。' :
        '拿起了' + items[picked][0] + '，点它要去的地方。';
      tokens.forEach((token, index) => {
        const slot = assignments[index] == null ? 0 : assignments[index] + 1;
        if (token.parentElement !== slots[slot]) slots[slot].append(token);
        token.setAttribute('aria-pressed', String(index === picked));
      });
    }

    refresh();
    board.append(tray, destinations);
    field.append(guide, board);
  }

  function renderTask(moveFocus) {
    const task = activeLetter.tasks[step];
    progress.replaceChildren(...activeLetter.tasks.map((item, index) => {
      const marker = element('li', '', item.label);
      if (index < step) marker.dataset.done = '';
      if (index === step) marker.setAttribute('aria-current', 'step');
      return marker;
    }));
    title.textContent = task.title;
    feedback.textContent = '';
    field.replaceChildren();
    if (task.type === 'count') renderCount(task);
    else if (task.type === 'note') renderNote(task);
    else renderPlacement(task);
    back.hidden = step === 0;
    forward.textContent = step === activeLetter.tasks.length - 1 ? '落笔' : '继续登记';
    if (moveFocus) title.focus();
  }

  function draftHeading(status) {
    return activeLetter.firstEnvelope ? '寄给' + draft.recipient + ' · ' + status : status;
  }

  function letterReady() {
    heading.textContent = draftHeading('侨批已写好');
    send.textContent = draft === activeLetter.firstEnvelope ? '封好，写下一封' : '封批寄出';
    send.hidden = false;
  }

  function loadStrokeData() {
    if (window.qiaopiStrokeData) return Promise.resolve(window.qiaopiStrokeData);
    if (!strokeData) {
      strokeData = new Promise(resolve => {
        const script = document.createElement('script');
        script.src = 'vendor/qiaopi-strokes.js';
        script.async = true;
        script.onload = () => resolve(window.qiaopiStrokeData);
        script.onerror = () => { strokeData = null; script.remove(); resolve(null); };
        document.head.append(script);
      });
    }
    return strokeData;
  }

  function writeLetter() {
    const {letter, sign} = draft;
    const text = [...letter, sign].join('，') + '。';
    const columns = element('span', 'jp-letter-columns');
    const glyphs = Array.from(text, char => {
      const glyph = element('span', 'jp-letter-glyph jp-letter-stop');
      glyph.append(element('span', 'jp-letter-print', char));
      return glyph;
    });
    columns.append(...glyphs);
    writing.replaceChildren(columns);
    writing.scrollLeft = 0;
    writing.setAttribute('aria-label', text);
    const svg='http://www.w3.org/2000/svg';
    const stencil=document.createElementNS(svg,'svg');
    stencil.setAttribute('class','jp-letter-ink');
    stencil.setAttribute('width','0');
    stencil.setAttribute('height','0');
    stencil.setAttribute('aria-hidden','true');
    const mask=document.createElementNS(svg,'mask');
    mask.id='jpLetterStrokeMask';
    mask.setAttribute('maskContentUnits','objectBoundingBox');
    mask.setAttribute('mask-type','alpha');
    const traces=document.createElementNS(svg,'g');
    traces.setAttribute('transform','matrix(.00088 0 0 -.00088 .049 .846)');
    traces.setAttribute('fill','none');
    traces.setAttribute('stroke','white');
    traces.setAttribute('stroke-width','204');
    traces.setAttribute('stroke-linecap','round');
    traces.setAttribute('stroke-linejoin','round');
    const previous=document.createElementNS(svg,'path');
    const tip=document.createElementNS(svg,'path');
    tip.setAttribute('pathLength','1');
    tip.setAttribute('stroke-dasharray','1 1');
    const remainder=document.createElementNS(svg,'rect');
    remainder.setAttribute('width','1');
    remainder.setAttribute('height','1');
    remainder.setAttribute('fill','white');
    traces.append(previous,tip);
    mask.append(traces,remainder);
    stencil.append(mask);
    writing.append(stencil);
    const revealAll = () => {
      cancelAnimationFrame(writeFrame);
      writeFrame = 0;
      finishWriting = null;
      stencil.remove();
      window.__sfx?.writingStop?.();
      for (const glyph of glyphs) {
        glyph.classList.remove('is-writing','is-tracing');
        glyph.classList.add('is-written');
      }
      letterReady();
      if (document.activeElement === finish) heading.focus({preventScroll:true});
      finish.hidden = true;
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      revealAll();
      return;
    }

    heading.textContent = draftHeading('正在落笔');
    finish.hidden = false;
    finishWriting = revealAll;
    loadStrokeData().then(data => {
      if (finishWriting !== revealAll || !dialog.open) return;
      const sets = Array.from(text, char => data?.[char]);
      const strokes = sets.reduce((sum,set)=>sum+(set?.[0].length??2),0);
      const beat = Math.max(35,Math.min(67,16600/strokes));
      let cursor=-1, written=0, shownColumn=0, paths, beganAt, activeStroke=-1;
      let tick=0;
      function reveal(now) {
        beganAt ??= now;
        const time = (now-beganAt)/beat;
        while (cursor+1 < glyphs.length &&
          (cursor<0 || time>=written+(sets[cursor]?.[0].length??2))) {
          if (cursor>=0) {
            written+=sets[cursor]?.[0].length??2;
            glyphs[cursor].classList.remove('is-writing','is-tracing');
            glyphs[cursor].classList.add('is-written');
            glyphs[cursor].style.removeProperty('--ink-fallback');
          }
          const glyph = glyphs[++cursor];
          const next = sets[cursor];
          paths=next?.[1].map(points=>'M'+points.map(([x,y])=>x+','+y).join(' L'));
          activeStroke=-1;
          glyph.classList.toggle('is-tracing',Boolean(paths));
          glyph.classList.add('is-writing');
          const column = Math.floor(cursor/12);
          if (column !== shownColumn) {
            shownColumn=column;
            const bounds=glyph.getBoundingClientRect();
            const left=writing.getBoundingClientRect().left;
            if(bounds.left<left+10) writing.scrollLeft+=bounds.left-left-12;
          }
        }
        const progress=time-written;
        const glyph=glyphs[cursor];
        const count=paths?.length??2;
        if (cursor===glyphs.length-1 && progress>=count) {
          revealAll();
          return;
        }
        if(paths){
          const current=Math.floor(progress);
          if(current!==activeStroke){
            activeStroke=current;
            previous.setAttribute('d',paths.slice(0,current).join(' '));
            tip.setAttribute('d',paths[current]);
          }
          const phase=progress-current;
          tip.setAttribute('stroke-dashoffset',String(1-phase));
          // Keep the real brush glyph throughout. The last fraction catches curves
          // and hooks that differ slightly from the generic stroke-order guide.
          remainder.setAttribute('opacity',String(current===count-1?Math.max(0,(phase-.72)/.28):0));
        }else glyph.style.setProperty('--ink-fallback',String(Math.min(1,progress/1.35)));
        if(now-tick>62){
          window.__sfx?.writingMix?.(paths?progress%1:.1);
          tick=now;
        }
        writeFrame=requestAnimationFrame(reveal);
      }
      writeFrame=requestAnimationFrame(reveal);
    });
  }

  back.addEventListener('click', () => {
    step--;
    renderTask(true);
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const task = activeLetter.tasks[step];
    const chosen = selections[step];
    const answer = task.answer;
    const packed = task.type === 'pack' ? chosen?.flatMap((slot, index) => slot === 0 ? [index] : []) : null;
    const correct = task.type === 'pack'
      ? packed?.length === answer.length && answer.every(index => packed.includes(index))
      : task.type === 'match'
        ? answer.every((slot, index) => chosen?.[index] === slot)
        : chosen === answer;
    window.__sfx?.deskCheck?.(correct);
    if (!correct) {
      feedback.textContent = {
        count:'这个数对不上片中的托付，再清点一遍。',
        match:'还有钱物没分到位。想想每样是留给谁、做什么的。',
        pack:'包裹里的东西还对不上，再看看哪样该随信寄走。',
        note:'这句话和人物的托付有出入，再推敲一下。'
      }[task.type];
      return;
    }
    if (step < activeLetter.tasks.length - 1) {
      step++;
      renderTask(true);
      return;
    }
    showLetter(activeLetter.firstEnvelope || activeLetter);
  });

  function showLetter(letter) {
    draft = letter;
    send.hidden = true;
    dialog.dataset.view = 'letter';
    form.hidden = true;
    paper.hidden = false;
    paper.querySelector('.jp-envelope-recipient').textContent = draft.to;
    paper.querySelector('.jp-envelope-money').textContent = draft.money;
    paper.querySelector('.jp-envelope-sender').textContent = draft.sign;
    paper.querySelector('.jp-envelope-reference').textContent = qiaopiEnvelopeReference;
    writeLetter();
    dialog.scrollTop = 0;
    heading.focus({preventScroll:true});
    window.__sfx?.paper?.();
  }

  finish.addEventListener('click', () => {
    finishWriting?.();
    writing.scrollLeft = 0;
  });
  function sealOrigami(done) {
    const envelope = paper.querySelector('.jp-letter-envelope');
    const sheet = paper.querySelector('.jp-letter-sheet');
    const cover = envelope.querySelector('.jp-envelope-inner');
    const bounds = cover.getBoundingClientRect();
    const er = {width:cover.offsetWidth,height:cover.offsetHeight,
      left:bounds.left+(bounds.width-cover.offsetWidth)/2,top:bounds.top+(bounds.height-cover.offsetHeight)/2};
    const sr = writing.getBoundingClientRect();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || er.width < 40 || sr.width < 40) {
      done();
      return;
    }

    const vw = document.documentElement.clientWidth;
    const vh = document.documentElement.clientHeight;
    const stage = element('div', '');
    stage.id = 'jpSealStage';
    stage.setAttribute('aria-hidden', 'true');
    stage.setAttribute('popover', 'manual');
    const black = element('div', 'jps-black');
    const dim = element('div', 'jps-dim');
    const sheetClone=element('div','jps-clone jps-sheet');
    const envelopeClone=envelope.cloneNode(true);
    envelopeClone.classList.add('jps-clone','jps-envelope');
    for(const [node,rect] of [[sheetClone,sr],[envelopeClone,er]]){
      Object.assign(node.style,{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px'});
    }
    const panels=[];
    const third=sr.width/3;
    for(let i=0;i<3;i++){
      const panel=element('div','jps-paper-panel');
      panel.style.left=i*third+'px';
      panel.style.width=(third+.5)+'px';
      panel.style.transformOrigin=i===0?'100% 50%':'0% 50%';
      const face=element('div','jps-paper-front');
      const copy=sheet.cloneNode(true);
      Object.assign(copy.style,{position:'absolute',left:-i*third+'px',width:sr.width+'px',height:sr.height+'px'});
      face.append(copy);
      panel.append(face,element('div','jps-paper-back'));
      sheetClone.append(panel);
      panels.push({panel,writing:copy.querySelector('.jp-letter-writing')});
    }
    const edge=element('div','jps-edge');
    envelopeClone.querySelector('.jp-envelope-inner').append(edge);
    stage.append(dim,black,sheetClone,envelopeClone);
    document.body.append(stage);
    try {stage.showPopover();} catch(_) {stage.removeAttribute('popover');}
    for(const panel of panels) panel.writing.scrollLeft=writing.scrollLeft;
    dialog.classList.add('sealing');
    envelope.style.visibility=sheet.style.visibility='hidden';

    const ease=(p,a,b)=>{
      const t=Math.max(0,Math.min(1,(p-a)/(b-a)));
      return t*t*(3-2*t);
    };
    const centerX=er.left+er.width/2, centerY=er.top+er.height/2;
    const moveX=vw/2-centerX, moveY=vh/2-centerY;
    const envelopeFit=Math.min(1.58,vh*.84/er.height,vw*.80/er.width);
    const depth=1800, tilt=53, rad=tilt*Math.PI/180;
    const foldedWidth=third;
    const targetHeight=Math.min(er.height*.72,Math.max(48,vh/2-er.height*.50-20));
    const project=Math.cos(rad), falloff=Math.sin(rad)/depth;
    const paperFitY=Math.min(.98,targetHeight/(sr.height*(project-targetHeight*falloff)));
    const foldedHeight=sr.height*paperFitY*project/(1+sr.height*paperFitY*falloff);
    const paperFitX=Math.min(1,(er.width-15)/foldedWidth);
    const sheetStartX=sr.left+sr.width/2, sheetStartBottom=sr.bottom;
    sheetClone.style.transformOrigin='50% 100%';

    // Fold the right panel onto the centre, then close the left panel on top.
    const envelopeFrames=[],paperFrames=[],edgeFrames=[],leftFrames=[],rightFrames=[];
    for(let i=0;i<=96;i++){
      const p=i/96;
      const move=ease(p,.04,.71);
      const x=moveX*move, y=moveY*move;
      const mouth=er.top+y;
      const rise=ease(p,.22,.51), into=ease(p,.49,.72), aim=ease(p,.18,.49);
      const fit=ease(p,.33,.53);
      const bottom=sheetStartBottom+(mouth-11-sheetStartBottom)*rise+(foldedHeight+18)*into;
      const zoom=1+(envelopeFit-1)*ease(p,.70,.86);
      envelopeFrames.push({offset:p,transform:`translate(${x}px,${y}px) scale(${zoom})`});
      paperFrames.push({offset:p,opacity:1-ease(p,.72,.75),
        transform:`translate(${(centerX+x-sheetStartX)*aim}px,${bottom-sheetStartBottom}px)
          perspective(${depth}px) rotateX(${tilt*fit}deg)
          scale(${1+(paperFitX-1)*fit},${1+(paperFitY-1)*fit})`});
      rightFrames.push({offset:p,transform:`translateZ(.45px) rotateY(${-180*ease(p,.045,.24)}deg)`});
      leftFrames.push({offset:p,transform:`translateZ(1.3px) rotateY(${180*ease(p,.19,.40)}deg)`});
      edgeFrames.push({offset:p,opacity:ease(p,.39,.51)*(1-ease(p,.64,.72))});
    }

    const options={duration:2520,fill:'both'};
    const animations=[
      envelopeClone.animate(envelopeFrames,options),
      sheetClone.animate(paperFrames,options),
      panels[0].panel.animate(leftFrames,options),
      panels[2].panel.animate(rightFrames,options),
      edge.animate(edgeFrames,options),
      dim.animate([{opacity:.15},{opacity:.92,offset:.56},{opacity:.94}],options),
      black.animate([{opacity:0},{opacity:0,offset:.94},{opacity:1}],options)
    ];
    const cues=[
      setTimeout(()=>window.__sfx?.paper?.(),180),
      setTimeout(()=>window.__sfx?.paper?.(),680),
      setTimeout(()=>window.__sfx?.paperReturn?.(),1430),
      setTimeout(()=>window.__sfx?.seal?.(),1960)
    ];
    const undo = () => {
      for(const animation of animations) animation.cancel();
      cues.forEach(clearTimeout);
      stage.remove();
      dialog.classList.remove('sealing');
      envelope.style.visibility = sheet.style.visibility = '';
      sealUndo = null;
    };
    sealUndo = undo;
    animations.at(-1).finished.then(() => {
      if(!dialog.open || sealUndo!==undo) return;
      done();
      undo();
    },()=>{});
  }

  send.addEventListener('click', () => {
    if (send.hidden || !dialog.open || sealing) return;
    window.__sfx?.ready?.();
    sealing = true;
    send.disabled = true;
    const firstOfTwo = draft === activeLetter.firstEnvelope;
    if(!firstOfTwo) requestAnimationFrame(()=>{
      if(dialog.open) qiaopiDelivery.prepare(deliveryYear,deliveryStory);
    });
    sealOrigami(() => {
      sealing = false;
      send.disabled = false;
      if(firstOfTwo) {
        showLetter(activeLetter);
        return;
      }
      qiaopiDelivery.start(deliveryStory, deliveryYear, () => {
        if (dialog.open) dialog.close();
      }, {cover:true});
    });
  });
  dialog.querySelector('.jp-letter-return').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    cancelAnimationFrame(writeFrame);
    writeFrame = 0;
    finishWriting = null;
    // 关闭信笺部件时书写声渐隐，避免硬切。
    window.__sfx?.writingStop?.(480);
    sealing = false;
    send.disabled = false;
    if (sealUndo) sealUndo();
    onClose();
  });

  return {
    preload(id, poster) {
      if (!qiaopiLetters[id]) return;
      const coin = localCoins[id];
      if (coin) new Image().src = 'images/letter-desk/coin-' + coin + '.webp';
      new Image().src = poster;
      const {letter, sign, firstEnvelope} = qiaopiLetters[id];
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches) loadStrokeData();
      const font = getComputedStyle(dialog).getPropertyValue('--desk-letter').trim();
      if (font) document.fonts.load('24px ' + font, [...letter, sign, ...(firstEnvelope?.letter || [])].join('')).catch(() => {});
    },
    open(id, year, story, restoreFocus) {
      activeLetter = qiaopiLetters[id];
      if (!activeLetter) return false;
      onClose = restoreFocus;
      deliveryStory = {...story,id};
      deliveryYear = year;
      const coin = localCoins[id];
      if(coin) dialog.style.setProperty('--jp-coin-photo', `url("images/letter-desk/coin-${coin}.webp")`);
      else dialog.style.removeProperty('--jp-coin-photo');
      step = 0;
      selections = [];
      dialog.dataset.view = 'desk';
      dialog.querySelector('.jp-letter-context').textContent = year + ' 年　' + story.port + '　《' + story.title + '》';
      dialog.querySelector('.jp-letter-poster').src = story.poster;
      dialog.querySelector('.jp-letter-sender').textContent = activeLetter.firstEnvelope
        ? '郑大头托寄两封侨批' : activeLetter.sender + '托寄';
      finish.hidden = true;
      send.hidden = true;
      paper.hidden = true;
      form.hidden = false;
      renderTask(false);
      dialog.showModal();
      dialog.scrollTop = 0;
      const storyToWarm = deliveryStory;
      // Let the desk appear before the first WebGL setup if the film was skipped.
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (dialog.open && deliveryStory === storyToWarm) qiaopiDelivery.prewarmStory(storyToWarm, year);
      }));
      return true;
    },
    close() {
      if (dialog.open) dialog.close();
    }
  };
})();
