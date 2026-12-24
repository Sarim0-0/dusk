(() => {
  'use strict';

  // A short independent noise bed per ear, plus longer scattered drops and embers.
  // Build once per session. No timers or audio processing on the UI thread while playing.
  function noiseBuffer(ctx) {
    const buffer = ctx.createBuffer(2, 24000 * 7, 24000);
    const left = buffer.getChannelData(0), right = buffer.getChannelData(1);
    for (let i = 0; i < buffer.length; i++) {
      const center = 0.32 * (Math.random() * 2 - 1);
      left[i] = center + 0.68 * (Math.random() * 2 - 1);
      right[i] = center + 0.68 * (Math.random() * 2 - 1);
    }
    return buffer;
  }

  function scattering(ctx, rain) {
    const rate = 16000, seconds = rain ? 11 : 17;
    const buffer = ctx.createBuffer(2, rate * seconds, rate);
    const left = buffer.getChannelData(0), right = buffer.getChannelData(1);
    const rand = Math.random;
    const count = seconds * (rain ? 135 : 6);
    for (let i = 0; i < count; i++) {
      const start = rand() * buffer.length;
      const pan = 0.15 + rand() * 0.70;
      const burst = rain ? 1 : 1 + Math.floor(rand() ** 2 * 6);
      for (let b = 0; b < burst; b++) {
        const offset = Math.floor(start + b * rate * (0.016 + rand() * 0.036));
        const pitch = (rain ? 730 + 2350 * rand() : 180 + 900 * rand()) * 2 * Math.PI / rate;
        const decay = rate * (rain ? 0.003 + rand() * 0.008 : 0.002 + rand() * 0.013);
        const fade = Math.exp(-1 / decay);
        let amp = (rain ? 0.026 + 0.085 * rand() ** 3 : 0.075 + 0.21 * rand() ** 2) / (1 + 0.35 * b);
        for (let n = 0, k = offset % buffer.length; n < 4.7 * decay; n++, k++, amp *= fade) {
          if (k === buffer.length) k = 0;
          const tone = Math.sin(n * pitch * (1 + (rain ? 0.05 : -0.02) * n / decay));
          const v = amp * Math.min(1, n / (rain ? 15 : 3)) * (0.42 * tone + rand() - 0.5);
          left[k] += v * pan;
          right[k] += v * (1 - pan);
        }
      }
    }
    return buffer;
  }

  function scene(ctx) {
    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    const buses = {};
    for (const key of ['rain', 'fire', 'waves', 'wind']) {
      const bus = ctx.createGain();
      bus.gain.value = 0;
      bus.connect(master);
      buses[key] = bus;
    }
    const noise = noiseBuffer(ctx);
    function drift(param, hz, amount) {
      const osc = ctx.createOscillator(), depth = ctx.createGain();
      osc.frequency.value = hz;
      depth.gain.value = amount;
      osc.connect(depth).connect(param);
      osc.start();
    }
    function layer(key, speed, low, high, volume, buffer = noise) {
      const src = ctx.createBufferSource(), hp = ctx.createBiquadFilter();
      const lp = ctx.createBiquadFilter(), level = ctx.createGain();
      src.buffer = buffer;
      src.loop = true;
      src.playbackRate.value = speed;
      hp.type = 'highpass';
      hp.frequency.value = low;
      lp.type = 'lowpass';
      lp.frequency.value = high;
      hp.Q.value = lp.Q.value = -3;
      level.gain.value = volume;
      src.connect(hp).connect(lp).connect(level).connect(buses[key]);
      src.start(0, Math.random() * buffer.duration);
      return { volume: level.gain, cutoff: lp.frequency };
    }

    const shower = layer('rain', 0.973, 250, 4550, 0.135);
    drift(shower.volume, 0.039, 0.015);
    drift(shower.cutoff, 0.081, 460);
    layer('rain', 1, 350, 5500, 1, scattering(ctx, true));

    const hearth = layer('fire', 0.853, 70, 470, 0.285);
    drift(hearth.volume, 0.189, 0.045);
    drift(hearth.cutoff, 0.57, 75);
    layer('fire', 0.919, 620, 3550, 0.027);
    layer('fire', 1, 110, 4300, 1.25, scattering(ctx, false));

    const swell = layer('waves', 0.794, 48, 550, 0.245);
    const foam = layer('waves', 0.944, 380, 3300, 0.067);
    drift(swell.volume, 0.105, 0.125);
    drift(swell.volume, 0.063, 0.059);
    drift(foam.volume, 0.105, 0.048);
    drift(foam.volume, 0.037, 0.016);
    drift(foam.cutoff, 0.082, 780);

    const pines = layer('wind', 0.736, 105, 730, 0.226);
    drift(pines.cutoff, 0.057, 265);
    drift(pines.cutoff, 0.133, 112);
    drift(pines.volume, 0.041, 0.058);
    const leaves = layer('wind', 0.889, 980, 2740, 0.063);
    drift(leaves.volume, 0.057, 0.035);
    drift(leaves.volume, 0.169, 0.015);
    return { ctx, master: master.gain, buses };
  }

  let current, pending, release, active = false;
  function ramp(param, value, seconds) {
    const now = current.ctx.currentTime;
    const from = param.value;
    param.cancelScheduledValues(now);
    param.setValueAtTime(from, now);
    param.linearRampToValueAtTime(value, now + seconds);
  }
  function set(mix = {}) {
    if (!current) return;
    for (const [key, bus] of Object.entries(current.buses)) {
      const level = Math.min(100, Math.max(0, Number(mix[key]) || 0));
      ramp(bus.gain, (level / 100) ** 1.25, 0.09);
    }
  }
  function stop() {
    if (pending) pending(false);
    pending = null;
    active = false;
    if (!current || release) return;
    ramp(current.master, 0, 0.5);
    release = setTimeout(() => {
      const { ctx } = current;
      current = release = null;
      ctx.close().catch(() => {});
    }, 600);
  }
  async function play(mix) {
    if (pending) pending(false);
    clearTimeout(release);
    release = null;
    let cancel;
    const cancelled = new Promise(resolve => { cancel = resolve; });
    pending = cancel;
    let ctx;
    try {
      ctx = current?.ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (!current) current = scene(ctx);
      set(mix);
      await Promise.race([ctx.resume(), cancelled]);
      if (pending !== cancel) return false;
      pending = null;
      if (!active) ramp(current.master, 0.86, 0.7);
      active = true;
      return true;
    } catch (error) {
      if (pending !== cancel) return false;
      if (!current && ctx) ctx.close().catch(() => {});
      stop();
      throw error;
    }
  }
  window.duskAudio = { play, set, stop, get playing() { return active; } };
})();
