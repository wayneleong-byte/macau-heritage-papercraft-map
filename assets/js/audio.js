/* 紙的聲音：噪音合成的翻頁、拍落、打字、麥克筆；極輕的氈琴床。
   預設開啟，首个手勢後啟動；頂部有一顆隨時靜音的掣。 */
window.PaperAudio = (function () {
  let ctx = null, master = null, bedGain = null, on = true, started = false, gestured = false, noiseBuf = null, bedTimer = 0;

  function init() {
    if (ctx || !gestured) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = on ? 1 : 0; master.connect(ctx.destination);
    const len = ctx.sampleRate * 1.2;
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** .6;
    bedGain = ctx.createGain(); bedGain.gain.value = 0.0; bedGain.connect(master);
  }
  function resume() {
    init(); if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume();
    if (!started) { started = true; bed(); }
  }
  function noise(dur, freq, q, gain, type) {
    if (!ctx || !on) return;
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = type || 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain();
    const t = ctx.currentTime;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + .006);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(master);
    s.start(t); s.stop(t + dur + .05);
  }
  function tone(freq, dur, gain, type, detune) {
    if (!ctx || !on) return;
    const o = ctx.createOscillator(); o.type = type || 'sine'; o.frequency.value = freq;
    if (detune) o.detune.value = detune;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1500;
    const g = ctx.createGain(); const t = ctx.currentTime;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + .012);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(f); f.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + .05);
  }
  const S = {
    flap() { noise(.20, 780, 1.1, .16); noise(.10, 2100, .8, .05, 'highpass'); },
    slap() { noise(.13, 320, .9, .20); tone(120, .12, .05, 'sine'); },
    tick() { noise(.035, 2600, 2.2, .055, 'bandpass'); },
    marker() { noise(.26, 1250, 3.4, .045); },
    chime() { tone(660, .5, .05, 'triangle'); tone(990, .42, .028, 'sine', 6); },
    whoosh() { noise(.42, 480, .6, .07, 'lowpass'); }
  };
  /* 氈琴床：五聲音階，稀疏、慢、極輕 */
  const SCALE = [220, 246.9, 293.7, 329.6, 392, 440, 493.9, 587.3];
  function bed() {
    if (!ctx) return;
    const step = () => {
      if (!on || !ctx) return;
      const f = SCALE[Math.floor(Math.random() * SCALE.length)];
      const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = f;
      const o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = f * 2; o2.detune.value = 5;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900;
      const g = ctx.createGain(); const t = ctx.currentTime;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(.030, t + .05);
      g.gain.exponentialRampToValueAtTime(.0001, t + 3.4);
      const g2 = ctx.createGain(); g2.gain.value = .25;
      o.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g); g.connect(master);
      o.start(t); o2.start(t); o.stop(t + 3.6); o2.stop(t + 3.6);
      if (Math.random() < .4) setTimeout(() => { if (on) S.tick(); }, 900 + Math.random() * 900);
    };
    clearInterval(bedTimer);
    bedTimer = setInterval(() => { if (on && document.visibilityState === 'visible') step(); }, 4200);
    step();
  }
  function play(name) { resume(); if (S[name]) S[name](); }
  function setOn(v) {
    on = v; init();
    if (master) master.gain.setTargetAtTime(v ? 1 : 0, ctx.currentTime, .05);
    if (v) resume();
  }
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(ev =>
    window.addEventListener(ev, function once() { gestured = true; resume(); }, { once: true, passive: true }));

  return { play, setOn, get on() { return on; }, resume };
})();