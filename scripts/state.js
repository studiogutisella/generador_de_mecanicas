/*
     * ============================================================================
     * 3. ESTADO DE LA APLICACIÓN Y REFERENCIAS AL DOM
     * ============================================================================
     */
    const state = {
      isSpinning: false,
      spinCount: 0,
      holdVerb: false,
      holdFriction: false,
      currentVerb: null,
      currentFriction: null,
      cooldownEnabled: false,
      cooldownLimit: 20,
      recentVerbs: [],
      recentFrictions: [],
      historyMode: 'separate', // 'separate' | 'combined'
      separateVerbs: [],
      separateFrictions: [],
      combinedPairs: [],
      ledStep: 0,
      ledTimer: null,
      toastTimer: null,
      verbsSource: 'default', // 'default' | 'md-root' | 'md-file'
      frictionsSource: 'default'
    };

    const el = {
      dictVerbsCount: document.getElementById('dictVerbsCount'),
      dictFrictionsCount: document.getElementById('dictFrictionsCount'),
      btnToggleCooldown: document.getElementById('btnToggleCooldown'),
      cooldownLabel: document.getElementById('cooldownLabel'),
      btnToggleGuide: document.getElementById('btnToggleGuide'),
      guidePanel: document.getElementById('guidePanel'),
      btnMute: document.getElementById('btnMute'),
      soundIconOn: document.getElementById('soundIconOn'),
      soundIconOff: document.getElementById('soundIconOff'),
      soundLabel: document.getElementById('soundLabel'),
      slotCabinet: document.getElementById('slotCabinet'),
      ledRowTop: document.getElementById('ledRowTop'),
      ledRowBottom: document.getElementById('ledRowBottom'),
      reelWindowVerb: document.getElementById('reelWindowVerb'),
      reelStripVerb: document.getElementById('reelStripVerb'),
      btnHoldVerb: document.getElementById('btnHoldVerb'),
      reelWindowFriction: document.getElementById('reelWindowFriction'),
      reelStripFriction: document.getElementById('reelStripFriction'),
      btnHoldFriction: document.getElementById('btnHoldFriction'),
      spinCounter: document.getElementById('spinCounter'),
      currentComboBanner: document.getElementById('currentComboBanner'),
      btnSaveManual: document.getElementById('btnSaveManual'),
      btnSpin: document.getElementById('btnSpin'),
      leverArm: document.getElementById('leverArm'),
      btnClearHistory: document.getElementById('btnClearHistory'),
      modeLabelSeparate: document.getElementById('modeLabelSeparate'),
      modeLabelCombined: document.getElementById('modeLabelCombined'),
      modeSwitchBtn: document.getElementById('modeSwitchBtn'),
      modeSwitchThumb: document.getElementById('modeSwitchThumb'),
      switchTextLeft: document.getElementById('switchTextLeft'),
      switchTextRight: document.getElementById('switchTextRight'),
      modeDescription: document.getElementById('modeDescription'),
      historyContainer: document.getElementById('historyContainer'),
      chkMarkdownFormat: document.getElementById('chkMarkdownFormat'),
      chkAnalysisTemplate: document.getElementById('chkAnalysisTemplate'),
      btnCopyClipboard: document.getElementById('btnCopyClipboard'),
      copyIconDefault: document.getElementById('copyIconDefault'),
      copyIconSuccess: document.getElementById('copyIconSuccess'),
      copyBtnText: document.getElementById('copyBtnText'),
      toastNotification: document.getElementById('toastNotification'),
      toastMessage: document.getElementById('toastMessage')
    };

