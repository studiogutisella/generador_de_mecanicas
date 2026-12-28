/*
     * ============================================================================
     * 4. LUCES LED DE MARQUESINA ARCADE
     * ============================================================================
     */
    function initMarqueeLEDs() {
      const count = 14;
      [el.ledRowTop, el.ledRowBottom].forEach(row => {
        if (!row) return;
        row.innerHTML = '';
        for (let i = 0; i < count; i++) {
          const bulb = document.createElement('span');
          bulb.className = 'led-bulb';
          row.appendChild(bulb);
        }
      });
      startLEDLoop(false);
    }

    function startLEDLoop(fastMode = false) {
      if (state.ledTimer) {
        clearInterval(state.ledTimer);
        state.ledTimer = null;
      }
      const intervalMs = fastMode ? 90 : 320;
      const topBulbs = Array.from(el.ledRowTop.children);
      const bottomBulbs = Array.from(el.ledRowBottom.children);

      state.ledTimer = setInterval(() => {
        state.ledStep = (state.ledStep + 1) % 3;
        topBulbs.forEach((bulb, idx) => {
          bulb.className = 'led-bulb';
          if ((idx + state.ledStep) % 3 === 0) {
            bulb.classList.add(fastMode ? 'active-amber' : 'active-cyan');
          }
        });
        bottomBulbs.forEach((bulb, idx) => {
          bulb.className = 'led-bulb';
          if ((idx + (2 - state.ledStep)) % 3 === 0) {
            bulb.classList.add(fastMode ? 'active-amber' : 'active-magenta');
          }
        });
      }, intervalMs);
    }

