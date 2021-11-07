/**
 * Radio Telescope Benchmark - Classic Light/Dark Canvas 2D Plotter
 */

(function (window) {
  'use strict';

  const FONTS = {
    mono: '"Liberation Mono", "DejaVu Sans Mono", Consolas, "Courier New", monospace',
    serif: 'Georgia, Cambria, "Times New Roman", serif'
  };

  const THEMES = {
    light: {
      bg: '#ffffff',
      plotBg: '#ffffff',
      grid: '#e2e2e2',
      axis: '#333333',
      ink: '#111111',
      muted: '#555555',
      primary: '#003366',
      primaryBorder: '#001f3f',
      secondary: '#a61c1c',
      target: '#444444',
      bandFill: 'rgba(0, 0, 0, 0.06)',
      bandText: '#444444',
      barMuted: '#cccccc',
      barBorder: '#888888',
      labelBackdrop: 'rgba(255, 255, 255, 0.92)',
      tooltipBg: '#ffffff',
      crosshair: 'rgba(0, 0, 0, 0.35)'
    },
    dark: {
      bg: '#0a0a0a',
      plotBg: '#000000',
      grid: '#242424',
      axis: '#757575',
      ink: '#f0f0f0',
      muted: '#a0a0a0',
      primary: '#7ab3ef',
      primaryBorder: '#a8cff7',
      secondary: '#e57373',
      target: '#c2c2c2',
      bandFill: 'rgba(255, 255, 255, 0.08)',
      bandText: '#c0c0c0',
      barMuted: '#383838',
      barBorder: '#666666',
      labelBackdrop: 'rgba(0, 0, 0, 0.88)',
      tooltipBg: '#0d0d0d',
      crosshair: 'rgba(255, 255, 255, 0.4)'
    }
  };

  const SUP_DIGITS = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
  function toSup(n) {
    return String(n).split('').map(c => SUP_DIGITS[c] || c).join('');
  }

  const PLOT_I18N = {
    es: {
      locale: 'es-AR',
      emptySens: 'Parámetros insuficientes o fuera de dominio para calcular la curva.',
      emptySpectra: 'Parámetros insuficientes para calcular la respuesta en frecuencia.',
      targetPrefix: 'Objetivo:',
      sensX: 'Tiempo de integración τ (escala logarítmica)',
      sensY: 'Sensibilidad puntual ΔS (1σ)',
      bandH2O: 'H₂O 22,2 GHz',
      legSefd: 'SEFD [Jy] (eje izq.)',
      legEff: 'η_ap · η_ruze [%] (der.)',
      spectraX: 'Frecuencia de observación ν [GHz] (escala logarítmica)',
      spectraYRight: 'Eficiencia total [%]',
      modeLog: 'escala logarítmica',
      modeLin: 'escala lineal',
      compareCaption: (mode) => `Área colectora efectiva total A_eff a frecuencia nominal (${mode})`
    },
    en: {
      locale: 'en-US',
      emptySens: 'Insufficient or out-of-domain parameters to compute the curve.',
      emptySpectra: 'Insufficient parameters to compute the frequency response.',
      targetPrefix: 'Target:',
      sensX: 'Integration time τ (logarithmic scale)',
      sensY: 'Point-source sensitivity ΔS (1σ)',
      bandH2O: 'H₂O 22.2 GHz',
      legSefd: 'SEFD [Jy] (left axis)',
      legEff: 'η_ap · η_ruze [%] (right)',
      spectraX: 'Observing frequency ν [GHz] (logarithmic scale)',
      spectraYRight: 'Total efficiency [%]',
      modeLog: 'logarithmic scale',
      modeLin: 'linear scale',
      compareCaption: (mode) => `Total effective collecting area A_eff at nominal frequency (${mode})`
    }
  };

  function fmtDec(str, lang) {
    return lang === 'en' ? String(str) : String(str).replace('.', ',');
  }

  function formatFluxUJy(valUJy, lang = 'es') {
    if (!isFinite(valUJy) || valUJy <= 0) return '—';
    if (valUJy >= 1e6) return `${fmtDec((valUJy / 1e6).toPrecision(3), lang)} Jy`;
    if (valUJy >= 1e3) return `${fmtDec((valUJy / 1e3).toPrecision(3), lang)} mJy`;
    if (valUJy >= 1) return `${fmtDec(valUJy.toFixed(1), lang)} μJy`;
    return `${fmtDec(valUJy.toPrecision(3), lang)} μJy`;
  }

  function formatDecadeFlux(exp, lang = 'es') {
    const valUJy = Math.pow(10, exp);
    if (exp >= 9) return `10${toSup(exp - 6)} Jy`;
    if (exp >= 6) return `${valUJy / 1e6} Jy`;
    if (exp >= 3) return `${valUJy / 1e3} mJy`;
    if (exp >= 0) return `${valUJy} μJy`;
    return `${fmtDec(valUJy.toFixed(Math.abs(exp)), lang)} μJy`;
  }

  function formatDecadeJy(exp, lang = 'es') {
    if (exp >= 6) return `10${toSup(exp)} Jy`;
    if (exp >= 4) return `${Math.pow(10, exp - 3)} kJy`;
    if (exp >= 0) return `${Math.pow(10, exp)} Jy`;
    return `${fmtDec(Math.pow(10, exp).toFixed(Math.abs(exp)), lang)} Jy`;
  }

  function formatTimeShort(sec, lang = 'es') {
    if (sec < 1) return `${fmtDec(sec.toFixed(2), lang)} s`;
    if (sec < 60) return `${fmtDec(sec.toFixed(1), lang)} s`;
    if (sec < 3600) return `${fmtDec((sec / 60).toFixed(1), lang)} min`;
    return `${fmtDec((sec / 3600).toFixed(2), lang)} h`;
  }

  class RadiometerPlotter {
    constructor(sensCanvasId, spectraCanvasId, compareCanvasId) {
      this.sensCanvas = document.getElementById(sensCanvasId);
      this.sensCtx = this.sensCanvas ? this.sensCanvas.getContext('2d') : null;

      this.spectraCanvas = document.getElementById(spectraCanvasId);
      this.spectraCtx = this.spectraCanvas ? this.spectraCanvas.getContext('2d') : null;

      this.compareCanvas = document.getElementById(compareCanvasId);
      this.compareCtx = this.compareCanvas ? this.compareCanvas.getContext('2d') : null;

      this.lang = 'es';
      this.sensCursor = null;
      this.spectraCursor = null;
      this.lastCompareArgs = null;
      this._initEvents();
    }

    setLanguage(lang) {
      this.lang = lang === 'en' ? 'en' : 'es';
      this.redrawAll();
    }

    _getTheme() {
      const resolved = document.documentElement.getAttribute('data-resolved-theme');
      if (resolved === 'dark') return THEMES.dark;
      if (resolved === 'light') return THEMES.light;
      const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      return prefersDark ? THEMES.dark : THEMES.light;
    }

    redrawAll() {
      if (this.lastSensData !== undefined) this.renderSensitivityVsTime(this.lastSensData);
      if (this.lastSpectraData !== undefined) this.renderSpectraVsFrequency(this.lastSpectraData);
      if (this.lastCompareArgs) {
        this.renderTelescopeComparison(
          this.lastCompareArgs.items,
          this.lastCompareArgs.activeId,
          this.lastCompareArgs.scaleMode
        );
      }
    }

    _initEvents() {
      if (this.sensCanvas) {
        this.sensCanvas.addEventListener('mousemove', (e) => {
          const rect = this.sensCanvas.getBoundingClientRect();
          this.sensCursor = { x: e.clientX - rect.left, y: e.clientY - rect.top };
          if (this.lastSensData) this.renderSensitivityVsTime(this.lastSensData);
        });
        this.sensCanvas.addEventListener('mouseleave', () => {
          this.sensCursor = null;
          if (this.lastSensData) this.renderSensitivityVsTime(this.lastSensData);
        });
      }

      if (this.spectraCanvas) {
        this.spectraCanvas.addEventListener('mousemove', (e) => {
          const rect = this.spectraCanvas.getBoundingClientRect();
          this.spectraCursor = { x: e.clientX - rect.left, y: e.clientY - rect.top };
          if (this.lastSpectraData) this.renderSpectraVsFrequency(this.lastSpectraData);
        });
        this.spectraCanvas.addEventListener('mouseleave', () => {
          this.spectraCursor = null;
          if (this.lastSpectraData) this.renderSpectraVsFrequency(this.lastSpectraData);
        });
      }
    }

    _setupHiDPI(canvas, ctx) {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      const displayWidth = Math.max(300, Math.floor(rect.width));
      const displayHeight = Math.max(200, Math.floor(rect.height));

      if (canvas.width !== Math.floor(displayWidth * dpr) || canvas.height !== Math.floor(displayHeight * dpr)) {
        canvas.width = Math.floor(displayWidth * dpr);
        canvas.height = Math.floor(displayHeight * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { width: displayWidth, height: displayHeight };
    }

    _drawEmptyState(ctx, width, height, message, t) {
      ctx.fillStyle = t.bg;
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = t.muted;
      ctx.font = `13px ${FONTS.serif}`;
      ctx.textAlign = 'center';
      ctx.fillText(message, width / 2, height / 2);
    }

    _drawLabelWithBackdrop(ctx, text, x, y, align, color, t) {
      ctx.save();
      ctx.font = `11px ${FONTS.mono}`;
      const w = ctx.measureText(text).width;
      const bx = align === 'right' ? x - w - 4 : align === 'center' ? x - w / 2 - 4 : x - 4;
      ctx.fillStyle = t.labelBackdrop;
      ctx.fillRect(bx, y - 11, w + 8, 14);
      ctx.fillStyle = color;
      ctx.textAlign = align;
      ctx.fillText(text, x, y);
      ctx.restore();
    }

    /**
     * Fig 1: Point-source sensitivity Delta_S vs Integration Time tau (log-log).
     */
    renderSensitivityVsTime(data) {
      if (!this.sensCanvas || !this.sensCtx) return;
      this.lastSensData = data;
      const t = this._getTheme();
      const { width, height } = this._setupHiDPI(this.sensCanvas, this.sensCtx);
      const ctx = this.sensCtx;

      const tr = PLOT_I18N[this.lang] || PLOT_I18N.es;
      if (!data || !data.times || data.times.length < 2) {
        this._drawEmptyState(ctx, width, height, tr.emptySens, t);
        return;
      }

      const { times, sensitivities, targetFluxUJy, currentTauS, currentSensUJy } = data;

      ctx.fillStyle = t.bg;
      ctx.fillRect(0, 0, width, height);

      const padLeft = 80;
      const padRight = 24;
      const padTop = 20;
      const padBottom = 54;

      const pLeft = padLeft;
      const pRight = width - padRight;
      const pTop = padTop;
      const pBottom = height - padBottom;
      const pW = pRight - pLeft;
      const pH = pBottom - pTop;

      ctx.fillStyle = t.plotBg;
      ctx.fillRect(pLeft, pTop, pW, pH);

      const minLogT = Math.log10(times[0]);
      const maxLogT = Math.log10(times[times.length - 1]);

      let minLogS = Math.log10(Math.min(...sensitivities));
      let maxLogS = Math.log10(Math.max(...sensitivities));
      if (targetFluxUJy && targetFluxUJy > 0) {
        const logTarget = Math.log10(targetFluxUJy);
        if (Math.abs(logTarget - (minLogS + maxLogS) / 2) < 4) {
          minLogS = Math.min(minLogS, logTarget - 0.35);
          maxLogS = Math.max(maxLogS, logTarget + 0.35);
        }
      }
      minLogS = Math.floor(minLogS);
      maxLogS = Math.ceil(maxLogS);
      if (maxLogS <= minLogS) maxLogS = minLogS + 1;

      const scaleX = (tau) => pLeft + ((Math.log10(tau) - minLogT) / (maxLogT - minLogT)) * pW;
      const scaleY = (sens) => pBottom - ((Math.log10(sens) - minLogS) / (maxLogS - minLogS)) * pH;

      // Grid & ticks
      ctx.strokeStyle = t.grid;
      ctx.lineWidth = 1;
      ctx.font = `11px ${FONTS.mono}`;
      ctx.fillStyle = t.muted;

      const xLabels = [
        { t: 0.1, label: fmtDec('0.1', this.lang) + ' s' },
        { t: 1.0, label: '1 s' },
        { t: 10.0, label: '10 s' },
        { t: 60.0, label: '1 min' },
        { t: 600.0, label: '10 min' },
        { t: 3600.0, label: '1 h' },
        { t: 28800.0, label: '8 h' },
        { t: 86400.0, label: '24 h' }
      ];

      xLabels.forEach((pt, idx) => {
        if (pt.t >= times[0] && pt.t <= times[times.length - 1]) {
          const px = Math.round(scaleX(pt.t)) + 0.5;
          ctx.beginPath();
          ctx.moveTo(px, pTop);
          ctx.lineTo(px, pBottom);
          ctx.stroke();

          ctx.textAlign = idx === 0 ? 'left' : idx === xLabels.length - 1 ? 'right' : 'center';
          ctx.fillText(pt.label, px, pBottom + 19);
        }
      });

      const ySpan = maxLogS - minLogS;
      const yStep = ySpan > 7 ? 2 : 1;
      for (let exp = minLogS; exp <= maxLogS; exp += yStep) {
        const val = Math.pow(10, exp);
        const py = Math.round(scaleY(val)) + 0.5;
        ctx.beginPath();
        ctx.moveTo(pLeft, py);
        ctx.lineTo(pRight, py);
        ctx.stroke();

        ctx.textAlign = 'right';
        ctx.fillText(formatDecadeFlux(exp, this.lang), pLeft - 9, py + 4);
      }

      // Clipped curves
      ctx.save();
      ctx.beginPath();
      ctx.rect(pLeft, pTop, pW, pH);
      ctx.clip();

      // Target flux dashed line
      if (targetFluxUJy && targetFluxUJy > 0) {
        const tY = scaleY(targetFluxUJy);
        if (tY >= pTop && tY <= pBottom) {
          ctx.strokeStyle = t.target;
          ctx.lineWidth = 1.4;
          ctx.setLineDash([6, 4]);
          ctx.beginPath();
          ctx.moveTo(pLeft, tY);
          ctx.lineTo(pRight, tY);
          ctx.stroke();
          ctx.setLineDash([]);

          const labelY = tY - 7 < pTop + 16 ? tY + 15 : tY - 7;
          this._drawLabelWithBackdrop(ctx, `${tr.targetPrefix} ${formatFluxUJy(targetFluxUJy, this.lang)}`, pRight - 8, labelY, 'right', t.target, t);
        }
      }

      // Radiometer curve
      ctx.strokeStyle = t.primary;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i < times.length; i++) {
        const px = scaleX(times[i]);
        const py = scaleY(sensitivities[i]);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Active tau marker
      if (currentTauS && currentTauS >= times[0] && currentTauS <= times[times.length - 1] && currentSensUJy > 0) {
        const mX = scaleX(currentTauS);
        const mY = scaleY(currentSensUJy);

        ctx.strokeStyle = t.secondary;
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 3]);
        ctx.beginPath();
        ctx.moveTo(mX, mY);
        ctx.lineTo(mX, pBottom);
        ctx.moveTo(pLeft, mY);
        ctx.lineTo(mX, mY);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = t.secondary;
        ctx.strokeStyle = t.plotBg;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(mX, mY, 5, 0, 2 * Math.PI);
        ctx.fill();
        ctx.stroke();

        const nearRight = mX > pLeft + pW * 0.58;
        const align = nearRight ? 'right' : 'left';
        const tx = nearRight ? mX - 10 : mX + 10;
        const ty = nearRight
          ? (mY + 20 > pBottom - 8 ? mY - 12 : mY + 20)
          : (mY - 10 < pTop + 16 ? mY + 18 : mY - 10);

        this._drawLabelWithBackdrop(
          ctx,
          `τ=${formatTimeShort(currentTauS, this.lang)}, ΔS=${formatFluxUJy(currentSensUJy, this.lang)}`,
          tx,
          ty,
          align,
          t.secondary,
          t
        );
      }

      ctx.restore();

      // Axis frame
      ctx.strokeStyle = t.axis;
      ctx.lineWidth = 1;
      ctx.strokeRect(pLeft + 0.5, pTop + 0.5, pW, pH);

      // Axis titles
      ctx.fillStyle = t.ink;
      ctx.font = `12px ${FONTS.serif}`;
      ctx.textAlign = 'center';
      ctx.fillText(tr.sensX, pLeft + pW / 2, pBottom + 41);

      ctx.save();
      ctx.translate(18, pTop + pH / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText(tr.sensY, 0, 0);
      ctx.restore();

      // Hover readout
      if (this.sensCursor &&
          this.sensCursor.x >= pLeft && this.sensCursor.x <= pRight &&
          this.sensCursor.y >= pTop && this.sensCursor.y <= pBottom) {
        const fracX = (this.sensCursor.x - pLeft) / pW;
        const curLogT = minLogT + fracX * (maxLogT - minLogT);
        const curTau = Math.pow(10, curLogT);

        const refTau = times[0];
        const refSens = sensitivities[0];
        const curSens = refSens * Math.sqrt(refTau / curTau);
        const curPy = Math.max(pTop, Math.min(pBottom, scaleY(curSens)));

        ctx.strokeStyle = t.crosshair;
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 2]);
        ctx.beginPath();
        ctx.moveTo(this.sensCursor.x, pTop);
        ctx.lineTo(this.sensCursor.x, pBottom);
        ctx.moveTo(pLeft, curPy);
        ctx.lineTo(pRight, curPy);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = t.primary;
        ctx.beginPath();
        ctx.arc(this.sensCursor.x, curPy, 4, 0, 2 * Math.PI);
        ctx.fill();

        const tText = `τ  = ${formatTimeShort(curTau, this.lang)}`;
        const sText = `ΔS = ${formatFluxUJy(curSens, this.lang)}`;
        ctx.font = `11px ${FONTS.mono}`;
        const boxW = Math.max(ctx.measureText(tText).width, ctx.measureText(sText).width) + 18;
        const boxH = 38;
        let boxX = this.sensCursor.x + 12;
        let boxY = curPy - 44;
        if (boxX + boxW > pRight - 4) boxX = this.sensCursor.x - boxW - 12;
        if (boxY < pTop + 4) boxY = curPy + 12;

        ctx.fillStyle = t.tooltipBg;
        ctx.strokeStyle = t.axis;
        ctx.lineWidth = 1;
        ctx.fillRect(boxX, boxY, boxW, boxH);
        ctx.strokeRect(boxX + 0.5, boxY + 0.5, boxW, boxH);

        ctx.fillStyle = t.ink;
        ctx.textAlign = 'left';
        ctx.fillText(tText, boxX + 8, boxY + 15);
        ctx.fillText(sText, boxX + 8, boxY + 30);
      }
    }

    /**
     * Fig 2: SEFD [Jy] (left log axis) and Total Aperture Efficiency [%] (right linear axis) vs Frequency.
     */
    renderSpectraVsFrequency(data) {
      if (!this.spectraCanvas || !this.spectraCtx) return;
      this.lastSpectraData = data;
      const t = this._getTheme();
      const { width, height } = this._setupHiDPI(this.spectraCanvas, this.spectraCtx);
      const ctx = this.spectraCtx;

      const tr = PLOT_I18N[this.lang] || PLOT_I18N.es;
      if (!data || !data.freqs || data.freqs.length < 2) {
        this._drawEmptyState(ctx, width, height, tr.emptySpectra, t);
        return;
      }

      const { freqs, sefds, efficiencies, activeFreqGhz } = data;

      ctx.fillStyle = t.bg;
      ctx.fillRect(0, 0, width, height);

      const padLeft = 80;
      const padRight = 68;
      const padTop = 24;
      const padBottom = 52;

      const pLeft = padLeft;
      const pRight = width - padRight;
      const pTop = padTop;
      const pBottom = height - padBottom;
      const pW = pRight - pLeft;
      const pH = pBottom - pTop;

      ctx.fillStyle = t.plotBg;
      ctx.fillRect(pLeft, pTop, pW, pH);

      const minLogF = Math.log10(freqs[0]);
      const maxLogF = Math.log10(freqs[freqs.length - 1]);

      const finiteSefds = sefds.filter(v => isFinite(v) && v > 0);
      const minSefd = Math.min(...finiteSefds);
      const maxSefdRaw = Math.max(...finiteSefds);
      const minLogSefd = Math.floor(Math.log10(minSefd));
      const maxLogSefd = Math.min(Math.ceil(Math.log10(maxSefdRaw)), minLogSefd + 5);
      const effMaxLogSefd = Math.max(maxLogSefd, minLogSefd + 1);

      const scaleX = (f) => pLeft + ((Math.log10(f) - minLogF) / (maxLogF - minLogF)) * pW;
      const scaleSefd = (sefd) => pBottom - ((Math.log10(Math.max(1e-3, sefd)) - minLogSefd) / (effMaxLogSefd - minLogSefd)) * pH;
      const scaleEff = (eff) => pBottom - (Math.max(0, Math.min(100, eff)) / 100.0) * pH;

      // Grid lines
      ctx.strokeStyle = t.grid;
      ctx.lineWidth = 1;
      ctx.font = `11px ${FONTS.mono}`;
      ctx.fillStyle = t.muted;

      const xTicks = [0.1, 0.3, 1, 3, 10, 30, 100, 300];
      xTicks.forEach((f, idx) => {
        if (f >= freqs[0] && f <= freqs[freqs.length - 1]) {
          const px = Math.round(scaleX(f)) + 0.5;
          ctx.beginPath();
          ctx.moveTo(px, pTop);
          ctx.lineTo(px, pBottom);
          ctx.stroke();

          ctx.textAlign = idx === 0 ? 'left' : idx === xTicks.length - 1 ? 'right' : 'center';
          ctx.fillText(f < 1 ? fmtDec(f, this.lang) : String(f), px, pBottom + 18);
        }
      });

      // Left Y axis (SEFD decades)
      for (let exp = minLogSefd; exp <= effMaxLogSefd; exp++) {
        const val = Math.pow(10, exp);
        const py = Math.round(scaleSefd(val)) + 0.5;
        ctx.beginPath();
        ctx.moveTo(pLeft, py);
        ctx.lineTo(pRight, py);
        ctx.stroke();

        ctx.fillStyle = t.primary;
        ctx.textAlign = 'right';
        ctx.fillText(formatDecadeJy(exp, this.lang), pLeft - 9, py + 4);
      }

      // Right Y axis ticks (Efficiency 0..100%)
      ctx.fillStyle = t.secondary;
      ctx.textAlign = 'left';
      [0, 25, 50, 75, 100].forEach(pct => {
        const py = Math.round(scaleEff(pct)) + 0.5;
        ctx.strokeStyle = t.secondary;
        ctx.beginPath();
        ctx.moveTo(pRight, py);
        ctx.lineTo(pRight + 4, py);
        ctx.stroke();
        ctx.fillText(`${pct}%`, pRight + 8, py + 4);
      });

      // Clipped data area
      ctx.save();
      ctx.beginPath();
      ctx.rect(pLeft, pTop, pW, pH);
      ctx.clip();

      // Tropospheric bands (neutral gray shading)
      const bands = [
        { fLow: 19.5, fHigh: 25.0, label: tr.bandH2O },
        { fLow: 53.0, fHigh: 67.0, label: 'O₂ 60 GHz' }
      ];
      bands.forEach(b => {
        const x1 = scaleX(b.fLow);
        const x2 = scaleX(b.fHigh);
        ctx.fillStyle = t.bandFill;
        ctx.fillRect(x1, pTop, Math.max(8, x2 - x1), pH);
        ctx.fillStyle = t.bandText;
        ctx.font = `10px ${FONTS.mono}`;
        ctx.textAlign = 'center';
        ctx.fillText(b.label, (x1 + x2) / 2, pTop + 14);
      });

      // Active frequency marker
      if (activeFreqGhz && activeFreqGhz >= freqs[0] && activeFreqGhz <= freqs[freqs.length - 1]) {
        const ax = scaleX(activeFreqGhz);
        ctx.strokeStyle = t.ink;
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(ax, pTop);
        ctx.lineTo(ax, pBottom);
        ctx.stroke();
        ctx.setLineDash([]);

        const nearRight = ax > pLeft + pW * 0.72;
        const align = nearRight ? 'right' : 'left';
        const lx = nearRight ? ax - 7 : ax + 7;
        const fStr = activeFreqGhz < 10 ? fmtDec(activeFreqGhz.toFixed(2), this.lang) : fmtDec(activeFreqGhz.toFixed(1), this.lang);
        this._drawLabelWithBackdrop(ctx, `ν = ${fStr} GHz`, lx, pBottom - 10, align, t.ink, t);
      }

      // Curve 1: SEFD [Jy]
      ctx.strokeStyle = t.primary;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      for (let i = 0; i < freqs.length; i++) {
        const px = scaleX(freqs[i]);
        const py = scaleSefd(sefds[i]);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Curve 2: Efficiency %
      ctx.strokeStyle = t.secondary;
      ctx.lineWidth = 1.9;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      for (let i = 0; i < freqs.length; i++) {
        const px = scaleX(freqs[i]);
        const py = scaleEff(efficiencies[i]);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.restore();

      // Outer frame
      ctx.strokeStyle = t.axis;
      ctx.lineWidth = 1;
      ctx.strokeRect(pLeft + 0.5, pTop + 0.5, pW, pH);

      // Legend box (top-left)
      const legX = pLeft + 10;
      const legY = pTop + 10;
      const legW = 205;
      const legH = 44;
      ctx.fillStyle = t.labelBackdrop;
      ctx.strokeStyle = t.axis;
      ctx.fillRect(legX, legY, legW, legH);
      ctx.strokeRect(legX + 0.5, legY + 0.5, legW, legH);

      ctx.strokeStyle = t.primary;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(legX + 8, legY + 14);
      ctx.lineTo(legX + 26, legY + 14);
      ctx.stroke();
      ctx.fillStyle = t.ink;
      ctx.font = `11px ${FONTS.mono}`;
      ctx.textAlign = 'left';
      ctx.fillText(tr.legSefd, legX + 32, legY + 18);

      ctx.strokeStyle = t.secondary;
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 3]);
      ctx.beginPath();
      ctx.moveTo(legX + 8, legY + 32);
      ctx.lineTo(legX + 26, legY + 32);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillText(tr.legEff, legX + 32, legY + 36);

      // Axis labels
      ctx.fillStyle = t.ink;
      ctx.font = `12px ${FONTS.serif}`;
      ctx.textAlign = 'center';
      ctx.fillText(tr.spectraX, pLeft + pW / 2, pBottom + 40);

      ctx.save();
      ctx.translate(18, pTop + pH / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillStyle = t.primary;
      ctx.fillText('SEFD [Jy]', 0, 0);
      ctx.restore();

      ctx.save();
      ctx.translate(width - 14, pTop + pH / 2);
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = t.secondary;
      ctx.fillText(tr.spectraYRight, 0, 0);
      ctx.restore();

      // Hover readout
      if (this.spectraCursor &&
          this.spectraCursor.x >= pLeft && this.spectraCursor.x <= pRight &&
          this.spectraCursor.y >= pTop && this.spectraCursor.y <= pBottom) {
        const fracX = (this.spectraCursor.x - pLeft) / pW;
        const idx = Math.max(0, Math.min(freqs.length - 1, Math.round(fracX * (freqs.length - 1))));
        const fVal = freqs[idx];
        const sVal = sefds[idx];
        const eVal = efficiencies[idx];
        const px = scaleX(fVal);

        ctx.strokeStyle = t.crosshair;
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 2]);
        ctx.beginPath();
        ctx.moveTo(px, pTop);
        ctx.lineTo(px, pBottom);
        ctx.stroke();
        ctx.setLineDash([]);

        const l1 = `ν    = ${fmtDec(fVal < 10 ? fVal.toFixed(2) : fVal.toFixed(1), this.lang)} GHz`;
        const l2 = `SEFD = ${sVal > 1e6 ? fmtDec(sVal.toExponential(2), this.lang) : fmtDec(sVal.toFixed(1), this.lang)} Jy`;
        const l3 = `ηtot = ${fmtDec(eVal.toFixed(1), this.lang)} %`;

        ctx.font = `11px ${FONTS.mono}`;
        const boxW = Math.max(ctx.measureText(l1).width, ctx.measureText(l2).width, ctx.measureText(l3).width) + 18;
        const boxH = 54;
        let boxX = px + 12;
        const boxY = pTop + 14;
        if (boxX + boxW > pRight - 4) boxX = px - boxW - 12;

        ctx.fillStyle = t.tooltipBg;
        ctx.strokeStyle = t.axis;
        ctx.lineWidth = 1;
        ctx.fillRect(boxX, boxY, boxW, boxH);
        ctx.strokeRect(boxX + 0.5, boxY + 0.5, boxW, boxH);

        ctx.fillStyle = t.ink;
        ctx.textAlign = 'left';
        ctx.fillText(l1, boxX + 8, boxY + 15);
        ctx.fillStyle = t.primary;
        ctx.fillText(l2, boxX + 8, boxY + 31);
        ctx.fillStyle = t.secondary;
        ctx.fillText(l3, boxX + 8, boxY + 47);
      }
    }

    /**
     * Fig 3: Horizontal bar chart of total effective collecting area A_eff across reference observatories.
     */
    renderTelescopeComparison(items, activeId, scaleMode = 'log') {
      if (!this.compareCanvas || !this.compareCtx) return;
      this.lastCompareArgs = { items, activeId, scaleMode };
      const t = this._getTheme();
      const { width, height } = this._setupHiDPI(this.compareCanvas, this.compareCtx);
      const ctx = this.compareCtx;

      ctx.fillStyle = t.bg;
      ctx.fillRect(0, 0, width, height);

      const tr = PLOT_I18N[this.lang] || PLOT_I18N.es;
      if (!items || items.length === 0) return;

      const padLeft = 175;
      const padRight = 104;
      const padTop = 16;
      const padBottom = 42;

      const pLeft = padLeft;
      const pRight = width - padRight;
      const pTop = padTop;
      const pBottom = height - padBottom;
      const pW = pRight - pLeft;
      const pH = pBottom - pTop;

      ctx.fillStyle = t.plotBg;
      ctx.fillRect(pLeft, pTop, pW, pH);

      const n = items.length;
      const rowH = pH / n;
      const barH = Math.min(22, rowH - 10);

      const areas = items.map(it => it.totalAreaEff);
      const maxArea = Math.max(...areas);
      const minLog = 0; // 1 m^2
      const maxLog = Math.ceil(Math.log10(Math.max(10, maxArea)));

      const mapW = (val) => {
        if (scaleMode === 'linear') {
          return Math.max(2, (val / maxArea) * pW);
        }
        const logVal = Math.max(minLog, Math.log10(Math.max(1, val)));
        return Math.max(2, ((logVal - minLog) / (maxLog - minLog)) * pW);
      };

      // Vertical grid
      ctx.strokeStyle = t.grid;
      ctx.lineWidth = 1;
      ctx.font = `11px ${FONTS.mono}`;
      ctx.fillStyle = t.muted;

      if (scaleMode === 'log') {
        for (let exp = minLog; exp <= maxLog; exp++) {
          const val = Math.pow(10, exp);
          const px = Math.round(pLeft + ((exp - minLog) / (maxLog - minLog)) * pW) + 0.5;
          ctx.beginPath();
          ctx.moveTo(px, pTop);
          ctx.lineTo(px, pBottom);
          ctx.stroke();

          ctx.textAlign = exp === minLog ? 'left' : exp === maxLog ? 'right' : 'center';
          ctx.fillText(`${val.toLocaleString(tr.locale)} m²`, px, pBottom + 16);
        }
      } else {
        const steps = 4;
        for (let s = 0; s <= steps; s++) {
          const val = (maxArea * s) / steps;
          const px = Math.round(pLeft + (s / steps) * pW) + 0.5;
          ctx.beginPath();
          ctx.moveTo(px, pTop);
          ctx.lineTo(px, pBottom);
          ctx.stroke();

          ctx.textAlign = s === 0 ? 'left' : s === steps ? 'right' : 'center';
          ctx.fillText(`${Math.round(val).toLocaleString(tr.locale)} m²`, px, pBottom + 16);
        }
      }

      // Bars + aligned right-hand values outside plot frame
      for (let i = 0; i < n; i++) {
        const item = items[i];
        const aEff = item.totalAreaEff;
        const y = pTop + i * rowH + (rowH - barH) / 2;
        const bW = mapW(aEff);
        const isActive = item.id === activeId;

        // Observatory label
        ctx.fillStyle = isActive ? t.primary : t.ink;
        ctx.font = `${isActive ? 'bold ' : ''}12px ${FONTS.serif}`;
        ctx.textAlign = 'right';
        const labelName = this.lang === 'en' ? (item.shortNameEn || item.shortName || item.nameEn || item.name) : (item.shortName || item.name);
        ctx.fillText(labelName, pLeft - 10, y + barH / 2 + 4);

        // Bar
        ctx.fillStyle = isActive ? t.primary : t.barMuted;
        ctx.strokeStyle = isActive ? t.primaryBorder : t.barBorder;
        ctx.lineWidth = 1;
        ctx.fillRect(pLeft, y, bW, barH);
        ctx.strokeRect(pLeft + 0.5, y + 0.5, bW, barH);

        // Right-aligned column outside frame
        ctx.fillStyle = isActive ? t.primary : t.ink;
        ctx.font = `${isActive ? 'bold ' : ''}11px ${FONTS.mono}`;
        ctx.textAlign = 'right';
        const valText = aEff < 100
          ? `${fmtDec(aEff.toFixed(1), this.lang)} m²`
          : `${Math.round(aEff).toLocaleString(tr.locale)} m²`;
        ctx.fillText(valText, width - 10, y + barH / 2 + 4);
      }

      // Frame
      ctx.strokeStyle = t.axis;
      ctx.lineWidth = 1;
      ctx.strokeRect(pLeft + 0.5, pTop + 0.5, pW, pH);

      // Axis caption
      ctx.fillStyle = t.ink;
      ctx.font = `12px ${FONTS.serif}`;
      ctx.textAlign = 'center';
      const modeText = scaleMode === 'log' ? tr.modeLog : tr.modeLin;
      ctx.fillText(tr.compareCaption(modeText), pLeft + pW / 2, pBottom + 35);
    }
  }

  window.RadiometerPlotter = RadiometerPlotter;
})(window);
