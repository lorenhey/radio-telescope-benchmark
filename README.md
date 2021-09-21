# Radio Telescope Benchmark (v2.0.0)

[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-Live%20Demo-brightgreen?logo=github)](https://lorenhey.github.io/radio-telescope-benchmark/)
[![Version](https://img.shields.io/badge/version-2.0.0-blue.svg)](https://github.com/lorenhey/radio-telescope-benchmark/releases/tag/v2.0.0)
[![Python Tests](https://img.shields.io/badge/tests-14%2F14%20passed-success)](https://github.com/lorenhey/radio-telescope-benchmark)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

> **Suite interactiva de cálculo y metrología para radiotelescopios: Ecuación del Radiómetro Ideal, Presupuesto de Temperatura de Sistema ($T_{\text{sys}}$), Densidad de Flujo Equivalente ($\text{SEFD}$), Ley de Ruze y benchmarking de grandes observatorios.**

🌐 **Aplicación Web Interactiva**: [https://lorenhey.github.io/radio-telescope-benchmark/](https://lorenhey.github.io/radio-telescope-benchmark/)

---

## 📡 Visión General

`radio-telescope-benchmark` es un entorno metrológico completo diseñado para ingenieros de radiofrecuencia, radioastrónomos y docentes. Permite caracterizar y simular el rendimiento instrumental de radiotelescopios parabólicos de plato único y de arreglos interferométricos multielemento (VLA, ALMA, FAST, GBT, Effelsberg, Parkes, SKA).

Ejecutable tanto como librería Python con CLI avanzada como aplicación web interactiva de cliente puro (Zero-Backend) desplegada en GitHub Pages.

---

## ⚡ Fundamentos Físicos y Ecuaciones

### 1. Ecuación del Radiómetro Ideal
La incertidumbre RMS en la temperatura de antena producida por fluctuaciones estadísticas térmicas de Nyquist:
$$\Delta T_{\text{rms}} = \frac{T_{\text{sys}}}{\sqrt{\Delta \nu \cdot \tau \cdot N_p}}$$
donde $T_{\text{sys}}$ es la temperatura de sistema en Kelvin, $\Delta \nu$ es el ancho de banda del receptor en Hz, $\tau$ es el tiempo de integración en segundos y $N_p$ es el número de polarizaciones ortogonales ($N_p = 1$ ó $2$).

### 2. Ganancia de Antena y SEFD
La ganancia $G$ convierte la densidad de flujo electromagnético incidente ($\text{Jy}$) en temperatura de antena ($\text{K}$):
$$G = \frac{A_{\text{eff}}}{2 k_B} = \frac{\eta_{\text{ap}} \cdot \eta_{\text{ruze}} \cdot A_{\text{geom}}}{2 k_B} \quad \left[\frac{\text{K}}{\text{Jy}}\right]$$
La densidad de flujo equivalente del sistema ($\text{SEFD}$) unifica las pérdidas, temperatura de ruido y área colectora:
$$\text{SEFD} = \frac{T_{\text{sys}}}{G} = \frac{2 k_B T_{\text{sys}}}{A_{\text{eff}}} \quad [\text{Jy}]$$

### 3. Sensibilidad a Fuentes Puntuales
- **Plato único ($N_{\text{ant}} = 1$)**:
  $$\Delta S_{\text{rms}} = \frac{\text{SEFD}}{\sqrt{\Delta \nu \cdot \tau \cdot N_p}}$$
- **Arreglo Interferométrico ($N_{\text{ant}} \ge 2$)**:
  $$\Delta S_{\text{rms}} = \frac{\text{SEFD}}{\sqrt{N_{\text{ant}} (N_{\text{ant}} - 1) \cdot \Delta \nu \cdot \tau \cdot N_p}}$$

### 4. Ley de Ruze (Eficiencia vs Frecuencia)
La degradación de apertura por imperfecciones de superficie RMS ($\epsilon$):
$$\eta_{\text{ruze}} = \exp\left(-\left(\frac{4\pi \epsilon}{\lambda}\right)^2\right)$$

---

## 🚀 Características de la Suite v2.0.0

- **Presupuesto Térmico Completo**: Desglose analítico de $T_{\text{rec}}$, $T_{\text{spill}}$, absorción atmosférica $T_{\text{atm}}$ ($\text{H}_2\text{O}$ a 22.2 GHz y $\text{O}_2$ a 60 GHz según ángulo de elevación y vapor de agua PWV), fondo cósmico $T_{\text{cmb}}$ y emisión de sincrotrón galáctico $T_{\text{gal}}$.
- **Calculadora de Tiempo de Integración**: Determina analíticamente el tiempo requerido $\tau_{\text{req}}$ para alcanzar una relación señal a ruido (SNR) dada para una fuente de flujo arbitrario.
- **Gráficos Interactivos Canvas 2D**:
  - Sensibilidad vs Tiempo de Integración ($\log_{10} \tau$ vs $\log_{10} \Delta S$ con pendiente $1/\sqrt{\tau}$).
  - SEFD y Eficiencia de Ruze vs Frecuencia (de 100 MHz a 100 GHz).
  - Comparativa de grandes observatorios mundiales.
- **Simulador Sonoro Web Audio**:
  - Síntesis auditiva en tiempo real del decremento de ruido $1/\sqrt{\tau}$ revelando señales cósmicas ocultas en el siseo térmico.
- **Consola CLI Integrada (`radiom:~$)**:
  - Shell interactiva para operar la calculadora y exportar datos.
- **Catálogo de 8 Observatorios Mundiales**:
  1. *VLA (Very Large Array)*: 27 platos de 25m, L-band (1.4 GHz)
  2. *ALMA (Atacama Large Millimeter Array)*: 50 platos de 12m, Band 6 (230 GHz)
  3. *FAST (500m Aperture Spherical Telescope)*: Apertura activa de 300m
  4. *GBT (Green Bank Telescope)*: Reflector fuera de eje de 100m
  5. *Effelsberg 100m*: MPIfR, Alemania
  6. *Parkes 64m ("The Dish")*: CSIRO, Australia
  7. *SKA1-Mid*: 197 antenas en Sudáfrica
  8. *Bocina / Parabólica Universitaria*: Plato de 2.4m con receptor SDR

---

## 🛠️ Instalación y Tests en Python

```bash
git clone https://github.com/lorenhey/radio-telescope-benchmark.git
cd radio-telescope-benchmark
pip install .
```

### Ejecutar Pruebas Unitarias

```bash
pytest
```
*14/14 tests pasando (100% éxito).*

---

## 📄 Licencia

MIT License. Desarrollado por Loren (`@lorenhey`).
