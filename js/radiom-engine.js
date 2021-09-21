/**
 * Radio Telescope Benchmark - Core Metrology & Radiometer Sensitivity Engine
 */

(function (window) {
  'use strict';

  const CONSTANTS = {
    C_LIGHT: 299792458.0,            // Speed of light (m/s)
    KB_J_K: 1.380649e-23,            // Boltzmann constant (J/K)
    JY_TO_W_M2_HZ: 1e-26,            // 1 Jy = 10^-26 W/(m^2 Hz)
    KB_JY: 1.380649e-23 / 1e-26,     // 1380.649 Jy * m^2 / K
    T_CMB: 2.7255,                   // Cosmic Microwave Background (K)
    T_ATM_PHYS: 275.0                // Mean physical temperature of troposphere (K)
  };

  class RadiometerEngine {
    constructor() {
      this.constants = CONSTANTS;
      this.audioCtx = null;
      this.noiseNode = null;
      this.signalNode = null;
      this.gainNode = null;
      this.isAudioRunning = false;
    }

    /**
     * Calculates antenna geometric area, Ruze efficiency, effective area, gain, and beamwidth.
     * @param {number} diameterM Dish diameter in meters
     * @param {number} apertureEff Baseline aperture efficiency (e.g. 0.65)
     * @param {number} surfaceRmsMm Dish surface RMS error in mm
     * @param {number} freqHz Observing frequency in Hz
     */
    computeAntennaMetrics(diameterM, apertureEff = 0.65, surfaceRmsMm = 0.5, freqHz = 1.42e9) {
      const lambda = CONSTANTS.C_LIGHT / freqHz;
      const surfaceRmsM = surfaceRmsMm * 1e-3;

      // Ruze's Law: eta_ruze = exp(-(4 * pi * epsilon / lambda)^2)
      const phaseJitter = (4.0 * Math.PI * surfaceRmsM) / lambda;
      const ruzeEff = Math.exp(-Math.pow(phaseJitter, 2));

      // Geometric area of circular dish: pi * (D/2)^2
      const areaGeom = Math.PI * Math.pow(diameterM / 2.0, 2);

      // Total effective collecting area: eta_ap * eta_ruze * A_geom
      const totalEff = Math.max(0.001, apertureEff * ruzeEff);
      const areaEff = totalEff * areaGeom;

      // Antenna Gain in K/Jy: G = A_eff / (2 * k_B)
      const gainKJy = areaEff / (2.0 * CONSTANTS.KB_JY);

      // Half-Power Beamwidth (HPBW) in degrees: theta_HPBW ~ 1.22 * lambda / D
      const hpbwRad = 1.22 * (lambda / diameterM);
      const hpbwDeg = hpbwRad * (180.0 / Math.PI);
      const hpbwArcmin = hpbwDeg * 60.0;
      const hpbwArcsec = hpbwDeg * 3600.0;

      return {
        wavelengthM: lambda,
        areaGeomM2: areaGeom,
        ruzeEff: ruzeEff,
        totalEff: totalEff,
        areaEffM2: areaEff,
        gainKJy: gainKJy,
        hpbwDeg: hpbwDeg,
        hpbwArcmin: hpbwArcmin,
        hpbwArcsec: hpbwArcsec
      };
    }

    /**
     * Computes atmospheric opacity at zenith tau_0 as a function of frequency and PWV.
     * Includes 22.2 GHz H2O line, 60 GHz O2 complex, and continuum.
     */
    computeAtmosphericOpacity(freqHz, pwvMm = 2.0) {
      const freqGhz = freqHz / 1e9;
      if (freqGhz < 0.1) return 0.001;

      // Empirical model for tropospheric opacity:
      // O2 dry component:
      const o2Continuum = 0.005 * Math.pow(freqGhz / 10.0, 0.4);
      const o2Resonance = 0.85 / (1.0 + Math.pow((freqGhz - 60.0) / 4.0, 2));

      // H2O wet component:
      const h2oContinuum = 0.00015 * pwvMm * Math.pow(freqGhz, 1.3);
      const h2oResonance = (0.012 * pwvMm) / (1.0 + Math.pow((freqGhz - 22.235) / 2.5, 2));

      return o2Continuum + o2Resonance + h2oContinuum + h2oResonance;
    }

    /**
     * Computes the complete System Noise Temperature (T_sys) budget:
     * T_sys = T_rec + T_spill + T_atm + T_cmb_att + T_gal
     */
    computeSystemTemperature(freqHz, elevationDeg = 45.0, tRecK = 25.0, tSpillK = 5.0, pwvMm = 2.0) {
      const elRad = Math.max(5.0, elevationDeg) * (Math.PI / 180.0);
      const airmass = 1.0 / Math.sin(elRad);

      const tau0 = this.computeAtmosphericOpacity(freqHz, pwvMm);
      const tauAirmass = tau0 * airmass;
      const transAtm = Math.exp(-tauAirmass);

      // Atmospheric emission: T_atm = T_phys * (1 - trans)
      const tAtmK = CONSTANTS.T_ATM_PHYS * (1.0 - transAtm);

      // Attenuated CMB:
      const tCmbK = CONSTANTS.T_CMB * transAtm;

      // Galactic synchrotron background: T_gal ~ 25 * (408 MHz / nu)^2.75
      const freqMhz = freqHz / 1e6;
      let tGalK = 0.0;
      if (freqMhz < 10000.0) {
        tGalK = 25.0 * Math.pow(408.0 / Math.max(10.0, freqMhz), 2.75);
      }

      const tSysK = tRecK + tSpillK + tAtmK + tCmbK + tGalK;

      return {
        freqHz,
        elevationDeg,
        airmass,
        tau0,
        transAtm,
        tRecK,
        tSpillK,
        tAtmK,
        tCmbK,
        tGalK,
        tSysK
      };
    }

    /**
     * Computes System Equivalent Flux Density: SEFD = T_sys / Gain [Jy]
     */
    computeSEFD(tSysK, gainKJy) {
      if (gainKJy <= 0) return 1e9;
      return tSysK / gainKJy;
    }

    /**
     * Computes radiometric sensitivities:
     * - Temperature sensitivity: Delta_T = T_sys / sqrt(B * tau * N_p)
     * - Flux density sensitivity: Delta_S = SEFD / sqrt(N_ant * (N_ant - 1) * B * tau * N_p)
     */
    computeSensitivity(sefdJy, tSysK, bandwidthHz, integrationS, nPol = 2, nAntennas = 1) {
      if (bandwidthHz <= 0 || integrationS <= 0) {
        return { deltaTK: 0, deltaSJy: 0, deltaSmJy: 0, deltaSuJy: 0 };
      }

      const numBaselines = nAntennas > 1 ? (nAntennas * (nAntennas - 1)) / 2.0 : 1.0;
      const factorSingle = Math.sqrt(bandwidthHz * integrationS * nPol);

      // Ideal radiometer equation for temperature
      const deltaTK = tSysK / factorSingle;

      // Point-source sensitivity in Flux Density
      let deltaSJy = 0.0;
      if (nAntennas === 1) {
        deltaSJy = sefdJy / factorSingle;
      } else {
        // Interferometer array: denom = sqrt(N_ant * (N_ant - 1) * B * tau * N_p)
        const factorArray = Math.sqrt(nAntennas * (nAntennas - 1) * bandwidthHz * integrationS * nPol);
        deltaSJy = sefdJy / factorArray;
      }

      return {
        deltaTK,
        deltaSJy,
        deltaSmJy: deltaSJy * 1e3,
        deltaSuJy: deltaSJy * 1e6,
        numBaselines: nAntennas > 1 ? numBaselines : 0
      };
    }

    /**
     * Estimates required integration time for a target flux and desired SNR.
     */
    computeRequiredIntegrationTime(sefdJy, targetFluxJy, desiredSNR = 5.0, bandwidthHz = 50e6, nPol = 2, nAntennas = 1) {
      if (targetFluxJy <= 0 || desiredSNR <= 0) return 0;
      // Sensitivity for 1 second integration
      const sens1s = this.computeSensitivity(sefdJy, 1.0, bandwidthHz, 1.0, nPol, nAntennas).deltaSJy;
      const tau = Math.pow((desiredSNR * sens1s) / targetFluxJy, 2);
      return tau;
    }

    /**
     * Generates a curve of sensitivity Delta_S vs Integration Time tau (log-log scale).
     */
    generateSensitivityVsTimeCurve(sefdJy, bandwidthHz, nPol = 2, nAntennas = 1, tauMin = 0.1, tauMax = 86400.0, numPoints = 60) {
      const times = [];
      const sensitivities = [];

      const logMin = Math.log10(tauMin);
      const logMax = Math.log10(tauMax);
      const step = (logMax - logMin) / (numPoints - 1);

      for (let i = 0; i < numPoints; i++) {
        const tau = Math.pow(10, logMin + i * step);
        const sens = this.computeSensitivity(sefdJy, 1.0, bandwidthHz, tau, nPol, nAntennas).deltaSuJy;
        times.push(tau);
        sensitivities.push(sens);
      }

      return { times, sensitivities };
    }

    /**
     * Generates SEFD and Aperture Efficiency vs Frequency (100 MHz to 100 GHz).
     */
    generateSpectraVsFrequencyCurve(diameterM, apertureEff, surfaceRmsMm, tRecK, elevationDeg, pwvMm, nAntennas = 1, numPoints = 80) {
      const freqs = [];
      const sefds = [];
      const efficiencies = [];
      const hpbws = [];

      const logMin = Math.log10(0.1e9);  // 100 MHz
      const logMax = Math.log10(100.0e9); // 100 GHz
      const step = (logMax - logMin) / (numPoints - 1);

      for (let i = 0; i < numPoints; i++) {
        const freq = Math.pow(10, logMin + i * step);
        const ant = this.computeAntennaMetrics(diameterM, apertureEff, surfaceRmsMm, freq);
        const tsys = this.computeSystemTemperature(freq, elevationDeg, tRecK, 5.0, pwvMm);
        const sefd = this.computeSEFD(tsys.tSysK, ant.gainKJy);

        freqs.push(freq / 1e9); // GHz
        sefds.push(sefd);
        efficiencies.push(ant.totalEff * 100.0); // %
        hpbws.push(ant.hpbwArcmin);
      }

      return { freqs, sefds, efficiencies, hpbws };
    }

    /**
     * Web Audio Radiometer Simulator:
     * Synthesizes audio illustrating the radiometer equation:
     * Thermal white noise level drops as integration time accumulates (1 / sqrt(tau)),
     * allowing a faint astronomical radio beacon to emerge out of the background hiss.
     */
    initAudio() {
      if (!this.audioCtx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        this.audioCtx = new AudioContext();
      }
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }
    }

    stopAudio() {
      this.isAudioRunning = false;
      if (this.noiseNode) {
        try { this.noiseNode.stop(); this.noiseNode.disconnect(); } catch (e) {}
        this.noiseNode = null;
      }
      if (this.signalNode) {
        try { this.signalNode.stop(); this.signalNode.disconnect(); } catch (e) {}
        this.signalNode = null;
      }
    }

    startRadiometerAudio(targetSNR = 5.0, totalDurationSec = 8.0, onProgress = null, onComplete = null) {
      this.initAudio();
      this.stopAudio();
      this.isAudioRunning = true;

      const ctx = this.audioCtx;
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);

      // Generate Gaussian white noise
      for (let i = 0; i < bufferSize; i++) {
        const u1 = Math.max(1e-12, Math.random());
        const u2 = Math.random();
        output[i] = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2) * 0.15;
      }

      const noiseSource = ctx.createBufferSource();
      noiseSource.buffer = noiseBuffer;
      noiseSource.loop = true;

      // Bandpass filter for receiver bandwidth (e.g. 1000 Hz center, Q=4)
      const bpf = ctx.createBiquadFilter();
      bpf.type = 'bandpass';
      bpf.frequency.value = 880;
      bpf.Q.value = 6.0;

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.4, ctx.currentTime);

      noiseSource.connect(bpf);
      bpf.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noiseSource.start();
      this.noiseNode = noiseSource;

      // Astronomical beacon signal (sinusoidal tone hidden beneath noise)
      const beaconOsc = ctx.createOscillator();
      beaconOsc.type = 'sine';
      beaconOsc.frequency.value = 880; // 880 Hz

      const beaconGain = ctx.createGain();
      // Start faint:
      beaconGain.gain.setValueAtTime(0.005, ctx.currentTime);
      beaconOsc.connect(beaconGain);
      beaconGain.connect(ctx.destination);
      beaconOsc.start();
      this.signalNode = beaconOsc;

      const startTime = performance.now();

      const loop = () => {
        if (!this.isAudioRunning) return;
        const elapsed = (performance.now() - startTime) / 1000.0;
        const progress = Math.min(1.0, elapsed / totalDurationSec);

        // Effective integration time simulated: 1s to 10000s
        const tauSim = 1.0 + progress * progress * 9999.0;
        const noiseReduction = 1.0 / Math.sqrt(tauSim);
        const signalVolume = Math.min(0.25, 0.01 + (targetSNR / 5.0) * progress * 0.22);

        noiseGain.gain.setValueAtTime(Math.max(0.01, 0.35 * noiseReduction), ctx.currentTime);
        beaconGain.gain.setValueAtTime(signalVolume, ctx.currentTime);

        if (onProgress) {
          onProgress(progress, tauSim, Math.min(targetSNR, targetSNR * progress));
        }

        if (progress < 1.0) {
          requestAnimationFrame(loop);
        } else {
          this.isAudioRunning = false;
          if (onComplete) onComplete();
        }
      };
      requestAnimationFrame(loop);
    }
  }

  window.RadiometerEngine = RadiometerEngine;
})(window);
