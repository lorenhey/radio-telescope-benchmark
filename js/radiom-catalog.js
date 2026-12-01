/**
 * Radio Telescope Benchmark - Nominal Reference Observatory Configurations
 * Values represent nominal reference setups for analytical sensitivity modeling,
 * not direct field measurements.
 */

(function (window) {
  'use strict';

  const CATALOG = [
    {
      id: 'vla-27',
      name: 'VLA (Very Large Array) — Banda L',
      shortName: 'VLA (27×25 m)',
      location: 'Plains of San Agustin, New Mexico, EE. UU. (2124 m)',
      type: 'interferometer',
      nAntennas: 27,
      diameterM: 25.0,
      apertureEff: 0.62,
      surfaceRmsMm: 0.45,
      frequencyHz: 1.42e9,
      bandwidthHz: 1e9,
      tRecK: 22.0,
      tSpillK: 4.0,
      elevationDeg: 45.0,
      pwvMm: 4.0,
      nPol: 2,
      description: 'Interferómetro de 27 reflectores parabólicos de 25 m en configuración en Y (351 líneas de base). Referencia nominal en banda L (1,42 GHz).'
    },

    {
      id: 'alma-band6',
      name: 'ALMA — Banda 6 (12 m Array)',
      shortName: 'ALMA (50×12 m)',
      location: 'Llano de Chajnantor, Atacama, Chile (5058 m)',
      type: 'interferometer',
      nAntennas: 50,
      diameterM: 12.0,
      apertureEff: 0.75,
      surfaceRmsMm: 0.020,
      frequencyHz: 230.0e9,
      bandwidthHz: 7.5e9,
      tRecK: 45.0,
      tSpillK: 3.0,
      elevationDeg: 60.0,
      pwvMm: 0.75,
      nPol: 2,
      description: 'Arreglo milimétrico de 50 antenas de 12 m con precisión superficial de 20 μm RMS, emplazado a 5058 m de altitud con bajo vapor de agua precipitable.'
    },

    {
      id: 'fast-300',
      name: 'FAST — Apertura Activa 300 m',
      shortName: 'FAST (300 m)',
      location: 'Pingtang, Guizhou, China (1100 m)',
      type: 'singledish',
      nAntennas: 1,
      diameterM: 300.0,
      apertureEff: 0.65,
      surfaceRmsMm: 1.8,
      frequencyHz: 1.42e9,
      bandwidthHz: 500e6,
      tRecK: 18.0,
      tSpillK: 3.5,
      elevationDeg: 75.0,
      pwvMm: 6.0,
      nPol: 2,
      description: 'Reflector esférico de 500 m con apertura parabólica iluminada activa de 300 m. Alta ganancia por antena y baja temperatura de receptor en banda L.'
    },

    {
      id: 'gbt-100',
      name: 'Green Bank Telescope (GBT 100 m)',
      shortName: 'GBT (100 m)',
      location: 'Green Bank, West Virginia, EE. UU. (808 m)',
      type: 'singledish',
      nAntennas: 1,
      diameterM: 100.0,
      apertureEff: 0.72,
      surfaceRmsMm: 0.22,
      frequencyHz: 1.42e9,
      bandwidthHz: 800e6,
      tRecK: 15.0,
      tSpillK: 1.8,
      elevationDeg: 50.0,
      pwvMm: 5.0,
      nPol: 2,
      description: 'Reflector orientable de 100 m con óptica fuera de eje (apertura sin obstrucción de soportes), lo que reduce la difracción y el spillover de suelo.'
    },

    {
      id: 'effelsberg-100',
      name: 'Effelsberg 100 m (MPIfR)',
      shortName: 'Effelsberg (100 m)',
      location: 'Bad Münstereifel-Effelsberg, Alemania (319 m)',
      type: 'singledish',
      nAntennas: 1,
      diameterM: 100.0,
      apertureEff: 0.60,
      surfaceRmsMm: 0.50,
      frequencyHz: 1.42e9,
      bandwidthHz: 100e6,
      tRecK: 24.0,
      tSpillK: 5.0,
      elevationDeg: 45.0,
      pwvMm: 8.0,
      nPol: 2,
      description: 'Radiotelescopio parabólico orientable de 100 m con estructura de deformación homóloga para mantener la geometría del foco en función de la elevación.'
    },

    {
      id: 'parkes-64',
      name: 'Parkes 64 m (Murriyang)',
      shortName: 'Parkes (64 m)',
      location: 'Parkes, New South Wales, Australia (392 m)',
      type: 'singledish',
      nAntennas: 1,
      diameterM: 64.0,
      apertureEff: 0.60,
      surfaceRmsMm: 0.8,
      frequencyHz: 1.42e9,
      bandwidthHz: 300e6,
      tRecK: 23.0,
      tSpillK: 4.5,
      elevationDeg: 55.0,
      pwvMm: 6.0,
      nPol: 2,
      description: 'Antena parabólica de 64 m operada por CSIRO en el hemisferio sur, empleada en observaciones de púlsares, transitorios y línea H I de 21 cm.'
    },

    {
      id: 'ska1-mid',
      name: 'SKA1-Mid (197 antenas, referencia nominal)',
      shortName: 'SKA1-Mid (197×14,5 m)',
      location: 'Karoo, Sudáfrica (1050 m)',
      type: 'interferometer',
      nAntennas: 197,
      diameterM: 14.5,
      apertureEff: 0.70,
      surfaceRmsMm: 0.35,
      frequencyHz: 1.42e9,
      bandwidthHz: 800e6,
      tRecK: 17.0,
      tSpillK: 3.0,
      elevationDeg: 50.0,
      pwvMm: 3.0,
      nPol: 2,
      description: 'Configuración nominal combinada de 197 reflectores (133 antenas SKA de 15 m y 64 antenas MeerKAT de 13,5 m; diámetro medio ponderado 14,5 m).'
    },

    {
      id: 'amateur-3m',
      name: 'Parabólica universitaria 2,4 m + SDR',
      shortName: 'Docente (2,4 m SDR)',
      location: 'Estación de laboratorio / observatorio docente',
      type: 'singledish',
      nAntennas: 1,
      diameterM: 2.4,
      apertureEff: 0.55,
      surfaceRmsMm: 3.0,
      frequencyHz: 1.42e9,
      bandwidthHz: 2.4e6,
      tRecK: 85.0,
      tSpillK: 25.0,
      elevationDeg: 45.0,
      pwvMm: 10.0,
      nPol: 2,
      description: 'Configuración típica de banco docente con plato de 2,4 m, LNA comercial y receptor SDR de 2,4 MHz de ancho de banda para espectroscopía H I a 1,42 GHz.'
    }
  ];

  window.RadiometerCatalog = CATALOG;
})(window);
