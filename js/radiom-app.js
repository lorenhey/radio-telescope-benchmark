/**
 * Radio Telescope Benchmark - Application Controller
 */

(function (window) {
  'use strict';

  function fmtNum(val, decimals = 2) {
    if (val === null || val === undefined || !isFinite(val)) return '—';
    return val.toLocaleString('es-AR', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
  }

  function fmtFluxUJy(uJy) {
    if (uJy === null || uJy === undefined || !isFinite(uJy)) return '—';
    if (uJy >= 1e6) return `${fmtNum(uJy / 1e6, 3)} Jy`;
    if (uJy >= 1e3) return `${fmtNum(uJy / 1e3, 3)} mJy`;
    if (uJy >= 1) return `${fmtNum(uJy, 2)} μJy`;
    return `${fmtNum(uJy, 4)} μJy`;
  }

  function fmtTemp(k) {
    if (k === null || k === undefined || !isFinite(k)) return '—';
    if (k >= 1) return `${fmtNum(k, 3)} K`;
    if (k >= 1e-3) return `${fmtNum(k * 1e3, 3)} mK`;
    return `${fmtNum(k * 1e6, 2)} μK`;
  }

  function fmtDuration(sec) {
    if (sec === null || sec === undefined || !isFinite(sec)) return '—';
    if (sec < 1) return `${fmtNum(sec * 1e3, 1)} ms`;
    if (sec < 60) return `${fmtNum(sec, 1)} s`;
    if (sec < 3600) return `${fmtNum(sec / 60, 1)} min`;
    if (sec < 86400) return `${fmtNum(sec / 3600, 2)} h`;
    return `${fmtNum(sec / 86400, 2)} días`;
  }

  function fmtBeam(ant) {
    if (!ant) return '—';
    if (ant.hpbwDeg >= 1.0) return `${fmtNum(ant.hpbwDeg, 2)}°`;
    if (ant.hpbwArcmin >= 1.0) return `${fmtNum(ant.hpbwArcmin, 2)}′`;
    return `${fmtNum(ant.hpbwArcsec, 1)}″`;
  }

  class RadiometerApp {
    constructor() {
      this.engine = new window.RadiometerEngine();
      this.catalog = window.RadiometerCatalog || [];
      this.activeTelescope = null;
      this.isModified = false;
      this.compareScaleMode = 'log';

      this.params = {
        diameterM: 25.0,
        nAntennas: 27,
        apertureEff: 0.62,
        surfaceRmsMm: 0.45,
        freqHz: 1.42e9,
        bandwidthHz: 1e9,
        tRecK: 22.0,
        tSpillK: 4.0,
        elevationDeg: 45.0,
        pwvMm: 4.0,
        nPol: 2,
        integrationS: 3600.0,
        targetFluxUJy: 50.0,
        targetSNR: 5.0
      };

      this.plotter = new window.RadiometerPlotter('sensCanvas', 'spectraCanvas', 'compareCanvas');

      this._initTheme();
      this._initCatalogUI();
      this._bindEvents();
      this.loadTelescope('vla-27');
    }

    _initTheme() {
      const STORAGE_KEY = 'rtb-theme';
      const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

      let pref = 'system';
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved === 'system' || saved === 'dark' || saved === 'light') {
          pref = saved;
        }
      } catch (e) {}

      const applyTheme = (mode, persist) => {
        pref = mode;
        const isDark = mode === 'dark' || (mode === 'system' && Boolean(mq && mq.matches));
        document.documentElement.setAttribute('data-theme', mode);
        document.documentElement.setAttribute('data-resolved-theme', isDark ? 'dark' : 'light');

        document.querySelectorAll('.theme-btn').forEach(btn => {
          btn.setAttribute('aria-pressed', btn.dataset.themeValue === mode ? 'true' : 'false');
        });

        if (persist) {
          try { localStorage.setItem(STORAGE_KEY, mode); } catch (e) {}
        }

        if (this.plotter) {
          this.plotter.redrawAll();
        }
      };

      document.querySelectorAll('.theme-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const val = btn.dataset.themeValue;
          if (val === 'system' || val === 'dark' || val === 'light') {
            applyTheme(val, true);
          }
        });
      });

      if (mq && mq.addEventListener) {
        mq.addEventListener('change', () => {
          if (pref === 'system') applyTheme('system', false);
        });
      }

      applyTheme(pref, false);
    }

    _initCatalogUI() {
      const select = document.getElementById('telescopeSelect');
      if (select && this.catalog) {
        select.innerHTML = '';
        this.catalog.forEach(t => {
          const opt = document.createElement('option');
          opt.value = t.id;
          opt.textContent = t.name;
          select.appendChild(opt);
        });
      }

      // Precompute nominal catalog benchmark entries once
      this.catalogMetrics = this.catalog.map(t => {
        const ant = this.engine.computeAntennaMetrics(t.diameterM, t.apertureEff, t.surfaceRmsMm, t.frequencyHz);
        const tsys = this.engine.computeSystemTemperature(t.frequencyHz, t.elevationDeg, t.tRecK, t.tSpillK, t.pwvMm);
        const sefdJy = this.engine.computeSEFD(tsys.tSysK, ant.gainKJy);
        const sens1h = this.engine.computeSensitivity(sefdJy, tsys.tSysK, t.bandwidthHz, 3600.0, t.nPol, t.nAntennas);
        return {
          ...t,
          totalAreaEff: ant.areaEffM2 * t.nAntennas,
          tSysK: tsys.tSysK,
          sefdJy,
          sens1hUJy: sens1h.deltaSuJy
        };
      });

      this._renderCatalogTable();
    }

    _renderCatalogTable() {
      const tbody = document.getElementById('catalogTableBody');
      if (!tbody) return;
      tbody.innerHTML = '';

      this.catalogMetrics.forEach(item => {
        const tr = document.createElement('tr');
        tr.dataset.id = item.id;
        tr.tabIndex = 0;
        tr.title = 'Clic para cargar esta configuración en la calculadora';

        const configLabel = item.nAntennas > 1
          ? `${item.nAntennas} × ${fmtNum(item.diameterM, item.diameterM % 1 ? 1 : 0)} m`
          : `1 × ${fmtNum(item.diameterM, item.diameterM % 1 ? 1 : 0)} m`;

        const freqGhz = item.frequencyHz / 1e9;
        const bwMhz = item.bandwidthHz / 1e6;

        tr.innerHTML = `
          <td class="col-name">${item.name}</td>
          <td class="col-num">${configLabel}</td>
          <td class="col-num">${fmtNum(freqGhz, freqGhz < 10 ? 2 : 0)}</td>
          <td class="col-num">${fmtNum(bwMhz, bwMhz < 10 ? 1 : 0)}</td>
          <td class="col-num">${item.totalAreaEff < 100 ? fmtNum(item.totalAreaEff, 1) : fmtNum(Math.round(item.totalAreaEff), 0)}</td>
          <td class="col-num">${fmtNum(item.tSysK, 1)}</td>
          <td class="col-num">${item.sefdJy >= 1000 ? fmtNum(Math.round(item.sefdJy), 0) : fmtNum(item.sefdJy, 1)}</td>
          <td class="col-num">${fmtFluxUJy(item.sens1hUJy)}</td>
        `;

        const activate = () => {
          this.loadTelescope(item.id);
          const select = document.getElementById('telescopeSelect');
          if (select) select.value = item.id;
        };

        tr.addEventListener('click', activate);
        tr.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            activate();
          }
        });

        tbody.appendChild(tr);
      });
    }

    _highlightCatalogRow(activeId) {
      document.querySelectorAll('#catalogTableBody tr').forEach(tr => {
        const isCurrent = tr.dataset.id === activeId;
        tr.classList.toggle('is-active', isCurrent);
        tr.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
      });
    }

    _bindEvents() {
      const select = document.getElementById('telescopeSelect');
      if (select) {
        select.addEventListener('change', (e) => {
          this.loadTelescope(e.target.value);
        });
      }

      const resetBtn = document.getElementById('resetPresetBtn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          if (this.activeTelescope) {
            this.loadTelescope(this.activeTelescope.id);
          }
        });
      }

      const bindNum = (id, paramKey, transform = (v) => v) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener('input', (e) => {
          const val = parseFloat(e.target.value);
          this.params[paramKey] = isNaN(val) ? NaN : transform(val);
          this.isModified = true;
          this.recalculate();
        });
      };

      bindNum('inputDiameter', 'diameterM');
      bindNum('inputAntennas', 'nAntennas');
      bindNum('inputApertureEff', 'apertureEff');
      bindNum('inputSurfaceRms', 'surfaceRmsMm');
      bindNum('inputFreqGhz', 'freqHz', (ghz) => ghz * 1e9);
      bindNum('inputBwMhz', 'bandwidthHz', (mhz) => mhz * 1e6);
      bindNum('inputTRec', 'tRecK');
      bindNum('inputTSpill', 'tSpillK');
      bindNum('inputElevation', 'elevationDeg');
      bindNum('inputPwv', 'pwvMm');
      bindNum('inputIntegration', 'integrationS');
      bindNum('inputTargetFlux', 'targetFluxUJy');
      bindNum('inputTargetSNR', 'targetSNR');

      document.querySelectorAll('input[name="nPolRadio"]').forEach(r => {
        r.addEventListener('change', (e) => {
          this.params.nPol = parseInt(e.target.value, 10);
          this.isModified = true;
          this.recalculate();
        });
      });

      document.querySelectorAll('input[name="compareScale"]').forEach(r => {
        r.addEventListener('change', (e) => {
          this.compareScaleMode = e.target.value;
          this._renderComparisonPlot();
        });
      });

      const exportCsvBtn = document.getElementById('exportCsvBtn');
      const exportJsonBtn = document.getElementById('exportJsonBtn');
      if (exportCsvBtn) exportCsvBtn.addEventListener('click', () => this.exportCSV());
      if (exportJsonBtn) exportJsonBtn.addEventListener('click', () => this.exportJSON());

      let resizeTimer = null;
      window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          if (this.lastResults) this._renderAllPlots(this.lastResults);
        }, 80);
      });
    }

    loadTelescope(id) {
      const found = this.catalog.find(t => t.id === id);
      if (!found) return false;

      this.activeTelescope = found;
      this.isModified = false;
      this.params = {
        diameterM: found.diameterM,
        nAntennas: found.nAntennas,
        apertureEff: found.apertureEff,
        surfaceRmsMm: found.surfaceRmsMm,
        freqHz: found.frequencyHz,
        bandwidthHz: found.bandwidthHz,
        tRecK: found.tRecK,
        tSpillK: found.tSpillK,
        elevationDeg: found.elevationDeg,
        pwvMm: found.pwvMm,
        nPol: found.nPol,
        integrationS: this.params.integrationS > 0 ? this.params.integrationS : 3600.0,
        targetFluxUJy: this.params.targetFluxUJy > 0 ? this.params.targetFluxUJy : 50.0,
        targetSNR: this.params.targetSNR > 0 ? this.params.targetSNR : 5.0
      };

      const setInput = (elId, val) => {
        const el = document.getElementById(elId);
        if (el) el.value = val;
      };

      setInput('inputDiameter', this.params.diameterM);
      setInput('inputAntennas', this.params.nAntennas);
      setInput('inputApertureEff', this.params.apertureEff);
      setInput('inputSurfaceRms', this.params.surfaceRmsMm);
      setInput('inputFreqGhz', Number((this.params.freqHz / 1e9).toFixed(3)));
      setInput('inputBwMhz', Number((this.params.bandwidthHz / 1e6).toFixed(1)));
      setInput('inputTRec', this.params.tRecK);
      setInput('inputTSpill', this.params.tSpillK);
      setInput('inputElevation', this.params.elevationDeg);
      setInput('inputPwv', this.params.pwvMm);

      const polRadio = document.querySelector(`input[name="nPolRadio"][value="${this.params.nPol}"]`);
      if (polRadio) polRadio.checked = true;

      this._highlightCatalogRow(found.id);
      return this.recalculate();
    }

    recalculate() {
      const p = this.params;
      const nAnt = Math.floor(p.nAntennas);
      const ant = this.engine.computeAntennaMetrics(p.diameterM, p.apertureEff, p.surfaceRmsMm, p.freqHz);
      const tsys = this.engine.computeSystemTemperature(p.freqHz, p.elevationDeg, p.tRecK, p.tSpillK, p.pwvMm);

      const isValid = Boolean(ant && tsys && nAnt >= 1 && p.bandwidthHz > 0 && p.integrationS > 0);
      let results = null;

      if (isValid) {
        const sefdJy = this.engine.computeSEFD(tsys.tSysK, ant.gainKJy);
        const totalAreaGeom = ant.areaGeomM2 * nAnt;
        const totalAreaEff = ant.areaEffM2 * nAnt;
        const numBaselines = nAnt > 1 ? (nAnt * (nAnt - 1)) / 2 : 0;

        const sens1s = this.engine.computeSensitivity(sefdJy, tsys.tSysK, p.bandwidthHz, 1.0, p.nPol, nAnt);
        const sens1h = this.engine.computeSensitivity(sefdJy, tsys.tSysK, p.bandwidthHz, 3600.0, p.nPol, nAnt);
        const sensCustom = this.engine.computeSensitivity(sefdJy, tsys.tSysK, p.bandwidthHz, p.integrationS, p.nPol, nAnt);

        const targetTimeS = this.engine.computeRequiredIntegrationTime(
          sefdJy,
          p.targetFluxUJy * 1e-6,
          p.targetSNR,
          p.bandwidthHz,
          p.nPol,
          nAnt
        );

        results = {
          valid: true,
          basis: 'MODEL_EXPECTED',
          telescope: this.activeTelescope || { name: 'Personalizado', id: 'custom' },
          modifiedFromPreset: this.isModified,
          params: { ...p, nAntennas: nAnt },
          freqHz: p.freqHz,
          ant: {
            ...ant,
            totalAreaGeom,
            totalAreaEff,
            numBaselines
          },
          tsys,
          sefdJy,
          sens1s,
          sens1h,
          sensCustom,
          targetTimeS
        };
      } else {
        results = {
          valid: false,
          basis: 'INVALID_INPUT',
          telescope: this.activeTelescope || { name: 'Personalizado', id: 'custom' },
          modifiedFromPreset: this.isModified,
          params: { ...p }
        };
      }

      this.lastResults = results;
      this._updateMetadata(results);
      this._updateDOM(results);
      this._renderAllPlots(results);

      return results;
    }

    _updateMetadata(r) {
      const preset = this.activeTelescope;
      const titleEl = document.getElementById('metaTitle');
      const statusEl = document.getElementById('metaModified');
      const descEl = document.getElementById('metaDesc');
      const locEl = document.getElementById('metaLocation');
      const archEl = document.getElementById('metaArch');
      const baseEl = document.getElementById('metaBaselines');

      if (titleEl && preset) titleEl.textContent = preset.name;
      if (statusEl) {
        statusEl.textContent = r.modifiedFromPreset ? ' (parámetros editados manualmente)' : '';
      }
      if (descEl && preset) descEl.textContent = preset.description;
      if (locEl && preset) locEl.textContent = preset.location;

      const nAnt = Math.floor(this.params.nAntennas);
      if (archEl) {
        if (!isFinite(nAnt) || nAnt < 1) {
          archEl.textContent = 'INDETERMINADO';
        } else if (nAnt === 1) {
          archEl.textContent = `Plato único (D = ${fmtNum(this.params.diameterM, 1)} m)`;
        } else {
          archEl.textContent = `Interferómetro (${nAnt} × ${fmtNum(this.params.diameterM, 1)} m)`;
        }
      }
      if (baseEl) {
        if (!isFinite(nAnt) || nAnt < 1) {
          baseEl.textContent = '—';
        } else if (nAnt === 1) {
          baseEl.textContent = 'No aplica (plato único)';
        } else {
          const nb = (nAnt * (nAnt - 1)) / 2;
          baseEl.textContent = `${nb.toLocaleString('es-AR')} líneas de base`;
        }
      }
    }

    _updateDOM(r) {
      const setVal = (id, text) => {
        const el = document.getElementById(id);
        if (el) el.textContent = text;
      };

      const warnEl = document.getElementById('validationNote');

      if (!r.valid) {
        if (warnEl) {
          warnEl.textContent = 'Revisá los parámetros ingresados: D, N_ant, η_ap, ν, Δν y τ deben ser positivos (y ε, T_rec, T_spill, PWV ≥ 0).';
          warnEl.hidden = false;
        }
        [
          'valSefd', 'valSensCustom', 'valSens1h', 'valDeltaT', 'valTargetTime',
          'valAreaEff', 'valGain', 'valRuzeEff', 'valHpbw',
          'valTSys', 'valTRec', 'valTAtm', 'valTCmb', 'valTGal', 'valTSpill',
          'pctTRec', 'pctTAtm', 'pctTCmb', 'pctTGal', 'pctTSpill',
          'valTau0', 'valAirmass', 'valTransAtm', 'valLambda'
        ].forEach(id => setVal(id, '—'));
        return;
      }

      if (warnEl) warnEl.hidden = true;

      // Primary radiometric table
      setVal('valSefd', r.sefdJy >= 1000 ? `${fmtNum(Math.round(r.sefdJy), 0)} Jy` : `${fmtNum(r.sefdJy, 2)} Jy`);
      setVal('valSensCustom', fmtFluxUJy(r.sensCustom.deltaSuJy));
      setVal('valSens1h', fmtFluxUJy(r.sens1h.deltaSuJy));
      setVal('valDeltaT', fmtTemp(r.sensCustom.deltaTK));
      setVal('valTargetTime', r.targetTimeS !== null ? fmtDuration(r.targetTimeS) : '—');

      // Antenna / optics
      const areaFmt = r.ant.totalAreaEff < 100
        ? `${fmtNum(r.ant.totalAreaEff, 2)} m²`
        : `${fmtNum(Math.round(r.ant.totalAreaEff), 0)} m²`;
      setVal('valAreaEff', areaFmt);
      setVal('valGain', `${fmtNum(r.ant.gainKJy, 4)} K/Jy`);
      setVal('valRuzeEff', `${fmtNum(r.ant.ruzeEff * 100, 1)} % / ${fmtNum(r.ant.totalEff * 100, 1)} %`);
      setVal('valHpbw', fmtBeam(r.ant));

      const lamCm = r.ant.wavelengthM * 100;
      setVal('valLambda', lamCm < 1 ? `${fmtNum(r.ant.wavelengthM * 1000, 2)} mm` : `${fmtNum(lamCm, 2)} cm`);

      // T_sys breakdown + percentage share
      const total = r.tsys.tSysK > 0 ? r.tsys.tSysK : 1;
      const pct = (part) => `${fmtNum((part / total) * 100, 1)} %`;

      setVal('valTRec', `${fmtNum(r.tsys.tRecK, 2)} K`);
      setVal('pctTRec', pct(r.tsys.tRecK));
      setVal('valTSpill', `${fmtNum(r.tsys.tSpillK, 2)} K`);
      setVal('pctTSpill', pct(r.tsys.tSpillK));
      setVal('valTAtm', `${fmtNum(r.tsys.tAtmK, 2)} K`);
      setVal('pctTAtm', pct(r.tsys.tAtmK));
      setVal('valTCmb', `${fmtNum(r.tsys.tCmbK, 2)} K`);
      setVal('pctTCmb', pct(r.tsys.tCmbK));
      setVal('valTGal', `${fmtNum(r.tsys.tGalK, 2)} K`);
      setVal('pctTGal', pct(r.tsys.tGalK));
      setVal('valTSys', `${fmtNum(r.tsys.tSysK, 2)} K`);

      setVal('valTau0', fmtNum(r.tsys.tau0, 4));
      setVal('valAirmass', fmtNum(r.tsys.airmass, 2));
      setVal('valTransAtm', `${fmtNum(r.tsys.transAtm * 100, 1)} %`);
    }

    _renderAllPlots(r) {
      if (!r || !r.valid) {
        this.plotter.renderSensitivityVsTime(null);
        this.plotter.renderSpectraVsFrequency(null);
        this._renderComparisonPlot();
        return;
      }

      const timeData = this.engine.generateSensitivityVsTimeCurve(
        r.sefdJy,
        r.params.bandwidthHz,
        r.params.nPol,
        r.params.nAntennas,
        0.1,
        86400.0,
        80
      );
      this.plotter.renderSensitivityVsTime({
        times: timeData.times,
        sensitivities: timeData.sensitivities,
        targetFluxUJy: r.params.targetFluxUJy,
        currentTauS: r.params.integrationS,
        currentSensUJy: r.sensCustom.deltaSuJy
      });

      const freqData = this.engine.generateSpectraVsFrequencyCurve(
        r.params.diameterM,
        r.params.apertureEff,
        r.params.surfaceRmsMm,
        r.params.tRecK,
        r.params.tSpillK,
        r.params.elevationDeg,
        r.params.pwvMm,
        140
      );
      this.plotter.renderSpectraVsFrequency({
        ...freqData,
        activeFreqGhz: r.params.freqHz / 1e9
      });

      this._renderComparisonPlot();
    }

    _renderComparisonPlot() {
      const activeId = this.activeTelescope ? this.activeTelescope.id : null;
      this.plotter.renderTelescopeComparison(this.catalogMetrics, activeId, this.compareScaleMode);
    }

    exportCSV() {
      if (!this.lastResults || !this.lastResults.valid) return;
      const r = this.lastResults;
      const timeData = this.engine.generateSensitivityVsTimeCurve(
        r.sefdJy,
        r.params.bandwidthHz,
        r.params.nPol,
        r.params.nAntennas,
        0.1,
        86400.0,
        100
      );

      let csv = [
        `# Radio Telescope Benchmark v2.0.0 — Analytical Model Export`,
        `# Basis: MODEL_EXPECTED (ideal radiometer, white noise, eta_s = 1)`,
        `# Observatory: ${r.telescope.name}${r.modifiedFromPreset ? ' (modified)' : ''}`,
        `# Frequency_GHz: ${(r.freqHz / 1e9).toFixed(4)}`,
        `# Bandwidth_MHz: ${(r.params.bandwidthHz / 1e6).toFixed(3)}`,
        `# SEFD_Jy: ${r.sefdJy.toFixed(4)}`,
        `# T_sys_K: ${r.tsys.tSysK.toFixed(3)}`,
        `time_s,sensitivity_uJy,sensitivity_mJy`
      ].join('\n') + '\n';

      for (let i = 0; i < timeData.times.length; i++) {
        csv += `${timeData.times[i].toFixed(3)},${timeData.sensitivities[i].toFixed(4)},${(timeData.sensitivities[i] / 1e3).toFixed(6)}\n`;
      }

      this._downloadFile(csv, `${r.telescope.id || 'telescope'}_radiometer_sensitivity.csv`, 'text/csv;charset=utf-8');
    }

    exportJSON() {
      if (!this.lastResults || !this.lastResults.valid) return;
      const jsonStr = JSON.stringify(this.lastResults, null, 2);
      this._downloadFile(jsonStr, `${this.lastResults.telescope.id || 'telescope'}_radiometer_benchmark.json`, 'application/json;charset=utf-8');
    }

    _downloadFile(content, filename, type) {
      const blob = new Blob([content], { type });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    window.app = new RadiometerApp();
  });
})(window);
