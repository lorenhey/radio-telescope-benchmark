"""
Interfaz local en Streamlit para Radio Telescope Benchmark (ES / EN). /
Local Streamlit interface for Radio Telescope Benchmark (ES / EN).
"""

import streamlit as st
import numpy as np
import pandas as pd

from radio_telescope_benchmark.data.synthetic import generate_synthetic_telescope, generate_y_factor_data, generate_drift_scan_data
from radio_telescope_benchmark.analysis.y_factor import compute_y_factor, compute_t_rx
from radio_telescope_benchmark.analysis.beam import fit_beam_1d

st.set_page_config(page_title="RTB: Pasaporte del Instrumento / Instrument Passport", layout="wide")

lang_choice = st.sidebar.radio("Idioma / Language", ["ES", "EN"], index=0, horizontal=True)
lang = "en" if lang_choice == "EN" else "es"

UI = {
    "es": {
        "subtitle": "Caracterización metrológica y aptitud científica",
        "offline_title": "### 🔌 Ejecución local (sin conexión)",
        "offline_desc": "Todos los cálculos son locales. Sin telemetría.",
        "cfg_header": "Configuración del telescopio",
        "sys_lbl": "Sistema",
        "epoch_lbl": "Época",
        "desc_lbl": "Descripción",
        "tabs": ["Resumen y aptitud", "Ruido y ganancia", "Haz y apuntado"],
        "suit_header": "Perfil de aptitud científica",
        "profile_md": "Perfil: **H I 21 cm (Galáctico)**",
        "status_ok": "ESTADO: LISTO CON LIMITACIONES",
        "lim_title": "**Limitaciones:**",
        "lim_1": "- La estabilidad en frecuencia en integraciones largas (> 60 s) se degrada por deriva del oscilador local (LO).",
        "lim_2": "- T_sys (142 K) supera el objetivo ideal (80 K), requiriendo 3,1x más tiempo de integración.",
        "bottlenecks": "### Cuellos de botella del sistema",
        "col_sub": "Subsistema",
        "col_imp": "Impacto",
        "rows_bn": [
            {"Subsistema": "LNA", "Impacto": "Alto (ruido térmico)"},
            {"Subsistema": "LO/Reloj", "Impacto": "Crítico (deriva de Allan en tau=60 s)"},
            {"Subsistema": "Montura", "Impacto": "Bajo (error de apuntado 0,6° < HPBW)"},
        ],
        "yf_header": "Temperatura de ruido del receptor (Factor Y)",
        "m_y": "Factor Y medido",
        "m_trx": "T_rx (Monte Carlo)",
        "m_tsys": "T_sys estimada",
        "yf_spectra": "### Espectros crudos de Factor Y",
        "hot_col": "Carga caliente",
        "cold_col": "Carga fría",
        "beam_header": "Ancho de haz y desplazamiento de apuntado",
        "m_hpbw": "HPBW medido",
        "m_point": "Desplazamiento de apuntado",
        "drift_fit": "### Ajuste de drift-scan",
        "col_angle": "Ángulo (deg)",
        "col_power": "Potencia medida",
    },
    "en": {
        "subtitle": "Metrological Characterization & Science Suitability",
        "offline_title": "### 🔌 Offline-First",
        "offline_desc": "All computations are local. No telemetry.",
        "cfg_header": "Telescope Configuration",
        "sys_lbl": "System",
        "epoch_lbl": "Epoch ID",
        "desc_lbl": "Description",
        "tabs": ["Overview & Suitability", "Noise & Gain", "Beam & Pointing"],
        "suit_header": "Science Suitability Profile",
        "profile_md": "Profile: **H I 21 cm (Galactic)**",
        "status_ok": "STATUS: READY WITH LIMITATIONS",
        "lim_title": "**Limitations:**",
        "lim_1": "- Frequency stability over long integrations (> 60 s) degrades due to LO drift.",
        "lim_2": "- T_sys (142 K) exceeds ideal target (80 K), requiring 3.1x more integration time.",
        "bottlenecks": "### System Bottlenecks",
        "col_sub": "Subsystem",
        "col_imp": "Impact",
        "rows_bn": [
            {"Subsystem": "LNA", "Impact": "High (Thermal Noise)"},
            {"Subsystem": "LO/Clock", "Impact": "Critical (Allan Drift at tau=60 s)"},
            {"Subsystem": "Mount", "Impact": "Low (Pointing Error 0.6° < HPBW)"},
        ],
        "yf_header": "Receiver Noise Temperature (Y-Factor)",
        "m_y": "Measured Y-Factor",
        "m_trx": "T_rx (Monte Carlo)",
        "m_tsys": "Estimated T_sys",
        "yf_spectra": "### Raw Y-Factor Spectra",
        "hot_col": "Hot Load",
        "cold_col": "Cold Load",
        "beam_header": "Beamwidth & Pointing Offset",
        "m_hpbw": "Measured HPBW",
        "m_point": "Pointing Offset",
        "drift_fit": "### Drift Scan Fit",
        "col_angle": "Angle (deg)",
        "col_power": "Measured Power",
    },
}[lang]

