/**
 * Radio Telescope Benchmark - Application Controller (ES / EN bilingual)
 */

(function (window) {
  'use strict';

  const I18N = {
    es: {
      locale: 'es-AR',
      pageTitle: 'Radio Telescope Benchmark — Calculadora Radiométrica y Presupuesto Térmico',
      docMeta: 'v0.7.2 · Sin backend · <a href="https://github.com/lorenhey/radio-telescope-benchmark" target="_blank" rel="noopener">GitHub</a> · <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener">CC0 1.0</a>',
      themeGroupAria: 'Modo de color',
      themeSystem: 'Sistema',
      themeDark: 'Oscuro',
      themeLight: 'Claro',
      docSubtitle: 'Hoja de cálculo radiométrica para estimar sensibilidad puntual (ΔS), presupuesto de temperatura de sistema (T<sub>sys</sub>), SEFD y pérdida por rugosidad superficial (Ley de Ruze) en platos únicos e interferómetros.',
      navAria: 'Secciones de la hoja técnica',
      nav1: '1. Calculadora y presupuesto',
      nav2: '2. SEFD y Ley de Ruze',
      nav3: '3. Catálogo de observatorios',
      nav4: '4. Ecuaciones y CLI Python',
      sec1Heading: '<span class="section-num">1.</span>Calculadora radiométrica y presupuesto térmico',
      presetLabel: 'Configuración de referencia:',
      resetBtn: 'Restablecer valores',
      factSite: 'Sitio',
      factArch: 'Arquitectura',
      factBaselines: 'Líneas de base',
      legendGeom: 'Geometría y reflector',
      lblDiameter: 'Diámetro del plato D <span class="field-unit">[m]</span>',
      lblAntennas: 'Cantidad de antenas N<sub>ant</sub>',
      lblApertureEff: 'Eficiencia de apertura η<sub>ap</sub>',
      lblSurfaceRms: 'Rugosidad RMS ε <span class="field-unit">[mm]</span>',
      legendFreq: 'Frecuencia y receptor',
      lblFreq: 'Frecuencia central ν <span class="field-unit">[GHz]</span>',
      lblBw: 'Ancho de banda Δν <span class="field-unit">[MHz]</span>',
      lblTRec: 'Temp. receptor T<sub>rec</sub> <span class="field-unit">[K]</span>',
      lblTSpill: 'Spillover T<sub>spill</sub> <span class="field-unit">[K]</span>',
      lblNPol: 'Polarizaciones N<sub>p</sub>',
      polDual: 'Dual (2)',
      polSingle: 'Simple (1)',
      legendAtm: 'Atmósfera y objetivo',
      lblElev: 'Elevación <span class="field-unit">[°]</span>',
      lblPwv: 'Vapor precipitable PWV <span class="field-unit">[mm]</span>',
      lblInteg: 'Integración τ <span class="field-unit">[s]</span>',
      lblTargetFlux: 'Flujo objetivo S<sub>obj</sub> <span class="field-unit">[μJy]</span>',
      lblTargetSNR: 'SNR requerida <span class="field-unit">[σ]</span>',
      legendExport: 'Exportación',
      btnCsv: 'Descargar curva CSV',
      btnJson: 'Descargar JSON',
      fig1Caption: '<strong>Fig. 1.</strong> Sensibilidad puntual ΔS frente al tiempo de integración τ (modelo ideal 1/√τ; mové el cursor sobre el área para leer valores).',
      tab1Title: 'Tabla 1. Métricas radiométricas y ópticas derivadas',
      tab1Tag: 'MODELO ANALÍTICO',
      thMag: 'Magnitud',
      thSym: 'Símbolo',
      thVal: 'Valor',
      thDef: 'Definición / condición',
      rowSefdName: 'Densidad de flujo equivalente del sistema',
      rowSefdNote: 'T<sub>sys</sub> / G (por antena)',
      rowSensCustomName: 'Sensibilidad puntual (τ configurado)',
      rowSensCustomNote: '1σ, ruido blanco ideal, η<sub>s</sub> = 1',
      rowSens1hName: 'Sensibilidad puntual de referencia (1 h)',
      rowSens1hNote: 'Evaluada en τ = 3600 s',
      rowDeltaTName: 'Sensibilidad en temperatura',
      rowTauReqName: 'Tiempo de integración para detección objetivo',
      rowTauReqNote: 'Para S<sub>obj</sub> y SNR configuradas',
      rowAreaName: 'Área colectora efectiva total',
      rowGainName: 'Ganancia de antena individual',
      rowRuzeName: 'Eficiencia de Ruze / eficiencia total',
      rowRuzeNote: 'exp(−(4πε/λ)²) y η<sub>ap</sub>·η<sub>ruze</sub>',
      rowHpbwName: 'Ancho de haz (modelo de difracción)',
      rowHpbwNote: '1,22 λ/D (esperado, no medido)',
      tab2Title: 'Tabla 2. Presupuesto de temperatura de sistema (T<sub>sys</sub>)',
      tab2Tag: 'MODELO TROPOSFÉRICO SIMPLIFICADO',
      thContrib: 'Contribución',
      thTerm: 'Término',
      thTemp: 'Temperatura',
      thShare: 'Participación',
      rowTRec: 'Receptor (LNA + cadena RF)',
      rowTSpill: 'Spillover y lóbulos traseros',
      rowTAtm: 'Emisión atmosférica',
      rowTCmb: 'Fondo cósmico de microondas (atenuado)',
      rowTGal: 'Sincrotrón galáctico (< 10 GHz)',
      rowTSysTotal: 'Temperatura de sistema total',
      subTau0: 'Opacidad cenital τ<sub>0</sub>:',
      subAirmass: 'Masa de aire csc(el):',
      subTrans: 'Transmisión e<sup>−τ₀·csc(el)</sup>:',
      editorialNote: '<strong>Separación entre modelo y medición:</strong> esta hoja calcula valores <em>esperados</em> a partir de parámetros nominales e hipótesis ideales (sin deriva 1/f ni RFI). Para caracterizar un instrumento real con factor Y (Monte Carlo), cascada de Friis, varianza de Allan, ENBW y ajuste de haz en drift-scan, usá el paquete Python <code>radio-telescope-benchmark</code> (ver §4).',
      sec2Heading: '<span class="section-num">2.</span>SEFD y eficiencia de Ruze en función de la frecuencia',
      sec2Lead: 'Al aumentar la frecuencia, los errores de superficie del reflector (ε RMS) reducen la eficiencia de fase según η<sub>ruze</sub> = exp(−(4πε/λ)²), elevando el SEFD. Las bandas sombreadas indican las resonancias troposféricas modeladas de H<sub>2</sub>O (22,2 GHz) y O<sub>2</sub> (60 GHz); el modelo simplificado no incluye líneas superiores como 118,7 GHz (O<sub>2</sub>) ni 183,3 GHz (H<sub>2</sub>O).',
      fig2Caption: '<strong>Fig. 2.</strong> SEFD por antena (eje izquierdo, log) y eficiencia total η<sub>ap</sub>·η<sub>ruze</sub> (eje derecho, lineal) entre 0,1 y 300 GHz para la geometría, elevación y PWV activas.',
      sec3Heading: '<span class="section-num">3.</span>Catálogo comparativo de observatorios de referencia',
      sec3Lead: 'Configuraciones nominales evaluadas con el mismo modelo radiométrico (τ = 1 h, 1σ). Hacé clic en cualquier fila para cargar esos parámetros en la calculadora de la sección 1.',
      catThObs: 'Observatorio (preset nominal)',
      catThAnt: 'Antenas',
      catThArea: 'A<sub>eff</sub> total [m²]',
      fig3Caption: '<strong>Fig. 3.</strong> Comparativa de área colectora efectiva total A<sub>eff</sub> a frecuencia nominal.',
      scaleAria: 'Escala del gráfico comparativo',
      scaleLog: 'Escala logarítmica',
      scaleLin: 'Escala lineal',
      sec4Heading: '<span class="section-num">4.</span>Ecuaciones, supuestos y paquete Python (<code>rtb</code>)',
      ref41Title: '4.1 Ecuación del radiómetro ideal',
      ref41Body: 'Bajo ruido térmico gaussiano blanco y sin derivas instrumentales de ganancia, la desviación estándar mínima en temperatura de antena para un ancho de banda equivalente Δν, tiempo de integración τ y N<sub>p</sub> polarizaciones independientes (1 o 2) es:',
      ref42Title: '4.2 Ganancia de antena, SEFD y Ley de Ruze',
      ref42Body: 'Con k<sub>B</sub> = 1,380649 × 10<sup>−23</sup> J/K (equivalente a 1380,649 Jy·m²/K) y eficiencia superficial de Ruze para una desviación cuadrática media ε del reflector:',
      ref43Title: '4.3 Sensibilidad a fuentes puntuales',
      ref43Body: 'Asumiendo eficiencia de sistema/correlador η<sub>s</sub> = 1 y ponderación natural en arreglos de N<sub>ant</sub> antenas idénticas (N<sub>ant</sub>(N<sub>ant</sub> − 1)/2 líneas de base):',
      ref43Eq: 'Plato único (N<sub>ant</sub> = 1):    ΔS<sub>rms</sub> = SEFD / √(Δν · τ · N<sub>p</sub>)<br>Arreglo (N<sub>ant</sub> ≥ 2):        ΔS<sub>rms</sub> = SEFD / √(N<sub>ant</sub>(N<sub>ant</sub> − 1) · Δν · τ · N<sub>p</sub>)',
      ref44Title: '4.4 Supuestos y límites del modelo web',
      ref44Li1: 'El ancho de haz <code>1,22 λ/D</code> corresponde a difracción ideal de apertura circular uniformemente iluminada; el haz real depende del taper de iluminación del alimentador y debe medirse por drift-scan.',
      ref44Li2: 'La ecuación radiométrica ideal supone ruido blanco puro; en receptores reales la ganancia deriva (ruido 1/f) y existe un tiempo máximo útil de integración caracterizable mediante varianza de Allan.',
      ref44Li3: 'La opacidad cenital τ<sub>0</sub> usa una aproximación empírica continua más resonancias a 22,2 GHz (H<sub>2</sub>O) y 60 GHz (O<sub>2</sub>), con temperatura física troposférica media de 275 K.',
      ref45Title: '4.5 Paquete Python y CLI local',
      ref45Body: 'El repositorio incluye además una librería Python con propagación Monte Carlo para factor Y, cascada de ruido de Friis, cálculo de ENBW por ventana, varianza de Allan, linealidad/clipping de ADC y ajuste gaussiano de haz:',
      footerLine1: '<strong>Radio Telescope Benchmark</strong> (v0.7.2) — Código, documentación y web estática originales dedicados al dominio público bajo <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener">CC0 1.0 Universal</a> (<a href="https://github.com/lorenhey/radio-telescope-benchmark/blob/main/LICENSE" target="_blank" rel="noopener">LICENSE</a>).',
      footerLine2: 'Las dependencias externas del paquete Python (NumPy, SciPy, Astropy, Pydantic, etc.) conservan sus respectivas licencias originales.',
      footerRepoLink: 'Repositorio en GitHub',
      daysUnit: 'días',
      rowTooltip: 'Clic para cargar esta configuración en la calculadora',
      customName: 'Personalizado',
      modifiedFlag: ' (parámetros editados manualmente)',
      archUnknown: 'INDETERMINADO',
      archSingle: (d) => `Plato único (D = ${d} m)`,
      archArray: (n, d) => `Interferómetro (${n} × ${d} m)`,
      baselinesNone: 'No aplica (plato único)',
      baselinesCount: (n) => `${n} líneas de base`,
      validationMsg: 'Revisá los parámetros ingresados: D, N_ant, η_ap, ν, Δν y τ deben ser positivos (y ε, T_rec, T_spill, PWV ≥ 0).',
      pctTotal: '100,0 %'
    },
    en: {
      locale: 'en-US',
      pageTitle: 'Radio Telescope Benchmark — Radiometric Calculator & Thermal Budget',
      docMeta: 'v0.7.2 · No backend · <a href="https://github.com/lorenhey/radio-telescope-benchmark" target="_blank" rel="noopener">GitHub</a> · <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener">CC0 1.0</a>',
      themeGroupAria: 'Color mode',
      themeSystem: 'System',
      themeDark: 'Dark',
      themeLight: 'Light',
      docSubtitle: 'Radiometric worksheet to estimate point-source sensitivity (ΔS), system temperature budget (T<sub>sys</sub>), SEFD, and surface roughness loss (Ruze's Law) for single dishes and interferometers.',
      navAria: 'Technical sheet sections',
      nav1: '1. Calculator & budget',
      nav2: '2. SEFD & Ruze's Law',
      nav3: '3. Observatory catalog',
      nav4: '4. Equations & Python CLI',
      sec1Heading: '<span class="section-num">1.</span>Radiometric calculator and thermal budget',
      presetLabel: 'Reference configuration:',
      resetBtn: 'Reset values',
      factSite: 'Site',
      factArch: 'Architecture',
      factBaselines: 'Baselines',
      legendGeom: 'Geometry & reflector',
      lblDiameter: 'Dish diameter D <span class="field-unit">[m]</span>',
      lblAntennas: 'Number of antennas N<sub>ant</sub>',
      lblApertureEff: 'Aperture efficiency η<sub>ap</sub>',
      lblSurfaceRms: 'Surface RMS ε <span class="field-unit">[mm]</span>',
      legendFreq: 'Frequency & receiver',
      lblFreq: 'Center frequency ν <span class="field-unit">[GHz]</span>',
      lblBw: 'Bandwidth Δν <span class="field-unit">[MHz]</span>',
      lblTRec: 'Receiver temp. T<sub>rec</sub> <span class="field-unit">[K]</span>',
      lblTSpill: 'Spillover T<sub>spill</sub> <span class="field-unit">[K]</span>',
      lblNPol: 'Polarizations N<sub>p</sub>',
      polDual: 'Dual (2)',
      polSingle: 'Single (1)',
      legendAtm: 'Atmosphere & target',
      lblElev: 'Elevation <span class="field-unit">[°]</span>',
      lblPwv: 'Precipitable water vapor PWV <span class="field-unit">[mm]</span>',
      lblInteg: 'Integration τ <span class="field-unit">[s]</span>',
      lblTargetFlux: 'Target flux S<sub>obj</sub> <span class="field-unit">[μJy]</span>',
      lblTargetSNR: 'Required SNR <span class="field-unit">[σ]</span>',
      legendExport: 'Export',
      btnCsv: 'Download CSV curve',
      btnJson: 'Download JSON',
      fig1Caption: '<strong>Fig. 1.</strong> Point-source sensitivity ΔS vs. integration time τ (ideal 1/√τ model; hover over the plot area to read values).',
      tab1Title: 'Table 1. Derived radiometric and optical metrics',
      tab1Tag: 'ANALYTICAL MODEL',
      thMag: 'Quantity',
      thSym: 'Symbol',
      thVal: 'Value',
      thDef: 'Definition / condition',
      rowSefdName: 'System Equivalent Flux Density',
      rowSefdNote: 'T<sub>sys</sub> / G (per antenna)',
      rowSensCustomName: 'Point-source sensitivity (configured τ)',
      rowSensCustomNote: '1σ, ideal white noise, η<sub>s</sub> = 1',
      rowSens1hName: 'Reference point-source sensitivity (1 h)',
      rowSens1hNote: 'Evaluated at τ = 3600 s',
      rowDeltaTName: 'Temperature sensitivity',
      rowTauReqName: 'Integration time for target detection',
      rowTauReqNote: 'For configured S<sub>obj</sub> and SNR',
      rowAreaName: 'Total effective collecting area',
      rowGainName: 'Single-antenna gain',
      rowRuzeName: 'Ruze efficiency / total efficiency',
      rowRuzeNote: 'exp(−(4πε/λ)²) and η<sub>ap</sub>·η<sub>ruze</sub>',
      rowHpbwName: 'Beamwidth (diffraction model)',
      rowHpbwNote: '1.22 λ/D (expected, not measured)',
      tab2Title: 'Table 2. System temperature budget (T<sub>sys</sub>)',
      tab2Tag: 'SIMPLIFIED TROPOSPHERIC MODEL',
      thContrib: 'Contribution',
      thTerm: 'Term',
      thTemp: 'Temperature',
      thShare: 'Share',
      rowTRec: 'Receiver (LNA + RF chain)',
      rowTSpill: 'Spillover and backlobes',
      rowTAtm: 'Atmospheric emission',
      rowTCmb: 'Cosmic Microwave Background (attenuated)',
      rowTGal: 'Galactic synchrotron (< 10 GHz)',
      rowTSysTotal: 'Total system temperature',
      subTau0: 'Zenith opacity τ<sub>0</sub>:',
      subAirmass: 'Airmass csc(el):',
      subTrans: 'Transmission e<sup>−τ₀·csc(el)</sup>:',
      editorialNote: '<strong>Model vs. measurement separation:</strong> this worksheet computes <em>expected</em> values from nominal parameters and ideal assumptions (no 1/f drift or RFI). To characterize a real instrument with Y-factor (Monte Carlo), Friis cascade, Allan variance, ENBW, and drift-scan beam fitting, use the Python package <code>radio-telescope-benchmark</code> (see §4).',
      sec2Heading: '<span class="section-num">2.</span>SEFD and Ruze efficiency versus frequency',
      sec2Lead: 'As frequency increases, reflector surface errors (ε RMS) reduce phase efficiency via η<sub>ruze</sub> = exp(−(4πε/λ)²), raising the SEFD. Shaded bands indicate modeled tropospheric resonances of H<sub>2</sub>O (22.2 GHz) and O<sub>2</sub> (60 GHz); this simplified model omits higher lines such as 118.7 GHz (O<sub>2</sub>) and 183.3 GHz (H<sub>2</sub>O).',
      fig2Caption: '<strong>Fig. 2.</strong> Per-antenna SEFD (left axis, log) and total efficiency η<sub>ap</sub>·η<sub>ruze</sub> (right axis, linear) from 0.1 to 300 GHz for the active geometry, elevation, and PWV.',
      sec3Heading: '<span class="section-num">3.</span>Comparative catalog of reference observatories',
      sec3Lead: 'Nominal configurations evaluated with the same radiometric model (τ = 1 h, 1σ). Click any row to load its parameters into the Section 1 calculator.',
      catThObs: 'Observatory (nominal preset)',
      catThAnt: 'Antennas',
      catThArea: 'Total A<sub>eff</sub> [m²]',
      fig3Caption: '<strong>Fig. 3.</strong> Comparison of total effective collecting area A<sub>eff</sub> at nominal frequency.',
      scaleAria: 'Comparison chart scale',
      scaleLog: 'Logarithmic scale',
      scaleLin: 'Linear scale',
      sec4Heading: '<span class="section-num">4.</span>Equations, assumptions, and Python package (<code>rtb</code>)',
      ref41Title: '4.1 Ideal radiometer equation',
      ref41Body: 'Under white Gaussian thermal noise and no instrumental gain drifts, the minimum antenna-temperature standard deviation for equivalent bandwidth Δν, integration time τ, and N<sub>p</sub> independent polarizations (1 or 2) is:',
      ref42Title: '4.2 Antenna gain, SEFD, and Ruze's Law',
      ref42Body: 'With k<sub>B</sub> = 1.380649 × 10<sup>−23</sup> J/K (equivalent to 1380.649 Jy·m²/K) and Ruze surface efficiency for reflector RMS surface error ε:',
      ref43Title: '4.3 Point-source sensitivity',
      ref43Body: 'Assuming system/correlator efficiency η<sub>s</sub> = 1 and natural weighting for arrays of N<sub>ant</sub> identical antennas (N<sub>ant</sub>(N<sub>ant</sub> − 1)/2 baselines):',
      ref43Eq: 'Single dish (N<sub>ant</sub> = 1):    ΔS<sub>rms</sub> = SEFD / √(Δν · τ · N<sub>p</sub>)<br>Array (N<sub>ant</sub> ≥ 2):         ΔS<sub>rms</sub> = SEFD / √(N<sub>ant</sub>(N<sub>ant</sub> − 1) · Δν · τ · N<sub>p</sub>)',
      ref44Title: '4.4 Web model assumptions and limits',
      ref44Li1: 'The <code>1.22 λ/D</code> beamwidth corresponds to ideal diffraction of a uniformly illuminated circular aperture; real beamwidths depend on feed illumination taper and should be measured via drift-scan.',
      ref44Li2: 'The ideal radiometer equation assumes pure white noise; real receivers exhibit gain drift (1/f noise) and a finite maximum useful integration time characterized via Allan variance.',
      ref44Li3: 'Zenith opacity τ<sub>0</sub> uses a continuous empirical approximation plus resonances at 22.2 GHz (H<sub>2</sub>O) and 60 GHz (O<sub>2</sub>), with a mean physical tropospheric temperature of 275 K.',
      ref45Title: '4.5 Python package and local CLI',
      ref45Body: 'The repository also includes a Python library with Monte Carlo uncertainty propagation for Y-factor, Friis noise cascade, windowed ENBW, Allan variance, ADC linearity/clipping, and Gaussian beam fitting:',
      footerLine1: '<strong>Radio Telescope Benchmark</strong> (v0.7.2) — Original source code, documentation, and static web app dedicated to the public domain under <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener">CC0 1.0 Universal</a> (<a href="https://github.com/lorenhey/radio-telescope-benchmark/blob/main/LICENSE" target="_blank" rel="noopener">LICENSE</a>).',
      footerLine2: 'External Python package dependencies (NumPy, SciPy, Astropy, Pydantic, etc.) retain their respective original licenses.',
      footerRepoLink: 'GitHub Repository',
      daysUnit: 'days',
      rowTooltip: 'Click to load this configuration into the calculator',
      customName: 'Custom',
      modifiedFlag: ' (manually edited parameters)',
      archUnknown: 'UNDETERMINED',
      archSingle: (d) => `Single dish (D = ${d} m)`,
      archArray: (n, d) => `Interferometer (${n} × ${d} m)`,
      baselinesNone: 'N/A (single dish)',
      baselinesCount: (n) => `${n} baselines`,
      validationMsg: 'Check entered parameters: D, N_ant, η_ap, ν, Δν, and τ must be positive (and ε, T_rec, T_spill, PWV ≥ 0).',
      pctTotal: '100.0 %'
    }
  };

  function fmtNum(val, decimals = 2, locale = 'es-AR') {
    if (val === null || val === undefined || !isFinite(val)) return '—';
    return val.toLocaleString(locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
  }

  function fmtFluxUJy(uJy, locale = 'es-AR') {
    if (uJy === null || uJy === undefined || !isFinite(uJy)) return '—';
    if (uJy >= 1e6) return `${fmtNum(uJy / 1e6, 3, locale)} Jy`;
    if (uJy >= 1e3) return `${fmtNum(uJy / 1e3, 3, locale)} mJy`;
    if (uJy >= 1) return `${fmtNum(uJy, 2, locale)} μJy`;
    return `${fmtNum(uJy, 4, locale)} μJy`;
  }

  function fmtTemp(k, locale = 'es-AR') {
    if (k === null || k === undefined || !isFinite(k)) return '—';
    if (k >= 1) return `${fmtNum(k, 3, locale)} K`;
    if (k >= 1e-3) return `${fmtNum(k * 1e3, 3, locale)} mK`;
    return `${fmtNum(k * 1e6, 2, locale)} μK`;
  }

  function fmtDuration(sec, locale = 'es-AR', daysUnit = 'días') {
    if (sec === null || sec === undefined || !isFinite(sec)) return '—';
    if (sec < 1) return `${fmtNum(sec * 1e3, 1, locale)} ms`;
    if (sec < 60) return `${fmtNum(sec, 1, locale)} s`;
    if (sec < 3600) return `${fmtNum(sec / 60, 1, locale)} min`;
    if (sec < 86400) return `${fmtNum(sec / 3600, 2, locale)} h`;
    return `${fmtNum(sec / 86400, 2, locale)} ${daysUnit}`;
  }

  function fmtBeam(ant, locale = 'es-AR') {
    if (!ant) return '—';
    if (ant.hpbwDeg >= 1.0) return `${fmtNum(ant.hpbwDeg, 2, locale)}°`;
    if (ant.hpbwArcmin >= 1.0) return `${fmtNum(ant.hpbwArcmin, 2, locale)}′`;
    return `${fmtNum(ant.hpbwArcsec, 1, locale)}″`;
  }

  class RadiometerApp {
    constructor() {
      this.engine = new window.RadiometerEngine();
      this.catalog = window.RadiometerCatalog || [];
      this.activeTelescope = null;
      this.isModified = false;
      this.compareScaleMode = 'log';
      this.lang = 'es';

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
      this._initLanguage();
      this._initCatalogUI();
      this._bindEvents();
      this.loadTelescope('vla-27');
      this._applyLanguage(this.lang, false);
    }

    _t() {
      return I18N[this.lang] || I18N.es;
    }

    _presetField(preset, field) {
      if (!preset) return '';
      if (this.lang === 'en') {
        const enKey = field + 'En';
        if (preset[enKey]) return preset[enKey];
      }
      return preset[field] || '';
    }

    _initLanguage() {
      const STORAGE_KEY = 'rtb-lang';
      let saved = 'es';
      try {
        const s = localStorage.getItem(STORAGE_KEY);
        if (s === 'es' || s === 'en') saved = s;
      } catch (e) {}
      this.lang = saved;

      document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const val = btn.dataset.langValue;
          if (val === 'es' || val === 'en') {
            this._applyLanguage(val, true);
          }
        });
      });
    }

    _applyLanguage(lang, persist) {
      this.lang = lang === 'en' ? 'en' : 'es';
      const tr = this._t();

      document.documentElement.setAttribute('lang', this.lang);
      document.title = tr.pageTitle;

      document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.setAttribute('aria-pressed', btn.dataset.langValue === this.lang ? 'true' : 'false');
      });

      document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (key && typeof tr[key] === 'string') {
          el.textContent = tr[key];
        }
      });

      document.querySelectorAll('[data-i18n-html]').forEach(el => {
        const key = el.getAttribute('data-i18n-html');
        if (key && typeof tr[key] === 'string') {
          el.innerHTML = tr[key];
        }
      });

      document.querySelectorAll('[data-i18n-aria]').forEach(el => {
        const key = el.getAttribute('data-i18n-aria');
        if (key && typeof tr[key] === 'string') {
          el.setAttribute('aria-label', tr[key]);
        }
      });

      const pctTotalEl = document.getElementById('pctTSysTotal');
      if (pctTotalEl) pctTotalEl.textContent = tr.pctTotal;

      if (persist) {
        try { localStorage.setItem('rtb-lang', this.lang); } catch (e) {}
      }

      this._refreshSelectOptions();
      this._renderCatalogTable();
      if (this.activeTelescope) {
        this._highlightCatalogRow(this.activeTelescope.id);
      }
      if (this.plotter) {
        this.plotter.setLanguage(this.lang);
      }
      if (this.lastResults) {
        this._updateMetadata(this.lastResults);
        this._updateDOM(this.lastResults);
      }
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

    _refreshSelectOptions() {
      const select = document.getElementById('telescopeSelect');
      if (!select || !this.catalog) return;
      const currentVal = this.activeTelescope ? this.activeTelescope.id : select.value;
      select.innerHTML = '';
      this.catalog.forEach(t => {
        const opt = document.createElement('option');
        opt.value = t.id;
        opt.textContent = this._presetField(t, 'name');
        select.appendChild(opt);
      });
      if (currentVal) select.value = currentVal;
    }

    _initCatalogUI() {
      this._refreshSelectOptions();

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
      if (!tbody || !this.catalogMetrics) return;
      const tr = this._t();
      const loc = tr.locale;
      tbody.innerHTML = '';

      this.catalogMetrics.forEach(item => {
        const row = document.createElement('tr');
        row.dataset.id = item.id;
        row.tabIndex = 0;
        row.title = tr.rowTooltip;

        const configLabel = item.nAntennas > 1
          ? `${item.nAntennas} × ${fmtNum(item.diameterM, item.diameterM % 1 ? 1 : 0, loc)} m`
          : `1 × ${fmtNum(item.diameterM, item.diameterM % 1 ? 1 : 0, loc)} m`;

        const freqGhz = item.frequencyHz / 1e9;
        const bwMhz = item.bandwidthHz / 1e6;

        row.innerHTML = `
          <td class="col-name">${this._presetField(item, 'name')}</td>
          <td class="col-num">${configLabel}</td>
          <td class="col-num">${fmtNum(freqGhz, freqGhz < 10 ? 2 : 0, loc)}</td>
          <td class="col-num">${fmtNum(bwMhz, bwMhz < 10 ? 1 : 0, loc)}</td>
          <td class="col-num">${item.totalAreaEff < 100 ? fmtNum(item.totalAreaEff, 1, loc) : fmtNum(Math.round(item.totalAreaEff), 0, loc)}</td>
          <td class="col-num">${fmtNum(item.tSysK, 1, loc)}</td>
          <td class="col-num">${item.sefdJy >= 1000 ? fmtNum(Math.round(item.sefdJy), 0, loc) : fmtNum(item.sefdJy, 1, loc)}</td>
          <td class="col-num">${fmtFluxUJy(item.sens1hUJy, loc)}</td>
        `;

        const activate = () => {
          this.loadTelescope(item.id);
          const select = document.getElementById('telescopeSelect');
          if (select) select.value = item.id;
        };

        row.addEventListener('click', activate);
        row.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            activate();
          }
        });

        tbody.appendChild(row);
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
      const tr = this._t();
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
          telescope: this.activeTelescope || { name: tr.customName, id: 'custom' },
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
          telescope: this.activeTelescope || { name: tr.customName, id: 'custom' },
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
      const tr = this._t();
      const loc = tr.locale;
      const titleEl = document.getElementById('metaTitle');
      const statusEl = document.getElementById('metaModified');
      const descEl = document.getElementById('metaDesc');
      const locEl = document.getElementById('metaLocation');
      const archEl = document.getElementById('metaArch');
      const baseEl = document.getElementById('metaBaselines');

      if (titleEl && preset) titleEl.textContent = this._presetField(preset, 'name');
      if (statusEl) {
        statusEl.textContent = r.modifiedFromPreset ? tr.modifiedFlag : '';
      }
      if (descEl && preset) descEl.textContent = this._presetField(preset, 'description');
      if (locEl && preset) locEl.textContent = this._presetField(preset, 'location');

      const nAnt = Math.floor(this.params.nAntennas);
      if (archEl) {
        if (!isFinite(nAnt) || nAnt < 1) {
          archEl.textContent = tr.archUnknown;
        } else if (nAnt === 1) {
          archEl.textContent = tr.archSingle(fmtNum(this.params.diameterM, 1, loc));
        } else {
          archEl.textContent = tr.archArray(nAnt, fmtNum(this.params.diameterM, 1, loc));
        }
      }
      if (baseEl) {
        if (!isFinite(nAnt) || nAnt < 1) {
          baseEl.textContent = '—';
        } else if (nAnt === 1) {
          baseEl.textContent = tr.baselinesNone;
        } else {
          const nb = (nAnt * (nAnt - 1)) / 2;
          baseEl.textContent = tr.baselinesCount(nb.toLocaleString(loc));
        }
      }
    }

    _updateDOM(r) {
      const tr = this._t();
      const loc = tr.locale;
      const setVal = (id, text) => {
        const el = document.getElementById(id);
        if (el) el.textContent = text;
      };

      const warnEl = document.getElementById('validationNote');

      if (!r.valid) {
        if (warnEl) {
          warnEl.textContent = tr.validationMsg;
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
      setVal('valSefd', r.sefdJy >= 1000 ? `${fmtNum(Math.round(r.sefdJy), 0, loc)} Jy` : `${fmtNum(r.sefdJy, 2, loc)} Jy`);
      setVal('valSensCustom', fmtFluxUJy(r.sensCustom.deltaSuJy, loc));
      setVal('valSens1h', fmtFluxUJy(r.sens1h.deltaSuJy, loc));
      setVal('valDeltaT', fmtTemp(r.sensCustom.deltaTK, loc));
      setVal('valTargetTime', r.targetTimeS !== null ? fmtDuration(r.targetTimeS, loc, tr.daysUnit) : '—');

      // Antenna / optics
      const areaFmt = r.ant.totalAreaEff < 100
        ? `${fmtNum(r.ant.totalAreaEff, 2, loc)} m²`
        : `${fmtNum(Math.round(r.ant.totalAreaEff), 0, loc)} m²`;
      setVal('valAreaEff', areaFmt);
      setVal('valGain', `${fmtNum(r.ant.gainKJy, 4, loc)} K/Jy`);
      setVal('valRuzeEff', `${fmtNum(r.ant.ruzeEff * 100, 1, loc)} % / ${fmtNum(r.ant.totalEff * 100, 1, loc)} %`);
      setVal('valHpbw', fmtBeam(r.ant, loc));

      const lamCm = r.ant.wavelengthM * 100;
      setVal('valLambda', lamCm < 1 ? `${fmtNum(r.ant.wavelengthM * 1000, 2, loc)} mm` : `${fmtNum(lamCm, 2, loc)} cm`);

      // T_sys breakdown + percentage share
      const total = r.tsys.tSysK > 0 ? r.tsys.tSysK : 1;
      const pct = (part) => `${fmtNum((part / total) * 100, 1, loc)} %`;

      setVal('valTRec', `${fmtNum(r.tsys.tRecK, 2, loc)} K`);
      setVal('pctTRec', pct(r.tsys.tRecK));
      setVal('valTSpill', `${fmtNum(r.tsys.tSpillK, 2, loc)} K`);
      setVal('pctTSpill', pct(r.tsys.tSpillK));
      setVal('valTAtm', `${fmtNum(r.tsys.tAtmK, 2, loc)} K`);
      setVal('pctTAtm', pct(r.tsys.tAtmK));
      setVal('valTCmb', `${fmtNum(r.tsys.tCmbK, 2, loc)} K`);
      setVal('pctTCmb', pct(r.tsys.tCmbK));
      setVal('valTGal', `${fmtNum(r.tsys.tGalK, 2, loc)} K`);
      setVal('pctTGal', pct(r.tsys.tGalK));
      setVal('valTSys', `${fmtNum(r.tsys.tSysK, 2, loc)} K`);

      setVal('valTau0', fmtNum(r.tsys.tau0, 4, loc));
      setVal('valAirmass', fmtNum(r.tsys.airmass, 2, loc));
      setVal('valTransAtm', `${fmtNum(r.tsys.transAtm * 100, 1, loc)} %`);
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
        `# Radio Telescope Benchmark v0.7.2 — Analytical Model Export`,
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
