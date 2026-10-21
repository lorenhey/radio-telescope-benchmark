/**
 * Radio Telescope Benchmark - Main Application Controller
 */

(function (window) {
  'use strict';

  class RadiometerApp {
    constructor() {
      this.engine = new window.RadiometerEngine();
      this.catalog = window.RadiometerCatalog || [];
      this.activeTelescope = null;

      // Current parameters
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
      this.cli = new window.RadiometerCLI('cliContainer', this);

      this._initDOM();
      this._bindEvents();

      // Load initial telescope (VLA)
      this.loadTelescope('vla-27');
    }

    _initDOM() {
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
    }

    _bindEvents() {
      // Tab navigation
      document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const target = btn.getAttribute('data-tab');
          this.switchTab(target);
        });
      });

      // Telescope preset select
      const select = document.getElementById('telescopeSelect');
      if (select) {
        select.addEventListener('change', (e) => {
          this.loadTelescope(e.target.value);
        });
      }

      // Input change listeners
      const bindNum = (id, paramKey) => {
        const el = document.getElementById(id);
        if (el) {
          el.addEventListener('input', (e) => {
            const val = parseFloat(e.target.value);
            if (!isNaN(val)) {
              this.params[paramKey] = val;
              this.recalculate();
            }
          });
        }
      };

      bindNum('inputDiameter', 'diameterM');
      bindNum('inputAntennas', 'nAntennas');
      bindNum('inputApertureEff', 'apertureEff');
      bindNum('inputSurfaceRms', 'surfaceRmsMm');
      bindNum('inputTRec', 'tRecK');
      bindNum('inputTSpill', 'tSpillK');
      bindNum('inputElevation', 'elevationDeg');
      bindNum('inputPwv', 'pwvMm');
      bindNum('inputIntegration', 'integrationS');
      bindNum('inputTargetFlux', 'targetFluxUJy');
      bindNum('inputTargetSNR', 'targetSNR');

      // Frequency / Bandwidth inputs
      const freqInput = document.getElementById('inputFreqGhz');
      if (freqInput) {
        freqInput.addEventListener('input', (e) => {
          const ghz = parseFloat(e.target.value);
          if (!isNaN(ghz)) {
            this.params.freqHz = ghz * 1e9;
            this.recalculate();
          }
        });
      }

      const bwInput = document.getElementById('inputBwMhz');
      if (bwInput) {
        bwInput.addEventListener('input', (e) => {
          const mhz = parseFloat(e.target.value);
          if (!isNaN(mhz)) {
            this.params.bandwidthHz = mhz * 1e6;
            this.recalculate();
          }
        });
      }

      // Polarization Radio buttons
      document.querySelectorAll('input[name="nPolRadio"]').forEach(r => {
        r.addEventListener('change', (e) => {
          this.params.nPol = parseInt(e.target.value, 10);
          this.recalculate();
        });
      });

      // Audio Simulator Controls
      const playBtn = document.getElementById('playAudioBtn');
      const stopBtn = document.getElementById('stopAudioBtn');
      const audioDurationSlider = document.getElementById('audioDurationSlider');
      const audioDurationVal = document.getElementById('audioDurationVal');

      if (audioDurationSlider) {
        audioDurationSlider.addEventListener('input', (e) => {
          if (audioDurationVal) audioDurationVal.textContent = `${e.target.value}s`;
        });
      }

      if (playBtn) {
        playBtn.addEventListener('click', () => {
          const dur = parseFloat(audioDurationSlider ? audioDurationSlider.value : '8.0');
          this.playAudioSimulation(dur);
        });
      }

      if (stopBtn) {
        stopBtn.addEventListener('click', () => {
          this.engine.stopAudio();
          this._updateAudioStatus(false);
        });
      }

      // Export Buttons
      const exportCsvBtn = document.getElementById('exportCsvBtn');
      const exportJsonBtn = document.getElementById('exportJsonBtn');
      if (exportCsvBtn) exportCsvBtn.addEventListener('click', () => this.exportCSV());
      if (exportJsonBtn) exportJsonBtn.addEventListener('click', () => this.exportJSON());

      // Resize window
      window.addEventListener('resize', () => {
        if (this.lastResults) {
          this._renderActivePlots(this.lastResults);
        }
      });
    }

    switchTab(tabId) {
      document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-tab') === tabId);
      });
      document.querySelectorAll('.tab-pane').forEach(pane => {
        pane.classList.toggle('active', pane.id === `tab-${tabId}`);
      });

      setTimeout(() => {
        if (this.lastResults) {
          this._renderActivePlots(this.lastResults);
        }
        if (window.renderMathInElement) {
          window.renderMathInElement(document.body, {
            delimiters: [
              { left: '$$', right: '$$', display: true },
              { left: '\\[', right: '\\]', display: true },
              { left: '\\(', right: '\\)', display: false },
              { left: '$', right: '$', display: false }
            ]
          });
        }
      }, 50);
    }

    loadTelescope(id) {
      const found = this.catalog.find(t => t.id === id);
      if (!found) return false;

      this.activeTelescope = found;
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
        integrationS: this.params.integrationS,
        targetFluxUJy: this.params.targetFluxUJy,
        targetSNR: this.params.targetSNR
      };

      // Sync form fields
      const setInput = (elId, val) => {
        const el = document.getElementById(elId);
        if (el) el.value = val;
      };

      setInput('inputDiameter', this.params.diameterM);
      setInput('inputAntennas', this.params.nAntennas);
      setInput('inputApertureEff', this.params.apertureEff);
      setInput('inputSurfaceRms', this.params.surfaceRmsMm);
      setInput('inputFreqGhz', (this.params.freqHz / 1e9).toFixed(3));
      setInput('inputBwMhz', (this.params.bandwidthHz / 1e6).toFixed(1));
      setInput('inputTRec', this.params.tRecK);
      setInput('inputTSpill', this.params.tSpillK);
      setInput('inputElevation', this.params.elevationDeg);
      setInput('inputPwv', this.params.pwvMm);

      // Metadata card
      const titleEl = document.getElementById('metaTitle');
      const descEl = document.getElementById('metaDesc');
      const locEl = document.getElementById('metaLocation');
      const typeEl = document.getElementById('metaType');

      if (titleEl) titleEl.textContent = found.name;
      if (descEl) descEl.textContent = found.description;
      if (locEl) locEl.textContent = found.location;
      if (typeEl) typeEl.textContent = found.type === 'interferometer' ? `Arreglo (${found.nAntennas} antenas)` : 'Plato Parabólico Único';

      return this.recalculate();
    }

    updateDishParams(diameterM, apertureEff, surfaceRmsMm) {
      this.params.diameterM = diameterM;
      if (apertureEff !== undefined) this.params.apertureEff = apertureEff;
      if (surfaceRmsMm !== undefined) this.params.surfaceRmsMm = surfaceRmsMm;
      return this.recalculate();
    }

    updateArrayParams(nAntennas, diameterM) {
      this.params.nAntennas = nAntennas;
      if (diameterM) this.params.diameterM = diameterM;
      return this.recalculate();
    }

    updateNoiseParams(tRecK, elevationDeg, pwvMm) {
      this.params.tRecK = tRecK;
      if (elevationDeg !== undefined) this.params.elevationDeg = elevationDeg;
      if (pwvMm !== undefined) this.params.pwvMm = pwvMm;
      return this.recalculate();
    }

    computeTargetTime(fluxUJy, desiredSNR) {
      const sefd = this.lastResults ? this.lastResults.sefdJy : 300.0;
      const tau = this.engine.computeRequiredIntegrationTime(
        sefd,
        fluxUJy * 1e-6,
        desiredSNR,
        this.params.bandwidthHz,
        this.params.nPol,
        this.params.nAntennas
      );
      return tau;
    }

    recalculate() {
      const p = this.params;
      const ant = this.engine.computeAntennaMetrics(p.diameterM, p.apertureEff, p.surfaceRmsMm, p.freqHz);
      const tsys = this.engine.computeSystemTemperature(p.freqHz, p.elevationDeg, p.tRecK, p.tSpillK, p.pwvMm);
      const sefdJy = this.engine.computeSEFD(tsys.tSysK, ant.gainKJy);

      // Total collecting area across array
      const totalAreaGeom = ant.areaGeomM2 * p.nAntennas;
      const totalAreaEff = ant.areaEffM2 * p.nAntennas;

      // Sensitivities
      const sens1s = this.engine.computeSensitivity(sefdJy, tsys.tSysK, p.bandwidthHz, 1.0, p.nPol, p.nAntennas);
      const sens1h = this.engine.computeSensitivity(sefdJy, tsys.tSysK, p.bandwidthHz, 3600.0, p.nPol, p.nAntennas);
      const sensCustom = this.engine.computeSensitivity(sefdJy, tsys.tSysK, p.bandwidthHz, p.integrationS, p.nPol, p.nAntennas);

      // Target time calculation
      const targetTimeS = this.engine.computeRequiredIntegrationTime(
        sefdJy,
        p.targetFluxUJy * 1e-6,
        p.targetSNR,
        p.bandwidthHz,
        p.nPol,
        p.nAntennas
      );

      const results = {
        telescope: this.activeTelescope || { name: 'Personalizado', id: 'custom' },
        params: p,
        freqHz: p.freqHz,
        ant: {
          ...ant,
          totalAreaGeom,
          totalAreaEff
        },
        tsys,
        sefdJy,
        sens1s,
        sens1h,
        sensCustom,
        targetTimeS
      };

      this.lastResults = results;
      this._updateDOM(results);
      this._renderActivePlots(results);

      return results;
    }

    _updateDOM(r) {
      const setVal = (id, text) => {
        const el = document.getElementById(id);
        if (el) el.textContent = text;
      };

      // Summary indicators
      setVal('valSefd', `${r.sefdJy < 1000 ? r.sefdJy.toFixed(2) : Math.round(r.sefdJy).toLocaleString()} Jy`);
      setVal('valSensCustom', `${r.sensCustom.deltaSuJy < 1000 ? r.sensCustom.deltaSuJy.toFixed(2) + ' μJy' : (r.sensCustom.deltaSuJy / 1e3).toFixed(3) + ' mJy'}`);
      setVal('valSens1h', `${r.sens1h.deltaSuJy < 1000 ? r.sens1h.deltaSuJy.toFixed(2) + ' μJy' : (r.sens1h.deltaSuJy / 1e3).toFixed(3) + ' mJy'}`);
      setVal('valDeltaT', `${(r.sensCustom.deltaTK * 1e3).toFixed(3)} mK`);

      // Antenna specs
      setVal('valAreaEff', `${Math.round(r.ant.totalAreaEff).toLocaleString()} m²`);
      setVal('valGain', `${r.ant.gainKJy.toFixed(4)} K/Jy`);
      setVal('valRuzeEff', `${(r.ant.ruzeEff * 100).toFixed(1)}%`);
      setVal('valTotalEff', `${(r.ant.totalEff * 100).toFixed(1)}%`);
      setVal('valHpbw', `${r.ant.hpbwArcmin < 1.0 ? r.ant.hpbwArcsec.toFixed(1) + '″' : r.ant.hpbwArcmin.toFixed(2) + '′'}`);

      // System Noise Breakdown
      setVal('valTSys', `${r.tsys.tSysK.toFixed(1)} K`);
      setVal('valTRec', `${r.tsys.tRecK.toFixed(1)} K`);
      setVal('valTAtm', `${r.tsys.tAtmK.toFixed(2)} K`);
      setVal('valTCmb', `${r.tsys.tCmbK.toFixed(2)} K`);
      setVal('valTGal', `${r.tsys.tGalK.toFixed(2)} K`);
      setVal('valTSpill', `${r.tsys.tSpillK.toFixed(1)} K`);
      setVal('valTau0', `${r.tsys.tau0.toFixed(4)}`);

      // Target Source Integration
      const t = r.targetTimeS;
      const tStr = t < 60 ? `${t.toFixed(1)} s` : t < 3600 ? `${(t / 60).toFixed(1)} min` : `${(t / 3600).toFixed(2)} h`;
      setVal('valTargetTime', tStr);
    }

    _renderActivePlots(r) {
      // 1. Sensitivity vs Integration Time
      const timeData = this.engine.generateSensitivityVsTimeCurve(
        r.sefdJy,
        r.params.bandwidthHz,
        r.params.nPol,
        r.params.nAntennas,
        0.1,
        86400.0,
        60
      );
      this.plotter.renderSensitivityVsTime({
        times: timeData.times,
        sensitivities: timeData.sensitivities,
        targetFluxUJy: r.params.targetFluxUJy,
        currentTauS: r.params.integrationS
      });

      // 2. Spectra vs Frequency
      const freqData = this.engine.generateSpectraVsFrequencyCurve(
        r.params.diameterM,
        r.params.apertureEff,
        r.params.surfaceRmsMm,
        r.params.tRecK,
        r.params.elevationDeg,
        r.params.pwvMm,
        r.params.nAntennas,
        80
      );
      this.plotter.renderSpectraVsFrequency(freqData);

      // 3. Comparison Chart
      this.plotter.renderTelescopeComparison(this.catalog, r.telescope.id);
    }

    playAudioSimulation(durationSec = 8.0) {
      this._updateAudioStatus(true);
      this.engine.startRadiometerAudio(
        this.params.targetSNR,
        durationSec,
        (progress, simTau, currentSNR) => {
          const progBar = document.getElementById('audioProgressBar');
          if (progBar) progBar.style.width = `${(progress * 100).toFixed(1)}%`;
          const readout = document.getElementById('audioReadout');
          if (readout) {
            readout.textContent = `τ_sim: ${simTau < 60 ? simTau.toFixed(0) + 's' : (simTau / 60).toFixed(1) + 'min'} | SNR alcanzado: ${currentSNR.toFixed(1)}σ`;
          }
        },
        () => {
          this._updateAudioStatus(false);
        }
      );
    }

    _updateAudioStatus(isRunning) {
      const playBtn = document.getElementById('playAudioBtn');
      const statusText = document.getElementById('audioStatusText');
      if (playBtn) {
        playBtn.classList.toggle('playing', isRunning);
        playBtn.innerHTML = isRunning ? '<i class="fas fa-volume-up fa-spin"></i> Integrando Ruido...' : '<i class="fas fa-play"></i> Simular Integración Radiométrica';
      }
      if (statusText) {
        statusText.textContent = isRunning ? 'Reducción de fluctuaciones σ ∝ 1/√(Δν·τ) en progreso...' : 'Listo';
      }
    }

    exportCSV() {
      if (!this.lastResults) return;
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

      let csv = `# Radio Telescope Benchmark v2.0.0 Export\n# Observatory: ${r.telescope.name}\n# Frequency: ${(r.freqHz / 1e9).toFixed(3)} GHz\n# SEFD: ${r.sefdJy.toFixed(3)} Jy\n# T_sys: ${r.tsys.tSysK.toFixed(2)} K\ntime_s,sensitivity_uJy,sensitivity_mJy\n`;
      for (let i = 0; i < timeData.times.length; i++) {
        csv += `${timeData.times[i].toFixed(3)},${timeData.sensitivities[i].toFixed(4)},${(timeData.sensitivities[i] / 1e3).toFixed(6)}\n`;
      }

      this._downloadFile(csv, `${r.telescope.id || 'telescope'}_radiometer_sensitivity.csv`, 'text/csv');
    }

    exportJSON() {
      if (!this.lastResults) return;
      const jsonStr = JSON.stringify(this.lastResults, null, 2);
      this._downloadFile(jsonStr, `${this.lastResults.telescope.id || 'telescope'}_radiometer_benchmark.json`, 'application/json');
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
