# radio-telescope-benchmark

Herramienta de metrología instrumental y cálculo radiométrico para radiotelescopios parabólicos de plato único y arreglos interferométricos.

- **Hoja de cálculo web (GitHub Pages)**: [https://lorenhey.github.io/radio-telescope-benchmark/](https://lorenhey.github.io/radio-telescope-benchmark/)
- **Licencia**: Dominio público — [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/) ([`LICENSE`](LICENSE))

---

## Alcance

El proyecto separa explícitamente los **valores esperados de modelo** (a partir de especificaciones nominales) de los **valores medidos** sobre un instrumento real:

1. **Hoja de cálculo web estática** (`index.html`, sin backend ni dependencias externas):
   - Presupuesto de temperatura de sistema $T_{\text{sys}} = T_{\text{rec}} + T_{\text{spill}} + T_{\text{atm}} + T_{\text{cmb}} e^{-\tau} + T_{\text{gal}}$ con participación porcentual, opacidad cenital $\tau_0$, masa de aire y transmisión atmosférica.
   - Cálculo de ganancia de antena $G$, $\text{SEFD}$, eficiencia superficial de Ruze $\eta_{\text{ruze}}$, ancho de haz de difracción ideal ($1{,}22\,\lambda/D$), sensibilidad puntual $\Delta S_{\text{rms}}$ y tiempo de integración requerido $\tau_{\text{req}}$ para un flujo y SNR objetivo.
   - Curvas interactivas en Canvas 2D:
     - Sensibilidad $\Delta S$ frente al tiempo de integración $\tau$ (escala log-log, pendiente $1/\sqrt{\tau}$).
     - $\text{SEFD}$ y eficiencia total $\eta_{\text{ap}}\cdot\eta_{\text{ruze}}$ frente a la frecuencia ($0{,}1\text{–}300\ \text{GHz}$) con resonancias troposféricas de $\text{H}_2\text{O}$ ($22{,}2\ \text{GHz}$) y $\text{O}_2$ ($60\ \text{GHz}$).
     - Tabla y gráfico comparativo de 8 configuraciones nominales de referencia (VLA, ALMA, FAST, GBT, Effelsberg, Parkes, SKA1-Mid y parabólica universitaria de $2{,}4\ \text{m}$ con SDR), con selección directa y cambio entre escala logarítmica y lineal.
   - Exportación de resultados a CSV y JSON.

2. **Paquete Python y CLI (`rtb`)**:
   - Propagación de incertidumbre por Monte Carlo para factor $Y$ y temperatura de receptor $T_{\text{rx}}$.
   - Cascada de ruido de Friis (considerando pérdidas pasivas antes del LNA).
   - Ancho de banda equivalente de ruido (ENBW) a partir de espectro y ventanas.
   - Varianza de Allan y régimen de integración térmica.
   - Linealidad ($P_{1\text{dB}}$) y utilización/clipping de ADC.
   - Ajuste gaussiano 1D de haz sobre drift-scans y perfiles de idoneidad científica.

---

## Ecuaciones principales

### Ecuación del radiómetro ideal
$$\Delta T_{\text{rms}} = \frac{T_{\text{sys}}}{\sqrt{\Delta\nu \cdot \tau \cdot N_p}}$$

### Ganancia de antena, Ley de Ruze y SEFD
$$\eta_{\text{ruze}} = \exp\!\left(-\left(\frac{4\pi\epsilon}{\lambda}\right)^2\right), \qquad A_{\text{eff},1} = \eta_{\text{ap}}\,\eta_{\text{ruze}}\,\pi\left(\frac{D}{2}\right)^2$$

$$G = \frac{A_{\text{eff},1}}{2 k_B} \quad \left[\frac{\text{K}}{\text{Jy}}\right], \qquad \text{SEFD} = \frac{T_{\text{sys}}}{G} \quad [\text{Jy}]$$

### Sensibilidad a fuentes puntuales ($\eta_s = 1$, ponderación natural)
- Plato único ($N_{\text{ant}} = 1$): $\Delta S_{\text{rms}} = \dfrac{\text{SEFD}}{\sqrt{\Delta\nu \cdot \tau \cdot N_p}}$
- Arreglo interferométrico ($N_{\text{ant}} \ge 2$): $\Delta S_{\text{rms}} = \dfrac{\text{SEFD}}{\sqrt{N_{\text{ant}}(N_{\text{ant}} - 1)\,\Delta\nu \cdot \tau \cdot N_p}}$

---

## Instalación y pruebas (Python)

```bash
git clone https://github.com/lorenhey/radio-telescope-benchmark.git
cd radio-telescope-benchmark
pip install .
rtb demo
pytest
```

---

## Licencia y dominio público

Todo el contenido original de este repositorio (código Python, pruebas, documentación y aplicación web estática sin recursos de terceros embebidos) está dedicado al dominio público bajo **CC0 1.0 Universal** (`CC0-1.0`). Consultá el texto legal completo en [`LICENSE`](LICENSE) o en [https://creativecommons.org/publicdomain/zero/1.0/](https://creativecommons.org/publicdomain/zero/1.0/).

Las dependencias externas de Python declaradas en `pyproject.toml` (`numpy`, `scipy`, `matplotlib`, `pydantic`, `typer`, `rich`, `astropy`, `pandas`, `scikit-rf`, `streamlit`, `jinja2`, `pytest`) se instalan por separado y conservan sus respectivas licencias originales.
