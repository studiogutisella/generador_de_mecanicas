/*
     * ============================================================================
     * 7. CARGA DE ARCHIVOS MARKDOWN EXTERNOS (verbos.md y fricciones.md)
     * ============================================================================
     */
    function updateMdStatusUI() {
      const vLabel = state.verbsSource === 'md-root'
        ? 'verbos.md (raíz)'
        : state.verbsSource === 'md-file'
          ? 'verbos.md (local)'
          : 'diccionario interno';
      const fLabel = state.frictionsSource === 'md-root'
        ? 'fricciones.md (raíz)'
        : state.frictionsSource === 'md-file'
          ? 'fricciones.md (local)'
          : 'diccionario interno';

      const anyExternal = state.verbsSource !== 'default' || state.frictionsSource !== 'default';
      el.mdStatusDot.className = anyExternal
        ? 'w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]'
        : 'w-2 h-2 rounded-full bg-amber-400';

      el.mdStatusMessage.innerHTML = `Fuente activa: <strong class="text-cyan-300">${vLabel}</strong> (${VERBS_DICTIONARY.length}) · <strong class="text-fuchsia-300">${fLabel}</strong> (${FRICTIONS_DICTIONARY.length})`;
    }

    function applyLoadedDictionaries({ resetReels = true } = {}) {
      el.dictVerbsCount.textContent = VERBS_DICTIONARY.length;
      el.dictFrictionsCount.textContent = FRICTIONS_DICTIONARY.length;

      state.recentVerbs = state.recentVerbs.filter(v => VERBS_DICTIONARY.includes(v));
      state.recentFrictions = state.recentFrictions.filter(f => FRICTIONS_DICTIONARY.includes(f));

      if (resetReels && !state.isSpinning) {
        if (!state.currentVerb || !VERBS_DICTIONARY.includes(state.currentVerb)) {
          state.currentVerb = VERBS_DICTIONARY[0] || 'Sin verbos';
          state.holdVerb = false;
          updateHoldButtonUI(el.btnHoldVerb, false, 'cyan');
        }
        if (!state.currentFriction || !FRICTIONS_DICTIONARY.includes(state.currentFriction)) {
          state.currentFriction = FRICTIONS_DICTIONARY[0] || 'Sin fricciones';
          state.holdFriction = false;
          updateHoldButtonUI(el.btnHoldFriction, false, 'magenta');
        }
        if (state.recentVerbs.length === 0 && state.currentVerb) {
          pushToRecent(state.recentVerbs, state.currentVerb, state.cooldownLimit);
        }
        if (state.recentFrictions.length === 0 && state.currentFriction) {
          pushToRecent(state.recentFrictions, state.currentFriction, state.cooldownLimit);
        }
        renderStaticReel(el.reelStripVerb, state.currentVerb, VERBS_DICTIONARY, 'cyan');
        renderStaticReel(el.reelStripFriction, state.currentFriction, FRICTIONS_DICTIONARY, 'magenta');
      }

      updateMdStatusUI();
    }

    async function loadMarkdownFromRoot(notifyUser = false) {
      let loadedCount = 0;

      try {
        const resVerbs = await fetch('./verbos.md', { cache: 'no-store' });
        if (resVerbs.ok) {
          const text = await resVerbs.text();
          const parsed = parseMarkdownDictionary(text);
          if (parsed.length > 0) {
            VERBS_DICTIONARY = parsed;
            state.verbsSource = 'md-root';
            loadedCount++;
          }
        }
      } catch (err) {}

      try {
        const resFrictions = await fetch('./fricciones.md', { cache: 'no-store' });
        if (resFrictions.ok) {
          const text = await resFrictions.text();
          const parsed = parseMarkdownDictionary(text);
          if (parsed.length > 0) {
            FRICTIONS_DICTIONARY = parsed;
            state.frictionsSource = 'md-root';
            loadedCount++;
          }
        }
      } catch (err) {}

      applyLoadedDictionaries({ resetReels: true });

      if (notifyUser) {
        audio.playClick(loadedCount > 0 ? 720 : 420);
        if (loadedCount > 0) {
          showToast(`Cargados ${loadedCount} archivo(s) .md desde la raíz`);
        } else {
          showToast('No se detectaron verbos.md / fricciones.md en raíz (usando respaldo)');
        }
      }
    }

    function handleLocalMdUpload(file, type) {
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const parsed = parseMarkdownDictionary(String(reader.result || ''));
        if (parsed.length === 0) {
          showToast(`El archivo ${file.name} está vacío o no tiene líneas válidas`);
          return;
        }
        if (type === 'verbs') {
          VERBS_DICTIONARY = parsed;
          state.verbsSource = 'md-file';
        } else {
          FRICTIONS_DICTIONARY = parsed;
          state.frictionsSource = 'md-file';
        }
        applyLoadedDictionaries({ resetReels: true });
        audio.playClick(740);
        showToast(`${file.name} cargado (${parsed.length} entradas)`);
      };
      reader.readAsText(file, 'UTF-8');
    }

    function downloadMarkdownFile(filename, title, list) {
      const content = `# ${title}\n\n` + list.join('\n') + '\n';
      const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      audio.playClick(640);
      showToast(`Plantilla ${filename} descargada`);
    }

