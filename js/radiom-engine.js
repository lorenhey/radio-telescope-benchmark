/**
 * Radio Telescope Benchmark - Analytical Radiometer & Antenna Model Engine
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
    }

    /**
     * Calculates antenna geometric area, Ruze efficiency, effective area, gain, and diffraction HPBW model.
     * @param {number} diameterM Dish diameter in meters
     * @param {number} apertureEff Baseline aperture efficiency (0..1)
     * @param {number} surfaceRmsMm Dish surface RMS error in mm
     * @param {number} freqHz Observing frequency in Hz
     */
    computeAntennaMetrics(diameterM, apertureEff = 0.65, surfaceRmsMm = 0.5, freqHz = 1.42e9) {
      if (!(diameterM > 0) || !(freqHz > 0) || !(apertureEff > 0) || surfaceRmsMm < 0) {
        return null;
      }

      const lambda = CONSTANTS.C_LIGHT / freqHz;
      const surfaceRmsM = surfaceRmsMm * 1e-3;

      // Ruze's Law: eta_ruze = exp(-(4 * pi * epsilon / lambda)^2)
      const phaseJitter = (4.0 * Math.PI * surfaceRmsM) / lambda;
      const ruzeEff = Math.exp(-Math.pow(phaseJitter, 2));

      // Geometric area of circular dish: pi * (D/2)^2
      const areaGeom = Math.PI * Math.pow(diameterM / 2.0, 2);

      // Total effective collecting area per antenna: eta_ap * eta_ruze * A_geom
      const totalEff = Math.max(1e-9, apertureEff * ruzeEff);
      const areaEff = totalEff * areaGeom;

      // Antenna Gain in K/Jy: G = A_eff / (2 * k_B)
      const gainKJy = areaEff / (2.0 * CONSTANTS.KB_JY);

      // Ideal diffraction HPBW model (uniform circular aperture): 1.22 * lambda / D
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
     * Simplified empirical tropospheric zenith opacity tau_0 vs frequency and PWV.
     * Models dry O2 continuum + 60 GHz resonance and wet H2O continuum + 22.235 GHz resonance.
     */
    computeAtmosphericOpacity(freqHz, pwvMm = 2.0) {
      const freqGhz = freqHz / 1e9;
      if (freqGhz < 0.1) return 0.001;
      const safePwv = Math.max(0.0, pwvMm);

      const o2Continuum = 0.005 * Math.pow(freqGhz / 10.0, 0.4);
      const o2Resonance = 0.85 / (1.0 + Math.pow((freqGhz - 60.0) / 4.0, 2));

      const h2oContinuum = 0.00015 * safePwv * Math.pow(freqGhz, 1.3);
      const h2oResonance = (0.012 * safePwv) / (1.0 + Math.pow((freqGhz - 22.235) / 2.5, 2));

      return o2Continuum + o2Resonance + h2oContinuum + h2oResonance;
    }

    /**
     * Computes System Noise Temperature (T_sys) analytical budget:
     * T_sys = T_rec + T_spill + T_atm + T_cmb_att + T_gal
     */
    computeSystemTemperature(freqHz, elevationDeg = 45.0, tRecK = 25.0, tSpillK = 5.0, pwvMm = 2.0) {
      if (!(freqHz > 0) || tRecK < 0 || tSpillK < 0 || pwvMm < 0) {
        return null;
      }

      const clampedEl = Math.min(90.0, Math.max(5.0, elevationDeg));
      const elRad = clampedEl * (Math.PI / 180.0);
      const airmass = 1.0 / Math.sin(elRad);

      const tau0 = this.computeAtmosphericOpacity(freqHz, pwvMm);
      const tauAirmass = tau0 * airmass;
      const transAtm = Math.exp(-tauAirmass);

      // Atmospheric emission: T_atm = T_phys * (1 - exp(-tau * airmass))
      const tAtmK = CONSTANTS.T_ATM_PHYS * (1.0 - transAtm);

      // Attenuated CMB
      const tCmbK = CONSTANTS.T_CMB * transAtm;

      // Galactic synchrotron background approximation below 10 GHz
      const freqMhz = freqHz / 1e6;
      let tGalK = 0.0;
      if (freqMhz < 10000.0) {
        tGalK = 25.0 * Math.pow(408.0 / Math.max(10.0, freqMhz), 2.75);
      }

      const tSysK = tRecK + tSpillK + tAtmK + tCmbK + tGalK;

      return {
        freqHz,
        elevationDeg: clampedEl,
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
     * System Equivalent Flux Density: SEFD = T_sys / Gain [Jy]
     */
    computeSEFD(tSysK, gainKJy) {
      if (!(gainKJy > 0) || !(tSysK >= 0)) return null;
      return tSysK / gainKJy;
    }

    /**
     * Ideal radiometer sensitivities (assuming white noise, eta_s = 1, natural weighting for arrays):
     * - Temperature sensitivity: Delta_T = T_sys / sqrt(B * tau * N_p)
     * - Flux density sensitivity (N=1): Delta_S = SEFD / sqrt(B * tau * N_p)
     * - Flux density sensitivity (N>=2): Delta_S = SEFD / sqrt(N * (N - 1) * B * tau * N_p)
     */
    computeSensitivity(sefdJy, tSysK, bandwidthHz, integrationS, nPol = 2, nAntennas = 1) {
      if (!(sefdJy > 0) || !(bandwidthHz > 0) || !(integrationS > 0) || !(nPol > 0) || !(nAntennas >= 1)) {
        return null;
      }

      const nAnt = Math.floor(nAntennas);
      const numBaselines = nAnt > 1 ? (nAnt * (nAnt - 1)) / 2 : 0;
      const factorSingle = Math.sqrt(bandwidthHz * integrationS * nPol);

      const deltaTK = tSysK / factorSingle;

      let deltaSJy;
      if (nAnt === 1) {
        deltaSJy = sefdJy / factorSingle;
      } else {
        const factorArray = Math.sqrt(nAnt * (nAnt - 1) * bandwidthHz * integrationS * nPol);
        deltaSJy = sefdJy / factorArray;
      }

      return {
        deltaTK,
        deltaSJy,
        deltaSmJy: deltaSJy * 1e3,
        deltaSuJy: deltaSJy * 1e6,
        numBaselines
      };
    }

    /**
     * Required integration time tau [s] for target flux density [Jy] and desired SNR.
     */
    computeRequiredIntegrationTime(sefdJy, targetFluxJy, desiredSNR = 5.0, bandwidthHz = 50e6, nPol = 2, nAntennas = 1) {
      if (!(sefdJy > 0) || !(targetFluxJy > 0) || !(desiredSNR > 0) || !(bandwidthHz > 0) || !(nAntennas >= 1)) {
        return null;
      }
      const sens1s = this.computeSensitivity(sefdJy, 1.0, bandwidthHz, 1.0, nPol, nAntennas);
      if (!sens1s) return null;
      return Math.pow((desiredSNR * sens1s.deltaSJy) / targetFluxJy, 2);
    }

    /**
     * Generates Delta_S [uJy] vs Integration Time tau [s] curve on log-spaced grid.
     */
    generateSensitivityVsTimeCurve(sefdJy, bandwidthHz, nPol = 2, nAntennas = 1, tauMin = 0.1, tauMax = 86400.0, numPoints = 80) {
      const times = [];
      const sensitivities = [];
      if (!(sefdJy > 0) || !(bandwidthHz > 0)) return { times, sensitivities };

      const logMin = Math.log10(tauMin);
      const logMax = Math.log10(tauMax);
      const step = (logMax - logMin) / (numPoints - 1);

      for (let i = 0; i < numPoints; i++) {
        const tau = Math.pow(10, logMin + i * step);
        const sens = this.computeSensitivity(sefdJy, 1.0, bandwidthHz, tau, nPol, nAntennas);
        if (sens) {
          times.push(tau);
          sensitivities.push(sens.deltaSuJy);
        }
      }

      return { times, sensitivities };
    }

    /**
     * Generates SEFD [Jy] and total aperture efficiency [%] vs Frequency (0.1 GHz to 300 GHz).
     */
    generateSpectraVsFrequencyCurve(
      diameterM,
      apertureEff,
      surfaceRmsMm,
      tRecK,
      tSpillK,
      elevationDeg,
      pwvMm,
      numPoints = 140
    ) {
      const freqs = [];
      const sefds = [];
      const efficiencies = [];
      const ruzeEfficiencies = [];

      if (!(diameterM > 0) || !(apertureEff > 0)) {
        return { freqs, sefds, efficiencies, ruzeEfficiencies };
      }

      const logMin = Math.log10(0.1e9);   // 0.1 GHz
      const logMax = Math.log10(300.0e9); // 300 GHz (covers ALMA Band 6 at 230 GHz)
      const step = (logMax - logMin) / (numPoints - 1);

      for (let i = 0; i < numPoints; i++) {
        const freq = Math.pow(10, logMin + i * step);
        const ant = this.computeAntennaMetrics(diameterM, apertureEff, surfaceRmsMm, freq);
        const tsys = this.computeSystemTemperature(freq, elevationDeg, tRecK, tSpillK, pwvMm);
        if (!ant || !tsys) continue;
        const sefd = this.computeSEFD(tsys.tSysK, ant.gainKJy);
        if (!sefd || !isFinite(sefd)) continue;

        freqs.push(freq / 1e9); // GHz
        sefds.push(sefd);
        efficiencies.push(ant.totalEff * 100.0);
        ruzeEfficiencies.push(ant.ruzeEff * 100.0);
      }

      return { freqs, sefds, efficiencies, ruzeEfficiencies };
    }
  }

  window.RadiometerEngine = RadiometerEngine;
})(window);
