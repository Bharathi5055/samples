// Lightweight procedural Web Audio synthesizer for Fresco Autoclave
(function () {
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.noiseBuffer = null;
      this.lastTickAt = 0;
      this.lastAlertAt = 0;
      this.lastSteamAt = 0;
    }

    unlock() {
      if (this.muted) return;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        this.createNoiseBuffer();
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
    }

    createNoiseBuffer() {
      if (!this.ctx) return;
      const sampleRate = this.ctx.sampleRate;
      const length = sampleRate * 1.2;
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }

    toggleMute() {
      this.muted = !this.muted;
      return this.muted;
    }

    playClick(pitch = 520) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(pitch, now);
      osc.frequency.exponentialRampToValueAtTime(pitch * 0.55, now + 0.055);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.065);
    }

    playStationToggle(active) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(active ? 392 : 330, now);
      osc.frequency.exponentialRampToValueAtTime(active ? 587 : 220, now + 0.14);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
    }

    playSteam(loud = false) {
      if (this.muted || !this.ctx || !this.noiseBuffer) return;
      const nowMs = performance.now();
      if (nowMs - this.lastSteamAt < (loud ? 110 : 190)) return;
      this.lastSteamAt = nowMs;

      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(loud ? 2100 : 1350, now);
      filter.Q.setValueAtTime(loud ? 1.1 : 2.2, now);

      const gain = this.ctx.createGain();
      const peak = loud ? 0.13 : 0.045;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + (loud ? 0.22 : 0.14));

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(now);
      src.stop(now + 0.26);
    }

    playWarningTick() {
      if (this.muted || !this.ctx) return;
      const nowMs = performance.now();
      if (nowMs - this.lastTickAt < 380) return;
      this.lastTickAt = nowMs;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(660, now);
      gain.gain.setValueAtTime(0.03, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.055);
    }

    playSentryPing() {
      if (this.muted || !this.ctx) return;
      const nowMs = performance.now();
      if (nowMs - this.lastAlertAt < 460) return;
      this.lastAlertAt = nowMs;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(780, now + 0.12);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.18);
    }

    playTrayComplete() {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "triangle";
        const t = now + i * 0.075;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.12, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.38);
      });
    }

    playPhaseWin() {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const chord = [523.25, 659.25, 783.99, 1046.5];
      chord.forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "triangle";
        const t = now + i * 0.09;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.14, t + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.72);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.75);
      });
    }

    playFail() {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(72, now + 0.48);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.55);
    }
  }

  window.FrescoAudio = new SoundEngine();
})();


