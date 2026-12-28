/*
     * ============================================================================
     * 6. HISTORIAL DUAL (SEPARADOS VS COMBINADOS) Y COPIADO AL PORTAPAPELES
     * ============================================================================
     */
    function escapeHtml(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function recordSpinResult(verb, friction) {
      if (!state.holdVerb) {
        state.separateVerbs.push(verb);
      }
      if (!state.holdFriction) {
        state.separateFrictions.push(friction);
      }
      state.combinedPairs.push({
        id: Date.now() + Math.random(),
        spin: state.spinCount,
        verb,
        friction
      });
      renderHistory();
    }

    function renderHistory() {
      const container = el.historyContainer;
      const isEmpty = state.historyMode === 'separate'
        ? (state.separateVerbs.length === 0 && state.separateFrictions.length === 0)
        : state.combinedPairs.length === 0;

      if (isEmpty) {
        container.innerHTML = `
          <div class="h-[230px] rounded-xl border border-dashed border-slate-800 bg-slate-950/40 flex flex-col items-center justify-center text-center p-6 text-slate-500">
            <svg class="w-9 h-9 mb-2 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/></svg>
            <p class="text-xs font-medium text-slate-400">Aún no hay tiradas registradas</p>
            <p class="text-[11px] mt-1">Gira los rodillos para acumular verbos y fricciones.</p>
          </div>
        `;
        return;
      }

      if (state.historyMode === 'separate') {
        const verbsHtml = state.separateVerbs.map((v, idx) => `
          <li class="group flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-950/80 border border-slate-800/90 text-xs text-cyan-200">
            <span class="truncate"><span class="text-slate-600 font-mono-code mr-1.5">${idx + 1}.</span>${escapeHtml(v)}</span>
            <button type="button" data-del-verb="${idx}" class="opacity-60 hover:opacity-100 text-slate-500 hover:text-rose-400 transition cursor-pointer" title="Quitar verbo">×</button>
          </li>
        `).join('');

        const frictionsHtml = state.separateFrictions.map((f, idx) => `
          <li class="group flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-950/80 border border-slate-800/90 text-xs text-fuchsia-200">
            <span class="truncate"><span class="text-slate-600 font-mono-code mr-1.5">${idx + 1}.</span>${escapeHtml(f)}</span>
            <button type="button" data-del-friction="${idx}" class="opacity-60 hover:opacity-100 text-slate-500 hover:text-rose-400 transition cursor-pointer" title="Quitar fricción">×</button>
          </li>
        `).join('');

        container.innerHTML = `
          <div class="grid grid-cols-2 gap-3">
            <div>
              <div class="flex items-center justify-between text-[11px] font-mono-code uppercase text-cyan-400 mb-2 px-1">
                <span>Verbos</span>
                <span class="px-1.5 py-0.2 rounded bg-cyan-500/10 border border-cyan-500/30">${state.separateVerbs.length}</span>
              </div>
              <ul class="space-y-1.5">${verbsHtml || '<li class="text-[11px] text-slate-600 px-1">Vacío</li>'}</ul>
            </div>
            <div>
              <div class="flex items-center justify-between text-[11px] font-mono-code uppercase text-fuchsia-400 mb-2 px-1">
                <span>Fricciones</span>
                <span class="px-1.5 py-0.2 rounded bg-fuchsia-500/10 border border-fuchsia-500/30">${state.separateFrictions.length}</span>
              </div>
              <ul class="space-y-1.5">${frictionsHtml || '<li class="text-[11px] text-slate-600 px-1">Vacío</li>'}</ul>
            </div>
          </div>
        `;
      } else {
        const pairsHtml = state.combinedPairs.map((pair, idx) => `
          <li class="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-slate-950/85 border border-slate-800 hover:border-amber-500/40 transition text-xs">
            <div class="flex items-center gap-2 min-w-0">
              <span class="text-[10px] font-mono-code text-slate-500 shrink-0">#${idx + 1}</span>
              <span class="font-semibold text-cyan-300 truncate">${escapeHtml(pair.verb)}</span>
              <span class="text-slate-600 font-bold">+</span>
              <span class="font-semibold text-fuchsia-300 truncate">${escapeHtml(pair.friction)}</span>
            </div>
            <button type="button" data-del-pair="${idx}" class="text-slate-500 hover:text-rose-400 text-sm leading-none px-1 cursor-pointer" title="Eliminar par">×</button>
          </li>
        `).join('');

        container.innerHTML = `
          <div class="flex items-center justify-between text-[11px] font-mono-code uppercase text-amber-300 mb-2 px-1">
            <span>Pares combinados</span>
            <span class="px-1.5 py-0.2 rounded bg-amber-500/10 border border-amber-500/30">${state.combinedPairs.length}</span>
          </div>
          <ul class="space-y-1.5">${pairsHtml}</ul>
        `;
      }
    }

    function toggleHistoryMode() {
      state.historyMode = state.historyMode === 'separate' ? 'combined' : 'separate';
      const isCombined = state.historyMode === 'combined';

      el.modeSwitchBtn.setAttribute('aria-checked', String(isCombined));
      audio.playClick(isCombined ? 680 : 520);

      if (isCombined) {
        el.modeSwitchThumb.style.transform = 'translateX(100%)';
        el.modeSwitchThumb.className = 'w-1/2 h-full rounded-md bg-gradient-to-r from-amber-500 to-fuchsia-500 shadow-[0_0_15px_rgba(255,0,127,0.4)] transition-all duration-300 ease-out';
        el.switchTextLeft.className = 'text-center text-slate-400 transition-colors';
        el.switchTextRight.className = 'text-center text-slate-950 transition-colors';
        el.modeLabelSeparate.className = 'text-slate-500 font-bold transition';
        el.modeLabelCombined.className = 'text-amber-400 font-bold transition';
        el.modeDescription.innerHTML = 'Mantiene unidos cada <strong class="text-cyan-300">Verbo</strong> con su <strong class="text-fuchsia-300">Fricción</strong> exactamente como salieron en la tirada para evaluarlos juntos.';
      } else {
        el.modeSwitchThumb.style.transform = 'translateX(0%)';
        el.modeSwitchThumb.className = 'w-1/2 h-full rounded-md bg-gradient-to-r from-cyan-500 to-cyan-400 shadow-[0_0_15px_rgba(0,243,255,0.4)] transition-all duration-300 ease-out';
        el.switchTextLeft.className = 'text-center text-slate-950 transition-colors';
        el.switchTextRight.className = 'text-center text-slate-400 transition-colors';
        el.modeLabelSeparate.className = 'text-cyan-400 font-bold transition';
        el.modeLabelCombined.className = 'text-slate-500 font-bold transition';
        el.modeDescription.innerHTML = 'Acumula los <strong class="text-cyan-300">Verbos</strong> y las <strong class="text-fuchsia-300">Fricciones</strong> en dos columnas independientes para cruzarlos libremente en tu cuaderno.';
      }

      renderHistory();
    }

    function clearHistory() {
      state.separateVerbs = [];
      state.separateFrictions = [];
      state.combinedPairs = [];
      audio.playClick(340);
      renderHistory();
      showToast('Bóveda de salidas vaciada');
    }

    function buildExportText() {
      const useCheckboxes = el.chkMarkdownFormat.checked;
      const includeTemplate = el.chkAnalysisTemplate.checked;
      const prefix = useCheckboxes ? '- [ ] ' : '- ';

      if (state.historyMode === 'separate') {
        if (state.separateVerbs.length === 0 && state.separateFrictions.length === 0) return '';

        const lines = ['## Verbos'];
        if (state.separateVerbs.length === 0) {
          lines.push(`${prefix}(Sin verbos)`);
        } else {
          state.separateVerbs.forEach(v => lines.push(`${prefix}${v}`));
        }

        lines.push('', '## Fricciones');
        if (state.separateFrictions.length === 0) {
          lines.push(`${prefix}(Sin fricciones)`);
        } else {
          state.separateFrictions.forEach(f => lines.push(`${prefix}${f}`));
        }

        if (includeTemplate) {
          lines.push(
            '',
            '## Cruce 1: [Verbo + Fricción]',
            '- **Qué pierde el jugador:** ',
            '- **Qué gana el jugador:** ',
            '- **Bucle de 10 segundos:** '
          );
        }
        return lines.join('\n');
      } else {
        if (state.combinedPairs.length === 0) return '';

        const lines = ['## Combinaciones (Verbo + Fricción)'];
        state.combinedPairs.forEach(pair => {
          lines.push(`${prefix}${pair.verb} + ${pair.friction}`);
          if (includeTemplate) {
            lines.push('  - **Qué pierde:** ');
            lines.push('  - **Qué gana:** ');
            lines.push('  - **Bucle de 10s:** ');
          }
        });
        return lines.join('\n');
      }
    }

    function copyHistoryToClipboard() {
      const text = buildExportText();
      if (!text) {
        audio.playClick(300);
        showToast('No hay salidas en la bóveda para copiar');
        return;
      }

      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      textarea.setSelectionRange(0, textarea.value.length);

      let copied = false;
      try {
        copied = document.execCommand('copy');
      } catch (err) {
        copied = false;
      }
      document.body.removeChild(textarea);

      if (copied) {
        audio.playClick(780);
        el.copyIconDefault.classList.add('hidden');
        el.copyIconSuccess.classList.remove('hidden');
        el.copyBtnText.textContent = '¡COPIADO!';
        showToast(state.historyMode === 'separate'
          ? 'Listas separadas copiadas al portapapeles'
          : 'Pares combinados copiados al portapapeles');

        setTimeout(() => {
          el.copyIconDefault.classList.remove('hidden');
          el.copyIconSuccess.classList.add('hidden');
          el.copyBtnText.textContent = 'COPIAR AL PORTAPAPELES';
        }, 1800);
      } else {
        showToast('No se pudo copiar automáticamente');
      }
    }

    function showToast(message) {
      el.toastMessage.textContent = message;
      el.toastNotification.classList.remove('translate-y-20', 'opacity-0');
      el.toastNotification.classList.add('translate-y-0', 'opacity-100');

      if (state.toastTimer) clearTimeout(state.toastTimer);
      state.toastTimer = setTimeout(() => {
        el.toastNotification.classList.add('translate-y-20', 'opacity-0');
        el.toastNotification.classList.remove('translate-y-0', 'opacity-100');
      }, 2600);
    }

