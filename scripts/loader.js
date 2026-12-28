/*
 * ============================================================================
 * 7. INICIALIZACIÓN DE DICCIONARIOS EN INTERFAZ
 * ============================================================================
 */
function applyLoadedDictionaries({ resetReels = true } = {}) {
  if (el.dictVerbsCount) el.dictVerbsCount.textContent = VERBS_DICTIONARY.length;
  if (el.dictFrictionsCount) el.dictFrictionsCount.textContent = FRICTIONS_DICTIONARY.length;

  if (resetReels) {
    if (!VERBS_DICTIONARY.includes(state.currentVerb)) {
      state.currentVerb = pickRandomItem(VERBS_DICTIONARY);
    }
    if (!FRICTIONS_DICTIONARY.includes(state.currentFriction)) {
      state.currentFriction = pickRandomItem(FRICTIONS_DICTIONARY);
    }
    renderStaticReel(el.reelStripVerb, state.currentVerb, VERBS_DICTIONARY, 'cyan');
    renderStaticReel(el.reelStripFriction, state.currentFriction, FRICTIONS_DICTIONARY, 'magenta');
  }
}