// Progressive Levels & Phases (through Phase 19) for FRESCO AUTOCLAVE
(function () {
  const LEVELS = [
  {
    "id": 1,
    "title": "LEVEL 1 – Basic Autoclave Training",
    "phases": [
      {
        "id": 1,
        "title": "Phase 1: Controls & Pressure Gauge",
        "goal": "Learn autoclave controls and pressure gauge.",
        "tip": "Hold HEAT (or Q) to climb into the green safe band. Use BLEED (or A) for gentle drops and VENT (or Z) to release pressure fast.",
        "lanes": 1,
        "traysTarget": 1,
        "safeMin": 52,
        "safeMax": 84,
        "sterilizeRate": 24,
        "coolRate": 4,
        "startPressure": 28,
        "baseDrift": 1.5,
        "waveAmp": 0,
        "waveFreq": 0,
        "dryingTimer": 0,
        "sentries": [],
        "noiseMax": 100,
        "stations": 0,
        "requireSimultaneous": false,
        "tags": [
          "Training",
          "1 Lane"
        ]
      },
      {
        "id": 2,
        "title": "Phase 2: First Sealed Tray",
        "goal": "Sterilize first sealed tray within safe pressure range.",
        "tip": "Keep the needle steady inside the narrower green band until the golden seal completes. Avoid the red danger zone above 100 PSI.",
        "lanes": 1,
        "traysTarget": 2,
        "safeMin": 58,
        "safeMax": 82,
        "sterilizeRate": 20,
        "coolRate": 5,
        "startPressure": 30,
        "baseDrift": 4.5,
        "waveAmp": 2.5,
        "waveFreq": 0.35,
        "dryingTimer": 0,
        "sentries": [],
        "noiseMax": 100,
        "stations": 0,
        "requireSimultaneous": false,
        "tags": [
          "Precision",
          "1 Lane"
        ]
      }
    ]
  },
  {
    "id": 2,
    "title": "LEVEL 2 – Dual Lane Challenge",
    "phases": [
      {
        "id": 3,
        "title": "Phase 3: Dual Autoclave Lanes",
        "goal": "Operate two autoclave lanes.",
        "tip": "Lane 1 uses Q/A/Z and Lane 2 uses W/S/X — or press and hold the brass controls directly beneath each gauge.",
        "lanes": 2,
        "traysTarget": 2,
        "safeMin": 54,
        "safeMax": 84,
        "sterilizeRate": 18,
        "coolRate": 4,
        "startPressure": 32,
        "baseDrift": 3.5,
        "waveAmp": 2,
        "waveFreq": 0.3,
        "dryingTimer": 0,
        "sentries": [],
        "noiseMax": 100,
        "stations": 0,
        "requireSimultaneous": false,
        "tags": [
          "Dual Lane",
          "2 Trays"
        ]
      },
      {
        "id": 4,
        "title": "Phase 4: Tighter Timing",
        "goal": "Sterilize two trays with tighter timing.",
        "tip": "Both lanes drift upward faster now. Bring one into the band, then feather the other with short HEAT/BLEED pulses.",
        "lanes": 2,
        "traysTarget": 4,
        "safeMin": 58,
        "safeMax": 80,
        "sterilizeRate": 21,
        "coolRate": 7,
        "startPressure": 36,
        "baseDrift": 6.2,
        "waveAmp": 3.5,
        "waveFreq": 0.45,
        "dryingTimer": 0,
        "sentries": [],
        "noiseMax": 100,
        "stations": 0,
        "requireSimultaneous": false,
        "tags": [
          "Dual Lane",
          "Tighter Band"
        ]
      }
    ]
  },
  {
    "id": 3,
    "title": "LEVEL 3 – Drying Lime Pressure",
    "phases": [
      {
        "id": 5,
        "title": "Phase 5: Drying Lime Plaster",
        "goal": "Manage pressure while lime plaster dries.",
        "tip": "Fresh lime plaster dries continuously — watch the LIME timer at the top and the cracks creeping around the frame.",
        "lanes": 1,
        "traysTarget": 2,
        "safeMin": 56,
        "safeMax": 82,
        "sterilizeRate": 20,
        "coolRate": 5,
        "startPressure": 40,
        "baseDrift": 5.5,
        "waveAmp": 3,
        "waveFreq": 0.4,
        "dryingTimer": 48,
        "sentries": [],
        "noiseMax": 100,
        "stations": 0,
        "requireSimultaneous": false,
        "tags": [
          "Lime Timer",
          "1 Lane"
        ]
      },
      {
        "id": 6,
        "title": "Phase 6: Beat the Drying Timer",
        "goal": "Complete cycles before the drying timer expires.",
        "tip": "Keep both lanes sterilizing at the same time to finish before the plaster cures solid.",
        "lanes": 2,
        "traysTarget": 4,
        "safeMin": 56,
        "safeMax": 82,
        "sterilizeRate": 20,
        "coolRate": 6,
        "startPressure": 42,
        "baseDrift": 6,
        "waveAmp": 4,
        "waveFreq": 0.45,
        "dryingTimer": 52,
        "sentries": [],
        "noiseMax": 100,
        "stations": 0,
        "requireSimultaneous": false,
        "tags": [
          "Lime Timer",
          "Dual Lane"
        ]
      }
    ]
  },
  {
    "id": 4,
    "title": "LEVEL 4 – Sentry Silence",
    "phases": [
      {
        "id": 7,
        "title": "Phase 7: Sentry Movement Patterns",
        "goal": "Learn sentry movement patterns.",
        "tip": "The brass sentry sweeps overhead with a listening cone. Quick VENT releases loud sound ripples — use quiet BLEED when it glides nearby.",
        "lanes": 1,
        "traysTarget": 2,
        "safeMin": 54,
        "safeMax": 84,
        "sterilizeRate": 19,
        "coolRate": 4,
        "startPressure": 34,
        "baseDrift": 4.5,
        "waveAmp": 2,
        "waveFreq": 0.35,
        "dryingTimer": 0,
        "sentries": [
          {
            "speed": 0.22,
            "range": 0.26,
            "phaseOffset": 0,
            "yRatio": 0.14
          }
        ],
        "noiseMax": 100,
        "stations": 0,
        "requireSimultaneous": false,
        "tags": [
          "Sentry Patrol",
          "Stealth"
        ]
      },
      {
        "id": 8,
        "title": "Phase 8: Avoid Noise Alerts",
        "goal": "Operate the autoclave while avoiding noise alerts.",
        "tip": "Over-pressurizing rattles the hull loudly! Stay inside the green band and time any VENT bursts when the sentry is at the far side.",
        "lanes": 2,
        "traysTarget": 3,
        "safeMin": 57,
        "safeMax": 81,
        "sterilizeRate": 19,
        "coolRate": 5,
        "startPressure": 38,
        "baseDrift": 5.8,
        "waveAmp": 3,
        "waveFreq": 0.42,
        "dryingTimer": 0,
        "sentries": [
          {
            "speed": 0.3,
            "range": 0.27,
            "phaseOffset": 0.3,
            "yRatio": 0.14
          }
        ],
        "noiseMax": 90,
        "stations": 0,
        "requireSimultaneous": false,
        "tags": [
          "Sentry Patrol",
          "Noise Limit"
        ]
      }
    ]
  },
  {
    "id": 5,
    "title": "LEVEL 5 – Mosaic Network",
    "phases": [
      {
        "id": 9,
        "title": "Phase 9: Pressure Control Stations",
        "goal": "Activate multiple pressure control stations.",
        "tip": "Click the glowing brass mosaic stations connected to the pipes. Active stations calm pressure drift and accelerate sterilization!",
        "lanes": 2,
        "traysTarget": 3,
        "safeMin": 55,
        "safeMax": 83,
        "sterilizeRate": 16,
        "coolRate": 5,
        "startPressure": 35,
        "baseDrift": 7.5,
        "waveAmp": 3,
        "waveFreq": 0.38,
        "dryingTimer": 0,
        "sentries": [],
        "noiseMax": 100,
        "stations": 2,
        "stationDecay": 0,
        "requireSimultaneous": false,
        "tags": [
          "Network",
          "2 Stations"
        ]
      },
      {
        "id": 10,
        "title": "Phase 10: Balance Three Sealed Trays",
        "goal": "Balance three sealed trays across the network.",
        "tip": "Use Q/W/E (heat), A/S/D (bleed), Z/X/C (vent) or click directly. Keep all three stations lit to steady the triple-lane manifold.",
        "lanes": 3,
        "traysTarget": 3,
        "safeMin": 56,
        "safeMax": 83,
        "sterilizeRate": 17,
        "coolRate": 5,
        "startPressure": 36,
        "baseDrift": 6.5,
        "waveAmp": 3.5,
        "waveFreq": 0.4,
        "dryingTimer": 0,
        "sentries": [],
        "noiseMax": 100,
        "stations": 3,
        "stationDecay": 0,
        "requireSimultaneous": false,
        "tags": [
          "Network",
          "3 Lanes"
        ]
      }
    ]
  },
  {
    "id": 6,
    "title": "LEVEL 6 – Advanced Pressure Control",
    "phases": [
      {
        "id": 11,
        "title": "Phase 11: Changing Pressure Conditions",
        "goal": "Handle changing pressure conditions.",
        "tip": "Kiln surges and drafts now shift the safe green band up and down! Follow the moving band carefully.",
        "lanes": 2,
        "traysTarget": 4,
        "safeMin": 55,
        "safeMax": 80,
        "sterilizeRate": 19,
        "coolRate": 6,
        "startPressure": 44,
        "baseDrift": 5.5,
        "waveAmp": 7.5,
        "waveFreq": 0.6,
        "shiftingBand": true,
        "bandShiftAmp": 12,
        "bandShiftFreq": 0.32,
        "dryingTimer": 0,
        "sentries": [],
        "noiseMax": 100,
        "stations": 0,
        "requireSimultaneous": false,
        "tags": [
          "Dynamic Band",
          "Surges"
        ]
      },
      {
        "id": 12,
        "title": "Phase 12: Simultaneous Cycles",
        "goal": "Complete simultaneous sterilization cycles.",
        "tip": "Both trays must remain inside the green safe band together to advance the shared seal lock!",
        "lanes": 2,
        "traysTarget": 2,
        "safeMin": 54,
        "safeMax": 82,
        "sterilizeRate": 21,
        "coolRate": 5,
        "startPressure": 46,
        "baseDrift": 5,
        "waveAmp": 5.5,
        "waveFreq": 0.5,
        "shiftingBand": true,
        "bandShiftAmp": 8,
        "bandShiftFreq": 0.25,
        "dryingTimer": 0,
        "sentries": [],
        "noiseMax": 100,
        "stations": 0,
        "requireSimultaneous": true,
        "tags": [
          "Simultaneous",
          "Dynamic Band"
        ]
      }
    ]
  },
  {
    "id": 7,
    "title": "LEVEL 7 – Sentry Patrol Challenge",
    "phases": [
      {
        "id": 13,
        "title": "Phase 13: Multiple Sentry Zones",
        "goal": "Manage multiple sentry patrol zones.",
        "tip": "Two sentries cross the upper gallery out of phase. Watch for quiet gaps before bleeding or venting pressure.",
        "lanes": 2,
        "traysTarget": 4,
        "safeMin": 56,
        "safeMax": 82,
        "sterilizeRate": 19,
        "coolRate": 6,
        "startPressure": 40,
        "baseDrift": 6.2,
        "waveAmp": 4,
        "waveFreq": 0.45,
        "dryingTimer": 0,
        "sentries": [
          {
            "speed": 0.28,
            "range": 0.23,
            "phaseOffset": 0,
            "yRatio": 0.12
          },
          {
            "speed": 0.34,
            "range": 0.22,
            "phaseOffset": 2.8,
            "yRatio": 0.17
          }
        ],
        "noiseMax": 88,
        "stations": 0,
        "requireSimultaneous": false,
        "tags": [
          "2 Sentries",
          "Stealth"
        ]
      },
      {
        "id": 14,
        "title": "Phase 14: Limited Noise Tolerance",
        "goal": "Complete cycles with limited noise tolerance.",
        "tip": "Noise alerts rise much faster here. Favor short quiet BLEED taps and never let pressure hit the red ceiling.",
        "lanes": 3,
        "traysTarget": 4,
        "safeMin": 56,
        "safeMax": 82,
        "sterilizeRate": 20,
        "coolRate": 5,
        "startPressure": 44,
        "baseDrift": 5.5,
        "waveAmp": 3.5,
        "waveFreq": 0.42,
        "dryingTimer": 0,
        "sentries": [
          {
            "speed": 0.32,
            "range": 0.25,
            "phaseOffset": 0.5,
            "yRatio": 0.12
          },
          {
            "speed": 0.38,
            "range": 0.23,
            "phaseOffset": 3.2,
            "yRatio": 0.17
          }
        ],
        "noiseMax": 70,
        "stations": 0,
        "requireSimultaneous": false,
        "tags": [
          "Strict Noise",
          "3 Lanes"
        ]
      }
    ]
  },
  {
    "id": 8,
    "title": "LEVEL 8 – Rapid Drying Crisis",
    "phases": [
      {
        "id": 15,
        "title": "Phase 15: Faster Lime Drying",
        "goal": "Handle faster lime-plaster drying.",
        "tip": "Warm kiln drafts speed up plaster curing. Keep pressure centered and maintain steady sterilization with minimal cooling.",
        "lanes": 2,
        "traysTarget": 4,
        "safeMin": 56,
        "safeMax": 82,
        "sterilizeRate": 23,
        "coolRate": 7,
        "startPressure": 48,
        "baseDrift": 7.2,
        "waveAmp": 6,
        "waveFreq": 0.58,
        "dryingTimer": 40,
        "sentries": [],
        "noiseMax": 100,
        "stations": 0,
        "requireSimultaneous": false,
        "tags": [
          "Rapid Lime",
          "Surges"
        ]
      },
      {
        "id": 16,
        "title": "Phase 16: Cycles Before Deadline",
        "goal": "Complete multiple cycles before the deadline.",
        "tip": "Three lanes under a tight lime clock! Cycle HEAT quickly at start so all three trays enter the green band together.",
        "lanes": 3,
        "traysTarget": 5,
        "safeMin": 55,
        "safeMax": 83,
        "sterilizeRate": 23,
        "coolRate": 7,
        "startPressure": 50,
        "baseDrift": 6.5,
        "waveAmp": 5,
        "waveFreq": 0.5,
        "dryingTimer": 52,
        "sentries": [],
        "noiseMax": 100,
        "stations": 0,
        "requireSimultaneous": false,
        "tags": [
          "Rapid Lime",
          "3 Lanes"
        ]
      }
    ]
  },
  {
    "id": 9,
    "title": "LEVEL 9 – Master Network",
    "phases": [
      {
        "id": 17,
        "title": "Phase 17: Lanes & Pressure Stations",
        "goal": "Control multiple lanes and pressure stations.",
        "tip": "Stations gradually trip offline during heavy drift. Click them to re-engage the brass network and steady the lanes.",
        "lanes": 3,
        "traysTarget": 5,
        "safeMin": 56,
        "safeMax": 82,
        "sterilizeRate": 19,
        "coolRate": 6,
        "startPressure": 46,
        "baseDrift": 7.8,
        "waveAmp": 5.5,
        "waveFreq": 0.52,
        "dryingTimer": 0,
        "sentries": [],
        "noiseMax": 100,
        "stations": 3,
        "stationDecay": 16,
        "requireSimultaneous": false,
        "tags": [
          "Network",
          "3 Lanes",
          "Tripping"
        ]
      },
      {
        "id": 18,
        "title": "Phase 18: Sentries, Timers & Trays",
        "goal": "Manage sentries, timers and trays together.",
        "tip": "Keep stations lit to quiet steam, watch the lime plaster countdown, and balance all three trays around patrolling sentries.",
        "lanes": 3,
        "traysTarget": 5,
        "safeMin": 56,
        "safeMax": 82,
        "sterilizeRate": 21,
        "coolRate": 6,
        "startPressure": 48,
        "baseDrift": 6.8,
        "waveAmp": 5,
        "waveFreq": 0.5,
        "dryingTimer": 66,
        "sentries": [
          {
            "speed": 0.28,
            "range": 0.23,
            "phaseOffset": 0.2,
            "yRatio": 0.13
          },
          {
            "speed": 0.35,
            "range": 0.22,
            "phaseOffset": 3.1,
            "yRatio": 0.17
          }
        ],
        "noiseMax": 85,
        "stations": 3,
        "stationDecay": 20,
        "requireSimultaneous": false,
        "tags": [
          "Network",
          "Lime",
          "Sentries"
        ]
      }
    ]
  },
  {
    "id": 10,
    "title": "LEVEL 10 – Fresco Autoclave Grand Finale",
    "phases": [
      {
        "id": 19,
        "title": "Phase 19: Multi-Tray Sterilization",
        "goal": "Complete a complex multi-tray sterilization challenge.",
        "tip": "Shifting safe bands, tripping mosaic stations, drying lime, and dual sentries — stay calm and keep pulses crisp!",
        "lanes": 3,
        "traysTarget": 6,
        "safeMin": 55,
        "safeMax": 82,
        "sterilizeRate": 22,
        "coolRate": 7,
        "startPressure": 50,
        "baseDrift": 7.4,
        "waveAmp": 6.5,
        "waveFreq": 0.58,
        "shiftingBand": true,
        "bandShiftAmp": 9,
        "bandShiftFreq": 0.28,
        "dryingTimer": 72,
        "sentries": [
          {
            "speed": 0.31,
            "range": 0.23,
            "phaseOffset": 0,
            "yRatio": 0.12
          },
          {
            "speed": 0.37,
            "range": 0.22,
            "phaseOffset": 2.9,
            "yRatio": 0.17
          }
        ],
        "noiseMax": 82,
        "stations": 3,
        "stationDecay": 18,
        "requireSimultaneous": false,
        "tags": [
          "Finale",
          "All Systems"
        ]
      }
    ]
  }
];

  const FLAT_PHASES = [];
  LEVELS.forEach((level) => {
    level.phases.forEach((phase) => {
      FLAT_PHASES.push({
        ...phase,
        levelId: level.id,
        levelTitle: level.title
      });
    });
  });

  window.FrescoLevels = {
    LEVELS,
    FLAT_PHASES,
    getPhaseById(id) {
      return FLAT_PHASES.find((p) => p.id === id) || FLAT_PHASES[0];
    }
  };
})();


