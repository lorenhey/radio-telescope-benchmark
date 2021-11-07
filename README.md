# radio-telescope-benchmark

[Español](#español) · [English](#english)

---

## Español

Librería Python y CLI para caracterización de receptores de radioastronomía y cálculo de sensibilidad radiométrica.

### Módulos

- `radio_telescope_benchmark/analysis/y_factor.py` — Factor Y y temperatura de ruido del receptor ($T_{\mathrm{rx}}$) con propagación Monte Carlo.
- `radio_telescope_benchmark/analysis/noise_cascade.py` — Cascada de ruido de Friis con pérdidas pasivas previas al LNA.
- `radio_telescope_benchmark/analysis/enbw.py` — Ancho de banda equivalente de ruido (ENBW) desde espectro o ventana.
- `radio_telescope_benchmark/analysis/stability.py` — Varianza de Allan y ecuación del radiómetro.
- `radio_telescope_benchmark/analysis/linearity.py` — Compresión a 1 dB ($P_{1\mathrm{dB}}$) y utilización/clipping de ADC.
- `radio_telescope_benchmark/analysis/beam.py` — Ajuste gaussiano 1D sobre drift-scans y ancho de haz teórico.
- `radio_telescope_benchmark/analysis/sensitivity.py` — Ganancia de antena, SEFD, eficiencia de Ruze, sensibilidad puntual y tiempo de integración.
- `radio_telescope_benchmark/analysis/profiles.py` — Evaluación de perfiles de observación (`hi-21cm`, `solar-continuum`).

### Instalación

```bash
git clone https://github.com/lorenhey/radio-telescope-benchmark.git
cd radio-telescope-benchmark
pip install .
```

### Uso

```bash
rtb demo
```

Interfaz local en Streamlit:

```bash
streamlit run radio_telescope_benchmark/gui/app.py
```

### Pruebas

```bash
pytest
```

### Licencia

Dominio público bajo [CC0 1.0 Universal](LICENSE). Las dependencias de Python declaradas en `pyproject.toml` conservan sus licencias originales.

---

## English

Python library and CLI for radio astronomy receiver characterization and radiometer sensitivity calculations.

### Modules

- `radio_telescope_benchmark/analysis/y_factor.py` — Y-factor and receiver noise temperature ($T_{\mathrm{rx}}$) with Monte Carlo uncertainty propagation.
- `radio_telescope_benchmark/analysis/noise_cascade.py` — Friis noise cascade with passive losses ahead of the LNA.
- `radio_telescope_benchmark/analysis/enbw.py` — Equivalent noise bandwidth (ENBW) from spectrum or window function.
- `radio_telescope_benchmark/analysis/stability.py` — Allan variance and ideal radiometer equation.
- `radio_telescope_benchmark/analysis/linearity.py` — 1 dB compression point ($P_{1\mathrm{dB}}$) and ADC utilization/clipping.
- `radio_telescope_benchmark/analysis/beam.py` — 1D Gaussian fit on drift-scans and theoretical diffraction beamwidth.
- `radio_telescope_benchmark/analysis/sensitivity.py` — Antenna gain, SEFD, Ruze surface efficiency, point-source sensitivity, and integration time.
- `radio_telescope_benchmark/analysis/profiles.py` — Observing profile suitability evaluation (`hi-21cm`, `solar-continuum`).

### Installation

```bash
git clone https://github.com/lorenhey/radio-telescope-benchmark.git
cd radio-telescope-benchmark
pip install .
```

### Usage

```bash
rtb demo
```

Local Streamlit interface:

```bash
streamlit run radio_telescope_benchmark/gui/app.py
```

### Tests

```bash
pytest
```

### License

Public domain under [CC0 1.0 Universal](LICENSE). Python dependencies declared in `pyproject.toml` retain their original licenses.
