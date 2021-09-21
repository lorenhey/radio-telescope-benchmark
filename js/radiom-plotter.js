/**
 * Radio Telescope Benchmark - High-Precision Canvas Visualizations
 */

(function (window) {
  'use strict';

  class RadiometerPlotter {
    constructor(sensCanvasId, spectraCanvasId, compareCanvasId) {
      this.sensCanvas = document.getElementById(sensCanvasId);
      this.sensCtx = this.sensCanvas ? this.sensCanvas.getContext('2d') : null;

      this.spectraCanvas = document.getElementById(spectraCanvasId);
      this.spectraCtx = this.spectraCanvas ? this.spectraCanvas.getContext('2d') : null;

      this.compareCanvas = document.getElementById(compareCanvasId);
      this.compareCtx = this.compareCanvas ? this.compareCanvas.getContext('2d') : null;

      this.cursor = null;
      this._initEvents();
    }

    _initEvents() {
      if (this.sensCanvas) {
        this.sensCanvas.addEventListener('mousemove', (e) => {
          const rect = this.sensCanvas.getBoundingClientRect();
          this.cursor = { x: e.clientX - rect.left, y: e.clientY - rect.top };
          if (this.lastSensData) this.renderSensitivityVsTime(this.lastSensData);
        });
        this.sensCanvas.addEventListener('mouseleave', () => {
          this.cursor = null;
          if (this.lastSensData) this.renderSensitivityVsTime(this.lastSensData);
        });
      }
    }

    _setupHiDPI(canvas, ctx) {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      const displayWidth = Math.floor(rect.width);
      const displayHeight = Math.floor(rect.height);

      if (canvas.width !== displayWidth * dpr || canvas.height !== displayHeight * dpr) {
        canvas.width = displayWidth * dpr;
        canvas.height = displayHeight * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { width: displayWidth, height: displayHeight };
    }

    /**
     * Renders Sensitivity Delta_S vs Integration Time tau on a log-log scale.
     */
    renderSensitivityVsTime(data) {
      if (!this.sensCanvas || !this.sensCtx) return;
      this.lastSensData = data;
      const { width, height } = this._setupHiDPI(this.sensCanvas, this.sensCtx);
      const ctx = this.sensCtx;

      // Dark background
      ctx.fillStyle = '#080d1a';
      ctx.fillRect(0, 0, width, height);

      const { times, sensitivities, targetFluxUJy, currentTauS } = data;
      if (!times || times.length < 2) return;

      const padLeft = 70;
      const padRight = 30;
      const padTop = 30;
      const padBottom = 50;

      const pLeft = padLeft;
      const pRight = width - padRight;
      const pTop = padTop;
      const pBottom = height - padBottom;
      const pW = pRight - pLeft;
      const pH = pBottom - pTop;

      const minLogT = Math.log10(times[0]);
      const maxLogT = Math.log10(times[times.length - 1]);

      let minLogS = Math.log10(Math.min(...sensitivities));
      let maxLogS = Math.log10(Math.max(...sensitivities));
      if (targetFluxUJy && targetFluxUJy > 0) {
        minLogS = Math.min(minLogS, Math.log10(targetFluxUJy) - 0.3);
        maxLogS = Math.max(maxLogS, Math.log10(targetFluxUJy) + 0.3);
      }
      minLogS = Math.floor(minLogS);
      maxLogS = Math.ceil(maxLogS);

      const scaleX = (tau) => pLeft + ((Math.log10(tau) - minLogT) / (maxLogT - minLogT)) * pW;
      const scaleY = (sens) => pBottom - ((Math.log10(sens) - minLogS) / (maxLogS - minLogS)) * pH;

      // Draw Grid & Decades
      ctx.strokeStyle = 'rgba(51, 65, 85, 0.45)';
      ctx.lineWidth = 1;
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillStyle = '#94a3b8';

      // X decades (1s, 10s, 100s, 1h, 10h...)
      const xLabels = [
        { t: 0.1, label: '0.1s' },
        { t: 1.0, label: '1s' },
        { t: 10.0, label: '10s' },
        { t: 60.0, label: '1m' },
        { t: 600.0, label: '10m' },
        { t: 3600.0, label: '1h' },
        { t: 28800.0, label: '8h' },
        { t: 86400.0, label: '24h' }
      ];

      xLabels.forEach(pt => {
        if (pt.t >= times[0] && pt.t <= times[times.length - 1]) {
          const px = scaleX(pt.t);
          ctx.beginPath();
          ctx.moveTo(px, pTop); ctx.lineTo(px, pBottom);
          ctx.stroke();
          ctx.textAlign = 'center';
          ctx.fillText(pt.label, px, pBottom + 18);
        }
      });

      // Y decades
      for (let exp = minLogS; exp <= maxLogS; exp++) {
        const val = Math.pow(10, exp);
        const py = scaleY(val);
        ctx.beginPath();
        ctx.moveTo(pLeft, py); ctx.lineTo(pRight, py);
        ctx.stroke();

        ctx.textAlign = 'right';
        let lbl = `${val} μJy`;
        if (val >= 1e6) lbl = `${val / 1e6} Jy`;
        else if (val >= 1e3) lbl = `${val / 1e3} mJy`;
        ctx.fillText(lbl, pLeft - 8, py + 4);
      }

      // Target flux threshold line (dashed amber)
      if (targetFluxUJy && targetFluxUJy > 0) {
        const tY = scaleY(targetFluxUJy);
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(pLeft, tY); ctx.lineTo(pRight, tY);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#f59e0b';
        ctx.textAlign = 'right';
        ctx.fillText(`Flujo Objetivo: ${targetFluxUJy < 1000 ? targetFluxUJy.toFixed(1) + ' μJy' : (targetFluxUJy / 1e3).toFixed(2) + ' mJy'}`, pRight - 10, tY - 6);
      }

      // Radiometer sensitivity curve: S ~ 1 / sqrt(tau)
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i < times.length; i++) {
        const px = scaleX(times[i]);
        const py = scaleY(sensitivities[i]);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Current integration marker
      if (currentTauS && currentTauS >= times[0] && currentTauS <= times[times.length - 1]) {
        const curSens = sensitivities.find((_, idx) => times[idx] >= currentTauS) || sensitivities[0];
        const mX = scaleX(currentTauS);
        const mY = scaleY(curSens);

        ctx.fillStyle = '#10b981';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(mX, mY, 6, 0, 2 * Math.PI);
        ctx.fill();
        ctx.stroke();
      }

      // Axis labels
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '12px "Inter", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Tiempo de Integración τ [segundos / horas] (Escala Logarítmica)', pLeft + pW / 2, pBottom + 38);

      ctx.save();
      ctx.translate(pLeft - 50, pTop + pH / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText('Sensibilidad a Fuente Puntual ΔS [μJy]', 0, 0);
      ctx.restore();

      // Interactive Cursor Tooltip
      if (this.cursor && this.cursor.x >= pLeft && this.cursor.x <= pRight && this.cursor.y >= pTop && this.cursor.y <= pBottom) {
        const fracX = (this.cursor.x - pLeft) / pW;
        const curLogT = minLogT + fracX * (maxLogT - minLogT);
        const curTau = Math.pow(10, curLogT);

        // Interpolate sensitivity
        const curSens = data.sensitivities[Math.min(data.sensitivities.length - 1, Math.floor(fracX * data.sensitivities.length))];
        const curPy = scaleY(curSens);

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.setLineDash([2, 2]);
        ctx.beginPath();
        ctx.moveTo(this.cursor.x, pTop); ctx.lineTo(this.cursor.x, pBottom);
        ctx.moveTo(pLeft, curPy); ctx.lineTo(pRight, curPy);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(this.cursor.x, curPy, 5, 0, 2 * Math.PI);
        ctx.fill();

        // Box
        const tText = `τ: ${curTau < 60 ? curTau.toFixed(1) + ' s' : (curTau / 3600).toFixed(2) + ' h'}`;
        const sText = `ΔS: ${curSens < 1000 ? curSens.toFixed(2) + ' μJy' : (curSens / 1e3).toFixed(3) + ' mJy'}`;
        ctx.font = '11px monospace';
        const boxW = Math.max(ctx.measureText(tText).width, ctx.measureText(sText).width) + 16;
        let boxX = this.cursor.x + 10;
        let boxY = curPy - 35;
        if (boxX + boxW > pRight) boxX = this.cursor.x - boxW - 10;
        if (boxY < pTop) boxY = pTop + 10;

        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(boxX, boxY, boxW, 40, 4);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'left';
        ctx.fillText(tText, boxX + 8, boxY + 16);
        ctx.fillText(sText, boxX + 8, boxY + 32);
      }
    }

    /**
     * Renders SEFD and Ruze Efficiency vs Frequency (0.1 GHz to 100 GHz).
     */
    renderSpectraVsFrequency(data) {
      if (!this.spectraCanvas || !this.spectraCtx) return;
      const { width, height } = this._setupHiDPI(this.spectraCanvas, this.spectraCtx);
      const ctx = this.spectraCtx;

      ctx.fillStyle = '#080d1a';
      ctx.fillRect(0, 0, width, height);

      const { freqs, sefds, efficiencies } = data;
      if (!freqs || freqs.length < 2) return;

      const padLeft = 70;
      const padRight = 60;
      const padTop = 30;
      const padBottom = 50;

      const pLeft = padLeft;
      const pRight = width - padRight;
      const pTop = padTop;
      const pBottom = height - padBottom;
      const pW = pRight - pLeft;
      const pH = pBottom - pTop;

      const minLogF = Math.log10(freqs[0]);
      const maxLogF = Math.log10(freqs[freqs.length - 1]);

      let minLogSefd = Math.log10(Math.min(...sefds));
      let maxLogSefd = Math.log10(Math.max(...sefds));
      minLogSefd = Math.floor(minLogSefd);
      maxLogSefd = Math.ceil(maxLogSefd);

      const scaleX = (f) => pLeft + ((Math.log10(f) - minLogF) / (maxLogF - minLogF)) * pW;
      const scaleSefd = (sefd) => pBottom - ((Math.log10(Math.max(1, sefd)) - minLogSefd) / (maxLogSefd - minLogSefd)) * pH;
      const scaleEff = (eff) => pBottom - (eff / 100.0) * pH;

      // Draw Grid
      ctx.strokeStyle = 'rgba(51, 65, 85, 0.45)';
      ctx.lineWidth = 1;
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillStyle = '#94a3b8';

      // X grid (0.1, 1, 10, 100 GHz)
      [0.1, 0.5, 1.42, 5.0, 10.0, 22.2, 43.0, 86.0].forEach(f => {
        const px = scaleX(f);
        ctx.beginPath();
        ctx.moveTo(px, pTop); ctx.lineTo(px, pBottom);
        ctx.stroke();
        ctx.textAlign = 'center';
        ctx.fillText(`${f}G`, px, pBottom + 16);
      });

      // Y left (SEFD)
      for (let exp = minLogSefd; exp <= maxLogSefd; exp++) {
        const val = Math.pow(10, exp);
        const py = scaleSefd(val);
        ctx.beginPath();
        ctx.moveTo(pLeft, py); ctx.lineTo(pRight, py);
        ctx.stroke();
        ctx.textAlign = 'right';
        ctx.fillText(`${val} Jy`, pLeft - 8, py + 4);
      }

      // Atmospheric Water Vapor (22.2 GHz) and O2 (60 GHz) bands
      const xH2O = scaleX(22.235);
      const xO2 = scaleX(60.0);

      ctx.fillStyle = 'rgba(239, 68, 68, 0.15)';
      ctx.fillRect(xH2O - 10, pTop, 20, pH);
      ctx.fillStyle = '#ef4444';
      ctx.font = '9px monospace';
      ctx.fillText('H₂O (22G)', xH2O, pTop + 14);

      ctx.fillStyle = 'rgba(239, 68, 68, 0.15)';
      ctx.fillRect(xO2 - 12, pTop, 24, pH);
      ctx.fillText('O₂ (60G)', xO2, pTop + 14);

      // Curve 1: SEFD [Jy] (Electric Cyan)
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i < freqs.length; i++) {
        const px = scaleX(freqs[i]);
        const py = scaleSefd(sefds[i]);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Curve 2: Aperture Efficiency % (Emerald)
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2.0;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      for (let i = 0; i < freqs.length; i++) {
        const px = scaleX(freqs[i]);
        const py = scaleEff(efficiencies[i]);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Legend
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(pRight - 170, pTop + 10, 160, 52, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(pRight - 160, pTop + 22, 14, 3);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '10px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('SEFD [Jy] (Eje Izq.)', pRight - 140, pTop + 26);

      ctx.strokeStyle = '#10b981';
      ctx.setLineDash([3, 2]);
      ctx.beginPath();
      ctx.moveTo(pRight - 160, pTop + 40); ctx.lineTo(pRight - 146, pTop + 40);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillText('Eficiencia Ruze [%] (Der.)', pRight - 140, pTop + 44);

      // X Label
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '12px "Inter", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Frecuencia de Observación [GHz] (Escala Logarítmica)', pLeft + pW / 2, pBottom + 38);
    }

    /**
     * Renders comparative bar chart of telescopes in catalog.
     */
    renderTelescopeComparison(catalogList, activeId) {
      if (!this.compareCanvas || !this.compareCtx) return;
      const { width, height } = this._setupHiDPI(this.compareCanvas, this.compareCtx);
      const ctx = this.compareCtx;

      ctx.fillStyle = '#080d1a';
      ctx.fillRect(0, 0, width, height);

      const padLeft = 140;
      const padRight = 40;
      const padTop = 30;
      const padBottom = 30;

      const pLeft = padLeft;
      const pRight = width - padRight;
      const pTop = padTop;
      const pBottom = height - padBottom;
      const pW = pRight - pLeft;
      const pH = pBottom - pTop;

      const n = catalogList.length;
      if (n === 0) return;

      const barH = Math.min(32, (pH / n) - 8);

      // Metric to compare: Effective Collecting Area A_eff in m^2
      const areas = catalogList.map(t => {
        const areaGeom = Math.PI * Math.pow(t.diameterM / 2.0, 2) * (t.nAntennas || 1);
        return areaGeom * (t.apertureEff || 0.65);
      });
      const maxArea = Math.max(...areas);

      ctx.font = '11px "Inter", sans-serif';

      for (let i = 0; i < n; i++) {
        const item = catalogList[i];
        const aEff = areas[i];
        const y = pTop + i * (pH / n) + 4;
        const bWidth = (aEff / maxArea) * pW;
        const isActive = item.id === activeId;

        // Label
        ctx.fillStyle = isActive ? '#38bdf8' : '#cbd5e1';
        ctx.textAlign = 'right';
        ctx.fillText(item.name.split('-')[0].trim(), pLeft - 12, y + barH / 2 + 4);

        // Bar
        ctx.fillStyle = isActive ? 'rgba(56, 189, 248, 0.85)' : 'rgba(30, 46, 79, 0.7)';
        ctx.strokeStyle = isActive ? '#38bdf8' : '#334155';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(pLeft, y, bWidth, barH, 4);
        ctx.fill();
        ctx.stroke();

        // Area value
        ctx.fillStyle = '#f8fafc';
        ctx.font = '10px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`${Math.round(aEff).toLocaleString()} m²`, pLeft + bWidth + 8, y + barH / 2 + 4);
      }
    }
  }

  window.RadiometerPlotter = RadiometerPlotter;
})(window);