// Core game engine and Canvas renderer for FRESCO AUTOCLAVE
(function () {
  const { LEVELS, FLAT_PHASES, getPhaseById } = window.FrescoLevels;
  const audio = window.FrescoAudio;

  const STORAGE_KEY = "fresco_autoclave_save_v1";
  const LANE_KEYS = [
    { heat: "KeyQ", bleed: "KeyA", vent: "KeyZ", labels: ["Q", "A", "Z"] },
    { heat: "KeyW", bleed: "KeyS", vent: "KeyX", labels: ["W", "S", "X"] },
    { heat: "KeyE", bleed: "KeyD", vent: "KeyC", labels: ["E", "D", "C"] }
  ];
  const TRAY_PALETTES = [
    ["#b85c38", "#e5c372", "#3c7a6e"],
    ["#284b63", "#c99d46", "#efe3cc"],
    ["#6e3b3b", "#d9a441", "#4fa393"],
    ["#3c7a6e", "#e0c079", "#b85c38"]
  ];

  // DOM references
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  const elPhaseLabel = document.getElementById("hud-phase-label");
  const elValTrays = document.getElementById("val-trays");
  const elMetricDrying = document.getElementById("metric-drying");
  const elValDrying = document.getElementById("val-drying");
  const elMetricNoise = document.getElementById("metric-noise");
  const elBarNoise = document.getElementById("bar-noise");
  const elMetricStations = document.getElementById("metric-stations");
  const elValStations = document.getElementById("val-stations");
  const elObjBanner = document.getElementById("objective-banner");
  const elObjText = document.getElementById("objective-text");
  const elHint = document.getElementById("controls-hint");

  const ovTitle = document.getElementById("overlay-title");
  const ovIntro = document.getElementById("overlay-intro");
  const ovWin = document.getElementById("overlay-win");
  const ovFail = document.getElementById("overlay-fail");
  const ovPause = document.getElementById("overlay-pause");
  const ovMap = document.getElementById("overlay-map");

  // Save state
  let save = {
    lastPhase: 1,
    seals: {} // phaseId -> 1..3
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        save.lastPhase = Math.min(20, Math.max(1, parsed.lastPhase || 1));
        save.seals = parsed.seals || {};
      }
    }
  } catch (_) {}

  function persistSave() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    } catch (_) {}
  }

  // Runtime state
  let mode = "title"; // title | intro | playing | paused | win | fail
  let currentPhase = getPhaseById(save.lastPhase);
  let width = 1280;
  let height = 720;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let rafId = null;
  let lastTs = 0;

  let sim = null;
  let heldKeys = new Set();
  let pointerControls = new Map(); // pointerId -> { type: 'valve', laneIdx, action }
  let hitZones = []; // rebuilt every frame for crisp responsive clicking
  let crackSeeds = [];

  function initCrackSeeds() {
    crackSeeds = [];
    for (let i = 0; i < 28; i++) {
      const side = i % 4;
      const t = (i * 0.37) % 1;
      crackSeeds.push({
        side,
        t,
        len: 42 + ((i * 53) % 110),
        angle: ((i * 29) % 40) - 20,
        bend: ((i * 17) % 24) - 12
      });
    }
  }
  initCrackSeeds();

  function buildSim(phase) {
    const lanes = [];
    for (let i = 0; i < phase.lanes; i++) {
      lanes.push({
        index: i,
        pressure: phase.startPressure + (i % 2 === 0 ? -2 : 2),
        progress: 0,
        stress: 0,
        paletteIdx: (phase.id + i) % TRAY_PALETTES.length,
        flash: 0,
        stampTimer: 0,
        inBand: false,
        heatActive: false,
        bleedActive: false,
        ventActive: false,
        needleJitter: 0
      });
    }

    const stations = [];
    for (let i = 0; i < (phase.stations || 0); i++) {
      stations.push({
        index: i,
        active: false,
        charge: 0, // 0..1 when decay is enabled
        pulse: 0,
        linkedLane: Math.min(phase.lanes - 1, i)
      });
    }

    const sentries = (phase.sentries || []).map((s, idx) => ({
      index: idx,
      speed: s.speed,
      range: s.range,
      phaseOffset: s.phaseOffset || 0,
      yRatio: s.yRatio || 0.13,
      xNorm: 0.5,
      dir: 1,
      alertGlow: 0
    }));

    return {
      phase,
      time: 0,
      traysDone: 0,
      traysTarget: phase.traysTarget,
      dryingRemaining: phase.dryingTimer || 0,
      noise: 0,
      peakNoise: 0,
      peakStress: 0,
      bandOffset: 0,
      simultaneousHold: false,
      lanes,
      stations,
      sentries,
      particles: [],
      ripples: [],
      rippleCooldown: [0, 0, 0],
      steamCooldown: [0, 0, 0],
      shake: 0,
      failReason: "",
      failTitle: "Cycle Interrupted",
      winDelay: 0
    };
  }

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    width = Math.max(320, rect.width);
    height = Math.max(360, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener("resize", resize);
  resize();

  function hideAllOverlays() {
    ovTitle.classList.add("hidden");
    ovIntro.classList.add("hidden");
    ovWin.classList.add("hidden");
    ovFail.classList.add("hidden");
    ovPause.classList.add("hidden");
    ovMap.classList.add("hidden");
  }

  function updateHud() {
    if (!currentPhase) return;
    elPhaseLabel.textContent = `L${currentPhase.levelId} · ${currentPhase.title}`;
    if (!sim) {
      elValTrays.textContent = `0 / ${currentPhase.traysTarget}`;
      return;
    }
    elValTrays.textContent = `${sim.traysDone} / ${sim.traysTarget}`;

    if (currentPhase.dryingTimer > 0) {
      elMetricDrying.classList.remove("hidden");
      const s = Math.max(0, Math.ceil(sim.dryingRemaining));
      elValDrying.textContent = `${s}s`;
      elValDrying.classList.toggle("warn", s <= 15 && s > 7);
      elValDrying.classList.toggle("danger", s <= 7);
    } else {
      elMetricDrying.classList.add("hidden");
    }

    if (currentPhase.sentries && currentPhase.sentries.length > 0) {
      elMetricNoise.classList.remove("hidden");
      const pct = Math.min(100, (sim.noise / currentPhase.noiseMax) * 100);
      elBarNoise.style.width = `${pct.toFixed(1)}%`;
    } else {
      elMetricNoise.classList.add("hidden");
    }

    if (currentPhase.stations > 0) {
      elMetricStations.classList.remove("hidden");
      const activeCount = sim.stations.filter((st) => st.active).length;
      elValStations.textContent = `${activeCount} / ${sim.stations.length}`;
      elValStations.classList.toggle("warn", activeCount < sim.stations.length);
    } else {
      elMetricStations.classList.add("hidden");
    }
  }

  function openPhaseIntro(phaseId) {
    currentPhase = getPhaseById(phaseId);
    save.lastPhase = currentPhase.id;
    persistSave();
    sim = buildSim(currentPhase);
    mode = "intro";

    hideAllOverlays();
    ovIntro.classList.remove("hidden");
    elObjBanner.classList.add("hidden");
    elHint.classList.add("hidden");

    document.getElementById("intro-level").textContent = currentPhase.levelTitle;
    document.getElementById("intro-title").textContent = currentPhase.title;
    document.getElementById("intro-goal").textContent = currentPhase.goal;
    document.getElementById("intro-tip").textContent = currentPhase.tip;

    const tagsWrap = document.getElementById("intro-tags");
    tagsWrap.innerHTML = "";
    (currentPhase.tags || []).forEach((tag) => {
      const chip = document.createElement("span");
      chip.className = "tag-chip";
      if (/lime/i.test(tag)) chip.classList.add("lime");
      else if (/sentry|noise|stealth/i.test(tag)) chip.classList.add("sentry");
      else if (/network|station/i.test(tag)) chip.classList.add("network");
      chip.textContent = tag;
      tagsWrap.appendChild(chip);
    });

    updateHud();
  }

  function startPlaying() {
    audio.unlock();
    audio.playClick(600);
    sim = buildSim(currentPhase);
    heldKeys.clear();
    pointerControls.clear();
    mode = "playing";
    hideAllOverlays();
    elObjBanner.classList.remove("hidden");
    elObjText.textContent = currentPhase.goal;
    elHint.classList.remove("hidden");
    updateHud();
  }

  function togglePause() {
    if (mode === "playing") {
      mode = "paused";
      heldKeys.clear();
      pointerControls.clear();
      document.getElementById("pause-phase-name").textContent = currentPhase.title;
      ovPause.classList.remove("hidden");
    } else if (mode === "paused") {
      mode = "playing";
      ovPause.classList.add("hidden");
    }
  }

  function triggerWin() {
    mode = "win";
    heldKeys.clear();
    pointerControls.clear();
    audio.playPhaseWin();

    // Compute 1-3 golden seals
    let seals = 1;
    if (sim.peakStress < 55 && sim.peakNoise < 78) seals = 2;
    if (sim.peakStress < 25 && sim.peakNoise < 52) seals = 3;
    const prevBest = save.seals[currentPhase.id] || 0;
    if (seals > prevBest) {
      save.seals[currentPhase.id] = seals;
    }
    if (currentPhase.id < 20) {
      save.lastPhase = Math.max(save.lastPhase, currentPhase.id + 1);
    }
    persistSave();

    document.getElementById("win-level").textContent =
      currentPhase.id === 20 ? "GRAND FINALE COMPLETE!" : currentPhase.levelTitle;
    document.getElementById("win-title").textContent = currentPhase.title;
    document.getElementById("win-seals").textContent =
      "✦ ".repeat(seals).trim() + (seals < 3 ? " " + "✧ ".repeat(3 - seals).trim() : "");
    document.getElementById("win-time").textContent = `${sim.time.toFixed(1)}s`;
    document.getElementById("win-noise").textContent = `${Math.round(sim.peakNoise)}%`;
    document.getElementById("win-stress").textContent = `${Math.round(sim.peakStress)}%`;

    const nextBtn = document.getElementById("btn-next-phase");
    nextBtn.textContent = currentPhase.id === 20 ? "Replay Level 1" : `Next: Phase ${currentPhase.id + 1}`;

    ovWin.classList.remove("hidden");
  }

  function triggerFail(title, reason) {
    mode = "fail";
    heldKeys.clear();
    pointerControls.clear();
    audio.playFail();
    sim.shake = 10;
    document.getElementById("fail-title").textContent = title;
    document.getElementById("fail-reason").textContent = reason;
    ovFail.classList.remove("hidden");
  }

  function openPhaseMap() {
    const grid = document.getElementById("phase-map-grid");
    grid.innerHTML = "";
    LEVELS.forEach((level) => {
      const card = document.createElement("div");
      card.className = "level-card";
      const h = document.createElement("div");
      h.className = "level-card-title";
      h.textContent = level.title;
      card.appendChild(h);

      const row = document.createElement("div");
      row.className = "phase-row";
      level.phases.forEach((p) => {
        const btn = document.createElement("button");
        btn.className = "phase-btn" + (p.id === currentPhase.id ? " active" : "");
        const count = save.seals[p.id] || 0;
        const sealsStr = count > 0 ? "✦".repeat(count) + "✧".repeat(3 - count) : "—";
        btn.innerHTML = `
          <div class="phase-btn-left">
            <span class="phase-btn-num">PHASE ${p.id}</span>
            <span class="phase-btn-name">${p.title.replace(/^Phase \d+:\s*/, "")}</span>
          </div>
          <span class="phase-btn-seals">${sealsStr}</span>
        `;
        btn.addEventListener("click", () => {
          audio.unlock();
          audio.playClick(540);
          openPhaseIntro(p.id);
        });
        row.appendChild(btn);
      });
      card.appendChild(row);
      grid.appendChild(card);
    });

    hideAllOverlays();
    ovMap.classList.remove("hidden");
  }

  // Spawn steam / golden seal particles
  function spawnSteam(x, y, count = 2, loud = false) {
    if (!sim) return;
    for (let i = 0; i < count; i++) {
      sim.particles.push({
        type: "steam",
        x: x + (Math.random() - 0.5) * 18,
        y: y + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.5) * (loud ? 75 : 34),
        vy: -(loud ? 95 : 48) - Math.random() * 45,
        r: (loud ? 9 : 6) + Math.random() * 7,
        life: 0,
        maxLife: loud ? 0.85 : 0.7
      });
    }
  }

  function spawnSealSparks(x, y) {
    if (!sim) return;
    for (let i = 0; i < 18; i++) {
      const ang = (Math.PI * 2 * i) / 18 + Math.random() * 0.25;
      const spd = 65 + Math.random() * 110;
      sim.particles.push({
        type: "spark",
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        r: 2.5 + Math.random() * 2.5,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.35
      });
    }
  }

  function spawnRipple(x, y, loudness) {
    if (!sim) return;
    sim.ripples.push({
      x,
      y,
      r: 18,
      maxR: 150 + loudness * 360,
      speed: 240 + loudness * 220,
      loudness,
      life: 0,
      hitSentries: new Set()
    });
  }

  // Compute responsive layout rectangles (used by both renderer and hit testing)
  function getLayout() {
    const phase = sim ? sim.phase : currentPhase;
    const laneCount = phase.lanes;
    const hasSentries = phase.sentries && phase.sentries.length > 0;
    const hasStations = phase.stations > 0;

    const topArea = hasSentries ? Math.max(92, height * 0.21) : Math.max(38, height * 0.08);
    const stationArea = hasStations ? Math.max(66, height * 0.11) : 0;
    const bottomPad = 36;
    const availH = Math.max(260, height - topArea - stationArea - bottomPad);

    const maxPanelW = laneCount === 1 ? 430 : laneCount === 2 ? 360 : 300;
    const gap = Math.min(34, width * 0.032);
    const rawW = (width - gap * (laneCount + 1)) / laneCount;
    const laneW = Math.max(210, Math.min(maxPanelW, rawW));
    const totalW = laneW * laneCount + gap * (laneCount - 1);
    const startX = (width - totalW) / 2;
    const laneH = Math.min(440, availH);
    const laneY = topArea + stationArea + Math.max(0, (availH - laneH) / 2);

    const laneRects = [];
    for (let i = 0; i < laneCount; i++) {
      laneRects.push({
        x: startX + i * (laneW + gap),
        y: laneY,
        w: laneW,
        h: laneH
      });
    }

    const stationPositions = [];
    if (hasStations) {
      const stY = topArea + stationArea * 0.45;
      for (let i = 0; i < phase.stations; i++) {
        const linked = laneRects[Math.min(laneCount - 1, i)];
        const stX =
          phase.stations === laneCount
            ? linked.x + linked.w / 2
            : startX + ((i + 0.5) / phase.stations) * totalW;
        stationPositions.push({ x: stX, y: stY, r: 22 });
      }
    }

    return { topArea, stationArea, laneRects, stationPositions };
  }

  // Simulation step
  function update(dt) {
    if (mode !== "playing" || !sim) return;

    const p = sim.phase;
    sim.time += dt;
    if (sim.shake > 0) sim.shake = Math.max(0, sim.shake - dt * 26);

    // Dynamic safe band shifting
    if (p.shiftingBand) {
      sim.bandOffset = Math.sin(sim.time * p.bandShiftFreq * Math.PI * 2) * (p.bandShiftAmp || 8);
    } else {
      sim.bandOffset = 0;
    }
    const safeMin = Math.max(26, p.safeMin + sim.bandOffset);
    const safeMax = Math.min(96, p.safeMax + sim.bandOffset);

    // Drying lime timer
    if (p.dryingTimer > 0) {
      sim.dryingRemaining -= dt;
      if (sim.dryingRemaining <= 0) {
        sim.dryingRemaining = 0;
        triggerFail(
          "Lime Plaster Cured!",
          "The fresco lime dried solid before all sealed trays completed sterilization."
        );
        return;
      }
    }

    // Update stations
    let activeStations = 0;
    sim.stations.forEach((st) => {
      if (st.pulse > 0) st.pulse = Math.max(0, st.pulse - dt * 3);
      if (st.active) {
        activeStations++;
        if (p.stationDecay && p.stationDecay > 0) {
          st.charge -= dt / p.stationDecay;
          if (st.charge <= 0) {
            st.charge = 0;
            st.active = false;
            audio.playWarningTick();
          }
        }
      }
    });
    const stationRatio = sim.stations.length > 0 ? activeStations / sim.stations.length : 1;

    // Update sentries
    sim.sentries.forEach((s) => {
      const prevX = s.xNorm;
      const t = sim.time * s.speed + s.phaseOffset;
      s.xNorm = 0.5 + Math.sin(t * Math.PI * 2 * 0.5) * 0.36;
      s.dir = s.xNorm >= prevX ? 1 : -1;
      if (s.alertGlow > 0) s.alertGlow = Math.max(0, s.alertGlow - dt * 2.2);
    });

    const layout = getLayout();

    // Update lanes
    let allInBand = true;
    const waveDrift =
      p.waveAmp > 0 ? Math.sin(sim.time * p.waveFreq * Math.PI * 2) * p.waveAmp : 0;

    sim.lanes.forEach((lane, i) => {
      const keys = LANE_KEYS[i];
      let heat = heldKeys.has(keys.heat);
      let bleed = heldKeys.has(keys.bleed);
      let vent = heldKeys.has(keys.vent);

      pointerControls.forEach((ctrl) => {
        if (ctrl.laneIdx === i) {
          if (ctrl.action === "heat") heat = true;
          if (ctrl.action === "bleed") bleed = true;
          if (ctrl.action === "vent") vent = true;
        }
      });

      lane.heatActive = heat;
      lane.bleedActive = bleed;
      lane.ventActive = vent;
      if (lane.flash > 0) lane.flash = Math.max(0, lane.flash - dt * 2.5);
      if (lane.stampTimer > 0) lane.stampTimer = Math.max(0, lane.stampTimer - dt);
      if (sim.rippleCooldown[i] > 0) sim.rippleCooldown[i] -= dt;
      if (sim.steamCooldown[i] > 0) sim.steamCooldown[i] -= dt;

      // Station stabilization for linked lane
      const linkedStations = sim.stations.filter((st) => st.linkedLane === i);
      const localStationOn =
        linkedStations.length === 0 ? true : linkedStations.some((st) => st.active);
      const driftMult = localStationOn ? 0.58 : 1.25;
      const rateMult = localStationOn ? 1.15 : 0.72;

      let dp = (p.baseDrift + waveDrift * (i % 2 === 0 ? 1 : -0.85)) * driftMult;
      if (heat) dp += 32;
      if (bleed) dp -= 18;
      if (vent) dp -= 48;

      lane.pressure = Math.max(0, Math.min(120, lane.pressure + dp * dt));
      lane.needleJitter = lane.pressure > 96 ? (Math.random() - 0.5) * 4.5 : (Math.random() - 0.5) * 0.7;

      const rect = layout.laneRects[i];
      const ventX = rect.x + rect.w / 2;
      const ventY = rect.y + 18;

      // Steam & acoustic ripples
      if ((bleed || vent) && sim.steamCooldown[i] <= 0) {
        spawnSteam(ventX, ventY, vent ? 4 : 2, vent);
        audio.playSteam(vent);
        sim.steamCooldown[i] = vent ? 0.08 : 0.16;
      }

      if (sim.sentries.length > 0 && sim.rippleCooldown[i] <= 0) {
        const quietMult = localStationOn ? 0.72 : 1.12;
        if (vent) {
          spawnRipple(ventX, ventY, 0.95 * quietMult);
          sim.rippleCooldown[i] = 0.28;
        } else if (bleed) {
          spawnRipple(ventX, ventY, 0.26 * quietMult);
          sim.rippleCooldown[i] = 0.45;
        } else if (lane.pressure >= 100) {
          spawnRipple(ventX, ventY, 0.68 * quietMult);
          sim.rippleCooldown[i] = 0.34;
        }
      }

      // Check safe sterilization band
      lane.inBand = lane.pressure >= safeMin && lane.pressure <= safeMax;
      if (!lane.inBand) allInBand = false;

      // Overpressure stress
      if (lane.pressure >= 100) {
        const stressGain = 18 + (lane.pressure - 100) * 1.15;
        lane.stress = Math.min(100, lane.stress + stressGain * dt);
        sim.peakStress = Math.max(sim.peakStress, lane.stress);
        sim.shake = Math.max(sim.shake, 2.5);
        audio.playWarningTick();
        if (lane.stress >= 100) {
          triggerFail(
            "Autoclave Rupture!",
            `Lane ${i + 1} over-pressurized past safe hull limits.`
          );
          return;
        }
      } else {
        lane.stress = Math.max(0, lane.stress - 14 * dt);
      }

      // Normal sterilization progress (non-simultaneous phases)
      if (!p.requireSimultaneous) {
        if (lane.inBand) {
          lane.progress += p.sterilizeRate * rateMult * dt;
        } else {
          lane.progress = Math.max(0, lane.progress - p.coolRate * dt);
        }

        if (lane.progress >= 100 && sim.traysDone < sim.traysTarget) {
          lane.progress = 0;
          lane.flash = 1;
          lane.stampTimer = 0.9;
          lane.paletteIdx = (lane.paletteIdx + 1) % TRAY_PALETTES.length;
          sim.traysDone++;
          audio.playTrayComplete();
          spawnSealSparks(rect.x + rect.w / 2, rect.y + rect.h * 0.62);
          if (sim.traysDone >= sim.traysTarget) {
            triggerWin();
            return;
          }
        }
      }
    });

    // Simultaneous mode progress
    if (p.requireSimultaneous) {
      sim.simultaneousHold = allInBand;
      const mult = sim.stations.length > 0 ? 0.65 + stationRatio * 0.55 : 1;
      sim.lanes.forEach((lane, i) => {
        if (allInBand) {
          lane.progress = Math.min(100, lane.progress + p.sterilizeRate * mult * dt);
        } else {
          lane.progress = Math.max(0, lane.progress - p.coolRate * 0.75 * dt);
        }
        if (lane.progress >= 100) {
          const rect = layout.laneRects[i];
          spawnSealSparks(rect.x + rect.w / 2, rect.y + rect.h * 0.62);
        }
      });

      if (sim.lanes.every((l) => l.progress >= 100)) {
        sim.traysDone++;
        audio.playTrayComplete();
        if (sim.traysDone >= sim.traysTarget) {
          triggerWin();
          return;
        } else {
          sim.lanes.forEach((l) => {
            l.progress = 0;
            l.flash = 1;
            l.stampTimer = 0.85;
            l.paletteIdx = (l.paletteIdx + 1) % TRAY_PALETTES.length;
          });
        }
      }
    }

    // Update acoustic ripples vs sentries
    for (let i = sim.ripples.length - 1; i >= 0; i--) {
      const rp = sim.ripples[i];
      rp.r += rp.speed * dt;
      rp.life = rp.r / rp.maxR;

      sim.sentries.forEach((s) => {
        const sx = s.xNorm * width;
        const sy = s.yRatio * height;
        const dist = Math.hypot(sx - rp.x, sy - rp.y);
        if (Math.abs(dist - rp.r) < 34 && !rp.hitSentries.has(s.index)) {
          rp.hitSentries.add(s.index);
          const gain = (12 + rp.loudness * 26) * (1 - rp.life * 0.45);
          sim.noise = Math.min(p.noiseMax, sim.noise + gain);
          sim.peakNoise = Math.max(sim.peakNoise, (sim.noise / p.noiseMax) * 100);
          s.alertGlow = 1;
          audio.playSentryPing();
        }
      });

      if (rp.r >= rp.maxR) sim.ripples.splice(i, 1);
    }

    // Noise decay
    if (sim.sentries.length > 0) {
      if (sim.noise >= p.noiseMax) {
        triggerFail(
          "Sentry Alert Triggered!",
          "Too much steam noise drew the workshop sentries to your autoclave."
        );
        return;
      }
      sim.noise = Math.max(0, sim.noise - 8.5 * dt);
    }

    // Particles
    for (let i = sim.particles.length - 1; i >= 0; i--) {
      const pt = sim.particles[i];
      pt.life += dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      if (pt.type === "spark") pt.vy += 150 * dt;
      else pt.r += dt * 16;
      if (pt.life >= pt.maxLife) sim.particles.splice(i, 1);
    }

    updateHud();
  }

  // Drawing helpers
  function drawBackground() {
    // Warm sunlit travertine fresco plaster wall
    const bg = ctx.createRadialGradient(width * 0.5, height * 0.25, 40, width * 0.5, height * 0.5, Math.max(width, height) * 0.72);
    bg.addColorStop(0, "#4c392c");
    bg.addColorStop(0.45, "#33251c");
    bg.addColorStop(1, "#1c130e");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Subtle fresco plaster frame
    ctx.strokeStyle = "rgba(201, 157, 70, 0.22)";
    ctx.lineWidth = 2;
    ctx.strokeRect(14, 14, width - 28, height - 28);

    // Subtle tile grid lines
    ctx.strokeStyle = "rgba(239, 227, 204, 0.035)";
    ctx.lineWidth = 1;
    const step = 64;
    ctx.beginPath();
    for (let x = step; x < width; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = step; y < height; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();

    // Lime plaster drying cracks overlay when dryingTimer active
    if (sim && sim.phase.dryingTimer > 0) {
      const dryness = 1 - Math.max(0, sim.dryingRemaining / sim.phase.dryingTimer);
      if (dryness > 0.04) {
        // Desaturating ochre vignette around edges
        const edgeGrad = ctx.createRadialGradient(
          width / 2,
          height / 2,
          Math.min(width, height) * (0.48 - dryness * 0.15),
          width / 2,
          height / 2,
          Math.max(width, height) * 0.65
        );
        edgeGrad.addColorStop(0, "rgba(239,227,204,0)");
        edgeGrad.addColorStop(1, `rgba(217, 198, 165, ${(dryness * 0.28).toFixed(3)})`);
        ctx.fillStyle = edgeGrad;
        ctx.fillRect(0, 0, width, height);

        // Creeping cracks from frame borders
        ctx.save();
        ctx.strokeStyle = `rgba(239, 227, 204, ${(0.12 + dryness * 0.45).toFixed(3)})`;
        ctx.lineWidth = 1.4;
        const count = Math.floor(crackSeeds.length * dryness);
        for (let i = 0; i < count; i++) {
          const c = crackSeeds[i];
          let x0 = 0, y0 = 0, ang = 0;
          if (c.side === 0) { x0 = c.t * width; y0 = 0; ang = Math.PI / 2; }
          else if (c.side === 1) { x0 = width; y0 = c.t * height; ang = Math.PI; }
          else if (c.side === 2) { x0 = c.t * width; y0 = height; ang = -Math.PI / 2; }
          else { x0 = 0; y0 = c.t * height; ang = 0; }
          ang += (c.angle * Math.PI) / 180;
          const len = c.len * (0.55 + dryness * 0.85);
          const xm = x0 + Math.cos(ang) * len * 0.52 + c.bend;
          const ym = y0 + Math.sin(ang) * len * 0.52 + c.bend * 0.4;
          const x1 = x0 + Math.cos(ang) * len;
          const y1 = y0 + Math.sin(ang) * len;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(xm, ym);
          ctx.lineTo(x1, y1);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  }

  function drawSentries(layout) {
    if (!sim || sim.sentries.length === 0) return;

    sim.sentries.forEach((s) => {
      const y = s.yRatio * height;
      const sx = s.xNorm * width;

      // Brass rail track
      ctx.strokeStyle = "rgba(201, 157, 70, 0.35)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(width * 0.08, y);
      ctx.lineTo(width * 0.92, y);
      ctx.stroke();

      // Sweeping listening cone
      const coneLen = Math.min(260, height * 0.38);
      const coneW = s.range * width * 0.48;
      const coneGrad = ctx.createLinearGradient(sx, y, sx, y + coneLen);
      const alertAlpha = 0.1 + s.alertGlow * 0.25;
      coneGrad.addColorStop(0, s.alertGlow > 0.15 ? `rgba(224,77,62,${alertAlpha + 0.14})` : "rgba(229,195,114,0.18)");
      coneGrad.addColorStop(1, "rgba(229,195,114,0)");
      ctx.fillStyle = coneGrad;
      ctx.beginPath();
      ctx.moveTo(sx, y + 6);
      ctx.lineTo(sx - coneW, y + coneLen);
      ctx.lineTo(sx + coneW, y + coneLen);
      ctx.closePath();
      ctx.fill();

      // Mechanical brass sentry lantern
      ctx.save();
      ctx.translate(sx, y);
      ctx.fillStyle = s.alertGlow > 0.2 ? "#e04d3e" : "#c99d46";
      ctx.strokeStyle = "#20150e";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-20, -6);
      ctx.lineTo(20, -6);
      ctx.lineTo(13, 11);
      ctx.lineTo(-13, 11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing eye
      ctx.fillStyle = s.alertGlow > 0.2 ? "#ffe0d6" : "#fff1c2";
      ctx.beginPath();
      ctx.arc(s.dir * 5, 2, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  function drawStations(layout) {
    if (!sim || sim.stations.length === 0) return;

    sim.stations.forEach((st, i) => {
      const pos = layout.stationPositions[i];
      const targetRect = layout.laneRects[Math.min(layout.laneRects.length - 1, i)];
      const tx = targetRect.x + targetRect.w / 2;
      const ty = targetRect.y;

      // Connecting mosaic pipe
      ctx.strokeStyle = st.active ? "#4fa393" : "rgba(201, 157, 70, 0.35)";
      ctx.lineWidth = st.active ? 5 : 4;
      ctx.beginPath();
      ctx.moveTo(pos.x, pos.y + pos.r);
      ctx.lineTo(tx, ty);
      ctx.stroke();

      // Station button disc
      ctx.save();
      const pulseR = pos.r + (st.active ? Math.sin(sim.time * 5 + i) * 2.2 : 0) + st.pulse * 6;
      const grad = ctx.createRadialGradient(pos.x, pos.y - 4, 3, pos.x, pos.y, pulseR);
      if (st.active) {
        grad.addColorStop(0, "#8cf0dc");
        grad.addColorStop(0.55, "#3c7a6e");
        grad.addColorStop(1, "#1c3c36");
      } else {
        grad.addColorStop(0, "#755943");
        grad.addColorStop(1, "#33241a");
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, pulseR, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = st.active ? "#e5c372" : "#9c7838";
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Charge arc when tripping decay is active
      if (st.active && sim.phase.stationDecay > 0) {
        ctx.strokeStyle = st.charge < 0.3 ? "#ff8a70" : "#e5c372";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, pulseR + 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * st.charge);
        ctx.stroke();
      }

      // Label
      ctx.fillStyle = "#fff6e8";
      ctx.font = "bold 10px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(st.active ? "ON" : "OFF", pos.x, pos.y);

      ctx.fillStyle = "#d7be96";
      ctx.font = "bold 10px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText(`NET ${i + 1}`, pos.x + pos.r + 24, pos.y);
      ctx.restore();

      hitZones.push({
        type: "station",
        stationIdx: i,
        shape: "circle",
        x: pos.x,
        y: pos.y,
        r: pos.r + 8
      });
    });
  }

  function roundRectPath(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawLane(lane, rect, idx) {
    const p = sim.phase;
    const safeMin = Math.max(26, p.safeMin + sim.bandOffset);
    const safeMax = Math.min(96, p.safeMax + sim.bandOffset);

    // Outer brass chassis
    ctx.save();
    roundRectPath(rect.x, rect.y, rect.w, rect.h, 16);
    const chassis = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
    chassis.addColorStop(0, "#3b2c22");
    chassis.addColorStop(1, "#211812");
    ctx.fillStyle = chassis;
    ctx.fill();

    ctx.lineWidth = lane.stress > 15 ? 3 : 2;
    ctx.strokeStyle =
      lane.stress > 20
        ? "#e04d3e"
        : lane.inBand
        ? "#4fa393"
        : "#c99d46";
    ctx.stroke();

    // Completion flash overlay
    if (lane.flash > 0) {
      ctx.fillStyle = `rgba(229, 195, 114, ${(lane.flash * 0.28).toFixed(3)})`;
      ctx.fill();
    }

    // Lane header tag
    ctx.fillStyle = "#e5c372";
    ctx.font = "bold 11px 'Segoe UI', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`LANE ${idx + 1}`, rect.x + rect.w / 2, rect.y + 18);

    // === Brass Pressure Gauge ===
    const gx = rect.x + rect.w / 2;
    const gaugeR = Math.min(rect.w * 0.34, rect.h * 0.23, 86);
    const gy = rect.y + 34 + gaugeR;
    const startAng = Math.PI * 0.78;
    const totalAng = Math.PI * 1.44;
    const psiToAng = (psi) => startAng + (Math.max(0, Math.min(120, psi)) / 120) * totalAng;

    // Dial face
    const face = ctx.createRadialGradient(gx, gy - gaugeR * 0.2, 6, gx, gy, gaugeR);
    face.addColorStop(0, "#f5ead6");
    face.addColorStop(1, "#d8c4a0");
    ctx.fillStyle = face;
    ctx.beginPath();
    ctx.arc(gx, gy, gaugeR, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#8a6625";
    ctx.lineWidth = 6;
    ctx.stroke();

    // Gauge arc background
    const arcR = gaugeR - 12;
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(44,32,25,0.2)";
    ctx.beginPath();
    ctx.arc(gx, gy, arcR, startAng, startAng + totalAng);
    ctx.stroke();

    // Safe green band
    ctx.strokeStyle = "#3c9a7e";
    ctx.beginPath();
    ctx.arc(gx, gy, arcR, psiToAng(safeMin), psiToAng(safeMax));
    ctx.stroke();

    // Danger red band (>100 PSI)
    ctx.strokeStyle = "#d44435";
    ctx.beginPath();
    ctx.arc(gx, gy, arcR, psiToAng(100), psiToAng(120));
    ctx.stroke();

    // Tick marks
    ctx.strokeStyle = "#4b382b";
    ctx.lineWidth = 1.5;
    for (let psi = 0; psi <= 120; psi += 20) {
      const a = psiToAng(psi);
      ctx.beginPath();
      ctx.moveTo(gx + Math.cos(a) * (arcR - 8), gy + Math.sin(a) * (arcR - 8));
      ctx.lineTo(gx + Math.cos(a) * (arcR + 4), gy + Math.sin(a) * (arcR + 4));
      ctx.stroke();
    }

    // Needle
    const nAng = psiToAng(lane.pressure + lane.needleJitter);
    ctx.strokeStyle = lane.pressure >= 100 ? "#b9382c" : "#2c2019";
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(gx - Math.cos(nAng) * 12, gy - Math.sin(nAng) * 12);
    ctx.lineTo(gx + Math.cos(nAng) * (arcR - 4), gy + Math.sin(nAng) * (arcR - 4));
    ctx.stroke();

    // Center cap
    ctx.fillStyle = "#c99d46";
    ctx.beginPath();
    ctx.arc(gx, gy, 7, 0, Math.PI * 2);
    ctx.fill();

    // Digital PSI readout
    ctx.fillStyle = lane.pressure >= 100 ? "#b9382c" : lane.inBand ? "#236b55" : "#3a2a1f";
    ctx.font = "bold 17px 'Segoe UI', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`${Math.round(lane.pressure)} PSI`, gx, gy + gaugeR * 0.56);

    // === Sealed Fresco Tray Chamber ===
    const trayX = rect.x + 20;
    const trayW = rect.w - 40;
    const trayY = gy + gaugeR + 18;
    const trayH = Math.max(54, Math.min(86, rect.y + rect.h - trayY - 82));

    roundRectPath(trayX, trayY, trayW, trayH, 10);
    ctx.fillStyle = "#19120e";
    ctx.fill();
    ctx.strokeStyle = lane.inBand ? "#4fa393" : "rgba(201,157,70,0.4)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Geometric fresco mosaic inside the sealed tray
    const pal = TRAY_PALETTES[lane.paletteIdx];
    ctx.save();
    roundRectPath(trayX + 4, trayY + 4, trayW - 8, trayH - 8, 7);
    ctx.clip();
    const cellW = (trayW - 8) / 3;
    for (let k = 0; k < 3; k++) {
      ctx.fillStyle = pal[k];
      ctx.globalAlpha = 0.25 + (lane.progress / 100) * 0.65;
      ctx.fillRect(trayX + 4 + k * cellW, trayY + 4, cellW + 1, trayH - 8);
    }
    ctx.globalAlpha = 1;
    // Progress wash bar
    const fillW = (trayW - 8) * (lane.progress / 100);
    ctx.fillStyle = "rgba(229, 195, 114, 0.28)";
    ctx.fillRect(trayX + 4, trayY + trayH - 12, fillW, 8);
    ctx.restore();

    ctx.fillStyle = "#fff6e8";
    ctx.font = "bold 12px 'Segoe UI', system-ui, sans-serif";
    ctx.textAlign = "center";
    const statusLabel = lane.stampTimer > 0
      ? "SEALED ✦"
      : lane.inBand
      ? `STERILIZING ${Math.round(lane.progress)}%`
      : p.requireSimultaneous
      ? `SYNC LOCK ${Math.round(lane.progress)}%`
      : `HOLD IN GREEN · ${Math.round(lane.progress)}%`;
    ctx.fillText(statusLabel, rect.x + rect.w / 2, trayY + trayH / 2 + 2);

    // Hull stress bar (appears above tray when stressed)
    if (lane.stress > 1) {
      const sbW = trayW;
      const sbY = trayY - 9;
      ctx.fillStyle = "rgba(255,255,255,0.12)";
      ctx.fillRect(trayX, sbY, sbW, 5);
      ctx.fillStyle = "#e04d3e";
      ctx.fillRect(trayX, sbY, sbW * (lane.stress / 100), 5);
    }

    // === Tactile Brass Valve Buttons ===
    const btnY = rect.y + rect.h - 60;
    const btnH = 44;
    const bGap = 8;
    const bW = (rect.w - 32 - bGap * 2) / 3;
    const keyLabels = LANE_KEYS[idx].labels;
    const btns = [
      { action: "heat", label: "HEAT", sub: keyLabels[0], active: lane.heatActive, color: "#c45b33", activeColor: "#e87849" },
      { action: "bleed", label: "BLEED", sub: keyLabels[1], active: lane.bleedActive, color: "#326c61", activeColor: "#4fb5a1" },
      { action: "vent", label: "VENT", sub: keyLabels[2], active: lane.ventActive, color: "#8c3b30", activeColor: "#df5846" }
    ];

    btns.forEach((b, bi) => {
      const bx = rect.x + 16 + bi * (bW + bGap);
      roundRectPath(bx, btnY + (b.active ? 2 : 0), bW, btnH - (b.active ? 2 : 0), 8);
      ctx.fillStyle = b.active ? b.activeColor : b.color;
      ctx.fill();
      ctx.strokeStyle = b.active ? "#fff0c4" : "rgba(229,195,114,0.65)";
      ctx.lineWidth = b.active ? 2.2 : 1.3;
      ctx.stroke();

      ctx.fillStyle = "#fff6e8";
      ctx.font = "bold 11px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(b.label, bx + bW / 2, btnY + 18 + (b.active ? 1 : 0));
      ctx.fillStyle = "rgba(255,246,232,0.78)";
      ctx.font = "bold 9px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText(`[${b.sub}]`, bx + bW / 2, btnY + 33 + (b.active ? 1 : 0));

      hitZones.push({
        type: "valve",
        laneIdx: idx,
        action: b.action,
        shape: "rect",
        x: bx,
        y: btnY,
        w: bW,
        h: btnH
      });
    });

    ctx.restore();
  }

  function drawRipplesAndParticles() {
    if (!sim) return;

    // Acoustic ripples
    sim.ripples.forEach((rp) => {
      const alpha = Math.max(0, (1 - rp.life) * (0.28 + rp.loudness * 0.45));
      ctx.strokeStyle = rp.loudness > 0.55
        ? `rgba(240, 120, 96, ${alpha.toFixed(3)})`
        : `rgba(140, 224, 206, ${alpha.toFixed(3)})`;
      ctx.lineWidth = rp.loudness > 0.55 ? 3 : 2;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Steam & spark particles
    sim.particles.forEach((pt) => {
      const t = pt.life / pt.maxLife;
      const alpha = Math.max(0, 1 - t);
      if (pt.type === "steam") {
        ctx.fillStyle = `rgba(239, 232, 220, ${(alpha * 0.42).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = `rgba(245, 210, 118, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  function render() {
    hitZones = [];
    ctx.save();
    if (sim && sim.shake > 0.2) {
      const sx = (Math.random() - 0.5) * sim.shake;
      const sy = (Math.random() - 0.5) * sim.shake;
      ctx.translate(sx, sy);
    }

    drawBackground();

    if (sim) {
      const layout = getLayout();
      drawSentries(layout);
      drawStations(layout);
      sim.lanes.forEach((lane, i) => drawLane(lane, layout.laneRects[i], i));
      drawRipplesAndParticles();
    }

    ctx.restore();
  }

  function frame(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    render();
    rafId = requestAnimationFrame(frame);
  }

  // Input handling (Keyboard)
  window.addEventListener("keydown", (e) => {
    if (e.code === "KeyP" && (mode === "playing" || mode === "paused")) {
      togglePause();
      return;
    }
    if (e.code === "KeyR" && (mode === "playing" || mode === "fail" || mode === "paused")) {
      startPlaying();
      return;
    }
    if (mode !== "playing") return;
    audio.unlock();
    heldKeys.add(e.code);
  });

  window.addEventListener("keyup", (e) => {
    heldKeys.delete(e.code);
  });

  window.addEventListener("blur", () => {
    heldKeys.clear();
    pointerControls.clear();
  });

  // Input handling (Pointer / Touch on Canvas)
  function getCanvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (mode !== "playing" || !sim) return;
    audio.unlock();
    const pos = getCanvasPos(e);

    for (let i = hitZones.length - 1; i >= 0; i--) {
      const hz = hitZones[i];
      if (hz.shape === "circle") {
        if (Math.hypot(pos.x - hz.x, pos.y - hz.y) <= hz.r) {
          const st = sim.stations[hz.stationIdx];
          if (st) {
            st.active = !st.active || (sim.phase.stationDecay > 0 && st.charge < 0.85);
            st.charge = st.active ? 1 : 0;
            st.pulse = 1;
            audio.playStationToggle(st.active);
            updateHud();
          }
          return;
        }
      } else if (hz.shape === "rect") {
        if (pos.x >= hz.x && pos.x <= hz.x + hz.w && pos.y >= hz.y && pos.y <= hz.y + hz.h) {
          pointerControls.set(e.pointerId, { type: "valve", laneIdx: hz.laneIdx, action: hz.action });
          audio.playClick(hz.action === "heat" ? 480 : hz.action === "bleed" ? 390 : 310);
          return;
        }
      }
    }
  });

  function clearPointer(e) {
    pointerControls.delete(e.pointerId);
  }
  canvas.addEventListener("pointerup", clearPointer);
  canvas.addEventListener("pointercancel", clearPointer);
  canvas.addEventListener("pointerleave", clearPointer);

  // Wire UI buttons
  const btnContinue = document.getElementById("btn-continue");
  if (save.lastPhase > 1) {
    btnContinue.style.display = "inline-block";
    btnContinue.textContent = `Continue Phase ${save.lastPhase}`;
    btnContinue.addEventListener("click", () => {
      audio.unlock();
      openPhaseIntro(save.lastPhase);
    });
  }

  document.getElementById("btn-play-start").addEventListener("click", () => {
    audio.unlock();
    openPhaseIntro(1);
  });
  document.getElementById("btn-open-map").addEventListener("click", openPhaseMap);
  document.getElementById("btn-phases").addEventListener("click", () => {
    if (mode === "playing") mode = "paused";
    openPhaseMap();
  });
  document.getElementById("btn-close-map").addEventListener("click", () => {
    if (sim && currentPhase) openPhaseIntro(currentPhase.id);
    else {
      hideAllOverlays();
      ovTitle.classList.remove("hidden");
    }
  });
  document.getElementById("btn-start-phase").addEventListener("click", startPlaying);
  document.getElementById("btn-intro-map").addEventListener("click", openPhaseMap);
  document.getElementById("btn-next-phase").addEventListener("click", () => {
    const nextId = currentPhase.id >= 20 ? 1 : currentPhase.id + 1;
    openPhaseIntro(nextId);
  });
  document.getElementById("btn-replay-phase").addEventListener("click", startPlaying);
  document.getElementById("btn-win-map").addEventListener("click", openPhaseMap);
  document.getElementById("btn-retry-phase").addEventListener("click", startPlaying);
  document.getElementById("btn-fail-map").addEventListener("click", openPhaseMap);
  document.getElementById("btn-restart").addEventListener("click", () => {
    if (mode === "title") return;
    startPlaying();
  });
  document.getElementById("btn-pause").addEventListener("click", togglePause);
  document.getElementById("btn-resume").addEventListener("click", togglePause);
  document.getElementById("btn-pause-restart").addEventListener("click", startPlaying);
  document.getElementById("btn-pause-map").addEventListener("click", openPhaseMap);
  document.getElementById("btn-mute").addEventListener("click", (e) => {
    const muted = audio.toggleMute();
    e.currentTarget.textContent = muted ? "SFX Off" : "SFX On";
  });

  // Boot render loop
  sim = buildSim(currentPhase);
  updateHud();
  rafId = requestAnimationFrame(frame);
})();
