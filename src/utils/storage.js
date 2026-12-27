const STORAGE_KEY = 'diwali_last_flame_save_v1';

export function createDefaultSave() {
  return {
    version: 1,
    hasStarted: false,
    currentLevel: 1,
    unlockedLevel: 1,
    cityRestored: false,
    totalScore: 0,
    completedLevels: {}, // { [levelId]: { stars, bestScore, bestTime, completedAt } }
    treasures: [], // ['ember', 'prism', 'lantern', 'spark']
    symbols: [], // ['sym_lotus', 'sym_sun', 'sym_diya', ...]
    secrets: [], // ['secret_1', ...]
    bonusLanterns: [], // ['bl_1', ...]
    completedChallenges: [], // ['l1_flame_catcher', 'l2_memory', ...]
    decorations: [], // ['dec_marigold', ...]
    unlockedDiyas: ['classic'],
    unlockedRangolis: ['lotus'],
    levelState: {}, // { [levelId]: { openedDoors: [], litDiyas: [], cluesRead: [] } }
    settings: {
      soundEnabled: true,
      musicEnabled: true,
      reducedMotion: false,
      diyaStyle: 'classic',
      rangoliStyle: 'lotus',
    },
  };
}

export function loadSave() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultSave();
    const parsed = JSON.parse(raw);
    const def = createDefaultSave();
    return {
      ...def,
      ...parsed,
      settings: {
        ...def.settings,
        ...(parsed.settings || {}),
      },
      completedLevels: parsed.completedLevels || {},
      levelState: parsed.levelState || {},
      treasures: Array.isArray(parsed.treasures) ? parsed.treasures : [],
      symbols: Array.isArray(parsed.symbols) ? parsed.symbols : [],
      secrets: Array.isArray(parsed.secrets) ? parsed.secrets : [],
      bonusLanterns: Array.isArray(parsed.bonusLanterns) ? parsed.bonusLanterns : [],
      completedChallenges: Array.isArray(parsed.completedChallenges) ? parsed.completedChallenges : [],
      decorations: Array.isArray(parsed.decorations) ? parsed.decorations : [],
      unlockedDiyas: Array.isArray(parsed.unlockedDiyas) ? parsed.unlockedDiyas : ['classic'],
      unlockedRangolis: Array.isArray(parsed.unlockedRangolis) ? parsed.unlockedRangolis : ['lotus'],
    };
  } catch {
    return createDefaultSave();
  }
}

export function writeSave(save) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function clearSave() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export function computeCompletionPercent(save) {
  const levelsDone = Object.keys(save.completedLevels || {}).length; // max 5 (50%)
  const treasuresDone = (save.treasures || []).length; // max 4 (16%)
  const symbolsDone = Math.min(3, (save.symbols || []).length); // max 3 (9%)
  const secretsDone = Math.min(5, (save.secrets || []).length); // max 5 (10%)
  const lanternsDone = Math.min(5, (save.bonusLanterns || []).length); // max 5 (10%)
  const restored = save.cityRestored ? 5 : 0; // 5%
  return Math.min(
    100,
    Math.round((levelsDone / 5) * 50 + (treasuresDone / 4) * 16 + (symbolsDone / 3) * 9 + (secretsDone / 5) * 10 + (lanternsDone / 5) * 10 + restored)
  );
}

export function computeStars(levelTimeSec, targetTimeSec, foundBonus) {
  if (levelTimeSec <= targetTimeSec && foundBonus) return 3;
  if (levelTimeSec <= targetTimeSec * 1.45 || foundBonus) return 2;
  return 1;
}
