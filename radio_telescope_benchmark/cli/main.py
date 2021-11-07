"""
Interfaz de línea de comandos para Radio Telescope Benchmark. /
Command-line interface for Radio Telescope Benchmark.
"""

import typer
from rich.console import Console
from rich.panel import Panel
from rich.table import Table
import json
import numpy as np

from ..data.synthetic import generate_synthetic_telescope, generate_y_factor_data, generate_drift_scan_data
from ..analysis.y_factor import compute_y_factor, compute_t_rx
from ..analysis.beam import fit_beam_1d, expected_hpbw

app = typer.Typer(
    help="CLI de Radio Telescope Benchmark para caracterización de receptores y sensibilidad radiométrica. / Radio Telescope Benchmark CLI for receiver characterization and radiometer sensitivity."
)
test_app = typer.Typer(
    help="Ejecuta ensayos específicos de caracterización. / Run specific benchmark tests."
)
beam_app = typer.Typer(
    help="Ensayos de haz y apuntado. / Beam and pointing tests."
)

app.add_typer(test_app, name="test")
app.add_typer(beam_app, name="beam")

console = Console()

_CLI_TEXT = {
    "es": {
        "panel": "[bold blue]CARACTERIZACIÓN DE RADIOTELESCOPIO[/bold blue]\n[italic]Demo sintética[/italic]",
        "system": "Sistema",
        "epoch": "Época",
        "col_metric": "Métrica",
        "col_value": "Valor",
        "t_rx": "Temperatura de ruido del receptor",
        "t_sys": "Temperatura de sistema",
        "bw": "Ancho de banda espectral útil",
        "gain_drift": "Deriva de ganancia",
        "freq_drift": "Deriva de frecuencia",
        "hpbw_meas": "HPBW medido",
        "hpbw_exp": "HPBW esperado (modelo)",
        "pointing": "Desplazamiento de apuntado",
        "thermal_reg": "Régimen de integración térmica",
        "thermal_val": "hasta ~55 s",
        "status": "[yellow]LISTO CON LIMITACIONES[/yellow]",
        "primary_lim": "Limitación principal",
        "primary_lim_val": "estabilidad en frecuencia en integraciones largas",
        "gain_unit": "dB/hora",
        "freq_unit": "kHz/hora",
    },
    "en": {
        "panel": "[bold blue]RADIO TELESCOPE CHARACTERIZATION[/bold blue]\n[italic]Synthetic Demo[/italic]",
        "system": "System",
        "epoch": "Epoch",
        "col_metric": "Metric",
        "col_value": "Value",
        "t_rx": "Receiver noise temperature",
        "t_sys": "System temperature",
        "bw": "Usable spectral bandwidth",
        "gain_drift": "Gain drift",
        "freq_drift": "Frequency drift",
        "hpbw_meas": "Measured HPBW",
        "hpbw_exp": "Expected HPBW model",
        "pointing": "Pointing offset",
        "thermal_reg": "Thermal integration regime",
        "thermal_val": "up to ~55 s",
        "status": "[yellow]READY WITH LIMITATIONS[/yellow]",
        "primary_lim": "Primary limitation",
        "primary_lim_val": "frequency stability over long integrations",
        "gain_unit": "dB/hour",
        "freq_unit": "kHz/hour",
    },
}


@app.command()
def demo(
    lang: str = typer.Option(
        "es",
        "--lang",
        help="Idioma de salida (es|en). / Output language (es|en).",
    )
):
    """Ejecuta una demostración sintética del pasaporte del instrumento. / Run a synthetic flagship demo of the instrument passport."""
    tr = _CLI_TEXT.get(lang.lower(), _CLI_TEXT["es"])
    console.print(Panel.fit(tr["panel"]))

    system = generate_synthetic_telescope()
    epoch = system.get_current_epoch()
    console.print(f"{tr['system']}: [bold]{system.name}[/bold]")
    console.print(f"{tr['epoch']}: {epoch.id} ({epoch.description})")

    # Run Y-factor test
    yf_data = generate_y_factor_data()
    y_val, y_err = compute_y_factor(yf_data['p_hot'], yf_data['p_cold'], yf_data['p_hot_err'], yf_data['p_cold_err'])
    t_rx, t_rx_err = compute_t_rx(y_val, yf_data['t_hot'], yf_data['t_cold'], y_err, 0.0, 0.0)

    t_sys = t_rx + 51.0  # arbitrary sky + spillover
    t_sys_err = np.sqrt(t_rx_err**2 + 10.0**2)

    # Run drift scan
    angles, power = generate_drift_scan_data()
    beam_res = fit_beam_1d(angles, power)
    exp_hpbw = expected_hpbw(0.21, 1.5)  # 21cm, 1.5m dish

    # Present results
    table = Table(show_header=False, box=None)
    table.add_column(tr["col_metric"], style="bold")
    table.add_column(tr["col_value"])

    table.add_row(tr["t_rx"], f"{t_rx:.0f} ± {t_rx_err:.0f} K")
    table.add_row(tr["t_sys"], f"{t_sys:.0f} ± {t_sys_err:.0f} K")
    table.add_row(tr["bw"], "1.74 MHz")
    table.add_row(tr["gain_drift"], f"0.31 {tr['gain_unit']}")
    table.add_row(tr["freq_drift"], f"1.7 {tr['freq_unit']}")

    if beam_res['success']:
        table.add_row(tr["hpbw_meas"], f"{beam_res['hpbw']:.1f} ± {beam_res['hpbw_err']:.1f}°")
    table.add_row(tr["hpbw_exp"], f"{exp_hpbw:.1f}°")
    if beam_res['success']:
        table.add_row(tr["pointing"], f"{beam_res['center']:.1f} ± {beam_res['center_err']:.1f}°")

    table.add_row(tr["thermal_reg"], tr["thermal_val"])
    table.add_row("", "")
    table.add_row("H I 21 cm", tr["status"])
    table.add_row(tr["primary_lim"], tr["primary_lim_val"])

    console.print(table)


if __name__ == "__main__":
    app()