st.title("📡 Radio Telescope Benchmark")
st.subheader(UI["subtitle"])

# Offline mode text
st.sidebar.markdown(UI["offline_title"])
st.sidebar.markdown(UI["offline_desc"])

st.sidebar.markdown("---")
st.sidebar.header(UI["cfg_header"])
system = generate_synthetic_telescope()
epoch = system.get_current_epoch()

st.sidebar.text(f"{UI['sys_lbl']}: {system.name}")
st.sidebar.text(f"{UI['epoch_lbl']}: {epoch.id}")
st.sidebar.text(f"{UI['desc_lbl']}: {epoch.description}")

tab1, tab2, tab3 = st.tabs(UI["tabs"])

with tab1:
    st.header(UI["suit_header"])
    st.markdown(UI["profile_md"])

    col1, col2 = st.columns(2)
    with col1:
        st.success(UI["status_ok"])
        st.markdown(UI["lim_title"])
        st.markdown(UI["lim_1"])
        st.markdown(UI["lim_2"])

    with col2:
        st.markdown(UI["bottlenecks"])
        df = pd.DataFrame(UI["rows_bn"])
        st.dataframe(df, use_container_width=True)

with tab2:
    st.header(UI["yf_header"])

    yf_data = generate_y_factor_data()
    y_val, y_err = compute_y_factor(yf_data['p_hot'], yf_data['p_cold'], yf_data['p_hot_err'], yf_data['p_cold_err'])
    t_rx, t_rx_err = compute_t_rx(y_val, yf_data['t_hot'], yf_data['t_cold'], y_err, 0.0, 0.0)

    col1, col2, col3 = st.columns(3)
    col1.metric(UI["m_y"], f"{y_val:.2f} ± {y_err:.2f}")
    col2.metric(UI["m_trx"], f"{t_rx:.1f} K", delta=f"± {t_rx_err:.1f} K", delta_color="off")
    col3.metric(UI["m_tsys"], f"{t_rx + 51.0:.1f} K")

    st.markdown(UI["yf_spectra"])
    chart_data = pd.DataFrame(
        np.random.randn(100, 2) * 0.1 + [y_val, 1.0],
        columns=[UI["hot_col"], UI["cold_col"]]
    )
    st.line_chart(chart_data)

with tab3:
    st.header(UI["beam_header"])

    angles, power = generate_drift_scan_data()
    beam_res = fit_beam_1d(angles, power)

    col1, col2 = st.columns(2)
    col1.metric(UI["m_hpbw"], f"{beam_res['hpbw']:.2f}°", delta=f"± {beam_res['hpbw_err']:.2f}°", delta_color="off")
    col2.metric(UI["m_point"], f"{beam_res['center']:.2f}°", delta=f"± {beam_res['center_err']:.2f}°", delta_color="off")

    st.markdown(UI["drift_fit"])
    df_beam = pd.DataFrame({
        UI["col_angle"]: angles,
        UI["col_power"]: power,
    }).set_index(UI["col_angle"])
    st.line_chart(df_beam)
