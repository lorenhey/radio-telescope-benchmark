/**
 * Radio Telescope Benchmark - Interactive Terminal CLI (radiom:~$)
 */

(function (window) {
  'use strict';

  class RadiometerCLI {
    constructor(terminalContainerId, app) {
      this.container = document.getElementById(terminalContainerId);
      this.app = app;
      this.history = [];
      this.historyIndex = -1;

      this._buildUI();
    }

    _buildUI() {
      if (!this.container) return;

      this.container.innerHTML = `
        <div class="cli-wrapper">
          <div class="cli-header">
            <span class="cli-title"><i class="fas fa-terminal"></i> Terminal Interactivo Radiómetro v2.0.0</span>
            <span class="cli-status">Modo: Benchmark & Metrología Cero-Backend</span>
          </div>
          <div class="cli-output" id="cliOutput"></div>
          <div class="cli-input-line">
            <span class="cli-prompt">radiom:~$</span>
            <input type="text" id="cliInput" class="cli-input" autofocus autocomplete="off" spellcheck="false" placeholder="Escribí 'help' para ver la lista de comandos...">
          </div>
        </div>
      `;

      this.outputEl = document.getElementById('cliOutput');
      this.inputEl = document.getElementById('cliInput');

      this.printBanner();

      this.inputEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          const cmd = this.inputEl.value.trim();
          this.inputEl.value = '';
          if (cmd) {
            this.history.push(cmd);
            this.historyIndex = this.history.length;
            this.execute(cmd);
          }
        } else if (e.key === 'ArrowUp') {
          if (this.historyIndex > 0) {
            this.historyIndex--;
            this.inputEl.value = this.history[this.historyIndex];
          }
          e.preventDefault();
        } else if (e.key === 'ArrowDown') {
          if (this.historyIndex < this.history.length - 1) {
            this.historyIndex++;
            this.inputEl.value = this.history[this.historyIndex];
          } else {
            this.historyIndex = this.history.length;
            this.inputEl.value = '';
          }
          e.preventDefault();
        }
      });
    }

    printBanner() {
      this.print(`
╔═══════════════════════════════════════════════════════════════════════╗
║             RADIO TELESCOPE BENCHMARK v2.0.0 CLI                      ║
║     Ecuación Radiométrica, SEFD y Caracterización Metrológica         ║
║  Ideal Radiometer: ΔT = T_sys / √(Δν · τ · N_p)  |  SEFD = T_sys / G  ║
╚═══════════════════════════════════════════════════════════════════════╝
Escribí <span class="cli-cmd">help</span> para consultar los comandos disponibles.
      `, 'cli-info');
    }

    print(text, className = '') {
      const line = document.createElement('div');
      line.className = `cli-line ${className}`;
      line.innerHTML = text;
      this.outputEl.appendChild(line);
      this.outputEl.scrollTop = this.outputEl.scrollHeight;
    }

    execute(cmdStr) {
      this.print(`<span class="cli-prompt">radiom:~$</span> ${cmdStr}`, 'cli-echo');
      const parts = cmdStr.split(/\s+/);
      const command = parts[0].toLowerCase();
      const args = parts.slice(1);

      switch (command) {
        case 'help':
          this.cmdHelp();
          break;

        case 'catalog':
          this.cmdCatalog();
          break;

        case 'load':
          this.cmdLoad(args[0]);
          break;

        case 'calc':
          this.cmdCalc();
          break;

        case 'dish':
          this.cmdDish(args);
          break;

        case 'array':
          this.cmdArray(args);
          break;

        case 'noise':
          this.cmdNoise(args);
          break;

        case 'target':
          this.cmdTarget(args);
          break;

        case 'audio':
          this.cmdAudio(args);
          break;

        case 'stop':
          this.app.engine.stopAudio();
          this.print('Simulación de audio detenida.', 'cli-success');
          break;

        case 'export':
          this.cmdExport(args[0]);
          break;

        case 'clear':
          this.outputEl.innerHTML = '';
          break;

        default:
          this.print(`Comando no reconocido: '${command}'. Escribí 'help' para ayuda.`, 'cli-error');
      }
    }

    cmdHelp() {
      this.print(`
<span class="cli-head">Comandos de Benchmark y Cálculo Radiométrico:</span>
  <span class="cli-cmd">catalog</span>                     - Lista los observatorios mundiales preconfigurados.
  <span class="cli-cmd">load &lt;id&gt;</span>                  - Carga un telescopio del catálogo (ej. 'load vla-27').
  <span class="cli-cmd">calc</span>                       - Ejecuta y despliega el presupuesto radiométrico completo.
  <span class="cli-cmd">dish &lt;diam&gt; [eff] [rms]</span>    - Modifica diámetro [m], eficiencia de apertura y rugosidad [mm].
  <span class="cli-cmd">array &lt;n_ant&gt; [diam]</span>       - Configura número de antenas y diámetro para interferómetro.
  <span class="cli-cmd">noise &lt;t_rec&gt; [elev] [pwv]</span> - Ajusta T_rec [K], elevación [°] y vapor de agua PWV [mm].
  <span class="cli-cmd">target &lt;flux_uJy&gt; [snr]</span>    - Calcula el tiempo de integración para detectar la fuente.
  <span class="cli-cmd">audio [duracion_seg]</span>       - Simulación Web Audio del decremento de ruido 1/√(τ).
  <span class="cli-cmd">stop</span>                       - Detiene la simulación sonora.
  <span class="cli-cmd">export &lt;csv|json&gt;</span>          - Exporta los resultados analíticos a archivo.
  <span class="cli-cmd">clear</span>                      - Limpia la pantalla de la consola.
      `);
    }

    cmdCatalog() {
      if (!window.RadiometerCatalog) {
        this.print("Catálogo no disponible", "cli-error");
        return;
      }
      this.print("<span class="cli-head">Observatorios y Radiotelescopios de Referencia:</span>");
      window.RadiometerCatalog.forEach(t => {
        this.print(`  • <span class="cli-cmd">${t.id}</span>: ${t.name} (${t.type === 'interferometer' ? t.nAntennas + ' antenas' : 'Plato simple'})`);
      });
      this.print("Uso: <span class="cli-cmd">load &lt;id&gt;</span> para cargar.", "cli-info");
    }

    cmdLoad(id) {
      if (!id) {
        this.print("Error: especificá el identificador del telescopio (ej. 'load alma-band6')", "cli-error");
        return;
      }
      const success = this.app.loadTelescope(id);
      if (success) {
        this.print(`Telescopio '${id}' cargado con éxito.`, 'cli-success');
        this.cmdCalc();
      } else {
        this.print(`Telescopio '${id}' no encontrado. Ejecutá 'catalog' para ver IDs.`, 'cli-error');
      }
    }

    cmdCalc() {
      const res = this.app.recalculate();
      if (!res) return;
      this.print(`
<span class="cli-head">Presupuesto Radiométrico Activo (${res.telescope.name}):</span>
  • Frecuencia:            ${(res.freqHz / 1e9).toFixed(3)} GHz (λ = ${(res.ant.wavelengthM * 100).toFixed(2)} cm)
  • Área Efectiva Total:   ${res.ant.areaEffM2.toFixed(1)} m² (η_ap = ${(res.ant.totalEff * 100).toFixed(1)}%)
  • Ganancia de Antena:    ${res.ant.gainKJy.toFixed(4)} K/Jy
  • Ancho del Haz (HPBW):  ${res.ant.hpbwArcmin < 1.0 ? res.ant.hpbwArcsec.toFixed(1) + '″' : res.ant.hpbwArcmin.toFixed(2) + '′'}
  • Temperatura Sistema:   T_sys = ${res.tsys.tSysK.toFixed(1)} K (T_rec=${res.tsys.tRecK}K, T_atm=${res.tsys.tAtmK.toFixed(1)}K)
  • SEFD:                  ${res.sefdJy.toFixed(2)} Jy
  • Sensibilidad (1 seg):  ΔS = ${res.sens1s.deltaSmJy.toFixed(3)} mJy (${res.sens1s.deltaSuJy.toFixed(1)} μJy)
  • Sensibilidad (1 hora): ΔS = ${res.sens1h.deltaSuJy.toFixed(2)} μJy | ΔT = ${(res.sens1h.deltaTK * 1000).toFixed(3)} mK
      `);
    }

    cmdDish(args) {
      if (args.length < 1) {
        this.print("Uso: dish <diametro_m> [eficiencia 0-1] [rugosidad_rms_mm]", "cli-error");
        return;
      }
      const d = parseFloat(args[0]);
      const eff = args[1] ? parseFloat(args[1]) : 0.65;
      const rms = args[2] ? parseFloat(args[2]) : 0.5;

      this.app.updateDishParams(d, eff, rms);
      this.print(`Parámetros de antena actualizados: D=${d}m, η_ap=${eff}, ε=${rms}mm`, 'cli-success');
      this.cmdCalc();
    }

    cmdArray(args) {
      if (args.length < 1) {
        this.print("Uso: array <n_antenas> [diametro_m]", "cli-error");
        return;
      }
      const nAnt = parseInt(args[0], 10);
      const diam = args[1] ? parseFloat(args[1]) : null;

      this.app.updateArrayParams(nAnt, diam);
      this.print(`Configuración de arreglo interferométrico actualizada: ${nAnt} antenas.`, 'cli-success');
      this.cmdCalc();
    }

    cmdNoise(args) {
      if (args.length < 1) {
        this.print("Uso: noise <t_rec_k> [elevacion_deg] [pwv_mm]", "cli-error");
        return;
      }
      const tRec = parseFloat(args[0]);
      const elev = args[1] ? parseFloat(args[1]) : 45.0;
      const pwv = args[2] ? parseFloat(args[2]) : 3.0;

      this.app.updateNoiseParams(tRec, elev, pwv);
      this.print(`Condiciones de ruido y atmósfera actualizadas: T_rec=${tRec}K, El=${elev}°, PWV=${pwv}mm`, 'cli-success');
      this.cmdCalc();
    }

    cmdTarget(args) {
      if (args.length < 1) {
        this.print("Uso: target <flujo_uJy> [snr_deseada] (ej. 'target 50 5')", "cli-error");
        return;
      }
      const fluxUJy = parseFloat(args[0]);
      const snr = args[1] ? parseFloat(args[1]) : 5.0;

      const tau = this.app.computeTargetTime(fluxUJy, snr);
      const tStr = tau < 60 ? `${tau.toFixed(1)} segundos` : tau < 3600 ? `${(tau / 60).toFixed(1)} minutos` : `${(tau / 3600).toFixed(2)} horas`;
      this.print(`Tiempo requerido para detectar ${fluxUJy} μJy con SNR=${snr}: <span class="cli-cmd">${tStr}</span>`, 'cli-success');
    }

    cmdAudio(args) {
      const dur = parseFloat(args[0] || '8.0');
      this.print(`Iniciando simulación Web Audio de la ecuación radiométrica (${dur}s)...`, 'cli-info');
      this.app.playAudioSimulation(dur);
    }

    cmdExport(fmt) {
      if (fmt === 'json') {
        this.app.exportJSON();
        this.print("Benchmark radiométrico exportado a JSON.", "cli-success");
      } else {
        this.app.exportCSV();
        this.print("Curva de sensibilidad exportada a CSV.", "cli-success");
      }
    }
  }

  window.RadiometerCLI = RadiometerCLI;
})(window);
