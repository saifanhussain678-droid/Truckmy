// Synthesized prototype sound effects. The Web Audio context is created only on a user gesture.
export function createTruckAudio(volume = 60, engineVolume = 80, effectsVolume = 80, hornVolume = 80) {
  let ctx, master, engineGain, low, buzz, hornGain, horn1, horn2, stopped = false;
  const scale = value => Math.max(0, Math.min(100, Number(value) || 0)) / 100;
  const engineLevel = scale(engineVolume), effectsLevel = scale(effectsVolume), hornLevel = scale(hornVolume);
  const gainValue = Math.max(0, Math.min(100, Number(volume) || 0)) / 100;
  function init() {
    if (stopped) return false;
    if (!ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return false;
      try {
        ctx = new AudioContext();
        master = ctx.createGain(); master.gain.value = gainValue * .3; master.connect(ctx.destination);
        engineGain = ctx.createGain(); engineGain.gain.value = 0; engineGain.connect(master);
        low = ctx.createOscillator(); low.type = 'sawtooth'; low.frequency.value = 40;
        const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 180; low.connect(filter); filter.connect(engineGain); low.start();
        buzz = ctx.createOscillator(); buzz.type = 'triangle'; buzz.frequency.value = 82;
        const buzzGain=ctx.createGain(); buzzGain.gain.value=.22; buzz.connect(buzzGain); buzzGain.connect(engineGain); buzz.start();
        hornGain=ctx.createGain(); hornGain.gain.value=0; hornGain.connect(master);
        horn1=ctx.createOscillator(); horn1.type='sawtooth'; horn1.frequency.value=165;
        horn2=ctx.createOscillator(); horn2.type='square'; horn2.frequency.value=220;
        const hornFilter=ctx.createBiquadFilter();hornFilter.type='lowpass';hornFilter.frequency.value=750;
        horn1.connect(hornFilter);horn2.connect(hornFilter);hornFilter.connect(hornGain);horn1.start();horn2.start();
      } catch { ctx = null; return false; }
    }
    if (ctx.state === 'suspended') ctx.resume().catch(()=>{});
    return true;
  }
  function noise(duration, level, frequency) {
    if (!ctx || stopped || level <= 0) return;
    const buffer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*duration),ctx.sampleRate), data=buffer.getChannelData(0);
    for(let i=0;i<data.length;i++) data[i]=(Math.random()*2-1);
    const source=ctx.createBufferSource();source.buffer=buffer;
    const filter=ctx.createBiquadFilter();filter.type='bandpass';filter.frequency.value=frequency;filter.Q.value=.6;
    const envelope=ctx.createGain(), now=ctx.currentTime;envelope.gain.setValueAtTime(level,now);envelope.gain.exponentialRampToValueAtTime(.001,now+duration);
    source.connect(filter);filter.connect(envelope);envelope.connect(master);source.start();source.stop(now+duration);
  }
  return {
    start() { if(!init()) return false; const now=ctx.currentTime;noise(.65,.36*engineLevel,220);low.frequency.setValueAtTime(20,now);low.frequency.linearRampToValueAtTime(40,now+.7);engineGain.gain.setTargetAtTime(.42*engineLevel,now,.3);return true; },
    stop() { if(ctx) {engineGain.gain.setTargetAtTime(0,ctx.currentTime,.12);hornGain.gain.setTargetAtTime(0,ctx.currentTime,.03);} },
    update(speed, accelerating) { if(!ctx || stopped) return;const t=ctx.currentTime;low.frequency.setTargetAtTime(40+speed*.85+(accelerating?9:0),t,.18);buzz.frequency.setTargetAtTime(80+speed*1.6,t,.18);engineGain.gain.setTargetAtTime((accelerating?.58:.38)*engineLevel,t,.2); },
    brake() { if(ctx) noise(.32,.14*effectsLevel,1600); },
    collision() { if(ctx) noise(.3,.3*effectsLevel,180); },
    horn(on) { if (!ctx || stopped) return;hornGain.gain.setTargetAtTime(on?.16*hornLevel:0,ctx.currentTime,on?.025:.09); },
    pause(paused) { if(ctx) {master.gain.setTargetAtTime(paused?0:gainValue*.3,ctx.currentTime,.04); if(paused) this.horn(false);} },
    dispose() { if(stopped)return;stopped=true;if(ctx){ctx.close().catch(()=>{});ctx=null;} }
  };
}
