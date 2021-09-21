/**
 * Radio Telescope Benchmark - World-Class Radio Observatories & Instrument Presets
 */

(function (window) {
  'use strict';

  const CATALOG = [
    {
      id: 'vla-27',
      name: 'VLA (Very Large Array) - L Band',
      location: 'Plains of San Agustin, New Mexico, USA (alt. 2124m)',
      type: 'interferometer',
      nAntennas: 27,
      diameterM: 25.0,
      apertureEff: 0.62,
      surfaceRmsMm: 0.45,
      frequencyHz: 1.42e9,       // 1.42 GHz (L-band)
      bandwidthHz: 1e9,          // 1 GHz wideband
      tRecK: 22.0,
      tSpillK: 4.0,
      elevationDeg: 45.0,
      pwvMm: 4.0,
      nPol: 2,
      description: 'El interferómetro de referencia en radioastronomía centimétrica. 27 antenas de 25 metros en configuración en "Y" con 351 líneas de base independientes. Excelente sensibilidad a fuentes puntuales y mapeo de alta resolución angular.'
    },

    {
      id: 'alma-band6',
      name: 'ALMA (Atacama Large Millimeter Array) - Band 6',
      location: 'Llano de Chajnantor, Atacama, Chile (alt. 5058m)',
      type: 'interferometer',
      nAntennas: 50,
      diameterM: 12.0,
      apertureEff: 0.75,
      surfaceRmsMm: 0.020,       // 20 microns!
      frequencyHz: 230.0e9,      // 230 GHz (1.3 mm)
      bandwidthHz: 7.5e9,        // 7.5 GHz bandwidth
      tRecK: 45.0,
      tSpillK: 3.0,
      elevationDeg: 60.0,
      pwvMm: 0.75,               // Ultra-dry altiplano
      nPol: 2,
      description: 'El observatorio milimétrico y submilimétrico más potente de la Tierra. Superficie reflectora de precisión nanométrica situada a más de 5000 metros de altura para minimizar la atenuación del vapor de agua atmosférico.'
    },

    {
      id: 'fast-300',
      name: 'FAST (500m Aperture Spherical Radio Telescope)',
      location: 'Pingtang, Guizhou, China (alt. 1100m)',
      type: 'singledish',
      nAntennas: 1,
      diameterM: 300.0,          // Illuminated effective aperture is 300m of the 500m bowl
      apertureEff: 0.65,
      surfaceRmsMm: 1.8,
      frequencyHz: 1.42e9,
      bandwidthHz: 500e6,
      tRecK: 18.0,
      tSpillK: 3.5,
      elevationDeg: 75.0,
      pwvMm: 6.0,
      nPol: 2,
      description: 'El radiotelescopio de apertura única más grande del mundo. Su inmenso plato activo enfoca un reflector parabólico deformable de 300 metros con una temperatura de sistema sumamente baja, ideal para púlsares y FRBs.'
    },

    {
      id: 'gbt-100',
      name: 'Green Bank Telescope (GBT 100m Off-Axis)',
      location: 'Green Bank, West Virginia, USA (alt. 808m)',
      type: 'singledish',
      nAntennas: 1,
      diameterM: 100.0,
      apertureEff: 0.72,         // High efficiency due to clear aperture
      surfaceRmsMm: 0.22,
      frequencyHz: 1.42e9,
      bandwidthHz: 800e6,
      tRecK: 15.0,
      tSpillK: 1.8,              // Ultra-low spillover
      elevationDeg: 50.0,
      pwvMm: 5.0,
      nPol: 2,
      description: 'El plato orientable más grande del mundo con óptica fuera de eje (unblocked aperture). Al carecer de patas de soporte y subreflector en el haz óptico, elimina la difracción por obstrucción y el spillover de suelo.'
    },

    {
      id: 'effelsberg-100',
      name: 'Effelsberg 100m Radio Telescope',
      location: 'Bad Münstereifel-Effelsberg, Alemania (alt. 319m)',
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
      description: 'Icónico radiotelescopio de 100 metros del Instituto Max Planck de Radioastronomía (MPIfR). Pionero del diseño de soporte con deformación homóloga para preservar la forma parabólica en cualquier ángulo de elevación.'
    },

    {
      id: 'parkes-64',
      name: 'Parkes Observatory 64m ("The Dish")',
      location: 'Parkes, New South Wales, Australia (alt. 392m)',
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
      description: 'Telescopio insignia de CSIRO en el hemisferio sur. Descubridor de más de la mitad de todos los púlsares conocidos y del primer Fast Radio Burst (FRB) gracias a su histórico receptor multihaz de 21 cm.'
    },

    {
      id: 'ska1-mid',
      name: 'SKA1-Mid Array (197 Antennas Preview)',
      location: 'Karoo Desert, Sudáfrica (alt. 1050m)',
      type: 'interferometer',
      nAntennas: 197,            // 133 SKA-15m + 64 MeerKAT-13.5m
      diameterM: 14.5,           // Weighted average dish diameter
      apertureEff: 0.70,
      surfaceRmsMm: 0.35,
      frequencyHz: 1.42e9,
      bandwidthHz: 800e6,
      tRecK: 17.0,
      tSpillK: 3.0,
      elevationDeg: 50.0,
      pwvMm: 3.0,
      nPol: 2,
      description: 'La próxima generación de interferometría centimétrica global. Con casi 200 reflectores en la meseta del Karoo y más de 19.000 líneas de base simultáneas, alcanzará sensibilidades sub-microJansky en minutos.'
    },

    {
      id: 'amateur-3m',
      name: 'Bocina / Parabólica Universitaria (2.4m SDR)',
      location: 'Laboratorio de Telecomunicaciones / Observatorio Docente',
      type: 'singledish',
      nAntennas: 1,
      diameterM: 2.4,
      apertureEff: 0.55,
      surfaceRmsMm: 3.0,
      frequencyHz: 1.42e9,
      bandwidthHz: 2.4e6,        // SDR RTL-SDR / HackRF typical bandwidth
      tRecK: 85.0,               // Low-cost LNA
      tSpillK: 25.0,             // Simple feedhorn spillover
      elevationDeg: 45.0,
      pwvMm: 10.0,
      nPol: 2,
      description: 'Plataforma experimental de bajo costo basada en receptores de radio definida por software (SDR) y amplificadores LNA comerciales. Diseñada para docencia universitaria y proyectos de detección de la línea de 21 cm.'
    }
  ];

  window.RadiometerCatalog = CATALOG;
})(window);
