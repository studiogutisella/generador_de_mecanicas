/*
     * ============================================================================
     * 8. INICIALIZACIÓN Y EVENTOS DE INTERFAZ
     * ============================================================================
     */
    function initApp() {
      initMarqueeLEDs();

      // Selección inicial aleatoria
      state.currentVerb = pickRandomItem(VERBS_DICTIONARY);
      state.currentFriction = pickRandomItem(FRICTIONS_DICTIONARY);
      applyLoadedDictionaries({ resetReels: true });
      renderHistory();

      // Botón girar y palanca física
      el.btnSpin.addEventListener('click', spinMachine);
      if (el.leverArm) {
        el.leverArm.addEventListener('click', spinMachine);
        el.leverArm.addEventListener('keydown', e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            spinMachine();
          }
        });
      }

      // Barra espaciadora para girar (si no se está escribiendo en un input)
      window.addEventListener('keydown', e => {
        if (e.code === 'Space') {
          const tag = document.activeElement ? document.activeElement.tagName : '';
          if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON') return;
          e.preventDefault();
          spinMachine();
        }
      });

      // Botones FIJAR (HOLD)
      el.btnHoldVerb.addEventListener('click', () => {
        if (state.isSpinning) return;
        state.holdVerb = !state.holdVerb;
        updateHoldButtonUI(el.btnHoldVerb, state.holdVerb, 'cyan');
        audio.playClick(state.holdVerb ? 660 : 440);
      });

      el.btnHoldFriction.addEventListener('click', () => {
        if (state.isSpinning) return;
        state.holdFriction = !state.holdFriction;
        updateHoldButtonUI(el.btnHoldFriction, state.holdFriction, 'magenta');
        audio.playClick(state.holdFriction ? 660 : 440);
      });

      // Re-anotar combinación actual
      el.btnSaveManual.addEventListener('click', () => {
        if (!state.currentVerb || !state.currentFriction) return;
        recordSpinResult(state.currentVerb, state.currentFriction);
        audio.playClick(620);
        showToast('Combinación re-anotada en la bóveda');
      });

      // Interruptor dual de historial y borrado individual
      el.modeSwitchBtn.addEventListener('click', toggleHistoryMode);
      el.btnClearHistory.addEventListener('click', clearHistory);

      el.historyContainer.addEventListener('click', e => {
        const delVerbBtn = e.target.closest('[data-del-verb]');
        if (delVerbBtn) {
          const idx = Number(delVerbBtn.dataset.delVerb);
          state.separateVerbs.splice(idx, 1);
          audio.playClick(380);
          renderHistory();
          return;
        }

        const delFrictionBtn = e.target.closest('[data-del-friction]');
        if (delFrictionBtn) {
          const idx = Number(delFrictionBtn.dataset.delFriction);
          state.separateFrictions.splice(idx, 1);
          audio.playClick(380);
          renderHistory();
          return;
        }

        const delPairBtn = e.target.closest('[data-del-pair]');
        if (delPairBtn) {
          const idx = Number(delPairBtn.dataset.delPair);
          state.combinedPairs.splice(idx, 1);
          audio.playClick(380);
          renderHistory();
        }
      });

      // Copiar al portapapeles
      el.btnCopyClipboard.addEventListener('click', copyHistoryToClipboard);

      // Activar / Desactivar Cooldown de 20 palabras
      el.btnToggleCooldown.addEventListener('click', () => {
        state.cooldownEnabled = !state.cooldownEnabled;
        el.btnToggleCooldown.setAttribute('aria-pressed', String(state.cooldownEnabled));

        if (state.cooldownEnabled) {
          if (state.currentVerb) pushToRecent(state.recentVerbs, state.currentVerb, state.cooldownLimit);
          if (state.currentFriction) pushToRecent(state.recentFrictions, state.currentFriction, state.cooldownLimit);

          audio.playClick(740);
          el.cooldownLabel.textContent = 'Cooldown 20: ON';
          el.btnToggleCooldown.className = 'px-3 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/70 text-xs font-medium text-cyan-300 shadow-[0_0_12px_rgba(0,243,255,0.25)] transition flex items-center gap-1.5 cursor-pointer';
          showToast('Cooldown ON: no se repetirán las últimas 20 palabras');
        } else {
          audio.playClick(460);
          el.cooldownLabel.textContent = 'Cooldown 20: OFF';
          el.btnToggleCooldown.className = 'px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-400 transition flex items-center gap-1.5 cursor-pointer';
          showToast('Cooldown de 20 palabras desactivado');
        }
      });

      // Guía método 20 minutos
      el.btnToggleGuide.addEventListener('click', () => {
        el.guidePanel.classList.toggle('hidden');
        audio.playClick(540);
      });

      // Panel Archivos .md
      el.btnToggleMdPanel.addEventListener('click', () => {
        el.mdSourcePanel.classList.toggle('hidden');
        audio.playClick(560);
      });

      el.btnReloadMd.addEventListener('click', () => loadMarkdownFromRoot(true));
      el.btnDownloadVerbsMd.addEventListener('click', () => {
        downloadMarkdownFile('verbos.md', 'Verbos de Mecánicas', VERBS_DICTIONARY);
      });
      el.btnDownloadFrictionsMd.addEventListener('click', () => {
        downloadMarkdownFile('fricciones.md', 'Fricciones y Restricciones', FRICTIONS_DICTIONARY);
      });

      el.inputVerbsMd.addEventListener('change', e => {
        handleLocalMdUpload(e.target.files[0], 'verbs');
        e.target.value = '';
      });
      el.inputFrictionsMd.addEventListener('change', e => {
        handleLocalMdUpload(e.target.files[0], 'frictions');
        e.target.value = '';
      });

      // Silenciar / Activar Audio
      el.btnMute.addEventListener('click', () => {
        const muted = audio.toggleMute();
        el.soundIconOn.classList.toggle('hidden', muted);
        el.soundIconOff.classList.toggle('hidden', !muted);
        el.soundLabel.textContent = muted ? 'Audio OFF' : 'Audio ON';
        if (!muted) audio.playClick(640);
      });
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initApp);
    } else {
      initApp();
    }

