/*
     * ============================================================================
     * 5. LÓGICA DE CARRETES, ANIMACIÓN FÍSICA Y SELECCIÓN ALEATORIA
     * ============================================================================
     */
    function pickRandomItem(dictionary, excludeItem = null) {
      if (dictionary.length === 0) return '';
      if (dictionary.length === 1) return dictionary[0];
      let candidate = dictionary[Math.floor(Math.random() * dictionary.length)];
      let safety = 0;
      while (candidate === excludeItem && safety < 15) {
        candidate = dictionary[Math.floor(Math.random() * dictionary.length)];
        safety++;
      }
      return candidate;
    }

    function pushToRecent(recentList, word, limit) {
      if (!word) return;
      const existingIdx = recentList.indexOf(word);
      if (existingIdx !== -1) {
        recentList.splice(existingIdx, 1);
      }
      recentList.push(word);
      while (recentList.length > limit) {
        recentList.shift();
      }
    }

    function pickNextWord(dictionary, currentItem, recentList) {
      if (dictionary.length === 0) return '';
      if (dictionary.length === 1) return dictionary[0];

      if (!state.cooldownEnabled) {
        return pickRandomItem(dictionary, currentItem);
      }

      // Ajusta la ventana si el diccionario personalizado tiene 20 palabras o menos
      const effectiveWindow = Math.min(state.cooldownLimit, Math.max(1, dictionary.length - 1));
      const blockedSet = new Set(recentList.slice(-effectiveWindow));
      if (currentItem) blockedSet.add(currentItem);

      const candidates = dictionary.filter(item => !blockedSet.has(item));
      if (candidates.length > 0) {
        return candidates[Math.floor(Math.random() * candidates.length)];
      }

      return pickRandomItem(dictionary, currentItem);
    }

    function createReelCell(text, theme, isCenter = false) {
      const cell = document.createElement('div');
      cell.className = 'reel-item';

      const span = document.createElement('span');
      const isLong = text.length > 22;
      const isMedium = text.length > 15;
      const sizeClass = isLong
        ? 'text-sm sm:text-base leading-tight'
        : isMedium
          ? 'text-base sm:text-lg leading-tight'
          : 'text-lg sm:text-xl leading-tight';

      if (isCenter) {
        span.className = theme === 'cyan'
          ? `font-arcade font-bold uppercase tracking-wide text-cyan-300 drop-shadow-[0_0_10px_rgba(0,243,255,0.45)] ${sizeClass}`
          : `font-arcade font-bold uppercase tracking-wide text-fuchsia-300 drop-shadow-[0_0_10px_rgba(255,0,127,0.45)] ${sizeClass}`;
      } else {
        span.className = `font-arcade font-semibold uppercase tracking-wide text-slate-500/75 ${sizeClass}`;
      }

      span.textContent = text;
      cell.appendChild(span);
      return cell;
    }

    function renderStaticReel(stripEl, centerWord, dictionary, theme) {
      stripEl.innerHTML = '';
      stripEl.style.transform = 'translateY(0px)';

      const topWord = pickRandomItem(dictionary, centerWord);
      const bottomWord = pickRandomItem(dictionary, centerWord);

      stripEl.appendChild(createReelCell(topWord, theme, false));
      stripEl.appendChild(createReelCell(centerWord, theme, true));
      stripEl.appendChild(createReelCell(bottomWord, theme, false));
    }

    function smoothReelEase(t) {
      return 1 - Math.pow(1 - t, 3.2);
    }

    function animateReel({ stripEl, windowEl, currentWord, targetWord, dictionary, theme, durationMs, isSecondReel }) {
      return new Promise(resolve => {
        const cellHeight = 70;
        const totalSteps = isSecondReel ? 38 : 28;
        const items = [];

        items.push(pickRandomItem(dictionary, currentWord));
        items.push(currentWord);

        for (let i = 2; i < totalSteps - 2; i++) {
          items.push(pickRandomItem(dictionary));
        }

        items.push(targetWord);
        items.push(pickRandomItem(dictionary, targetWord));

        stripEl.innerHTML = '';
        items.forEach((word, idx) => {
          const isFinalCenter = idx === totalSteps - 2;
          stripEl.appendChild(createReelCell(word, theme, isFinalCenter));
        });

        stripEl.style.transform = 'translateY(0px)';
        windowEl.classList.add('reel-spinning');

        const maxOffset = (totalSteps - 3) * cellHeight;
        let lastTickRow = 0;
        const startTime = performance.now();

        function step(now) {
          const elapsed = now - startTime;
          const progress = Math.min(elapsed / durationMs, 1);
          const eased = smoothReelEase(progress);
          const currentOffset = eased * maxOffset;

          stripEl.style.transform = `translateY(-${currentOffset}px)`;

          const currentRow = Math.floor(currentOffset / cellHeight);
          if (currentRow > lastTickRow) {
            lastTickRow = currentRow;
            audio.playTick(isSecondReel ? 0.92 : 1.08);
          }

          if (progress < 1) {
            requestAnimationFrame(step);
          } else {
            windowEl.classList.remove('reel-spinning');
            renderStaticReel(stripEl, targetWord, dictionary, theme);
            audio.playReelStop(isSecondReel);
            resolve();
          }
        }

        requestAnimationFrame(step);
      });
    }

    function updateHoldButtonUI(btn, isHeld, color) {
      if (isHeld) {
        btn.textContent = 'FIJADO (HOLD): ON';
        btn.className = color === 'cyan'
          ? 'mt-2.5 w-full py-1.5 px-3 rounded-lg text-xs font-mono-code font-bold uppercase border transition cursor-pointer bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-[0_0_12px_rgba(0,243,255,0.25)]'
          : 'mt-2.5 w-full py-1.5 px-3 rounded-lg text-xs font-mono-code font-bold uppercase border transition cursor-pointer bg-fuchsia-500/20 border-fuchsia-400 text-fuchsia-300 shadow-[0_0_12px_rgba(255,0,127,0.25)]';
      } else {
        btn.textContent = 'FIJAR (HOLD): OFF';
        btn.className = color === 'cyan'
          ? 'mt-2.5 w-full py-1.5 px-3 rounded-lg text-xs font-mono-code font-bold uppercase border transition cursor-pointer bg-slate-900 border-slate-700 text-slate-400 hover:text-cyan-300 hover:border-cyan-500/50'
          : 'mt-2.5 w-full py-1.5 px-3 rounded-lg text-xs font-mono-code font-bold uppercase border transition cursor-pointer bg-slate-900 border-slate-700 text-slate-400 hover:text-fuchsia-300 hover:border-fuchsia-500/50';
      }
    }

    async function spinMachine() {
      if (state.isSpinning) return;
      if (state.holdVerb && state.holdFriction) {
        audio.playClick(300);
        showToast('Tienes ambos rodillos fijados. Libera al menos uno para girar.');
        return;
      }

      state.isSpinning = true;
      el.btnSpin.disabled = true;
      el.btnSaveManual.disabled = true;
      el.btnSpin.classList.add('pressed');

      if (el.leverArm) {
        el.leverArm.classList.add('pulled');
        setTimeout(() => el.leverArm.classList.remove('pulled'), 340);
      }

      audio.playLeverPull();
      startLEDLoop(true);

      el.currentComboBanner.textContent = 'GIRANDO ENGRANAJES...';
      el.currentComboBanner.className = 'font-arcade font-bold text-sm sm:text-base text-center tracking-wide text-slate-400 animate-pulse';

      const nextVerb = state.holdVerb
        ? state.currentVerb
        : pickNextWord(VERBS_DICTIONARY, state.currentVerb, state.recentVerbs);

      const nextFriction = state.holdFriction
        ? state.currentFriction
        : pickNextWord(FRICTIONS_DICTIONARY, state.currentFriction, state.recentFrictions);

      const promises = [];

      if (!state.holdVerb) {
        promises.push(animateReel({
          stripEl: el.reelStripVerb,
          windowEl: el.reelWindowVerb,
          currentWord: state.currentVerb || VERBS_DICTIONARY[0],
          targetWord: nextVerb,
          dictionary: VERBS_DICTIONARY,
          theme: 'cyan',
          durationMs: 1150,
          isSecondReel: false
        }));
      }

      if (!state.holdFriction) {
        promises.push(animateReel({
          stripEl: el.reelStripFriction,
          windowEl: el.reelWindowFriction,
          currentWord: state.currentFriction || FRICTIONS_DICTIONARY[0],
          targetWord: nextFriction,
          dictionary: FRICTIONS_DICTIONARY,
          theme: 'magenta',
          durationMs: 1650,
          isSecondReel: true
        }));
      }

      await Promise.all(promises);

      if (!state.holdVerb) {
        pushToRecent(state.recentVerbs, nextVerb, state.cooldownLimit);
      }
      if (!state.holdFriction) {
        pushToRecent(state.recentFrictions, nextFriction, state.cooldownLimit);
      }

      state.currentVerb = nextVerb;
      state.currentFriction = nextFriction;
      state.spinCount += 1;

      el.spinCounter.textContent = state.spinCount;
      el.currentComboBanner.innerHTML = `<span class="text-cyan-300">${escapeHtml(nextVerb)}</span> <span class="text-slate-500 mx-1">+</span> <span class="text-fuchsia-300">${escapeHtml(nextFriction)}</span>`;
      el.currentComboBanner.className = 'font-arcade font-bold text-sm sm:text-base text-center tracking-wide';

      recordSpinResult(nextVerb, nextFriction);

      el.slotCabinet.classList.remove('jackpot-flash');
      void el.slotCabinet.offsetWidth;
      el.slotCabinet.classList.add('jackpot-flash');

      audio.playJackpot();
      startLEDLoop(false);

      state.isSpinning = false;
      el.btnSpin.disabled = false;
      el.btnSaveManual.disabled = false;
      el.btnSpin.classList.remove('pressed');
    }

