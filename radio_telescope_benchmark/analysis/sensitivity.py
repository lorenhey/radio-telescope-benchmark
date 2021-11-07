"""
Cálculos de sensibilidad radiométrica, SEFD y caracterización de antenas. /
Radiometer Sensitivity, SEFD, and Antenna Benchmark Calculations.
"""

import numpy as np

# Physical constants
C_LIGHT = 299792458.0  # m/s
K_B = 1.380649e-23     # J/K
JY_TO_W_M2_HZ = 1e-26  # 1 Jy = 10^-26 W/(m^2 Hz)
K_B_JY = K_B / JY_TO_W_M2_HZ  # 1380.649 Jy * m^2 / K

def compute_antenna_gain(diameter_m: float, aperture_eff: float = 0.65) -> float:
    """
    Compute antenna gain in K/Jy.
    G = (eta_ap * pi * D^2) / (8 * k_B)
    """
    area_geom = np.pi * (diameter_m / 2.0) ** 2
    area_eff = aperture_eff * area_geom
    gain_k_jy = area_eff / (2.0 * K_B_JY)
    return gain_k_jy

def compute_sefd(t_sys_k: float, gain_k_jy: float) -> float:
    """
    Compute System Equivalent Flux Density (SEFD) in Jy.
    SEFD = T_sys / G
    """
    if gain_k_jy <= 0:
        raise ValueError("Antenna gain must be strictly positive.")
    return t_sys_k / gain_k_jy

def compute_ruze_efficiency(surface_rms_m: float, wavelength_m: float) -> float:
    """
    Compute aperture efficiency reduction factor due to surface roughness via Ruze's Law:
    eta_ruze = exp(-(4 * pi * epsilon / lambda)^2)
    """
    if wavelength_m <= 0:
        raise ValueError("Wavelength must be strictly positive.")
    phase_jitter = (4.0 * np.pi * surface_rms_m) / wavelength_m
    return float(np.exp(-(phase_jitter ** 2)))

def radiometer_temp_sensitivity(t_sys_k: float, bandwidth_hz: float, integration_s: float, n_pol: int = 2) -> float:
    """
    Compute RMS temperature sensitivity using the Ideal Radiometer Equation:
    Delta_T = T_sys / sqrt(bandwidth * integration * n_pol)
    """
    if bandwidth_hz <= 0 or integration_s <= 0 or n_pol <= 0:
        raise ValueError("Bandwidth, integration time, and polarizations must be positive.")
    return t_sys_k / np.sqrt(bandwidth_hz * integration_s * n_pol)

def radiometer_flux_sensitivity(
    sefd_jy: float,
    bandwidth_hz: float,
    integration_s: float,
    n_pol: int = 2,
    n_antennas: int = 1
) -> float:
    """
    Compute point-source RMS flux density sensitivity Delta_S in Jy.
    Single dish (n_antennas = 1):
        Delta_S = SEFD / sqrt(bandwidth * integration * n_pol)
    Interferometer (n_antennas >= 2):
        Delta_S = SEFD / sqrt(n_antennas * (n_antennas - 1) * bandwidth * integration * n_pol)
    """
    if bandwidth_hz <= 0 or integration_s <= 0 or n_pol <= 0 or n_antennas <= 0:
        raise ValueError("All parameters must be strictly positive.")
        
    if n_antennas == 1:
        denom = np.sqrt(bandwidth_hz * integration_s * n_pol)
    else:
        # Interferometer baselines count: n_baselines = n_ant * (n_ant - 1) / 2
        # Factor is sqrt(n_ant * (n_ant - 1) * B * tau * n_pol)
        denom = np.sqrt(n_antennas * (n_antennas - 1) * bandwidth_hz * integration_s * n_pol)
        
    return sefd_jy / denom

def required_integration_time(
    sefd_jy: float,
    target_flux_jy: float,
    desired_snr: float,
    bandwidth_hz: float,
    n_pol: int = 2,
    n_antennas: int = 1
) -> float:
    """
    Compute required integration time in seconds to reach desired_snr for target_flux_jy.
    """
    if target_flux_jy <= 0 or desired_snr <= 0:
        raise ValueError("Target flux and SNR must be positive.")
        
    delta_s_1s = radiometer_flux_sensitivity(
        sefd_jy=sefd_jy,
        bandwidth_hz=bandwidth_hz,
        integration_s=1.0,
        n_pol=n_pol,
        n_antennas=n_antennas
    )
    # SNR = target_flux / (delta_s_1s / sqrt(tau))
    # sqrt(tau) = desired_snr * delta_s_1s / target_flux
    sqrt_tau = (desired_snr * delta_s_1s) / target_flux_jy
    return float(sqrt_tau ** 2)
