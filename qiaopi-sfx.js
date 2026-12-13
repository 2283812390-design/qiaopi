'use strict';
(function(){
  var host=window;
  try{if(window.parent!==window && window.parent.__sfx) host=window.parent;}catch(e){}
  if(host!==window){window.__sfx=host.__sfx;}
  else {
    (function qsfx(){
      var ctx = null, buffers = {}, last = {}, REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let sceneBus;
      function ac(){
        if(ctx) return ctx;
        var AC = window.AudioContext || window.webkitAudioContext;
        if(!AC) return null;
        try{
          ctx = new AC();
          sceneBus = ctx.createGain();
          sceneBus.connect(ctx.destination);
          ctx.addEventListener('statechange', syncWallMusic);
          (window.__sndCtxs = window.__sndCtxs || []).push(ctx);   // 接入统一静音总线
        }catch(e){ ctx = null; }
        return ctx;
      }
      function ok(name, gap){
        if(window.__qiaopiFilmPlaying || document.hidden || (window.__isMuted && window.__isMuted())) return null;             // 尊重静音开关
        var a = ac(); if(!a) return null;
        if(a.state !== 'running') return null;          // 未解锁则尝试唤醒
        var now = performance.now();
        if(gap && now - (last[name] || -1e9) < gap) return null;            // 节流：防连点叠音
        last[name] = now;
        return a;
      }
      function noise(a, dur){
        var b = buffers[dur];
        if(!b){
          b = buffers[dur] = a.createBuffer(1, Math.max(1, Math.floor(a.sampleRate * dur)), a.sampleRate);
          var d = b.getChannelData(0);
          for(var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        }
        var s = a.createBufferSource(); s.buffer = b; return s;
      }
      function env(g, a, t, peak, dur, atk){
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(peak, t + (atk || 0.012));
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      }
      // 纸翻：带通噪声 900→1600Hz 上扫，像纸页擦过；0.16s
      function paper(){
        var a = ok('paper', 220); if(!a) return;
        var t = a.currentTime, s = noise(a, 0.18), f = a.createBiquadFilter(), g = a.createGain();
        f.type = 'bandpass'; f.Q.value = 0.8;
        f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(1600, t + 0.16);
        env(g, a, t, REDUCED ? 0.045 : 0.09, 0.18, 0.015);
        s.connect(f); f.connect(g); g.connect(sceneBus); s.start(t); s.stop(t + 0.19);
      }
      // 印章：低频 150Hz 闷响 + 短噪声瞬态，像木章压纸；0.24s
      function seal(){
        var a = ok('seal', 300); if(!a) return;
        var t = a.currentTime, o = a.createOscillator(), g = a.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(165, t); o.frequency.exponentialRampToValueAtTime(95, t + 0.2);
        env(g, a, t, REDUCED ? 0.06 : 0.13, 0.24, 0.006);
        o.connect(g); g.connect(sceneBus); o.start(t); o.stop(t + 0.25);
        var s = noise(a, 0.05), f2 = a.createBiquadFilter(), g2 = a.createGain();
        f2.type = 'lowpass'; f2.frequency.value = 1800;
        env(g2, a, t, REDUCED ? 0.02 : 0.05, 0.05, 0.003);
        s.connect(f2); f2.connect(g2); g2.connect(sceneBus); s.start(t); s.stop(t + 0.06);
      }
      // 穿云气流：低通噪声 300→2600Hz 上扫 + 轻微起伏，1.5s（隧道/穿云过场）
      function whoosh(){
        var a = ok('whoosh', 1200); if(!a) return;
        var t = a.currentTime, dur = 1.5, s = noise(a, dur), f = a.createBiquadFilter(), g = a.createGain();
        f.type = 'lowpass'; f.Q.value = 0.7;
        f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(2600, t + dur * 0.72);
        f.frequency.exponentialRampToValueAtTime(700, t + dur);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(REDUCED ? 0.04 : 0.085, t + dur * 0.45);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        s.connect(f); f.connect(g); g.connect(sceneBus); s.start(t); s.stop(t + dur + 0.02);
      }
      // 轻点确认：极短正弦 660Hz，0.07s（埠口/年份选中）
      function tick(){
        var a = ok('tick', 120); if(!a) return;
        var t = a.currentTime, o = a.createOscillator(), g = a.createGain();
        o.type = 'sine'; o.frequency.value = 660;
        env(g, a, t, REDUCED ? 0.025 : 0.05, 0.07, 0.004);
        o.connect(g); g.connect(sceneBus); o.start(t); o.stop(t + 0.08);
      }
      function brush(name, gap, duration, startHz, peakHz, endHz, volume, crest, delay, output){
        var a = ok(name, gap); if(!a) return;
        var t = a.currentTime + (delay || 0);
        var source = noise(a, duration), filter = a.createBiquadFilter(), level = a.createGain();
        filter.type = 'bandpass';
        filter.Q.value = .82;
        filter.frequency.setValueAtTime(startHz, t);
        filter.frequency.exponentialRampToValueAtTime(peakHz, t + duration * crest);
        filter.frequency.exponentialRampToValueAtTime(endHz, t + duration);
        env(level, a, t, REDUCED ? volume * .5 : volume, duration, duration * crest);
        source.connect(filter).connect(level).connect(output || sceneBus);
        source.onended = function(){ source.disconnect(); filter.disconnect(); level.disconnect(); };
        source.start(t);
      }
      let writing=null;
      function writingMix(stroke){
        const a=ok('penOnPaper',0);
        if(!a){writingStop(); return;}
        const now=a.currentTime;
        if(!writing){
          const source=noise(a,2.7), tone=a.createBiquadFilter(), level=a.createGain();
          tone.type='bandpass';
          tone.Q.value=.8;
          level.gain.value=0;
          source.loop=true;
          source.connect(tone).connect(level).connect(sceneBus);
          source.onended=()=>{source.disconnect();tone.disconnect();level.disconnect();};
          source.start();
          writing={source,tone,level};
        }
        const pressure=.45+.55*Math.sin(Math.PI*stroke);
        writing.tone.frequency.setTargetAtTime(810+pressure*490,now,.035);
        writing.level.gain.setTargetAtTime(.078*pressure,now,.032);
      }
      function writingStop(fadeMs=0){
        if(!writing) return;
        const now=ctx.currentTime;
        const secs=rampOut(writing.level.gain,now,fadeMs,.12);
        writing.source.stop(now+(ctx.state==='running'?secs+.03:0));
        writing=null;
      }
      function inkStroke(){
        var touch = Math.random();
        brush('inkStroke', 150, .09 + touch * .055, 980, 2400 + touch * 550, 760, .069, .25);
      }
      function cardLift(){
        brush('cardLift', 340, .52, 530, 2000, 760, .14, .32);
        brush('cardApproach', 340, .39, 280, 1160, 470, .105, .55, .38);
      }
      function paperReturn(){
        brush('paperReturn', 240, .28, 1480, 1020, 370, .1, .17);
      }
      function glide(){
        brush('glide', 1700, .72, 290, 720, 330, .09, .43);
      }
      function note(a, output, t, hz, volume, duration, attack){
        var level = a.createGain(), tone = a.createOscillator();
        tone.type = 'sine';
        tone.frequency.value = hz;
        env(level, a, t, volume, duration, attack);
        tone.connect(level).connect(output);
        tone.onended = function(){ tone.disconnect(); level.disconnect(); };
        tone.start(t);
        tone.stop(t + duration + .02);
      }
      function arrival(){
        var a = ok('arrival', 580); if(!a) return;
        var t = a.currentTime, volume = REDUCED ? .025 : .048;
        note(a, sceneBus, t, 220, volume, .62, .03);
        note(a, sceneBus, t + .07, 329.63, volume * .55, .78, .025);
      }
      let tunnel=null;
      function tunnelMix(progress,rate){
        const a=ok('tunnel',0);
        if(!a) return;
        const now=a.currentTime;
        if(!tunnel){
          const bus=a.createGain(), windLevel=a.createGain(), band=a.createBiquadFilter();
          const air=noise(a,4);
          air.loop=true;
          band.type='bandpass';
          band.Q.value=.68;
          band.frequency.value=220;
          windLevel.gain.value=0;
          air.connect(band).connect(windLevel).connect(bus).connect(sceneBus);
          air.onended=()=>{air.disconnect();band.disconnect();windLevel.disconnect();bus.disconnect();};
          air.start();
          tunnel={bus,windLevel,band,air,phrase:-1,folio:-1};
        }
        const tail = Math.min(1, (1 - progress) / .14);
        tunnel.bus.gain.setTargetAtTime(tail, now, .025);
        const sweep=Math.sin(Math.PI*progress)**.8;
        const rush=Math.min(1.4,Math.sqrt(rate)/1.35);
        tunnel.band.frequency.setTargetAtTime(220+1120*sweep*rush,now,.10);
        tunnel.windLevel.gain.setTargetAtTime(.17*sweep*rush,now,.12);
        const phrase=progress<.24?0:progress<.54?1:progress<.82?2:3;
        if(phrase!==tunnel.phrase){
          tunnel.phrase=phrase;
          const chord=[[130.81,196,261.63],[110,164.81,293.66],[146.83,220,329.63],[130.81,196,392]][phrase];
          const duration=2.8/Math.sqrt(rate);
          chord.forEach((hz,j)=>{
            const at=now+j*.13;
            note(a,tunnel.bus,at,hz,.037/(1+j*.23),duration,.26);
            note(a,tunnel.bus,at,hz*2,.007,duration*.77,.19);
          });
        }
        const folio=Math.floor((progress-.35)*13);
        if(folio>=0 && progress<.78 && folio!==tunnel.folio){
          tunnel.folio=folio;
          brush('tunnelPaper',130,.22,680,1750,590,.056,.25);
        }
      }
      function tunnelStop(fadeMs=0){
        if(!tunnel) return;
        const now=ctx.currentTime;
        const secs=rampOut(tunnel.bus.gain,now,fadeMs,.43);
        tunnel.air.stop(now+(ctx.state==='running'?secs+.03:0));
        tunnel=null;
      }
      let cloudAudio=null;
      function cloudSweep(scattering,bus,duration){
        if(scattering) brush('cloud scatter',0,duration ?? 1.35,370,1080,210,.32,.24,0,bus);
        else brush('cloud gather',0,duration ?? 1.65,160,790,320,.29,.66,0,bus);
      }
      function cloudTransition(scattering,duration){
        cloudSweep(scattering,undefined,duration);
      }
      function envelopeMotion(separating,reversing){
        if(separating) brush('history card spread',155,.30,reversing ? 1650 : 650,2260,580,.14,.22);
        else brush('envelope turn',240,.38,reversing ? 1130 : 420,1580,380,.12,.42);
      }
      function cloudMix(cloud){
        const a=ok('clouds',0);
        if(!a){cloudStop();return;}
        const now=a.currentTime;
        if(!cloudAudio){
          const bus=a.createGain(), level=a.createGain(), filter=a.createBiquadFilter();
          const air=noise(a,4);
          bus.gain.value=.0001;
          bus.gain.setTargetAtTime(1,now,.09);
          level.gain.value=0;
          filter.type='bandpass';
          filter.Q.value=.64;
          air.loop=true;
          air.connect(filter).connect(level).connect(bus).connect(sceneBus);
          air.onended=()=>{air.disconnect();filter.disconnect();level.disconnect();bus.disconnect();};
          air.start();
          cloudAudio={air,bus,level,filter,scattering:null,phrase:-1,next:0};
        }
        const scattering=cloud>=.55;
        if(scattering!==cloudAudio.scattering){
          cloudAudio.scattering=scattering;
          cloudSweep(scattering,cloudAudio.bus);
        }
        const airWeight=Math.sin(Math.PI*cloud)**.8;
        cloudAudio.filter.frequency.setTargetAtTime(470+920*airWeight,now,.2);
        cloudAudio.level.gain.setTargetAtTime(.19*airWeight,now,.12);
        if(!scattering) return;
        const phase=cloud>.74?1:0;
        if(phase!==cloudAudio.phrase || now>cloudAudio.next){
          cloudAudio.phrase=phase;
          cloudAudio.next=now+4.15;
          const chord=[[130.81,196,293.66],[130.81,196,261.63]][phase];
          chord.forEach((hz,i)=>note(a,cloudAudio.bus,now+.17*i,hz,.025/(1+i*.24),4.8,.54));
        }
      }
      function cloudStop(fadeMs=720){
        if(!cloudAudio) return;
        const now=ctx.currentTime;
        const secs=rampOut(cloudAudio.bus.gain,now,fadeMs,0);
        cloudAudio.air.stop(now+(ctx.state==='running'?secs+.03:0));
        cloudAudio=null;
      }

      function coin(count){
        var a=ok('coin',85); if(!a) return;
        var t=a.currentTime, strikes=count>1?3:1;
        for(var i=0;i<strikes;i++){
          var at=t+i*.033, ratio=.92+Math.random()*.18;
          note(a,sceneBus,at,1870*ratio,.028,.115,.002);
          note(a,sceneBus,at,2710*ratio,.016,.095,.002);
          note(a,sceneBus,at,3460*ratio,.008,.058,.002);
        }
      }

      function deskGesture(play){
        if(window.__qiaopiFilmPlaying || document.hidden || window.__isMuted?.()) return;
        var a=ac();
        if(a?.state==='suspended') a.resume().then(play).catch(function(){});
        else if(a?.state==='running') play();
      }
      function deskPick(){
        deskGesture(()=>brush('deskPick',120,.14,610,1820,680,.12,.20));
      }
      function deskDrop(){
        deskGesture(()=>brush('deskDrop',110,.16,740,1180,230,.19,.12));
      }
      function deskCheck(correct){
        deskGesture(()=>{
          var a=ok(correct?'deskCorrect':'deskRetry',220); if(!a) return;
          var t=a.currentTime, volume=REDUCED?.04:.075;
          note(a,sceneBus,t,correct?523.25:329.63,volume,.16,.009);
          note(a,sceneBus,t+.105,correct?783.99:261.63,volume*.84,.23,.011);
        });
      }

      var sea=null, nextCreak=0;
      function seaMix(wind,rain,speed,period,time){
        var a=ok('seaMix',0); if(!a) return;
        var now=a.currentTime;
        if(!sea){
          var bus=a.createGain();
          bus.gain.value=0;
          bus.connect(sceneBus);
          bus.gain.setTargetAtTime(.76,now,.20);
          var layers=[
            ['lowpass',390,.72,-.20],['bandpass',670,.63,.25],
            ['highpass',1860,.65,-.08],['bandpass',1080,.58,.09],
            ['lowpass',138,1.1,0]
          ].map(function([type,hz,quality,pan],index){
            var source=noise(a,6.27), filter=a.createBiquadFilter(), level=a.createGain();
            var stereo=a.createStereoPanner();
            filter.type=type; filter.frequency.value=hz; filter.Q.value=quality;
            stereo.pan.value=pan;
            level.gain.value=0;
            source.loop=true;
            source.connect(filter).connect(level).connect(stereo).connect(bus);
            source.onended=function(){source.disconnect();filter.disconnect();level.disconnect();stereo.disconnect();};
            source.start(now,(1.93*index)%6.27);
            return {source:source,filter:filter,level:level};
          });
          sea={bus:bus,layers:layers};
          nextCreak=time+2.1;
        }
        var swell=.58+.22*Math.sin(time*1.21)+.19*Math.sin(time*.69+1.6);
        var gust=.55+.26*Math.sin(time*.81)+.17*Math.sin(time*1.91+1.1);
        var wash=(.56+.44*Math.sin(time*3.5+1.))*Math.min(1.3,speed);
        var steam=period===2 ? .48+.52*Math.pow(Math.sin(time*4.9),2) : 0;
        var volume=[
          .12+swell*(.25+wind*.25), .013+wind*(.075+.24*gust),
          rain*(.055+.07*swell), .066*wash+wind*swell*.035,
          steam*(.06+.15*Math.min(1,speed))
        ];
        sea.layers.forEach(function(layer,index){
          layer.level.gain.setTargetAtTime(volume[index],now,.17);
        });
        sea.layers[0].filter.frequency.setTargetAtTime(291+241*swell+102*wind,now,.21);
        sea.layers[1].filter.frequency.setTargetAtTime(410+gust*628,now,.26);
        if(period<2 && time>=nextCreak && (wind>.28 || speed>.3)){
          nextCreak=time+2.7+Math.random()*3.2;
          brush('seaRig',1100,.25+Math.random()*.11,590,360,232,.038+wind*.032,.37);
          brush('seaCanvas',1100,.27,770,1280,560,.025+wind*.024,.45,.11);
        }
      }
      function seaStop(fadeMs=0){
        if(!sea || !ctx) return;
        var old=sea,t=ctx.currentTime;
        sea=null;
        var running=ctx.state==='running';
        var secs=running?rampOut(old.bus.gain,t,fadeMs,.32):0;
        if(running){
          old.layers[0].source.addEventListener('ended',function(){old.bus.disconnect();},{once:true});
        }else old.bus.disconnect();
        old.layers.forEach(function(layer){layer.source.stop(t+(running?secs+.03:0));});
      }
      function exhibitWind(){
        const a = ok('exhibitWind', 4500);
        if(!a) return;
        const now = a.currentTime;
        const source = noise(a, 3), band = a.createBiquadFilter(), level = a.createGain();
        const lfo = a.createOscillator(), sweep = a.createGain();
        band.type = 'bandpass';
        band.frequency.value = 520;
        band.Q.value = .7;
        lfo.frequency.value = .45;
        sweep.gain.value = 260;
        lfo.connect(sweep).connect(band.frequency);
        source.connect(band).connect(level).connect(sceneBus);
        level.gain.setValueAtTime(.0001, now);
        level.gain.linearRampToValueAtTime(.16, now + .8);
        level.gain.linearRampToValueAtTime(.10, now + 1.8);
        level.gain.linearRampToValueAtTime(0, now + 3);
        lfo.start(now);
        lfo.stop(now + 3);
        source.start(now);
      }
      function landfall(){
        brush('landfall',400,.56,420,890,290,.115,.19);
      }

      var roadClips={}, wheel=null, quietRoad=REDUCED?.65:1, hoofSide=false;
      let trainBeat=-1, roadVoice=null, creditsTrack=null;
      var roadBase=new URL('sounds/delivery/',document.currentScript.src);
      function prepareRoad(){
        var a=ac();
        if(!a) return;
        for(const name of ['cart','bike','hoof','hoof-soft','bell','neigh','credits']){
          if(roadClips[name]) continue;
          roadClips[name]=fetch(new URL(name+(name==='credits'?'.mp3':'.ogg'),roadBase))
            .then(response=>{
              if(!response.ok) throw new Error(response.status);
              return response.arrayBuffer();
            })
            .then(bytes=>a.decodeAudioData(bytes))
            .then(buffer=>{roadClips[name]=buffer;})
            .catch(()=>{delete roadClips[name];});
        }
      }
      function roadSample(a,name,gain,loop=false,rate=1,offset=0){
        const buffer=roadClips[name];
        if(!(buffer instanceof AudioBuffer)) return null;
        const source=a.createBufferSource(), level=a.createGain();
        level.gain.value=gain*quietRoad;
        source.buffer=buffer;
        source.loop=loop;
        source.playbackRate.value=rate;
        source.connect(level).connect(sceneBus);
        source.onended=()=>{source.disconnect();level.disconnect();};
        source.start(0,offset);
        return {source,level};
      }
      function creditsMix(offset){
        const buffer=roadClips.credits;
        if(creditsTrack || !(buffer instanceof AudioBuffer) || offset>=buffer.duration) return;
        const a=ok('credits',0);
        if(a) creditsTrack=roadSample(a,'credits',.79,false,1,offset);
      }
      function creditsStop(fadeMs=0){
        if(!creditsTrack) return;
        const now=ctx.currentTime;
        const secs=rampOut(creditsTrack.level.gain,now,fadeMs,0);
        creditsTrack.source.stop(now+(ctx.state==='running'?secs+.03:0));
        creditsTrack=null;
      }
      function roadRoll(bicycle,pace){
        var a=ok('roadRoll',0);
        if(!a || !pace){roadStop(); return;}
        const rate=1+(pace-1)*.63;
        if(!wheel) wheel=roadSample(a,bicycle?'bike':'cart',0,true,rate);
        if(!wheel) return;
        wheel.source.playbackRate.setTargetAtTime(rate,a.currentTime,.08);
        wheel.level.gain.setTargetAtTime((bicycle?.23:.29)*quietRoad*Math.sqrt(pace),a.currentTime,.055);
      }
      function roadStop(fadeMs=0){
        trainBeat=-1;
        if(!wheel) return;
        var now=ctx.currentTime;
        var secs=rampOut(wheel.level.gain,now,fadeMs,.18);
        wheel.source.stop(now+(ctx.state==='running'?secs+.03:0));
        wheel=null;
      }
      function hoof(){
        var a=ok('hoof',52); if(!a) return;
        hoofSide=!hoofSide;
        roadSample(a,hoofSide?'hoof':'hoof-soft',.30,false,.94+Math.random()*.12);
      }
      function trainRoll(distance,pace){
        const beat=Math.floor(distance/47);
        if(beat===trainBeat) return;
        const a=ok('trainRoll',66);
        if(!a) return;
        trainBeat=beat;
        const now=a.currentTime;
        const accent=beat%4===0?1:.66;
        const level=quietRoad*accent;
        note(a,sceneBus,now,96,.16*level,.105,.004);
        note(a,sceneBus,now+.008,424,.077*level,.067,.003);
        note(a,sceneBus,now+.016,912,.035*level,.063,.002);
        brush('trainSteam',78,.20,155,390,112,.15*level*Math.min(pace,1.35),.15);
      }
      function roadSpeechStop(duration = 0){
        if(!roadVoice) return;
        const voice = roadVoice;
        roadVoice = null;
        fadeMedia(voice, duration, () => voice.pause());
      }
      function roadDialogue(id,index){
        roadSpeechStop();
        if(window.__isMuted?.() || document.hidden) return;
        if(!id){
          deskGesture(()=>brush('roadDialogue',55,.085,420,690,310,.052,.20));
          return;
        }
        roadVoice=new Audio(new URL('voice/'+id+'-'+index+'.ogg?v=3',roadBase));
        roadVoice.volume=.88;
        roadVoice.play().catch(()=>{});
      }
      function boatBump(){
        brush('boatBump',420,.28,280,630,140,.24,.12);
      }
      function boatBreak(){
        brush('boat break',0,.55,420,1050,175,.45,.16);
        brush('wreck splash',0,1.2,590,1700,280,.35,.25,.12);
      }
      function bicycleBell(){
        var a=ok('bicycleBell',400);
        return Boolean(a && roadSample(a,'bell',.23));
      }
      function horseNeigh(){
        var a=ok('horseNeigh',400);
        return Boolean(a && roadSample(a,'neigh',.20));
      }

      var musicBus, musicTimer = 0, chord = 0, musicVolume = -1;
      var wallChords = [[130.81,196,261.63], [110,164.81,246.94], [87.31,130.81,220], [98,146.83,261.63]];
      function playWallChord(){
        if(!ok('wallChord', 0)) return;
        var t = ctx.currentTime;
        wallChords[chord++ % wallChords.length].forEach(function(hz, index){
          note(ctx, musicBus, t + index * .42, hz, .026 / (index + 1), 7.1, index ? 1.15 : 1.8);
        });
      }
      // 统一的音源渐隐：转场时把原来的 40~150ms setTarget 尾巴改成显式线性 ramp，
      // 保证"部件之间点击转场"听到的是渐弱而不是瞬断。fadeMs=0 时保持旧尾巴不变。
      function rampOut(param, now, fadeMs, tail){
        const secs = Math.max(tail || 0, (fadeMs || 0) / 1000);
        try{
          if(param.cancelAndHoldAtTime) param.cancelAndHoldAtTime(now);
          else param.cancelScheduledValues(now);
          param.setValueAtTime(Math.max(1e-4, param.value || 1e-4), now);
          param.linearRampToValueAtTime(0.0001, now + secs);
        }catch(e){
          try{ param.setTargetAtTime(0, now, Math.max(.04, secs / 3)); }catch(_){}
        }
        return secs;
      }
      function fadeMedia(media, duration, finish){
        const volume = media.volume;
        if(!duration || media.paused || media.muted || !volume){ finish(); return; }
        const start = performance.now();
        function fade(){
          const remaining = Math.max(0, 1 - (performance.now() - start) / duration);
          media.volume = volume * remaining;
          if(remaining > 0) setTimeout(fade, 16);
          else { finish(); media.volume = volume; }
        }
        fade();
      }
      function fadeScene(duration){
        if(!ctx || ctx.state !== 'running') return;
        const previous = sceneBus;
        const previousMusic = musicBus;
        sceneBus = ctx.createGain();
        sceneBus.connect(ctx.destination);
        clearInterval(musicTimer);
        musicTimer = 0;
        musicBus = null;
        musicVolume = 0;
        // ⭐ 2026-12-13：历史段和弦乐跟随转场一起收掉并重置总线（旧 bus 连着将断开的 sceneBus）
        clearInterval(histTimer);
        histTimer = 0;
        histBus = null;
        histOn = null; histOpen = null;
        const now = ctx.currentTime;
        previous.gain.setValueAtTime(1, now);
        previous.gain.linearRampToValueAtTime(0, now + duration / 1000);
        setTimeout(() => {
          previousMusic?.disconnect();
          previous.disconnect();
        }, duration + 25);
        writingStop(duration);
        tunnelStop(duration);
        cloudStop(duration);
        seaStop(duration);
        roadStop(duration);
        roadSpeechStop(duration);
        creditsStop(duration);
      }
      function syncWallMusic(){
        if(!ctx || !document.body) return;
        var dialog = document.getElementById('card-modal');
        var playing = ctx.state === 'running' && document.body.classList.contains('photo-wall-active') &&
          document.body.classList.contains('hud-on') && !document.hidden && !window.__qiaopiFilmPlaying && !window.__spaceActive &&
          !window.__photoWall?.leaving?.() && !document.querySelector('.opening-handoff:not([data-phase="revealing"])') &&
          !(window.__isMuted && window.__isMuted());
        var target = playing ? (dialog?.classList.contains('is-open') ? .27 : .75) : 0;
        if(musicVolume === target) return;
        musicVolume = target;
        if(playing && !musicBus){
          musicBus = ctx.createGain();
          musicBus.gain.value = 0;
          musicBus.connect(sceneBus);
        }
        if(musicBus) musicBus.gain.setTargetAtTime(target, ctx.currentTime, .22);
        if(playing && !musicTimer){
          playWallChord();
          musicTimer = window.setInterval(playWallChord, 5300);
        } else if(!playing && musicTimer){
          clearInterval(musicTimer);
          musicTimer = 0;
        }
      }
      // ⭐ 2026-12-13：侨批解体段和弦乐 —— 与照片墙「同一套」和弦 / 音色 / 节奏（用户要求）。
      //   直接复用 wallChords 四组和弦与 note() 正弦长衰减参数（错位 .42s 起音、7.1s 尾、
      //   attack 1.15/1.8），听感与照片墙完全一致；只换一条独立 bus，避免和照片墙
      //   musicBus / musicTimer 互相踩状态。由主 tick 按 explode 进度开/关（见 60fps 的调用点）。
      //   ⚠️ fadeScene 会重建 sceneBus 并 disconnect 旧总线：此处必须一并重置 histBus，
      //      否则历史 bus 仍连着已断开的 sceneBus，之后永久无声。
      var histBus = null, histTimer = 0, histChord = 0, histOn = null, histOpen = null, histDialogEl;
      function playHistChord(){
        if(!histBus) return;
        var a = ok('histChord', 0); if(!a) return;      // ok() 内含静音/后台/影片播放门
        var t = a.currentTime;
        wallChords[histChord++ % wallChords.length].forEach(function(hz, index){
          note(a, histBus, t + index * .42, hz, .026 / (index + 1), 7.1, index ? 1.15 : 1.8);
        });
      }
      function historyMusicMix(on){
        if(!ctx) return;
        if(!histDialogEl) histDialogEl = document.getElementById('card-modal');
        var open = !!(histDialogEl && histDialogEl.classList.contains('is-open'));
        // 每帧都会被 tick 调用：开关与弹窗态都没变就直接返回，省掉后续调度开销
        if(histOn === on && histOpen === open) return;
        histOn = on; histOpen = open;
        // 与照片墙同口径：常态 .75，详情窗打开时压到 .27
        var target = on ? (open ? .27 : .75) : 0;
        if(on && !histBus){
          histBus = ctx.createGain();
          histBus.gain.value = 0;
          histBus.connect(sceneBus);
        }
        if(histBus) histBus.gain.setTargetAtTime(target, ctx.currentTime, .3);
        if(on && !histTimer){
          playHistChord();
          histTimer = window.setInterval(playHistChord, 5300);
        } else if(!on && histTimer){
          clearInterval(histTimer);
          histTimer = 0;
        }
      }
      if(document.getElementById('snd-toggle')){
        var musicObserver = new MutationObserver(syncWallMusic);
        musicObserver.observe(document.body, {attributes:true, attributeFilter:['class']});
        var dialog = document.getElementById('card-modal');
        if(dialog) musicObserver.observe(dialog, {attributes:true, attributeFilter:['class']});
        window.addEventListener('qiaopi-sound-change', syncWallMusic);
        document.addEventListener('visibilitychange', syncWallMusic);
      }

      window.__sfx = { paper: paper, seal: seal, whoosh: whoosh, tick: tick, inkStroke: inkStroke,
        cardLift: cardLift, paperReturn: paperReturn, glide: glide, arrival: arrival, tunnelMix,tunnelStop,cloudMix,cloudStop,cloudTransition,envelopeMotion,historyMusicMix,
        writingMix, writingStop, coin:coin, deskPick:deskPick, deskDrop:deskDrop, deskCheck:deskCheck, seaMix:seaMix, seaStop:seaStop, landfall:landfall,
        prepareRoad:prepareRoad, roadRoll:roadRoll, roadStop:roadStop, hoof:hoof, bicycleBell:bicycleBell, horseNeigh:horseNeigh,
        trainRoll, roadDialogue, roadSpeechStop, creditsMix, creditsStop, fadeMedia, fadeScene, exhibitWind, boatBump:boatBump, boatBreak,
        ready: function(){
          if(window.__isMuted && window.__isMuted()) return;
          var a=ac();
          if(a && a.state==='suspended') return a.resume().then(syncWallMusic).catch(function(){});
          else syncWallMusic();
        }
      };
    })();
  }
  function wake(){
    if(host.__isMuted && host.__isMuted()) return;
    if(host.__sndWake && (host.__sndCtxs||[]).some(function(c){return c.state==='suspended';})) host.__sndWake();
    if(host.__sfx && host.__sfx.ready) host.__sfx.ready();
  }
  // No wheel/mousemove spam: a click/tap/keyboard gesture reliably unlocks audio.
  ['pointerdown','pointerup','click','keydown'].forEach(function(type){
    window.addEventListener(type,wake,{capture:true,passive:true});
  });
  wake();
if(!document.getElementById('snd-toggle')){
    var button=document.createElement('button');
    button.type='button'; button.id='journey-sound-toggle';
    button.style.cssText='position:fixed;right:24px;bottom:24px;z-index:2147483647;width:48px;height:48px;border-radius:50%;border:1px solid #ad956b;background:#f2e7cc;color:#604a2c;cursor:pointer;display:grid;place-items:center';
    button.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path class="sound-waves" d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/><path class="sound-off" d="m16 9 5 6m0-6-5 6"/></svg>';
    document.body.appendChild(button);
    document.addEventListener('fullscreenchange',function(){
      (document.fullscreenElement||document.body).appendChild(button);
    });
    var localMuted=false;
    function isMuted(){return host.__isMuted ? host.__isMuted() : localMuted;}
    function updateSound(){
      var muted=isMuted();
      button.setAttribute('aria-label',muted?'开启声音':'关闭声音');
      button.setAttribute('aria-pressed',String(!muted));
      button.title=muted?'开启声音':'关闭声音';
      button.querySelector('.sound-waves').style.display=muted?'none':'';
      button.querySelector('.sound-off').style.display=muted?'':'none';
      document.querySelectorAll('video').forEach(function(v){v.muted=muted;});
    }
    button.addEventListener('click',function(){
      if(host.__toggleMute) host.__toggleMute();
      else {
        localMuted=!localMuted;
        window.__isMuted=function(){return localMuted;};
        (window.__sndCtxs||[]).forEach(function(c){
          (localMuted?c.suspend():c.resume()).catch(function(){});
        });
        window.dispatchEvent(new Event('qiaopi-sound-change'));
      }
      updateSound();
      if(!isMuted()) wake();
    });
    host.addEventListener('qiaopi-sound-change',updateSound);
    document.addEventListener('play',updateSound,true);
    updateSound();
  }
})();
