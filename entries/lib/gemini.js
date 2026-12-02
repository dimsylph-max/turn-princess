// Gemini案 — entries/gemini.html から抜き出したゲーム組み込み用（デモ画面は除く）。元を直したら作り直す
// three.js r128 を先に読み込むこと
    (function () {
      'use strict';

      /* =========================================================================
       * 1. Web Audio Synthesizer (Unlocked on first tap, gentle & magical)
       * ========================================================================= */
      const SoundFX = (() => {
        let ctx = null;
        let enabled = true;

        function ensureContext() {
          if (!enabled) return null;
          if (!ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return null;
            ctx = new AudioCtx();
          }
          if (ctx.state === 'suspended') {
            ctx.resume().catch(() => {});
          }
          return ctx;
        }

        function unlock() {
          ensureContext();
        }

        function setEnabled(val) {
          enabled = !!val;
        }

        function isEnabled() {
          return enabled;
        }

        function playTone(freq, startOffset, duration, type = 'sine', gainPeak = 0.12, endFreq = null) {
          const c = ensureContext();
          if (!c) return;
          const t0 = c.currentTime + startOffset;
          const osc = c.createOscillator();
          const gain = c.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(freq, t0);
          if (endFreq !== null) {
            osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + duration);
          }
          gain.gain.setValueAtTime(0.0001, t0);
          gain.gain.linearRampToValueAtTime(gainPeak, t0 + Math.min(0.03, duration * 0.25));
          gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
          osc.connect(gain);
          gain.connect(c.destination);
          osc.start(t0);
          osc.stop(t0 + duration + 0.02);
        }

        function playMagicGather() {
          const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
          notes.forEach((n, i) => playTone(n, i * 0.065, 0.34, 'triangle', 0.075));
        }

        function playBlink() {
          playTone(620, 0, 0.09, 'sine', 0.08, 920);
        }

        function playWink() {
          playTone(1046.5, 0, 0.14, 'sine', 0.1, 1396.9);
          playTone(1567.98, 0.09, 0.22, 'triangle', 0.09);
        }

        function playFloatPattern(pattern) {
          if (pattern === 'A') {
            const harp = [587.33, 739.99, 880, 1174.66, 1479.98];
            harp.forEach((n, i) => playTone(n, i * 0.11, 0.48, 'sine', 0.065));
          } else if (pattern === 'B') {
            const waltz = [523.25, 659.25, 783.99, 659.25, 880, 1046.5];
            waltz.forEach((n, i) => playTone(n, i * 0.12, 0.24, 'triangle', 0.07));
          } else if (pattern === 'C') {
            // Orb zooms up
            playTone(440, 0, 0.26, 'sine', 0.08, 1280);
            // Panic scramble boings
            playTone(320, 0.34, 0.12, 'triangle', 0.09, 460);
            playTone(380, 0.48, 0.12, 'triangle', 0.09, 540);
            playTone(440, 0.62, 0.12, 'triangle', 0.09, 660);
            // Catch up!
            playTone(587.33, 0.78, 0.22, 'sine', 0.1, 987.77);
          } else if (pattern === 'D') {
            // Tickle wiggle
            playTone(760, 0.05, 0.12, 'sine', 0.05, 840);
            playTone(820, 0.22, 0.12, 'sine', 0.05, 920);
            // Sneeze pop!
            playTone(260, 0.56, 0.2, 'sawtooth', 0.06, 740);
            playTone(980, 0.62, 0.25, 'triangle', 0.09, 1320);
          }
        }

        function playFlipWhoosh() {
          const c = ensureContext();
          if (!c) return;
          const dur = 0.28;
          const bufferSize = Math.floor(c.sampleRate * dur);
          const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
          }
          const src = c.createBufferSource();
          src.buffer = buffer;
          const filter = c.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.setValueAtTime(550, c.currentTime);
          filter.frequency.exponentialRampToValueAtTime(1900, c.currentTime + dur);
          filter.Q.value = 1.6;
          const gain = c.createGain();
          gain.gain.setValueAtTime(0.08, c.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
          src.connect(filter);
          filter.connect(gain);
          gain.connect(c.destination);
          src.start();
          playTone(784, 0.06, 0.22, 'sine', 0.07, 1174.66);
        }

        function playHimeFanfare() {
          const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
          chord.forEach((n, i) => playTone(n, i * 0.055, 0.72, 'triangle', 0.09));
          playTone(2093, 0.36, 0.6, 'sine', 0.065);
        }

        function playBouzuBell() {
          // Deep resonant temple gong ("ゴーーーン") + comical pratfall bonk
          const partials = [
            { f: 164.81, g: 0.16, d: 1.45 },
            { f: 329.63, g: 0.10, d: 1.25 },
            { f: 418.0,  g: 0.06, d: 1.0 },
            { f: 659.25, g: 0.04, d: 0.85 },
            { f: 842.0,  g: 0.025, d: 0.65 }
          ];
          partials.forEach((p) => playTone(p.f, 0, p.d, 'sine', p.g));
          // Slapstick tumble bonk
          playTone(290, 0.26, 0.18, 'triangle', 0.12, 115);
          playTone(210, 0.42, 0.14, 'sine', 0.08, 330);
        }

        function playNormalChime() {
          playTone(659.25, 0, 0.28, 'triangle', 0.09);
          playTone(880.0, 0.11, 0.36, 'triangle', 0.09);
          playTone(1046.5, 0.22, 0.42, 'sine', 0.075);
        }

        return {
          unlock,
          setEnabled,
          isEnabled,
          playMagicGather,
          playBlink,
          playWink,
          playFloatPattern,
          playFlipWhoosh,
          playHimeFanfare,
          playBouzuBell,
          playNormalChime
        };
      })();

      /* =========================================================================
       * 2. Procedural 3D-Anime-Style Card Artwork (Canvas 2D -> Texture)
       * ========================================================================= */
      const TEX_W = 512;
      const TEX_H = 720;

      function roundRectPath(ctx, x, y, w, h, r) {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
      }

      function drawFourPointStar(ctx, cx, cy, outerR, innerR, color) {
        ctx.save();
        ctx.fillStyle = color;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const r = i % 2 === 0 ? outerR : innerR;
          const a = (i * Math.PI) / 4;
          const px = cx + Math.cos(a) * r;
          const py = cy + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      function drawCardFrame(ctx, bgTop, bgBot, accentColor) {
        const bgGrad = ctx.createLinearGradient(0, 0, 0, TEX_H);
        bgGrad.addColorStop(0, bgTop);
        bgGrad.addColorStop(1, bgBot);
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, TEX_W, TEX_H);

        // Soft warm vignette glow
        const rad = ctx.createRadialGradient(TEX_W * 0.5, TEX_H * 0.42, 40, TEX_W * 0.5, TEX_H * 0.45, 360);
        rad.addColorStop(0, 'rgba(255, 255, 255, 0.42)');
        rad.addColorStop(1, 'rgba(255, 220, 160, 0)');
        ctx.fillStyle = rad;
        ctx.fillRect(0, 0, TEX_W, TEX_H);

        // Outer gold border
        ctx.save();
        const goldGrad = ctx.createLinearGradient(0, 0, TEX_W, TEX_H);
        goldGrad.addColorStop(0, '#ffeaa0');
        goldGrad.addColorStop(0.5, '#e2a335');
        goldGrad.addColorStop(1, '#fff0b8');
        ctx.strokeStyle = goldGrad;
        ctx.lineWidth = 18;
        roundRectPath(ctx, 22, 22, TEX_W - 44, TEX_H - 44, 34);
        ctx.stroke();

        // Inner filigree border
        ctx.strokeStyle = accentColor || 'rgba(218, 158, 52, 0.72)';
        ctx.lineWidth = 4;
        roundRectPath(ctx, 40, 40, TEX_W - 80, TEX_H - 80, 22);
        ctx.stroke();

        // Corner medallions
        const corners = [
          [60, 60], [TEX_W - 60, 60], [60, TEX_H - 60], [TEX_W - 60, TEX_H - 60]
        ];
        corners.forEach(([cx, cy]) => {
          ctx.fillStyle = '#f5c35b';
          ctx.beginPath();
          ctx.arc(cx, cy, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fff9df';
          ctx.beginPath();
          ctx.arc(cx - 2, cy - 2, 4, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
      }

      function drawBottomRibbon(ctx, text, bg1, bg2, textColor) {
        ctx.save();
        const y = TEX_H - 118;
        const grad = ctx.createLinearGradient(110, y, TEX_W - 110, y + 60);
        grad.addColorStop(0, bg1);
        grad.addColorStop(1, bg2);
        ctx.fillStyle = grad;
        ctx.shadowColor = 'rgba(80, 40, 10, 0.25)';
        ctx.shadowBlur = 12;
        ctx.shadowOffsetY = 5;
        roundRectPath(ctx, 116, y, TEX_W - 232, 62, 31);
        ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.strokeStyle = '#fff5d1';
        ctx.lineWidth = 4;
        ctx.stroke();

        ctx.fillStyle = textColor;
        ctx.font = '800 34px "Hiragino Maru Gothic ProN", "Yu Gothic", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, TEX_W / 2, y + 32);
        ctx.restore();
      }

      function drawGlossyEye(ctx, cx, cy, rx, ry, irisColor, lookX = 0, lookY = 0) {
        ctx.save();
        // White sclera
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();

        // Rich iris gradient
        const ix = cx + lookX;
        const iy = cy + lookY;
        const irisGrad = ctx.createRadialGradient(ix, iy - ry * 0.15, 2, ix, iy, rx * 0.85);
        irisGrad.addColorStop(0, '#2d1610');
        irisGrad.addColorStop(0.55, irisColor);
        irisGrad.addColorStop(1, '#3b1e16');
        ctx.fillStyle = irisGrad;
        ctx.beginPath();
        ctx.ellipse(ix, iy, rx * 0.78, ry * 0.82, 0, 0, Math.PI * 2);
        ctx.fill();

        // Warm lower iris crescent
        ctx.fillStyle = 'rgba(255, 214, 150, 0.35)';
        ctx.beginPath();
        ctx.ellipse(ix, iy + ry * 0.28, rx * 0.42, ry * 0.22, 0, 0, Math.PI * 2);
        ctx.fill();

        // Big anime highlight + tiny secondary highlight
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(ix - rx * 0.25, iy - ry * 0.28, rx * 0.28, ry * 0.24, -0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(ix + rx * 0.22, iy + ry * 0.18, rx * 0.12, 0, Math.PI * 2);
        ctx.fill();

        // Soft upper lash line
        ctx.strokeStyle = '#3b2119';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(cx, cy + 2, rx * 1.02, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();
        ctx.restore();
      }

      /* --- Back Face Renderer (Dynamic Castle-Servant Character!) --- */
      function renderCardBack(canvas, state) {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, TEX_W, TEX_H);

        // Cream & gold royal card back
        drawCardFrame(ctx, '#fffcf2', '#f3e0bc', 'rgba(209, 152, 52, 0.65)');

        // Subtle diamond lattice pattern
        ctx.save();
        ctx.strokeStyle = 'rgba(218, 166, 72, 0.16)';
        ctx.lineWidth = 2;
        for (let y = 70; y < TEX_H - 70; y += 44) {
          for (let x = 70; x < TEX_W - 70; x += 44) {
            ctx.beginPath();
            ctx.moveTo(x, y - 14);
            ctx.lineTo(x + 14, y);
            ctx.lineTo(x, y + 14);
            ctx.lineTo(x - 14, y);
            ctx.closePath();
            ctx.stroke();
          }
        }
        ctx.restore();

        const faceAlpha = state.faceAlpha || 0;

        // Dormant golden crest (fades out as face awakens)
        if (faceAlpha < 0.99) {
          ctx.save();
          ctx.globalAlpha = 1 - faceAlpha * 0.82;
          const cx = TEX_W / 2;
          const cy = TEX_H / 2;
          const medalGrad = ctx.createRadialGradient(cx - 18, cy - 22, 10, cx, cy, 118);
          medalGrad.addColorStop(0, '#fff4be');
          medalGrad.addColorStop(0.55, '#e8ae42');
          medalGrad.addColorStop(1, '#b8761c');
          ctx.fillStyle = medalGrad;
          ctx.beginPath();
          ctx.arc(cx, cy, 106, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#fff7d6';
          ctx.lineWidth = 6;
          ctx.stroke();

          drawFourPointStar(ctx, cx, cy, 62, 22, '#fff9e0');
          ctx.restore();
        }

        // Awakened Face! (Polite, slightly clumsy castle servant)
        if (faceAlpha > 0.01) {
          ctx.save();
          ctx.globalAlpha = faceAlpha;

          const cx = TEX_W / 2;
          const cy = TEX_H * 0.47;
          const expr = state.expression || 'polite';
          const eyeOpen = state.eyeOpen !== undefined ? state.eyeOpen : 1;
          const lookX = state.lookX || 0;
          const lookY = state.lookY || 0;

          // Soft warm aura behind face
          const aura = ctx.createRadialGradient(cx, cy, 20, cx, cy, 185);
          aura.addColorStop(0, 'rgba(255, 244, 212, 0.95)');
          aura.addColorStop(0.75, 'rgba(255, 236, 194, 0.55)');
          aura.addColorStop(1, 'rgba(255, 236, 194, 0)');
          ctx.fillStyle = aura;
          ctx.beginPath();
          ctx.arc(cx, cy, 185, 0, Math.PI * 2);
          ctx.fill();

          // Cute rosy cheeks
          const cheekAlpha = expr === 'wink' || expr === 'sneeze_charge' ? 0.55 : 0.4;
          [-92, 92].forEach((dx) => {
            const cg = ctx.createRadialGradient(cx + dx, cy + 34, 4, cx + dx, cy + 34, 42);
            cg.addColorStop(0, `rgba(255, 132, 152, ${cheekAlpha})`);
            cg.addColorStop(1, 'rgba(255, 132, 152, 0)');
            ctx.fillStyle = cg;
            ctx.beginPath();
            ctx.arc(cx + dx, cy + 34, 42, 0, Math.PI * 2);
            ctx.fill();
          });

          // Eyes
          const eyeY = cy - 16;
          const leftEyeX = cx - 64;
          const rightEyeX = cx + 64;

          function drawClosedSmileEye(x, y, curveUp = true) {
            ctx.save();
            ctx.strokeStyle = '#4a2a1e';
            ctx.lineWidth = 8;
            ctx.lineCap = 'round';
            ctx.beginPath();
            if (curveUp) {
              ctx.arc(x, y + 10, 26, Math.PI * 1.15, Math.PI * 1.85);
            } else {
              ctx.arc(x, y - 10, 26, Math.PI * 0.15, Math.PI * 0.85);
            }
            ctx.stroke();
            ctx.restore();
          }

          if (expr === 'sneeze_charge') {
            // > < tight squint!
            ctx.save();
            ctx.strokeStyle = '#4a2a1e';
            ctx.lineWidth = 8;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.beginPath();
            ctx.moveTo(leftEyeX - 22, eyeY - 16);
            ctx.lineTo(leftEyeX + 16, eyeY);
            ctx.lineTo(leftEyeX - 22, eyeY + 16);
            ctx.moveTo(rightEyeX + 22, eyeY - 16);
            ctx.lineTo(rightEyeX - 16, eyeY);
            ctx.lineTo(rightEyeX + 22, eyeY + 16);
            ctx.stroke();
            ctx.restore();
          } else if (expr === 'wink') {
            // Secret Hime wink! Left eye cheeky curved wink, right eye sparkling
            drawClosedSmileEye(leftEyeX, eyeY, true);
            drawGlossyEye(ctx, rightEyeX, eyeY, 27, 31, '#7a4528', 2, -2);
            // Sparkle star beside winking eye
            drawFourPointStar(ctx, leftEyeX - 46, eyeY - 26, 20, 7, '#ff85b3');
            drawFourPointStar(ctx, leftEyeX - 24, eyeY - 46, 11, 4, '#ffd257');
          } else if (expr === 'panic') {
            // Wide startled eyes looking UP at the escaping magic orb!
            [leftEyeX, rightEyeX].forEach((ex) => {
              ctx.save();
              ctx.fillStyle = '#ffffff';
              ctx.strokeStyle = '#4a2a1e';
              ctx.lineWidth = 6;
              ctx.beginPath();
              ctx.arc(ex, eyeY, 30, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
              ctx.fillStyle = '#3b2016';
              ctx.beginPath();
              ctx.arc(ex + lookX, eyeY - 10 + lookY, 10, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = '#ffffff';
              ctx.beginPath();
              ctx.arc(ex + lookX - 3, eyeY - 14 + lookY, 4, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            });
            // Cartoon blue sweatdrop
            ctx.save();
            const sx = rightEyeX + 54;
            const sy = eyeY - 34;
            const sg = ctx.createLinearGradient(sx, sy - 18, sx, sy + 22);
            sg.addColorStop(0, '#d8f4ff');
            sg.addColorStop(1, '#58b8ff');
            ctx.fillStyle = sg;
            ctx.beginPath();
            ctx.moveTo(sx, sy - 20);
            ctx.quadraticCurveTo(sx + 18, sy + 8, sx, sy + 20);
            ctx.quadraticCurveTo(sx - 18, sy + 8, sx, sy - 20);
            ctx.fill();
            ctx.restore();
          } else if (expr === 'happy') {
            drawClosedSmileEye(leftEyeX, eyeY, true);
            drawClosedSmileEye(rightEyeX, eyeY, true);
          } else {
            // Normal blinking / awake eyes
            if (eyeOpen < 0.18) {
              drawClosedSmileEye(leftEyeX, eyeY, false);
              drawClosedSmileEye(rightEyeX, eyeY, false);
            } else {
              const ry = Math.max(6, 31 * eyeOpen);
              drawGlossyEye(ctx, leftEyeX, eyeY, 26, ry, '#7c472b', lookX, lookY);
              drawGlossyEye(ctx, rightEyeX, eyeY, 26, ry, '#7c472b', lookX, lookY);
            }
          }

          // Expressive eyebrows
          ctx.save();
          ctx.strokeStyle = '#704328';
          ctx.lineWidth = 6;
          ctx.lineCap = 'round';
          if (expr === 'panic') {
            ctx.beginPath();
            ctx.moveTo(leftEyeX - 24, eyeY - 40);
            ctx.lineTo(leftEyeX + 16, eyeY - 52);
            ctx.moveTo(rightEyeX + 24, eyeY - 40);
            ctx.lineTo(rightEyeX - 16, eyeY - 52);
            ctx.stroke();
          } else if (expr === 'sneeze_charge') {
            ctx.beginPath();
            ctx.moveTo(leftEyeX - 20, eyeY - 36);
            ctx.lineTo(leftEyeX + 14, eyeY - 26);
            ctx.moveTo(rightEyeX + 20, eyeY - 36);
            ctx.lineTo(rightEyeX - 14, eyeY - 26);
            ctx.stroke();
          } else {
            ctx.beginPath();
            ctx.arc(leftEyeX, eyeY - 32, 22, Math.PI * 1.2, Math.PI * 1.8);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(rightEyeX, eyeY - 32, 22, Math.PI * 1.2, Math.PI * 1.8);
            ctx.stroke();
          }
          ctx.restore();

          // Mouth
          ctx.save();
          ctx.strokeStyle = '#5c2c24';
          ctx.lineWidth = 6;
          ctx.lineCap = 'round';
          const my = cy + 44;
          if (expr === 'panic') {
            ctx.fillStyle = '#e8767e';
            ctx.beginPath();
            ctx.ellipse(cx, my + 8, 22, 16, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          } else if (expr === 'sneeze_pop') {
            ctx.fillStyle = '#f0828b';
            ctx.beginPath();
            ctx.arc(cx, my + 6, 18, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          } else if (expr === 'sneeze_charge') {
            ctx.beginPath();
            ctx.moveTo(cx - 18, my + 6);
            ctx.quadraticCurveTo(cx - 9, my - 4, cx, my + 6);
            ctx.quadraticCurveTo(cx + 9, my + 16, cx + 18, my + 6);
            ctx.stroke();
          } else if (expr === 'wink') {
            ctx.beginPath();
            ctx.arc(cx + 2, my - 4, 20, Math.PI * 0.12, Math.PI * 0.88);
            ctx.stroke();
          } else {
            // Polite gentle castle-servant smile
            ctx.beginPath();
            ctx.arc(cx, my - 6, 18, Math.PI * 0.16, Math.PI * 0.84);
            ctx.stroke();
          }
          ctx.restore();

          // Polite Castle-Servant Bowtie at bottom of face!
          ctx.save();
          const by = cy + 122;
          const bowGrad = ctx.createLinearGradient(cx - 42, by - 18, cx + 42, by + 18);
          bowGrad.addColorStop(0, '#d94d6b');
          bowGrad.addColorStop(0.5, '#ff738f');
          bowGrad.addColorStop(1, '#c43a59');
          ctx.fillStyle = bowGrad;
          ctx.strokeStyle = '#ffe59c';
          ctx.lineWidth = 3.5;

          // Left wing
          ctx.beginPath();
          ctx.moveTo(cx, by);
          ctx.quadraticCurveTo(cx - 34, by - 26, cx - 44, by - 12);
          ctx.quadraticCurveTo(cx - 50, by, cx - 44, by + 12);
          ctx.quadraticCurveTo(cx - 34, by + 26, cx, by);
          ctx.fill();
          ctx.stroke();

          // Right wing
          ctx.beginPath();
          ctx.moveTo(cx, by);
          ctx.quadraticCurveTo(cx + 34, by - 26, cx + 44, by - 12);
          ctx.quadraticCurveTo(cx + 50, by, cx + 44, by + 12);
          ctx.quadraticCurveTo(cx + 34, by + 26, cx, by);
          ctx.fill();
          ctx.stroke();

          // Center gold knot
          ctx.fillStyle = '#ffd66b';
          ctx.beginPath();
          ctx.arc(cx, by, 11, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#fff5cf';
          ctx.lineWidth = 2.5;
          ctx.stroke();
          ctx.restore();

          ctx.restore();
        }
      }

      /* --- Front Face 1: 姫 (Hime / Princess Jackpot) --- */
      function createHimeTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = TEX_W;
        canvas.height = TEX_H;
        const ctx = canvas.getContext('2d');

        drawCardFrame(ctx, '#fff0f7', '#ffe2b8', '#f0a642');

        const cx = TEX_W / 2;

        // Radiant sunburst behind Hime
        ctx.save();
        ctx.translate(cx, 310);
        for (let i = 0; i < 12; i++) {
          ctx.rotate(Math.PI / 6);
          ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 224, 130, 0.34)' : 'rgba(255, 175, 208, 0.22)';
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(-26, -240);
          ctx.lineTo(26, -240);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();

        // Back hair (rich warm dark-chocolate plush volume)
        ctx.save();
        const hairGrad = ctx.createRadialGradient(cx - 30, 260, 20, cx, 320, 175);
        hairGrad.addColorStop(0, '#5a3a4c');
        hairGrad.addColorStop(1, '#2b1926');
        ctx.fillStyle = hairGrad;
        ctx.beginPath();
        ctx.ellipse(cx, 330, 148, 155, 0, 0, Math.PI * 2);
        ctx.fill();
        // Cute side hair buns
        ctx.beginPath();
        ctx.arc(cx - 122, 238, 44, 0, Math.PI * 2);
        ctx.arc(cx + 122, 238, 44, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Kimono / Princess collar & shoulders
        ctx.save();
        const robeGrad = ctx.createLinearGradient(cx - 120, 420, cx + 120, 580);
        robeGrad.addColorStop(0, '#ff8eb8');
        robeGrad.addColorStop(0.5, '#ff689b');
        robeGrad.addColorStop(1, '#e84c82');
        ctx.fillStyle = robeGrad;
        ctx.beginPath();
        ctx.ellipse(cx, 540, 142, 115, 0, Math.PI, Math.PI * 2);
        ctx.fill();

        // Layered white & gold collar
        ctx.strokeStyle = '#fff9e8';
        ctx.lineWidth = 18;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx - 56, 444);
        ctx.lineTo(cx, 504);
        ctx.lineTo(cx + 56, 444);
        ctx.stroke();

        ctx.strokeStyle = '#ffd56b';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(cx - 52, 448);
        ctx.lineTo(cx, 502);
        ctx.lineTo(cx + 52, 448);
        ctx.stroke();
        ctx.restore();

        // Plump 3D-shaded face
        ctx.save();
        const faceGrad = ctx.createRadialGradient(cx - 28, 300, 15, cx, 340, 130);
        faceGrad.addColorStop(0, '#fff4ea');
        faceGrad.addColorStop(0.75, '#ffe0cc');
        faceGrad.addColorStop(1, '#f2bfa4');
        ctx.fillStyle = faceGrad;
        ctx.beginPath();
        ctx.ellipse(cx, 345, 114, 108, 0, 0, Math.PI * 2);
        ctx.fill();

        // Soft front bangs
        ctx.fillStyle = '#3b2333';
        ctx.beginPath();
        ctx.moveTo(cx - 116, 326);
        ctx.quadraticCurveTo(cx - 108, 224, cx, 224);
        ctx.quadraticCurveTo(cx + 108, 224, cx + 116, 326);
        ctx.quadraticCurveTo(cx + 72, 266, cx + 36, 294);
        ctx.quadraticCurveTo(cx, 258, cx - 36, 294);
        ctx.quadraticCurveTo(cx - 72, 266, cx - 116, 326);
        ctx.fill();

        // Glossy hair highlight arc
        ctx.strokeStyle = 'rgba(255, 220, 240, 0.35)';
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(cx, 298, 86, Math.PI * 1.25, Math.PI * 1.75);
        ctx.stroke();

        // Rosy cheeks
        [-64, 64].forEach((dx) => {
          const cg = ctx.createRadialGradient(cx + dx, 376, 4, cx + dx, 376, 30);
          cg.addColorStop(0, 'rgba(255, 116, 152, 0.55)');
          cg.addColorStop(1, 'rgba(255, 116, 152, 0)');
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.arc(cx + dx, 376, 30, 0, Math.PI * 2);
          ctx.fill();
        });

        // Big sparkling princess eyes
        drawGlossyEye(ctx, cx - 44, 346, 22, 26, '#823b5e');
        drawGlossyEye(ctx, cx + 44, 346, 22, 26, '#823b5e');

        // Happy open smile
        ctx.fillStyle = '#ff7b96';
        ctx.beginPath();
        ctx.arc(cx, 386, 17, 0, Math.PI);
        ctx.fill();
        ctx.strokeStyle = '#6e2a3c';
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.restore();

        // Golden Crown!
        ctx.save();
        const crGrad = ctx.createLinearGradient(cx - 70, 145, cx + 70, 232);
        crGrad.addColorStop(0, '#fff2a8');
        crGrad.addColorStop(0.5, '#f7ba36');
        crGrad.addColorStop(1, '#d88b16');
        ctx.fillStyle = crGrad;
        ctx.strokeStyle = '#fff7d4';
        ctx.lineWidth = 5;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(cx - 66, 232);
        ctx.lineTo(cx - 78, 164);
        ctx.lineTo(cx - 32, 192);
        ctx.lineTo(cx, 142);
        ctx.lineTo(cx + 32, 192);
        ctx.lineTo(cx + 78, 164);
        ctx.lineTo(cx + 66, 232);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Crown gems
        const gems = [
          { x: cx, y: 204, r: 12, c: '#ff4f8b' },
          { x: cx - 38, y: 210, r: 9, c: '#4cd6e8' },
          { x: cx + 38, y: 210, r: 9, c: '#4cd6e8' }
        ];
        gems.forEach((g) => {
          ctx.fillStyle = g.c;
          ctx.beginPath();
          ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(g.x - 3, g.y - 3, g.r * 0.35, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();

        // Floating sparkles around Hime
        drawFourPointStar(ctx, 102, 152, 22, 8, '#ffd452');
        drawFourPointStar(ctx, 412, 168, 24, 9, '#ff85b3');
        drawFourPointStar(ctx, 96, 442, 16, 6, '#ff85b3');
        drawFourPointStar(ctx, 420, 422, 18, 6, '#ffd452');

        drawBottomRibbon(ctx, 'ひめ', '#ff82b2', '#ffb86c', '#ffffff');

        const tex = new THREE.CanvasTexture(canvas);
        tex.encoding = THREE.sRGBEncoding;
        tex.anisotropy = 4;
        return tex;
      }

      /* --- Front Face 2: 坊主 (Bouzu / Round Funny Monk) --- */
      function createBouzuTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = TEX_W;
        canvas.height = TEX_H;
        const ctx = canvas.getContext('2d');

        drawCardFrame(ctx, '#eef1ff', '#d4d9f5', '#8791c9');

        const cx = TEX_W / 2;

        // Soft cloud rings behind
        ctx.save();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.beginPath();
        ctx.arc(cx, 326, 168, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Monk robe (warm saffron/purple-grey traditional robe)
        ctx.save();
        const robeGrad = ctx.createLinearGradient(cx - 130, 420, cx + 130, 580);
        robeGrad.addColorStop(0, '#8d75b5');
        robeGrad.addColorStop(1, '#584480');
        ctx.fillStyle = robeGrad;
        ctx.beginPath();
        ctx.ellipse(cx, 540, 148, 118, 0, Math.PI, Math.PI * 2);
        ctx.fill();

        // White inner collar
        ctx.strokeStyle = '#fff9f0';
        ctx.lineWidth = 18;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx - 58, 444);
        ctx.lineTo(cx, 502);
        ctx.lineTo(cx + 58, 444);
        ctx.stroke();

        // Chunky wooden prayer beads necklace (数珠)
        for (let i = -4; i <= 4; i++) {
          const angle = Math.PI * 0.5 + i * 0.22;
          const bx = cx + Math.cos(angle) * 76;
          const by = 432 + Math.sin(angle) * 66;
          const bg = ctx.createRadialGradient(bx - 4, by - 4, 2, bx, by, 14);
          bg.addColorStop(0, '#f5c77e');
          bg.addColorStop(1, '#9c5d27');
          ctx.fillStyle = bg;
          ctx.beginPath();
          ctx.arc(bx, by, 13, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // Cute big round ears
        ctx.save();
        ctx.fillStyle = '#f8cdb2';
        ctx.beginPath();
        ctx.ellipse(cx - 122, 344, 24, 34, -0.15, 0, Math.PI * 2);
        ctx.ellipse(cx + 122, 344, 24, 34, 0.15, 0, Math.PI * 2);
        ctx.fill();

        // Super round plump bald head!
        const headGrad = ctx.createRadialGradient(cx - 38, 248, 18, cx, 326, 145);
        headGrad.addColorStop(0, '#fff7ef');
        headGrad.addColorStop(0.55, '#ffe0c6');
        headGrad.addColorStop(1, '#e8b392');
        ctx.fillStyle = headGrad;
        ctx.beginPath();
        ctx.arc(cx, 322, 128, 0, Math.PI * 2);
        ctx.fill();

        // Hilarious bright bald-head shine!
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.beginPath();
        ctx.ellipse(cx - 42, 236, 30, 16, -0.5, 0, Math.PI * 2);
        ctx.fill();
        drawFourPointStar(ctx, cx - 54, 224, 22, 7, '#fffbe0');

        // Thick cute round eyebrows (slightly tilted sheepishly)
        ctx.strokeStyle = '#5c4438';
        ctx.lineWidth = 11;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx - 72, 314);
        ctx.quadraticCurveTo(cx - 46, 294, cx - 22, 308);
        ctx.moveTo(cx + 22, 308);
        ctx.quadraticCurveTo(cx + 46, 294, cx + 72, 314);
        ctx.stroke();

        // Funny round startled/goofy eyes
        drawGlossyEye(ctx, cx - 46, 344, 20, 22, '#4a352a', 0, 2);
        drawGlossyEye(ctx, cx + 46, 344, 20, 22, '#4a352a', 0, 2);

        // Rosy cheeks
        [-76, 76].forEach((dx) => {
          const cg = ctx.createRadialGradient(cx + dx, 376, 4, cx + dx, 376, 28);
          cg.addColorStop(0, 'rgba(255, 138, 138, 0.52)');
          cg.addColorStop(1, 'rgba(255, 138, 138, 0)');
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.arc(cx + dx, 376, 28, 0, Math.PI * 2);
          ctx.fill();
        });

        // Cute round "hooo!" surprised mouth
        ctx.fillStyle = '#e87e7e';
        ctx.strokeStyle = '#5c2c24';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.ellipse(cx, 392, 16, 20, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Little sweatdrop
        const sx = cx + 106;
        const sy = 266;
        ctx.fillStyle = '#75c8ff';
        ctx.beginPath();
        ctx.moveTo(sx, sy - 18);
        ctx.quadraticCurveTo(sx + 16, sy + 8, sx, sy + 18);
        ctx.quadraticCurveTo(sx - 16, sy + 8, sx, sy - 18);
        ctx.fill();
        ctx.restore();

        drawBottomRibbon(ctx, 'ぼうず', '#7d88c4', '#58629c', '#ffffff');

        const tex = new THREE.CanvasTexture(canvas);
        tex.encoding = THREE.sRGBEncoding;
        tex.anisotropy = 4;
        return tex;
      }

      /* --- Front Face 3: ふつう (4 adorable Normal varieties!) --- */
      function createNormalTextures() {
        const varieties = [];

        // 1. うさぎ (Fluffy Bunny)
        {
          const canvas = document.createElement('canvas');
          canvas.width = TEX_W;
          canvas.height = TEX_H;
          const ctx = canvas.getContext('2d');
          drawCardFrame(ctx, '#f2fff8', '#d4f5e4', '#6ec49b');
          const cx = TEX_W / 2;

          // Long plush ears
          [-46, 46].forEach((dx, idx) => {
            ctx.save();
            ctx.translate(cx + dx, 224);
            ctx.rotate(idx === 0 ? -0.16 : 0.16);
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.ellipse(0, 0, 32, 86, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ffc2d4';
            ctx.beginPath();
            ctx.ellipse(0, 8, 17, 56, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          });

          // Plump body & head
          const bGrad = ctx.createRadialGradient(cx - 30, 310, 20, cx, 360, 145);
          bGrad.addColorStop(0, '#ffffff');
          bGrad.addColorStop(0.75, '#fff6f0');
          bGrad.addColorStop(1, '#e8dcd4');
          ctx.fillStyle = bGrad;
          ctx.beginPath();
          ctx.ellipse(cx, 376, 126, 114, 0, 0, Math.PI * 2);
          ctx.fill();

          drawGlossyEye(ctx, cx - 44, 360, 18, 21, '#5e3a32');
          drawGlossyEye(ctx, cx + 44, 360, 18, 21, '#5e3a32');

          // Pink cheeks
          [-76, 76].forEach((dx) => {
            ctx.fillStyle = 'rgba(255, 142, 170, 0.45)';
            ctx.beginPath();
            ctx.arc(cx + dx, 392, 22, 0, Math.PI * 2);
            ctx.fill();
          });

          // Cute bunny nose & w-mouth
          ctx.fillStyle = '#ff8fab';
          ctx.beginPath();
          ctx.ellipse(cx, 384, 11, 8, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#6b423a';
          ctx.lineWidth = 5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(cx - 12, 398, 12, 0, Math.PI * 0.85);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(cx + 12, 398, 12, Math.PI * 0.15, Math.PI);
          ctx.stroke();

          drawBottomRibbon(ctx, 'うさぎ', '#7ed4ab', '#52b287', '#ffffff');
          const tex = new THREE.CanvasTexture(canvas);
          tex.encoding = THREE.sRGBEncoding;
          tex.anisotropy = 4;
          varieties.push({ label: 'うさぎ', texture: tex });
        }

        // 2. こねこ (Chubby Kitten)
        {
          const canvas = document.createElement('canvas');
          canvas.width = TEX_W;
          canvas.height = TEX_H;
          const ctx = canvas.getContext('2d');
          drawCardFrame(ctx, '#fff8eb', '#ffe4bd', '#e8a852');
          const cx = TEX_W / 2;

          // Cat ears
          [[-86, -0.35], [86, 0.35]].forEach(([dx, rot]) => {
            ctx.save();
            ctx.translate(cx + dx, 248);
            ctx.rotate(rot);
            ctx.fillStyle = '#ffcf87';
            ctx.beginPath();
            ctx.moveTo(0, -48);
            ctx.lineTo(44, 34);
            ctx.lineTo(-44, 34);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#ffadc0';
            ctx.beginPath();
            ctx.moveTo(0, -24);
            ctx.lineTo(24, 24);
            ctx.lineTo(-24, 24);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          });

          // Round plush cat head
          const cGrad = ctx.createRadialGradient(cx - 32, 300, 15, cx, 355, 140);
          cGrad.addColorStop(0, '#fff7e6');
          cGrad.addColorStop(0.65, '#ffd796');
          cGrad.addColorStop(1, '#e8ac5d');
          ctx.fillStyle = cGrad;
          ctx.beginPath();
          ctx.ellipse(cx, 358, 128, 114, 0, 0, Math.PI * 2);
          ctx.fill();

          // Forehead stripes
          ctx.strokeStyle = '#d48636';
          ctx.lineWidth = 9;
          ctx.lineCap = 'round';
          [-22, 0, 22].forEach((dx) => {
            ctx.beginPath();
            ctx.moveTo(cx + dx, 256);
            ctx.lineTo(cx + dx, 286);
            ctx.stroke();
          });

          drawGlossyEye(ctx, cx - 46, 350, 19, 22, '#5a3d28');
          drawGlossyEye(ctx, cx + 46, 350, 19, 22, '#5a3d28');

          // Nose & mouth
          ctx.fillStyle = '#ff859d';
          ctx.beginPath();
          ctx.moveTo(cx - 9, 374);
          ctx.lineTo(cx + 9, 374);
          ctx.lineTo(cx, 384);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#6b422a';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.arc(cx - 12, 390, 12, 0, Math.PI * 0.85);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(cx + 12, 390, 12, Math.PI * 0.15, Math.PI);
          ctx.stroke();

          // Red collar & golden bell
          ctx.strokeStyle = '#e8536a';
          ctx.lineWidth = 16;
          ctx.beginPath();
          ctx.arc(cx, 444, 72, Math.PI * 0.22, Math.PI * 0.78);
          ctx.stroke();
          ctx.fillStyle = '#ffd859';
          ctx.beginPath();
          ctx.arc(cx, 502, 18, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#b57b16';
          ctx.lineWidth = 3;
          ctx.stroke();

          drawBottomRibbon(ctx, 'こねこ', '#f5ab52', '#de882d', '#ffffff');
          const tex = new THREE.CanvasTexture(canvas);
          tex.encoding = THREE.sRGBEncoding;
          tex.anisotropy = 4;
          varieties.push({ label: 'こねこ', texture: tex });
        }

        // 3. さくら (Smiling Sakura Flower)
        {
          const canvas = document.createElement('canvas');
          canvas.width = TEX_W;
          canvas.height = TEX_H;
          const ctx = canvas.getContext('2d');
          drawCardFrame(ctx, '#fff2f8', '#ffd9ea', '#f08db5');
          const cx = TEX_W / 2;
          const cy = 338;

          // 5 plump glossy sakura petals
          for (let i = 0; i < 5; i++) {
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate((i * Math.PI * 2) / 5 - Math.PI / 2);
            const pGrad = ctx.createRadialGradient(0, -76, 10, 0, -76, 78);
            pGrad.addColorStop(0, '#fff7fb');
            pGrad.addColorStop(0.55, '#ffb3d1');
            pGrad.addColorStop(1, '#f07ba9');
            ctx.fillStyle = pGrad;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.bezierCurveTo(-68, -42, -56, -138, -14, -148);
            ctx.lineTo(0, -124);
            ctx.lineTo(14, -148);
            ctx.bezierCurveTo(56, -138, 68, -42, 0, 0);
            ctx.fill();
            ctx.restore();
          }

          // Plump golden center with cute face
          const centerGrad = ctx.createRadialGradient(cx - 16, cy - 16, 6, cx, cy, 66);
          centerGrad.addColorStop(0, '#fff7c7');
          centerGrad.addColorStop(1, '#ffc44d');
          ctx.fillStyle = centerGrad;
          ctx.beginPath();
          ctx.arc(cx, cy, 64, 0, Math.PI * 2);
          ctx.fill();

          drawGlossyEye(ctx, cx - 22, cy - 6, 11, 13, '#5e3528');
          drawGlossyEye(ctx, cx + 22, cy - 6, 11, 13, '#5e3528');
          ctx.strokeStyle = '#6e3428';
          ctx.lineWidth = 4.5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(cx, cy + 12, 12, 0.15 * Math.PI, 0.85 * Math.PI);
          ctx.stroke();

          drawBottomRibbon(ctx, 'さくら', '#f58cb6', '#df6295', '#ffffff');
          const tex = new THREE.CanvasTexture(canvas);
          tex.encoding = THREE.sRGBEncoding;
          tex.anisotropy = 4;
          varieties.push({ label: 'さくら', texture: tex });
        }

        // 4. ひよこ (Plump Chick with Clover)
        {
          const canvas = document.createElement('canvas');
          canvas.width = TEX_W;
          canvas.height = TEX_H;
          const ctx = canvas.getContext('2d');
          drawCardFrame(ctx, '#fffff0', '#fff0b8', '#e6b83c');
          const cx = TEX_W / 2;

          // Little green clover sprout on head
          ctx.save();
          ctx.strokeStyle = '#5eb86c';
          ctx.lineWidth = 7;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(cx, 240);
          ctx.quadraticCurveTo(cx + 4, 206, cx, 192);
          ctx.stroke();
          ctx.fillStyle = '#73d47d';
          ctx.beginPath();
          ctx.ellipse(cx - 18, 194, 18, 12, -0.4, 0, Math.PI * 2);
          ctx.ellipse(cx + 18, 194, 18, 12, 0.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          // Round chick body
          const yGrad = ctx.createRadialGradient(cx - 34, 306, 18, cx, 362, 145);
          yGrad.addColorStop(0, '#fff9bd');
          yGrad.addColorStop(0.65, '#ffe052');
          yGrad.addColorStop(1, '#f0b624');
          ctx.fillStyle = yGrad;
          ctx.beginPath();
          ctx.ellipse(cx, 366, 126, 120, 0, 0, Math.PI * 2);
          ctx.fill();

          // Cute stubby wings
          ctx.fillStyle = '#f7c934';
          ctx.beginPath();
          ctx.ellipse(cx - 124, 376, 26, 40, 0.4, 0, Math.PI * 2);
          ctx.ellipse(cx + 124, 376, 26, 40, -0.4, 0, Math.PI * 2);
          ctx.fill();

          drawGlossyEye(ctx, cx - 42, 344, 17, 19, '#4a311e');
          drawGlossyEye(ctx, cx + 42, 344, 17, 19, '#4a311e');

          // Rosy cheeks
          [-74, 74].forEach((dx) => {
            ctx.fillStyle = 'rgba(255, 130, 120, 0.45)';
            ctx.beginPath();
            ctx.arc(cx + dx, 374, 22, 0, Math.PI * 2);
            ctx.fill();
          });

          // Orange beak
          ctx.fillStyle = '#ff8c38';
          ctx.beginPath();
          ctx.ellipse(cx, 372, 18, 13, 0, 0, Math.PI * 2);
          ctx.fill();

          drawBottomRibbon(ctx, 'ひよこ', '#f5c23b', '#e09d19', '#ffffff');
          const tex = new THREE.CanvasTexture(canvas);
          tex.encoding = THREE.sRGBEncoding;
          tex.anisotropy = 4;
          varieties.push({ label: 'ひよこ', texture: tex });
        }

        return varieties;
      }

      /* Soft Glow Particle Sprite Texture */
      function createGlowSpriteTexture(innerColor, outerColor) {
        const c = document.createElement('canvas');
        c.width = 128;
        c.height = 128;
        const ctx = c.getContext('2d');
        const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
        g.addColorStop(0, innerColor);
        g.addColorStop(0.35, outerColor);
        g.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 128, 128);
        const tex = new THREE.CanvasTexture(c);
        tex.encoding = THREE.sRGBEncoding;
        return tex;
      }

      function createStarSpriteTexture() {
        const c = document.createElement('canvas');
        c.width = 128;
        c.height = 128;
        const ctx = c.getContext('2d');
        const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 58);
        g.addColorStop(0, 'rgba(255, 255, 255, 1)');
        g.addColorStop(0.5, 'rgba(255, 232, 148, 0.65)');
        g.addColorStop(1, 'rgba(255, 210, 100, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 128, 128);
        drawFourPointStar(ctx, 64, 64, 52, 16, '#ffffff');
        const tex = new THREE.CanvasTexture(c);
        tex.encoding = THREE.sRGBEncoding;
        return tex;
      }

      /* =========================================================================
       * 3. 3D Rounded Card Mesh Builder
       * ========================================================================= */
      const CARD_W = 2.05;
      const CARD_H = 2.88;
      const CARD_R = 0.18;
      const CARD_DEPTH = 0.05;

      function createRoundedRectShape(w, h, r) {
        const s = new THREE.Shape();
        const x = -w / 2;
        const y = -h / 2;
        s.moveTo(x + r, y);
        s.lineTo(x + w - r, y);
        s.quadraticCurveTo(x + w, y, x + w, y + r);
        s.lineTo(x + w, y + h - r);
        s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        s.lineTo(x + r, y + h);
        s.quadraticCurveTo(x, y + h, x, y + h - r);
        s.lineTo(x, y + r);
        s.quadraticCurveTo(x, y, x + r, y);
        return s;
      }

      function createFacePlaneGeometry(w, h, r) {
        const shape = createRoundedRectShape(w, h, r);
        const geo = new THREE.ShapeGeometry(shape, 10);
        const pos = geo.attributes.position;
        const uvs = new Float32Array(pos.count * 2);
        for (let i = 0; i < pos.count; i++) {
          uvs[i * 2] = (pos.getX(i) + w / 2) / w;
          uvs[i * 2 + 1] = (pos.getY(i) + h / 2) / h;
        }
        geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
        return geo;
      }

      function createCardMesh(backMat, frontMat, edgeMat) {
        const group = new THREE.Group();

        // Plump bevelled 3D body
        const bodyShape = createRoundedRectShape(CARD_W - 0.04, CARD_H - 0.04, CARD_R);
        const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
          depth: CARD_DEPTH,
          bevelEnabled: true,
          bevelSegments: 3,
          steps: 1,
          bevelSize: 0.025,
          bevelThickness: 0.024
        });
        bodyGeo.center();
        const bodyMesh = new THREE.Mesh(bodyGeo, edgeMat);
        group.add(bodyMesh);

        // Face planes (Front at +Z, Back at -Z? Let's put Back facing camera at rotY=0, so Back is +Z, Front is -Z!)
        // That way when card flips 180deg around Y, Front faces camera!
        const faceGeo = createFacePlaneGeometry(CARD_W - 0.03, CARD_H - 0.03, CARD_R * 0.94);

        const backPlane = new THREE.Mesh(faceGeo, backMat);
        backPlane.position.z = CARD_DEPTH * 0.5 + 0.026;
        group.add(backPlane);

        const frontPlane = new THREE.Mesh(faceGeo, frontMat);
        frontPlane.position.z = -(CARD_DEPTH * 0.5 + 0.026);
        frontPlane.rotation.y = Math.PI;
        group.add(frontPlane);

        return { group, backPlane, frontPlane };
      }

      /* =========================================================================
       * 4. Easing Helpers
       * ========================================================================= */
      const Ease = {
        outCubic: (t) => 1 - Math.pow(1 - t, 3),
        inOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
        outBack: (t) => {
          const c1 = 1.70158;
          const c3 = c1 + 1;
          return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
        },
        outElastic: (t) => {
          if (t === 0 || t === 1) return t;
          return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1;
        },
        clamp01: (t) => Math.max(0, Math.min(1, t))
      };

      /* =========================================================================
       * 5. CardFlipEngine (Per-Container Instance, Zero Memory Leaks)
       * ========================================================================= */
      const instances = new WeakMap();

      class CardFlipEngine {
        constructor(container) {
          this.container = container;
          this.disposed = false;
          this.state = 'idle'; // 'idle' | 'playing' | 'revealed'
          this.playToken = 0;
          this.activeResolve = null;
          this.lastResultMeta = null;

          // Shared textures for this container
          this.himeTex = createHimeTexture();
          this.bouzuTex = createBouzuTexture();
          this.normalVarieties = createNormalTextures();
          this.normalIndex = 0;

          // Dynamic canvas for animated top-card back face
          this.backCanvas = document.createElement('canvas');
          this.backCanvas.width = TEX_W;
          this.backCanvas.height = TEX_H;
          this.backFaceState = { faceAlpha: 0, expression: 'polite', eyeOpen: 0, lookX: 0, lookY: 0 };
          renderCardBack(this.backCanvas, this.backFaceState);
          this.backTex = new THREE.CanvasTexture(this.backCanvas);
          this.backTex.encoding = THREE.sRGBEncoding;
          this.backTex.anisotropy = 4;

          // Static dormant back texture for lower deck cards
          this.staticBackCanvas = document.createElement('canvas');
          this.staticBackCanvas.width = TEX_W;
          this.staticBackCanvas.height = TEX_H;
          renderCardBack(this.staticBackCanvas, { faceAlpha: 0 });
          this.staticBackTex = new THREE.CanvasTexture(this.staticBackCanvas);
          this.staticBackTex.encoding = THREE.sRGBEncoding;

          this.initScene();
          this.setupResize();
          this.reset();
          this.startLoop();
        }

        initScene() {
          const w = Math.max(100, this.container.clientWidth || 360);
          const h = Math.max(100, this.container.clientHeight || 500);

          this.scene = new THREE.Scene();
          this.camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 100);
          this.camera.position.set(0, 1.35, 9.2);
          this.camera.lookAt(0, 0.2, 0);

          this.renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance'
          });
          this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
          this.renderer.setSize(w, h, false);
          this.renderer.outputEncoding = THREE.sRGBEncoding;
          this.renderer.domElement.style.width = '100%';
          this.renderer.domElement.style.height = '100%';
          this.renderer.domElement.style.display = 'block';

          this.container.innerHTML = '';
          this.container.appendChild(this.renderer.domElement);

          // Soft 3D-anime-movie lighting (warm key + lavender fill + golden rim)
          const ambient = new THREE.HemisphereLight(0xfff4de, 0x3b1f57, 0.76);
          this.scene.add(ambient);

          const keyLight = new THREE.DirectionalLight(0xfff0cc, 0.72);
          keyLight.position.set(3.2, 5.8, 5.8);
          this.scene.add(keyLight);

          const rimLight = new THREE.PointLight(0xffbe5c, 1.15, 16);
          rimLight.position.set(-3.2, 2.8, 3.0);
          this.scene.add(rimLight);

          this.magicLight = new THREE.PointLight(0xffd770, 0.0, 10);
          this.magicLight.position.set(0, -0.5, 2.2);
          this.scene.add(this.magicLight);

          // Cozy warm pedestal table under the deck
          const tableGeo = new THREE.CylinderGeometry(2.55, 2.85, 0.24, 48);
          const tableMat = new THREE.MeshStandardMaterial({
            color: 0x3e224f,
            roughness: 0.68,
            metalness: 0.14
          });
          this.tableMesh = new THREE.Mesh(tableGeo, tableMat);
          this.tableMesh.position.set(0, -1.95, -0.2);
          this.scene.add(this.tableMesh);

          // Gold trim ring on table
          const ringGeo = new THREE.TorusGeometry(2.56, 0.045, 12, 64);
          const ringMat = new THREE.MeshStandardMaterial({
            color: 0xf4c259,
            roughness: 0.3,
            metalness: 0.55
          });
          const tableRing = new THREE.Mesh(ringGeo, ringMat);
          tableRing.rotation.x = Math.PI / 2;
          tableRing.position.set(0, -1.83, -0.2);
          this.scene.add(tableRing);

          // Soft contact shadow under deck
          const shadowTex = createGlowSpriteTexture('rgba(18, 6, 30, 0.62)', 'rgba(18, 6, 30, 0.22)');
          const shadowMat = new THREE.MeshBasicMaterial({
            map: shadowTex,
            transparent: true,
            depthWrite: false
          });
          this.deckShadow = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), shadowMat);
          this.deckShadow.rotation.x = -Math.PI / 2;
          this.deckShadow.position.set(0, -1.81, -0.2);
          this.scene.add(this.deckShadow);

          // Shared gold edge material
          const edgeMat = new THREE.MeshStandardMaterial({
            color: 0xf5c453,
            roughness: 0.26,
            metalness: 0.52
          });

          // Lower Deck Stack (6 plump cards resting neatly with slight organic jitter)
          this.deckGroup = new THREE.Group();
          this.deckGroup.position.set(0, -1.55, -0.2);
          this.scene.add(this.deckGroup);

          const staticBackMat = new THREE.MeshStandardMaterial({
            map: this.staticBackTex,
            roughness: 0.45,
            metalness: 0.05
          });

          const stackCount = 6;
          for (let i = 0; i < stackCount; i++) {
            const c = createCardMesh(staticBackMat, staticBackMat, edgeMat);
            c.group.rotation.x = -Math.PI / 2;
            c.group.position.set(
              (i % 2 === 0 ? 1 : -1) * 0.014 * i,
              i * 0.095,
              ((i * 3) % 5 - 2) * 0.01
            );
            c.group.rotation.z = ((i % 3) - 1) * 0.018;
            this.deckGroup.add(c.group);
          }

          // Top Interactive Animated Card
          this.topBackMat = new THREE.MeshStandardMaterial({
            map: this.backTex,
            roughness: 0.4,
            metalness: 0.05
          });
          this.topFrontMat = new THREE.MeshStandardMaterial({
            map: this.himeTex,
            roughness: 0.36,
            metalness: 0.06
          });
          this.topCard = createCardMesh(this.topBackMat, this.topFrontMat, edgeMat);
          this.scene.add(this.topCard.group);

          // Resting top-card transform (flat on top of the stack)
          this.restPos = new THREE.Vector3(0, -1.55 + stackCount * 0.095 + 0.02, -0.2);
          this.restRot = new THREE.Euler(-Math.PI / 2, 0, 0);

          // Magical Orb (for Pattern C comedy chase & general magic gather!)
          const orbTex = createGlowSpriteTexture('rgba(255, 255, 230, 1)', 'rgba(255, 200, 75, 0.7)');
          const orbMat = new THREE.SpriteMaterial({
            map: orbTex,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false
          });
          this.magicOrb = new THREE.Sprite(orbMat);
          this.magicOrb.scale.set(0.001, 0.001, 1);
          this.scene.add(this.magicOrb);

          // Hime Halo Glow Sprite (behind revealed Hime card)
          const haloTex = createGlowSpriteTexture('rgba(255, 240, 175, 0.9)', 'rgba(255, 145, 195, 0.45)');
          const haloMat = new THREE.SpriteMaterial({
            map: haloTex,
            transparent: true,
            opacity: 0,
            blending: THREE.AdditiveBlending,
            depthWrite: false
          });
          this.haloSprite = new THREE.Sprite(haloMat);
          this.haloSprite.position.set(0, 0.35, -0.6);
          this.haloSprite.scale.set(4.8, 4.8, 1);
          this.scene.add(this.haloSprite);

          // Bouzu Bell Shockwave Ring
          const shockGeo = new THREE.RingGeometry(0.7, 0.88, 48);
          const shockMat = new THREE.MeshBasicMaterial({
            color: 0xb9c4ff,
            transparent: true,
            opacity: 0,
            side: THREE.DoubleSide,
            depthWrite: false
          });
          this.shockRing = new THREE.Mesh(shockGeo, shockMat);
          this.shockRing.position.set(0, 0.4, -0.2);
          this.scene.add(this.shockRing);

          // Pre-allocated Particle Pool (Zero GC spikes across dozens of plays!)
          this.starTex = createStarSpriteTexture();
          this.particles = [];
          this.particleGroup = new THREE.Group();
          this.scene.add(this.particleGroup);

          const POOL_SIZE = 72;
          for (let i = 0; i < POOL_SIZE; i++) {
            const spMat = new THREE.SpriteMaterial({
              map: this.starTex,
              color: 0xffe484,
              transparent: true,
              opacity: 0,
              blending: THREE.AdditiveBlending,
              depthWrite: false
            });
            const sp = new THREE.Sprite(spMat);
            sp.visible = false;
            this.particleGroup.add(sp);
            this.particles.push({
              sprite: sp,
              active: false,
              age: 0,
              life: 1,
              vx: 0, vy: 0, vz: 0,
              gravity: 0,
              baseScale: 0.25,
              spin: 0,
              mode: 'burst',
              orbitAngle: 0,
              orbitRadius: 0
            });
          }

          // Ambient Floating Dust Motes
          const moteCount = 26;
          const motePos = new Float32Array(moteCount * 3);
          for (let i = 0; i < moteCount; i++) {
            motePos[i * 3] = (Math.random() - 0.5) * 7;
            motePos[i * 3 + 1] = (Math.random() - 0.5) * 6.5;
            motePos[i * 3 + 2] = -2.5 + Math.random() * 3.5;
          }
          const moteGeo = new THREE.BufferGeometry();
          moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
          const moteMat = new THREE.PointsMaterial({
            map: orbTex,
            size: 0.26,
            transparent: true,
            opacity: 0.45,
            blending: THREE.AdditiveBlending,
            depthWrite: false
          });
          this.ambientMotes = new THREE.Points(moteGeo, moteMat);
          this.scene.add(this.ambientMotes);
        }

        setupResize() {
          const onResize = () => {
            if (this.disposed) return;
            const w = Math.max(100, this.container.clientWidth || 360);
            const h = Math.max(100, this.container.clientHeight || 500);
            const aspect = w / h;
            this.camera.aspect = aspect;
            // Keep card comfortably framed on narrow portrait AND wider landscape containers
            const dist = aspect < 0.72 ? 9.6 / (aspect / 0.72) : 9.0;
            this.camera.position.set(0, 1.35, Math.min(12.2, Math.max(8.2, dist)));
            this.camera.lookAt(0, 0.22, 0);
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(w, h, false);
          };
          onResize();
          if (typeof ResizeObserver !== 'undefined') {
            this.resizeObserver = new ResizeObserver(onResize);
            this.resizeObserver.observe(this.container);
          } else {
            window.addEventListener('resize', onResize);
          }
        }

        updateBackFace(patch) {
          let changed = false;
          for (const k in patch) {
            if (this.backFaceState[k] !== patch[k]) {
              this.backFaceState[k] = patch[k];
              changed = true;
            }
          }
          if (changed) {
            renderCardBack(this.backCanvas, this.backFaceState);
            this.backTex.needsUpdate = true;
          }
        }

        spawnParticle(opts) {
          const p = this.particles.find((item) => !item.active);
          if (!p) return;
          p.active = true;
          p.age = 0;
          p.life = opts.life || 0.9;
          p.mode = opts.mode || 'burst';
          p.vx = opts.vx || 0;
          p.vy = opts.vy || 0;
          p.vz = opts.vz || 0;
          p.gravity = opts.gravity !== undefined ? opts.gravity : -1.5;
          p.baseScale = opts.scale || 0.28;
          p.orbitAngle = opts.orbitAngle || 0;
          p.orbitRadius = opts.orbitRadius || 1.2;
          p.sprite.position.set(opts.x || 0, opts.y || 0, opts.z || 0);
          p.sprite.material.color.setHex(opts.color || 0xffe484);
          p.sprite.material.opacity = 1;
          p.sprite.scale.set(p.baseScale, p.baseScale, 1);
          p.sprite.visible = true;
        }

        spawnBurst(x, y, z, count, colors, speed = 2.4, scale = 0.32, life = 1.0, gravity = -1.6) {
          for (let i = 0; i < count; i++) {
            const ang = Math.random() * Math.PI * 2;
            const elev = (Math.random() - 0.35) * Math.PI;
            const spd = speed * (0.45 + Math.random() * 0.85);
            this.spawnParticle({
              x: x + (Math.random() - 0.5) * 0.3,
              y: y + (Math.random() - 0.5) * 0.3,
              z: z + (Math.random() - 0.5) * 0.2,
              vx: Math.cos(ang) * Math.cos(elev) * spd,
              vy: Math.sin(elev) * spd + 0.9,
              vz: Math.sin(ang) * Math.cos(elev) * spd * 0.6,
              color: colors[i % colors.length],
              scale: scale * (0.65 + Math.random() * 0.7),
              life: life * (0.75 + Math.random() * 0.5),
              gravity
            });
          }
        }

        clearParticles() {
          for (const p of this.particles) {
            p.active = false;
            p.sprite.visible = false;
          }
        }

        reset() {
          this.playToken++;
          if (this.activeResolve) {
            const r = this.activeResolve;
            this.activeResolve = null;
            r(this.lastResultMeta);
          }
          this.state = 'idle';
          this.anim = null;
          this.clearParticles();

          this.topCard.group.position.copy(this.restPos);
          this.topCard.group.rotation.copy(this.restRot);
          this.topCard.group.scale.set(1, 1, 1);

          this.magicOrb.scale.set(0.001, 0.001, 1);
          this.haloSprite.material.opacity = 0;
          this.shockRing.material.opacity = 0;
          this.shockRing.scale.set(1, 1, 1);
          this.magicLight.intensity = 0;

          this.updateBackFace({
            faceAlpha: 0,
            expression: 'polite',
            eyeOpen: 0,
            lookX: 0,
            lookY: 0
          });
        }

        play(options = {}) {
          // Cleanly reset any previous play so repeated calls never corrupt state
          this.reset();

          const token = ++this.playToken;
          const validResults = ['hime', 'bouzu', 'normal'];
          const validPatterns = ['A', 'B', 'C', 'D'];

          const chosenResult = validResults.includes(options.result)
            ? options.result
            : validResults[Math.floor(Math.random() * validResults.length)];

          const chosenPattern = validPatterns.includes(options.pattern)
            ? options.pattern
            : validPatterns[Math.floor(Math.random() * validPatterns.length)];

          // Assign front artwork
          let displayName = 'ひめ';
          if (chosenResult === 'hime') {
            this.topFrontMat.map = this.himeTex;
            displayName = 'ひめ';
          } else if (chosenResult === 'bouzu') {
            this.topFrontMat.map = this.bouzuTex;
            displayName = 'ぼうず';
          } else {
            const v = this.normalVarieties[this.normalIndex % this.normalVarieties.length];
            this.normalIndex++;
            this.topFrontMat.map = v.texture;
            displayName = v.label;
          }
          this.topFrontMat.needsUpdate = true;

          this.lastResultMeta = {
            result: chosenResult,
            pattern: chosenPattern,
            label: displayName
          };

          this.state = 'playing';

          // Total duration ~3.35s - 3.65s (strictly within 2–4 seconds!)
          const totalDur = chosenResult === 'hime' ? 3.55 : chosenResult === 'bouzu' ? 3.5 : 3.25;

          this.anim = {
            token,
            t: 0,
            totalDur,
            result: chosenResult,
            pattern: chosenPattern,
            flags: {
              gatherSound: false,
              blinkSound: false,
              winkSound: false,
              floatSound: false,
              flipSound: false,
              flipBurst: false,
              resultSound: false,
              sneezeBurst: false
            }
          };

          return new Promise((resolve) => {
            this.activeResolve = resolve;
          });
        }

        stepAnimation(dt) {
          const a = this.anim;
          if (!a) return;

          a.t += dt;
          const t = a.t;
          const card = this.topCard.group;
          const rest = this.restPos;

          // Keyframe timestamps (seconds):
          // 0.00 - 0.42 : Magic Gather on deck
          // 0.42 - 1.02 : Face Awakens (+ Hime secret wink 0.72 - 1.02)
          // 1.02 - 2.12 : Float Up (Pattern A / B / C / D)
          // 2.12 - 2.58 : Mid-air Flip (0 -> PI)
          // 2.58 - totalDur : Reaction (Hime / Bouzu / Normal) & settle face-up

          const T_WAKE = 0.42;
          const T_FLOAT = 1.02;
          const T_FLIP = 2.12;
          const T_REACT = 2.58;

          // Target floating height at center stage
          const targetY = 0.48;
          const targetZ = 0.65;

          /* --- PHASE 1: Magic Gather (0.00 -> 0.42) --- */
          if (t < T_WAKE) {
            const p = Ease.clamp01(t / T_WAKE);
            if (!a.flags.gatherSound) {
              a.flags.gatherSound = true;
              SoundFX.playMagicGather();
            }

            // Soft anticipation squash & shimmer on deck
            const lift = Ease.outCubic(p) * 0.12;
            card.position.set(rest.x, rest.y + lift, rest.z);
            card.rotation.set(
              -Math.PI / 2 + Ease.outCubic(p) * 0.42,
              0,
              Math.sin(p * Math.PI * 3) * 0.035
            );
            const sx = 1 + Math.sin(p * Math.PI) * 0.05;
            const sy = 1 - Math.sin(p * Math.PI) * 0.04;
            card.scale.set(sx, sy, 1);

            this.magicLight.intensity = p * 1.9;
            this.magicLight.position.set(0, rest.y + 0.8, 1.4);

            // Spawn inward gathering sparkles
            if (Math.random() < 0.7) {
              const ang = Math.random() * Math.PI * 2;
              const rad = 1.8 * (1 - p * 0.45);
              this.spawnParticle({
                x: Math.cos(ang) * rad,
                y: rest.y + 0.5 + (Math.random() - 0.5) * 0.7,
                z: rest.z + Math.sin(ang) * rad * 0.6,
                vx: -Math.cos(ang) * 2.2,
                vy: 0.4,
                vz: -Math.sin(ang) * 1.3,
                color: Math.random() > 0.4 ? 0xffe484 : 0xffb3d9,
                scale: 0.24,
                life: 0.42,
                gravity: 0
              });
            }
          }

          /* --- PHASE 2: Face Awakens (0.42 -> 1.02) --- */
          else if (t < T_FLOAT) {
            const p = Ease.clamp01((t - T_WAKE) / (T_FLOAT - T_WAKE));
            if (!a.flags.blinkSound) {
              a.flags.blinkSound = true;
              SoundFX.playBlink();
            }

            // Tilt card gently toward camera so child clearly sees the face wake up!
            const rise = 0.12 + Ease.outCubic(p) * 0.55;
            const tiltX = -Math.PI / 2 + 0.42 + Ease.outCubic(p) * (Math.PI / 2 - 0.42);
            const politeNod = Math.sin(p * Math.PI) * 0.09;
            card.position.set(rest.x, rest.y + rise, rest.z + Ease.outCubic(p) * 0.35);
            card.rotation.set(tiltX + politeNod, 0, Math.sin(p * Math.PI * 2) * 0.05);
            card.scale.set(1, 1, 1);

            // Double-blink animation
            let eyeOpen = 1;
            if (p < 0.22) eyeOpen = p / 0.22;
            else if (p > 0.30 && p < 0.40) eyeOpen = 0.08;
            else if (p >= 0.40 && p < 0.50) eyeOpen = (p - 0.40) / 0.10;

            // Secret Hime Wink foreshadowing!
            const isWinking = a.result === 'hime' && p > 0.54;
            if (isWinking && !a.flags.winkSound) {
              a.flags.winkSound = true;
              SoundFX.playWink();
              this.spawnBurst(-0.35, card.position.y + 0.2, card.position.z + 0.3, 8, [0xff99cc, 0xffe27a], 1.5, 0.24, 0.55, -0.4);
            }

            this.updateBackFace({
              faceAlpha: Ease.clamp01(p * 3.5),
              expression: isWinking ? 'wink' : 'polite',
              eyeOpen,
              lookX: 0,
              lookY: 0
            });
          }

          /* --- PHASE 3: Float Up (1.02 -> 2.12) --- */
          else if (t < T_FLIP) {
            const p = Ease.clamp01((t - T_FLOAT) / (T_FLIP - T_FLOAT));
            const startY = rest.y + 0.67;
            const startZ = rest.z + 0.35;

            if (!a.flags.floatSound) {
              a.flags.floatSound = true;
              SoundFX.playFloatPattern(a.pattern);
            }

            if (a.pattern === 'A') {
              // Pattern A: Elegant straight royal float with polite bow
              const e = Ease.inOutCubic(p);
              const sway = Math.sin(p * Math.PI * 2) * 0.06;
              card.position.set(sway, startY + (targetY - startY) * e, startZ + (targetZ - startZ) * e);
              card.rotation.set(Math.sin(p * Math.PI) * 0.14, Math.sin(p * Math.PI * 2) * 0.12, -sway * 0.8);
              card.scale.set(1, 1, 1);

              this.updateBackFace({
                faceAlpha: 1,
                expression: a.result === 'hime' && p < 0.2 ? 'wink' : 'polite',
                eyeOpen: 1,
                lookX: 0,
                lookY: 0
              });

              if (Math.random() < 0.45) {
                this.spawnParticle({
                  x: card.position.x + (Math.random() - 0.5) * 1.4,
                  y: card.position.y - 1.1,
                  z: card.position.z - 0.1,
                  vx: 0, vy: -0.6, vz: 0,
                  color: 0xffe484,
                  scale: 0.22,
                  life: 0.55,
                  gravity: 0
                });
              }
            } else if (a.pattern === 'B') {
              // Pattern B: Twirling & dancing joyfully upward!
              const e = Ease.inOutCubic(p);
              const danceX = Math.sin(p * Math.PI * 3) * 0.48 * (1 - p * 0.65);
              const bounceY = Math.abs(Math.sin(p * Math.PI * 4)) * 0.22 * (1 - p * 0.5);
              card.position.set(
                danceX,
                startY + (targetY - startY) * e + bounceY,
                startZ + (targetZ - startZ) * e
              );
              // Full joyful 360-degree twirl (ends back at 0 so back face is visible right before flip!)
              card.rotation.set(
                Math.sin(p * Math.PI * 4) * 0.14,
                Ease.inOutCubic(p) * Math.PI * 2,
                Math.sin(p * Math.PI * 3) * 0.24
              );
              card.scale.set(1, 1, 1);

              this.updateBackFace({
                faceAlpha: 1,
                expression: 'happy',
                eyeOpen: 1,
                lookX: 0,
                lookY: 0
              });

              if (Math.random() < 0.65) {
                this.spawnParticle({
                  x: card.position.x + Math.cos(p * 18) * 0.9,
                  y: card.position.y + (Math.random() - 0.5) * 0.8,
                  z: card.position.z,
                  vx: (Math.random() - 0.5) * 0.8,
                  vy: 0.4,
                  vz: 0,
                  color: Math.random() > 0.5 ? 0xffb3d9 : 0xffe484,
                  scale: 0.25,
                  life: 0.6,
                  gravity: -0.2
                });
              }
            } else if (a.pattern === 'C') {
              // Pattern C: Comedy! Magic orb floats up first, card gets left behind & scrambles to catch up!
              const orbP = Ease.outCubic(Ease.clamp01(p / 0.36));
              const orbY = startY + 0.5 + (targetY + 0.65 - (startY + 0.5)) * orbP;
              const orbFade = p > 0.85 ? 1 - (p - 0.85) / 0.15 : 1;
              this.magicOrb.position.set(Math.sin(p * 10) * 0.12, orbY, targetZ + 0.25);
              this.magicOrb.scale.set(0.95 * orbFade, 0.95 * orbFade, 1);

              if (p < 0.44) {
                // Left behind! Looks up in panic & wiggles!
                const w = (p / 0.44);
                const shiverX = p > 0.16 ? Math.sin(p * 55) * 0.08 : 0;
                card.position.set(shiverX, startY - Math.sin(w * Math.PI) * 0.1, startZ);
                card.rotation.set(-0.22 * w, 0, Math.sin(p * 42) * 0.12 * (p > 0.16 ? 1 : 0));
                card.scale.set(1 + w * 0.06, 1 - w * 0.06, 1);

                this.updateBackFace({
                  faceAlpha: 1,
                  expression: p > 0.12 ? 'panic' : 'polite',
                  eyeOpen: 1,
                  lookX: 0,
                  lookY: -6
                });
              } else {
                // Frantic comedic scramble chase upward!
                const cp = Ease.clamp01((p - 0.44) / 0.56);
                const chaseE = Ease.outBack(cp);
                const zigX = Math.sin(cp * Math.PI * 5) * 0.32 * (1 - cp);
                card.position.set(
                  zigX,
                  startY + (targetY - startY) * chaseE,
                  startZ + (targetZ - startZ) * Ease.outCubic(cp)
                );
                card.rotation.set(
                  0.12 * (1 - cp),
                  0,
                  -zigX * 1.15
                );
                // Squash & stretch during rapid ascent
                const stretch = Math.sin(cp * Math.PI) * 0.14;
                card.scale.set(1 - stretch * 0.6, 1 + stretch, 1);

                this.updateBackFace({
                  faceAlpha: 1,
                  expression: cp < 0.78 ? 'panic' : 'happy',
                  eyeOpen: 1,
                  lookX: 0,
                  lookY: cp < 0.78 ? -5 : 0
                });

                if (Math.random() < 0.65) {
                  this.spawnParticle({
                    x: card.position.x + (Math.random() - 0.5) * 0.8,
                    y: card.position.y - 1.25,
                    z: card.position.z,
                    vx: (Math.random() - 0.5) * 1.2,
                    vy: -1.6,
                    vz: 0,
                    color: 0xfff0b0,
                    scale: 0.24,
                    life: 0.4,
                    gravity: -0.5
                  });
                }
              }
            } else {
              // Pattern D: Comedy! Tickled by magic sparkle -> Big Sneeze Launch!
              if (p < 0.52) {
                const charge = p / 0.52;
                // Little golden tickle sparkle hovering near card's nose
                this.magicOrb.position.set(
                  Math.sin(p * 28) * 0.22,
                  startY + 0.1 + Math.cos(p * 22) * 0.1,
                  startZ + 0.45
                );
                this.magicOrb.scale.set(0.45, 0.45, 1);

                // Inhale & tilt back ("ハッ…ハッ…")
                const tremble = Math.sin(p * 65) * 0.04 * charge;
                card.position.set(tremble, startY - charge * 0.18, startZ);
                card.rotation.set(-charge * 0.32, 0, tremble * 1.5);
                card.scale.set(1 + charge * 0.08, 1 - charge * 0.08, 1);

                this.updateBackFace({
                  faceAlpha: 1,
                  expression: 'sneeze_charge',
                  eyeOpen: 0,
                  lookX: 0,
                  lookY: 0
                });
              } else {
                // ACHOO!! Launched into the air with sparkle puff!
                this.magicOrb.scale.set(0.001, 0.001, 1);
                if (!a.flags.sneezeBurst) {
                  a.flags.sneezeBurst = true;
                  this.spawnBurst(0, startY - 0.2, startZ + 0.3, 18, [0xfff6c2, 0xffb3d9, 0x9be7ff], 2.8, 0.3, 0.75, -1.0);
                }
                const sp = Ease.clamp01((p - 0.52) / 0.48);
                const launchY = startY + (targetY - startY) * Ease.outBack(sp);
                card.position.set(
                  Math.sin(sp * Math.PI * 2) * 0.16 * (1 - sp),
                  launchY,
                  startZ + (targetZ - startZ) * Ease.outCubic(sp)
                );
                // Comical playful tumble recovery
                card.rotation.set(
                  Math.sin(sp * Math.PI) * 0.45,
                  0,
                  Math.sin(sp * Math.PI * 2) * 0.25 * (1 - sp)
                );
                const popStretch = Math.sin(sp * Math.PI) * 0.14;
                card.scale.set(1 - popStretch * 0.5, 1 + popStretch, 1);

                this.updateBackFace({
                  faceAlpha: 1,
                  expression: sp < 0.55 ? 'sneeze_pop' : 'polite',
                  eyeOpen: 1,
                  lookX: 0,
                  lookY: 0
                });
              }
            }
          }

          /* --- PHASE 4: Mid-air Flip (2.12 -> 2.58) --- */
          else if (t < T_REACT) {
            const p = Ease.clamp01((t - T_FLIP) / (T_REACT - T_FLIP));
            this.magicOrb.scale.set(0.001, 0.001, 1);

            if (!a.flags.flipSound) {
              a.flags.flipSound = true;
              SoundFX.playFlipWhoosh();
            }

            // Crisp dramatic 180-degree Y-axis flip with slight hop!
            const flipE = Ease.inOutCubic(p);
            const hopY = Math.sin(p * Math.PI) * 0.28;
            card.position.set(0, targetY + hopY, targetZ + Math.sin(p * Math.PI) * 0.35);
            card.rotation.set(
              Math.sin(p * Math.PI) * 0.12,
              flipE * Math.PI,
              Math.sin(p * Math.PI) * 0.08
            );
            const scaleBoost = 1 + Math.sin(p * Math.PI) * 0.08;
            card.scale.set(scaleBoost, scaleBoost, 1);

            // Flash of sparkles right at edge-on moment (90 degrees)
            if (p >= 0.48 && !a.flags.flipBurst) {
              a.flags.flipBurst = true;
              this.spawnBurst(0, targetY + 0.15, targetZ + 0.2, 16, [0xfff4b8, 0xffd15c, 0xffffff], 2.5, 0.28, 0.65, -0.6);
            }
          }

          /* --- PHASE 5: Result Reaction & Settle Face-Up (2.58 -> totalDur) --- */
          else {
            const p = Ease.clamp01((t - T_REACT) / (a.totalDur - T_REACT));

            if (a.result === 'hime') {
              // HIME: Big sparkly celebration!
              if (!a.flags.resultSound) {
                a.flags.resultSound = true;
                SoundFX.playHimeFanfare();
                this.spawnBurst(0, targetY + 0.1, targetZ + 0.2, 36, [0xff8ec4, 0xffe066, 0xffffff, 0x8ef5e2], 3.5, 0.38, 1.15, -1.4);
              }

              const joyBounce = Math.abs(Math.sin(p * Math.PI * 2.5)) * 0.28 * (1 - p);
              const proudScale = 1.06 + Math.sin(p * Math.PI) * 0.06 * (1 - p * 0.5);
              card.position.set(0, targetY + joyBounce, targetZ + 0.25);
              card.rotation.set(
                -0.04 * (1 - p),
                Math.PI + Math.sin(p * Math.PI * 3) * 0.16 * (1 - p),
                Math.sin(p * Math.PI * 3) * 0.08 * (1 - p)
              );
              card.scale.set(proudScale, proudScale, 1);

              // Radiant golden-pink halo behind card
              this.haloSprite.position.set(0, targetY, targetZ - 0.55);
              const haloPulse = 4.6 + Math.sin(p * Math.PI * 4) * 0.35;
              this.haloSprite.scale.set(haloPulse, haloPulse, 1);
              this.haloSprite.material.opacity = Math.min(0.88, p * 3.5) * (0.75 + 0.25 * (1 - p));
              this.magicLight.intensity = 2.4;

              if (p < 0.72 && Math.random() < 0.4) {
                this.spawnParticle({
                  x: (Math.random() - 0.5) * 3.0,
                  y: targetY + 1.4,
                  z: targetZ + 0.3,
                  vx: (Math.random() - 0.5) * 0.7,
                  vy: -1.1 - Math.random() * 0.7,
                  vz: 0,
                  color: Math.random() > 0.5 ? 0xffe270 : 0xff94c8,
                  scale: 0.28,
                  life: 0.8,
                  gravity: -0.3
                });
              }
            } else if (a.result === 'bouzu') {
              // BOUZU: Temple gong shockwave + hilarious cartoon slapstick tumble ("ずっこける")!
              if (!a.flags.resultSound) {
                a.flags.resultSound = true;
                SoundFX.playBouzuBell();
                this.spawnBurst(0, targetY + 0.5, targetZ + 0.2, 14, [0xaec4ff, 0xfff2a8, 0xd4bfff], 2.2, 0.26, 0.85, -1.8);
              }

              // Expanding gong shockwave ring
              const shockP = Ease.clamp01(p / 0.55);
              this.shockRing.position.set(0, targetY, targetZ - 0.2);
              const sr = 1 + Ease.outCubic(shockP) * 3.4;
              this.shockRing.scale.set(sr, sr, 1);
              this.shockRing.material.opacity = (1 - shockP) * 0.75;

              // Cartoon pratfall: recoil -> tilt sideways & drop -> bounce -> wobble upright!
              let bx = 0, by = targetY, rotZ = 0, rotX = 0, sx = 1, sy = 1;
              if (p < 0.34) {
                // Tumble sideways & fall ("ズコーッ！")
                const fp = Ease.outCubic(p / 0.34);
                bx = fp * 0.38;
                by = targetY - fp * 0.62;
                rotZ = -fp * 0.58;
                rotX = fp * 0.18;
                sx = 1 + fp * 0.1;
                sy = 1 - fp * 0.1;
              } else if (p < 0.62) {
                // Clumsy bounce on corner
                const bp = (p - 0.34) / 0.28;
                bx = 0.38 * (1 - bp * 0.4);
                by = targetY - 0.62 + Math.sin(bp * Math.PI) * 0.32;
                rotZ = -0.58 + Math.sin(bp * Math.PI) * 0.28;
                rotX = 0.18 * (1 - bp);
              } else {
                // Sheepish wobble back upright face-up!
                const rp = Ease.outElastic(Ease.clamp01((p - 0.62) / 0.38));
                bx = 0.228 * (1 - rp);
                by = targetY - 0.62 * (1 - rp);
                rotZ = -0.58 * (1 - rp);
              }

              card.position.set(bx, by, targetZ + 0.15);
              card.rotation.set(rotX, Math.PI, rotZ);
              card.scale.set(sx, sy, 1);
              this.magicLight.intensity = 1.1 * (1 - p * 0.5);
            } else {
              // NORMAL: Cute small happy celebration (gentle double-hop + soft petals)
              if (!a.flags.resultSound) {
                a.flags.resultSound = true;
                SoundFX.playNormalChime();
                this.spawnBurst(0, targetY + 0.1, targetZ + 0.2, 18, [0x9ef0c8, 0xffe68a, 0xffb3cf], 2.1, 0.28, 0.85, -1.2);
              }

              const hop = Math.abs(Math.sin(p * Math.PI * 2)) * 0.18 * (1 - p);
              card.position.set(0, targetY + hop, targetZ + 0.18);
              card.rotation.set(0, Math.PI, Math.sin(p * Math.PI * 2) * 0.08 * (1 - p));
              const sc = 1.03 + Math.sin(p * Math.PI) * 0.03 * (1 - p);
              card.scale.set(sc, sc, 1);
              this.magicLight.intensity = 1.5 * (1 - p * 0.4);
            }

            // Finish animation & resolve Promise cleanly while staying face-up!
            if (t >= a.totalDur) {
              const finalScale = a.result === 'hime' ? 1.06 : 1.03;
              card.position.set(0, targetY, targetZ + (a.result === 'hime' ? 0.25 : 0.18));
              card.rotation.set(0, Math.PI, 0);
              card.scale.set(finalScale, finalScale, 1);
              this.shockRing.material.opacity = 0;

              this.state = 'revealed';
              this.anim = null;
              if (this.activeResolve) {
                const resolve = this.activeResolve;
                this.activeResolve = null;
                resolve(this.lastResultMeta);
              }
            }
          }
        }

        stepParticles(dt) {
          for (const p of this.particles) {
            if (!p.active) continue;
            p.age += dt;
            if (p.age >= p.life) {
              p.active = false;
              p.sprite.visible = false;
              continue;
            }
            const ratio = p.age / p.life;
            p.vy += p.gravity * dt;
            p.sprite.position.x += p.vx * dt;
            p.sprite.position.y += p.vy * dt;
            p.sprite.position.z += p.vz * dt;
            const s = p.baseScale * (1 - ratio * 0.65) * (ratio < 0.15 ? ratio / 0.15 : 1);
            p.sprite.scale.set(s, s, 1);
            p.sprite.material.opacity = 1 - ratio * ratio;
          }
        }

        startLoop() {
          let prev = performance.now();
          const tick = (now) => {
            if (this.disposed) return;
            this.rafId = requestAnimationFrame(tick);
            const dt = Math.min(0.05, (now - prev) / 1000);
            prev = now;

            // Gentle ambient dust drift
            if (this.ambientMotes) {
              this.ambientMotes.rotation.y += dt * 0.04;
              this.ambientMotes.position.y = Math.sin(now * 0.0008) * 0.15;
            }

            if (this.state === 'playing' && this.anim) {
              this.stepAnimation(dt);
            } else if (this.state === 'idle') {
              // Subtle inviting breathing shimmer on the resting deck
              const breathe = Math.sin(now * 0.003) * 0.014;
              this.topCard.group.position.y = this.restPos.y + Math.max(0, breathe);
            } else if (this.state === 'revealed') {
              // Gentle floating idle once revealed face-up
              const hover = Math.sin(now * 0.0028) * 0.045;
              this.topCard.group.position.y = 0.48 + hover;
              this.topCard.group.rotation.y = Math.PI + Math.sin(now * 0.0018) * 0.04;
              if (this.haloSprite.material.opacity > 0.01) {
                this.haloSprite.position.y = 0.48 + hover;
                const hp = 4.6 + Math.sin(now * 0.0035) * 0.2;
                this.haloSprite.scale.set(hp, hp, 1);
              }
            }

            this.stepParticles(dt);
            this.renderer.render(this.scene, this.camera);
          };
          this.rafId = requestAnimationFrame(tick);
        }
      }

      function getEngine(container) {
        if (!container) throw new Error('CardFlip: container element is required');
        let engine = instances.get(container);
        if (!engine) {
          engine = new CardFlipEngine(container);
          instances.set(container, engine);
        }
        return engine;
      }

      /* =========================================================================
       * 6. Public Integration API (window.CardFlip)
       * ========================================================================= */
      window.CardFlip = {
        play(container, options) {
          SoundFX.unlock();
          const engine = getEngine(container);
          return engine.play(options || {});
        },
        reset(container) {
          const engine = getEngine(container);
          engine.reset();
        }
      };

    })();
