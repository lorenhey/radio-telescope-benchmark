import pytest
import numpy as np
from radio_telescope_benchmark.analysis.sensitivity import (
    compute_antenna_gain,
    compute_sefd,
    compute_ruze_efficiency,
    radiometer_temp_sensitivity,
    radiometer_flux_sensitivity,
    required_integration_time,
    K_B_JY
)

def test_antenna_gain_and_sefd():
    # 25m dish with 60% efficiency
    diameter = 25.0
    eta = 0.60
    gain = compute_antenna_gain(diameter, eta)
    
    # Area = pi * (12.5)^2 * 0.60 = 294.524 m^2
    # Gain = Area / (2 * 1380.649) = 0.10666 K/Jy
    assert np.isclose(gain, 0.10666, rtol=1e-3)
    
    # T_sys = 30 K -> SEFD = 30 / 0.10666 = 281.27 Jy
    sefd = compute_sefd(t_sys_k=30.0, gain_k_jy=gain)
    assert np.isclose(sefd, 281.27, rtol=1e-3)

def test_ruze_efficiency():
    # Surface RMS = 0.1 mm = 1e-4 m
    # Lambda = 3 mm = 3e-3 m
    surface_rms = 1e-4
    wavelength = 3e-3
    
    # Phase jitter = 4 * pi * 0.1 / 3 = 0.41888 rad
    # Ruze = exp(-(0.41888)^2) = exp(-0.17546) = 0.839
    eta_ruze = compute_ruze_efficiency(surface_rms, wavelength)
    assert np.isclose(eta_ruze, 0.839, atol=0.01)
    
    # When lambda >> epsilon, efficiency approaches 1.0
    assert np.isclose(compute_ruze_efficiency(1e-4, 0.21), 1.0, atol=1e-3)

def test_radiometer_equation_single_dish():
    t_sys = 50.0  # K
    bandwidth = 10e6  # 10 MHz
    tau = 10.0  # 10 seconds
    n_pol = 2
    
    # Delta_T = 50 / sqrt(10e6 * 10 * 2) = 50 / sqrt(2e8) = 50 / 14142.135 = 3.5355 mK
    delta_t = radiometer_temp_sensitivity(t_sys, bandwidth, tau, n_pol)
    assert np.isclose(delta_t, 3.5355e-3, rtol=1e-4)
    
    # Point-source sensitivity for SEFD = 400 Jy
    sefd = 400.0
    delta_s = radiometer_flux_sensitivity(sefd, bandwidth, tau, n_pol, n_antennas=1)
    # Delta_S = 400 / 14142.135 = 0.02828 Jy = 28.28 mJy
    assert np.isclose(delta_s, 0.028284, rtol=1e-4)

def test_radiometer_equation_interferometer():
    # VLA with 27 antennas, SEFD = 300 Jy per antenna
    sefd = 300.0
    bandwidth = 1e9  # 1 GHz
    tau = 3600.0     # 1 hour
    n_pol = 2
    n_ant = 27
    
    # Denom = sqrt(27 * 26 * 1e9 * 3600 * 2) = sqrt(5.0544e15) = 7.1094e7
    # Delta_S = 300 / 7.1094e7 = 4.2197e-6 Jy = 4.22 uJy
    delta_s = radiometer_flux_sensitivity(sefd, bandwidth, tau, n_pol, n_antennas=n_ant)
    assert np.isclose(delta_s, 4.22e-6, rtol=1e-2)

def test_required_integration_time():
    sefd = 250.0
    bandwidth = 50e6
    target_flux = 1e-3  # 1 mJy
    desired_snr = 5.0
    
    tau_needed = required_integration_time(
        sefd_jy=sefd,
        target_flux_jy=target_flux,
        desired_snr=desired_snr,
        bandwidth_hz=bandwidth,
        n_pol=2,
        n_antennas=1
    )
    # Check that with this tau, sensitivity achieves exactly SNR = 5
    sens = radiometer_flux_sensitivity(sefd, bandwidth, tau_needed, n_pol=2, n_antennas=1)
    achieved_snr = target_flux / sens
    assert np.isclose(achieved_snr, desired_snr, rtol=1e-5)
