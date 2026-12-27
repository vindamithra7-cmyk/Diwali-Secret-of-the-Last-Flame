import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getLevelById } from './data/levels';
import { soundEngine } from './audio/soundEngine';
import {
  clearSave,
  computeStars,
  createDefaultSave,
  loadSave,
  writeSave,
} from './utils/storage';

import TitleScreen from './components/TitleScreen';
import ExplorationView from './components/ExplorationView';
import MysteryMap from './components/MysteryMap';
import FestivalJournal from './components/FestivalJournal';
import PauseModal from './components/PauseModal';
import SettingsModal from './components/SettingsModal';
import HowToPlayModal from './components/HowToPlayModal';
import LevelCompleteModal from './components/LevelCompleteModal';
import VictoryScreen from './components/VictoryScreen';
import MinigameHost from './components/MinigameHost';

import FlameCatcher from './minigames/FlameCatcher';
import ColourMemory from './minigames/ColourMemory';
import RangoliRotation from './minigames/RangoliRotation';
import SacredPath from './minigames/SacredPath';
import MirrorMagic from './minigames/MirrorMagic';
import LanternFlight from './minigames/LanternFlight';
import WindMaster from './minigames/WindMaster';
import SweetShopRush from './minigames/SweetShopRush';
import DecorationDesigner from './minigames/DecorationDesigner';
import FlowerCatch from './minigames/FlowerCatch';
import TreasureAltar from './minigames/TreasureAltar';
import FlameProtection from './minigames/FlameProtection';

const MINIGAME_META = {
  flame_catcher: { title: 'Flame Catcher', subtitle: 'Gather golden sparks before the shadows put out your lantern!', challengeKey: 'l1_flame_catcher' },
  colour_memory: { title: 'Colour Memory', subtitle: 'Watch the glowing lotus tiles and repeat the sequence.', challengeKey: 'l2_memory' },
  rangoli_rotation: { title: 'Rangoli Rotation', subtitle: 'Rotate all three mandala rings until their golden markers align.', challengeKey: 'l2_rotation' },
  sacred_path: { title: 'Sacred Path', subtitle: 'Connect the glowing dots in the exact star order.', challengeKey: 'l2_path' },
  mirror_magic: { title: 'Mirror Magic', subtitle: 'Rotate mirrors to guide the sunbeam through every lantern.', challengeKey: 'l3_mirror' },
  wind_master: { title: 'Wind Master', subtitle: 'Activate the wind chimes in the riddle’s sacred order.', challengeKey: 'l3_wind' },
  lantern_flight: { title: 'Lantern Flight', subtitle: 'Guide the floating sky lantern past the storm gates!', challengeKey: 'l3_flight' },
  sweet_shop_rush: { title: 'Sweet Shop Rush', subtitle: 'Serve the Diwali mithai orders before the timer runs out.', challengeKey: 'l4_sweets' },
  decoration_designer: { title: 'Decoration Designer', subtitle: 'Dress the bazaar entrance arch to match its blueprint.', challengeKey: 'l4_deco' },
  flower_catch: { title: 'Flower Catch', subtitle: 'Catch falling marigold blossoms and dodge heavy stones.', challengeKey: 'l4_flower' },
  treasure_altar: { title: 'Altar of the Four Treasures', subtitle: 'Place each collected treasure around the Giant Diya.', challengeKey: 'l5_altar' },
  colour_memory_final: { title: 'Final Colour Memory', subtitle: 'A swift royal melody guards the Memory Flame Pillar!', challengeKey: 'l5_memory' },
  mirror_magic_final: { title: 'Final Mirror Ray', subtitle: 'Illuminate all three temple sanctum lanterns.', challengeKey: 'l5_mirror' },
  flame_protection: { title: 'Protect the Last Flame', subtitle: 'Shield the central flame from dark wind gusts until 100%!', challengeKey: 'l5_protect' },
};

const LEVEL_REQUIRED_CHALLENGES = {
  1: ['l1_flame_catcher'],
  2: ['l2_memory', 'l2_rotation', 'l2_path'],
  3: ['l3_mirror', 'l3_wind', 'l3_flight'],
  4: ['l4_sweets', 'l4_deco', 'l4_flower'],
  5: ['l5_altar', 'l5_memory', 'l5_mirror', 'l5_protect'],
};

export default function App() {
  const [save, setSave] = useState(() => loadSave());
  const [screen, setScreen] = useState('title'); // title | playing | victory
  const [currentLevelId, setCurrentLevelId] = useState(() => loadSave().currentLevel || 1);
  const [modal, setModal] = useState(null); // pause | map | journal | settings | howto | levelComplete
  const [activeMinigame, setActiveMinigame] = useState(null);
  const [taraMessage, setTaraMessage] = useState('');
  const [hintTick, setHintTick] = useState(0);
  const [hintTargetPos, setHintTargetPos] = useState(null);
  const [levelCompleteStats, setLevelCompleteStats] = useState(null);
  const [levelResetKey, setLevelResetKey] = useState(0);
  const levelStartRef = useRef(Date.now());
  const taraTimerRef = useRef(null);

  const level = useMemo(() => getLevelById(currentLevelId), [currentLevelId]);

  // Persist save state automatically
  useEffect(() => {
    writeSave(save);
    soundEngine.setSettings({
      soundEnabled: save.settings.soundEnabled,
      musicEnabled: save.settings.musicEnabled,
    });
  }, [save]);

  // Global Escape handler for closing modals or returning from mini-games
  useEffect(() => {
    function onGlobalKeyDown(e) {
      if (e.code !== 'Escape') return;
      if (activeMinigame) {
        setActiveMinigame(null);
      } else if (modal && modal !== 'levelComplete') {
        setModal(null);
      }
    }
    window.addEventListener('keydown', onGlobalKeyDown);
    return () => window.removeEventListener('keydown', onGlobalKeyDown);
  }, [activeMinigame, modal]);

  const showTara = useCallback((msg, durationMs = 5200) => {
    setTaraMessage(msg);
    if (taraTimerRef.current) window.clearTimeout(taraTimerRef.current);
    taraTimerRef.current = window.setTimeout(() => setTaraMessage(''), durationMs);
  }, []);

  const openedDoors = useMemo(() => {
    const doors = [...((save.levelState?.[level.id]?.openedDoors) || [])];
    // Auto-unlock door if symbols satisfied
    (level.doors || []).forEach((d) => {
      if (d.requiresSymbols && d.requiresSymbols.every((s) => save.symbols.includes(s))) {
        if (!doors.includes(d.id)) doors.push(d.id);
      }
    });
    return doors;
  }, [level.doors, level.id, save.levelState, save.symbols]);

  const levelCompleted = Boolean(save.completedLevels[level.id]);

  const startLevel = useCallback(
    (lvlId, resetMsg = true) => {
      const target = getLevelById(lvlId);
      setCurrentLevelId(target.id);
      setScreen('playing');
      setModal(null);
      setActiveMinigame(null);
      levelStartRef.current = Date.now();
      setSave((prev) => ({
        ...prev,
        hasStarted: true,
        currentLevel: target.id,
        unlockedLevel: Math.max(prev.unlockedLevel, target.id),
      }));
      if (resetMsg) showTara(target.introTara, 6000);
      if (save.settings.musicEnabled) soundEngine.startMusic();
    },
    [save.settings.musicEnabled, showTara]
  );

  const handleStartNew = useCallback(() => {
    const fresh = createDefaultSave();
    fresh.hasStarted = true;
    fresh.settings = { ...save.settings };
    setSave(fresh);
    setLevelResetKey((k) => k + 1);
    startLevel(1, true);
  }, [save.settings, startLevel]);

  const handleContinue = useCallback(() => {
    startLevel(save.currentLevel || 1, true);
  }, [save.currentLevel, startLevel]);

  const toggleSound = useCallback(() => {
    soundEngine.ensureContext();
    setSave((prev) => {
      const nextSound = !prev.settings.soundEnabled;
      return {
        ...prev,
        settings: { ...prev.settings, soundEnabled: nextSound },
      };
    });
  }, []);

  const updateSettings = useCallback((patch) => {
    setSave((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const getInteractableState = useCallback(
    (item) => {
      if (item.type === 'symbol') {
        return { isDone: save.symbols.includes(item.id), isLocked: false };
      }
      if (item.type === 'secret') {
        return { isDone: save.secrets.includes(item.id), isLocked: false };
      }
      if (item.type === 'bonus_lantern') {
        return { isDone: save.bonusLanterns.includes(item.id), isLocked: false };
      }
      if (item.type === 'minigame') {
        const isDone = save.completedChallenges.includes(item.challengeKey);
        let isLocked = false;
        if (item.requiresDoorOpen && !openedDoors.includes(item.requiresDoorOpen)) isLocked = true;
        if (item.requiresChallenge && !save.completedChallenges.includes(item.requiresChallenge)) isLocked = true;
        if (item.requiresChallenges && !item.requiresChallenges.every((k) => save.completedChallenges.includes(k))) isLocked = true;
        return { isDone, isLocked };
      }
      return { isDone: false, isLocked: false };
    },
    [openedDoors, save.bonusLanterns, save.completedChallenges, save.secrets, save.symbols]
  );

  const handleInteract = useCallback(
    (item) => {
      if (item.type === 'npc') {
        soundEngine.playClick();
        showTara(`${item.name}: "${item.dialog}"`, 7200);
        return;
      }

      if (item.type === 'clue') {
        soundEngine.playClick();
        showTara(item.message, 6800);
        return;
      }

      if (item.type === 'symbol') {
        if (save.symbols.includes(item.id)) {
          showTara(`You already discovered the ${item.name}!`);
          return;
        }
        soundEngine.playSymbolFound();
        const nextSymbols = [...save.symbols, item.id];
        const doorNowReady =
          level.id === 1 &&
          level.doors[0] &&
          level.doors[0].requiresSymbols.every((s) => nextSymbols.includes(s));

        setSave((prev) => ({
          ...prev,
          symbols: prev.symbols.includes(item.id) ? prev.symbols : [...prev.symbols, item.id],
          totalScore: prev.totalScore + 100,
          levelState: doorNowReady
            ? {
                ...prev.levelState,
                1: {
                  ...(prev.levelState[1] || {}),
                  openedDoors: ['door_l1_chamber'],
                },
              }
            : prev.levelState,
        }));

        if (doorNowReady) {
          window.setTimeout(() => soundEngine.playDoorUnlock(), 350);
          showTara('All 3 symbols found! The Secret Chamber Door to the east just unlocked! ✨', 7200);
        } else {
          showTara(item.message, 5200);
        }
        return;
      }

      if (item.type === 'secret') {
        if (save.secrets.includes(item.id)) {
          showTara(`You already opened ${item.name}!`);
          return;
        }
        soundEngine.playSymbolFound();
        const pts = level.id === 5 ? 200 : 160;
        setSave((prev) => {
          const nextSecrets = [...prev.secrets, item.id];
          const unlockAurora = nextSecrets.length >= 3 && !prev.unlockedRangolis.includes('aurora');
          return {
            ...prev,
            secrets: nextSecrets,
            totalScore: prev.totalScore + pts,
            unlockedRangolis: unlockAurora ? [...prev.unlockedRangolis, 'aurora'] : prev.unlockedRangolis,
          };
        });
        showTara(item.message, 6200);
        return;
      }

      if (item.type === 'bonus_lantern') {
        if (save.bonusLanterns.includes(item.id)) {
          showTara('This bonus lantern already floats happily in the night sky!');
          return;
        }
        soundEngine.playLanternRelease();
        const pts = 120 + (level.id >= 3 ? 10 : 0);
        setSave((prev) => ({
          ...prev,
          bonusLanterns: [...prev.bonusLanterns, item.id],
          totalScore: prev.totalScore + pts,
        }));
        showTara(item.message, 5600);
        return;
      }

      if (item.type === 'minigame') {
        const st = getInteractableState(item);
        if (st.isLocked) {
          soundEngine.playPuzzleFail();
          if (item.requiresDoorOpen) {
            showTara('Find all 3 ancient symbols along the street to unlock the Secret Chamber first!');
          } else if (item.requiresChallenge) {
            showTara('Place all 4 Treasures on the central Altar first!');
          } else {
            showTara('Awaken both the Memory Flame and Mirror Ray pillars before igniting the Last Flame!');
          }
          return;
        }
        soundEngine.playClick();
        setActiveMinigame(item.minigameId);
      }
    },
    [getInteractableState, level.doors, level.id, save.bonusLanterns, save.secrets, save.symbols, showTara]
  );

  const handleMinigameWin = useCallback(
    (minigameId, result = { score: 200 }) => {
      const meta = MINIGAME_META[minigameId];
      if (!meta) return;
      const key = meta.challengeKey;
      const alreadyDone = save.completedChallenges.includes(key);
      const nextChallenges = alreadyDone ? save.completedChallenges : [...save.completedChallenges, key];
      const earnedScore = alreadyDone ? Math.round(result.score * 0.25) : result.score;

      const reqs = LEVEL_REQUIRED_CHALLENGES[level.id] || [];
      const justFinishedLevel = reqs.every((r) => nextChallenges.includes(r)) && !save.completedLevels[level.id];
      const elapsedSec = Math.max(5, Math.round((Date.now() - levelStartRef.current) / 1000));
      const foundBonus =
        save.secrets.includes(`secret_${level.id}`) || save.bonusLanterns.includes(`bl_${level.id}`);
      const stars = computeStars(elapsedSec, level.targetTimeSec, foundBonus);

      setSave((prev) => {
        const nextTreasures =
          justFinishedLevel && level.treasureId && !prev.treasures.includes(level.treasureId)
            ? [...prev.treasures, level.treasureId]
            : prev.treasures;

        const nextUnlockedDiyas = [...prev.unlockedDiyas];
        if (justFinishedLevel && level.id === 1 && !nextUnlockedDiyas.includes('royal')) nextUnlockedDiyas.push('royal');
        if (justFinishedLevel && level.id === 2 && !nextUnlockedDiyas.includes('lotus')) nextUnlockedDiyas.push('lotus');
        if (justFinishedLevel && level.id === 3 && !nextUnlockedDiyas.includes('celestial')) nextUnlockedDiyas.push('celestial');
        if (justFinishedLevel && level.id === 5 && !nextUnlockedDiyas.includes('grand')) nextUnlockedDiyas.push('grand');

        const nextUnlockedRangolis = [...prev.unlockedRangolis];
        if (justFinishedLevel && level.id === 2 && !nextUnlockedRangolis.includes('peacock')) nextUnlockedRangolis.push('peacock');
        if (justFinishedLevel && level.id === 4 && !nextUnlockedRangolis.includes('marigold')) nextUnlockedRangolis.push('marigold');

        const nextCompletedLevels = { ...prev.completedLevels };
        if (justFinishedLevel) {
          nextCompletedLevels[level.id] = {
            stars,
            bestScore: earnedScore,
            bestTime: elapsedSec,
            completedAt: Date.now(),
          };
        }

        const nextDeco =
          minigameId === 'decoration_designer'
            ? Array.from(new Set([...prev.decorations, 'dec_marigold', 'dec_diya', 'dec_lantern', 'dec_sparkle']))
            : prev.decorations;

        return {
          ...prev,
          totalScore: prev.totalScore + earnedScore,
          completedChallenges: nextChallenges,
          treasures: nextTreasures,
          unlockedDiyas: nextUnlockedDiyas,
          unlockedRangolis: nextUnlockedRangolis,
          decorations: nextDeco,
          unlockedLevel: justFinishedLevel ? Math.max(prev.unlockedLevel, Math.min(5, level.id + 1)) : prev.unlockedLevel,
          completedLevels: nextCompletedLevels,
          cityRestored: prev.cityRestored || (justFinishedLevel && level.id === 5),
        };
      });

      if (justFinishedLevel) {
        if (level.id === 5) {
          setLevelCompleteStats({ stars: 3, levelScore: earnedScore, elapsedSec, isGrandFinale: true });
        } else {
          soundEngine.playDiyaLight();
          setLevelCompleteStats({ stars, levelScore: earnedScore, elapsedSec, isGrandFinale: false });
        }
      }
    },
    [level, save.bonusLanterns, save.completedChallenges, save.completedLevels, save.secrets]
  );

  const closeActiveMinigame = useCallback(() => {
    setActiveMinigame(null);
    if (levelCompleteStats) {
      if (levelCompleteStats.isGrandFinale) {
        setLevelCompleteStats(null);
        setScreen('victory');
      } else {
        setModal('levelComplete');
      }
    }
  }, [levelCompleteStats]);

  const handleAskTara = useCallback(() => {
    // Pick highest priority unsolved item on this level
    const candidates = (level.interactables || []).filter((item) => {
      if (item.type === 'symbol') return !save.symbols.includes(item.id);
      if (item.type === 'minigame') {
        const st = getInteractableState(item);
        return !st.isDone && !st.isLocked;
      }
      if (item.type === 'secret') return !save.secrets.includes(item.id);
      if (item.type === 'bonus_lantern') return !save.bonusLanterns.includes(item.id);
      return false;
    });

    const next = candidates[0];
    if (next) {
      setHintTargetPos({ x: next.x, y: next.y });
      setHintTick((t) => t + 1);
      showTara(`Follow my golden spark trail toward: ${next.name}!`, 5500);
    } else {
      showTara('You found everything here! Open the Mystery Map to explore another district.', 5200);
    }
  }, [getInteractableState, level.interactables, save.bonusLanterns, save.secrets, save.symbols, showTara]);

  const renderMinigameBody = () => {
    if (!activeMinigame) return null;
    const winCb = (res) => handleMinigameWin(activeMinigame, res);
    switch (activeMinigame) {
      case 'flame_catcher':
        return <FlameCatcher onWin={winCb} onBack={closeActiveMinigame} />;
      case 'colour_memory':
        return <ColourMemory rounds={3} startLen={3} speedMs={520} onWin={winCb} onBack={closeActiveMinigame} />;
      case 'colour_memory_final':
        return <ColourMemory rounds={4} startLen={3} speedMs={420} onWin={winCb} onBack={closeActiveMinigame} />;
      case 'rangoli_rotation':
        return <RangoliRotation onWin={winCb} onBack={closeActiveMinigame} />;
      case 'sacred_path':
        return <SacredPath onWin={winCb} onBack={closeActiveMinigame} />;
      case 'mirror_magic':
        return <MirrorMagic variant="level3" onWin={winCb} onBack={closeActiveMinigame} />;
      case 'mirror_magic_final':
        return <MirrorMagic variant="final" onWin={winCb} onBack={closeActiveMinigame} />;
      case 'wind_master':
        return <WindMaster onWin={winCb} onBack={closeActiveMinigame} />;
      case 'lantern_flight':
        return <LanternFlight onWin={winCb} onBack={closeActiveMinigame} />;
      case 'sweet_shop_rush':
        return <SweetShopRush onWin={winCb} onBack={closeActiveMinigame} />;
      case 'decoration_designer':
        return <DecorationDesigner onWin={winCb} onBack={closeActiveMinigame} />;
      case 'flower_catch':
        return <FlowerCatch onWin={winCb} onBack={closeActiveMinigame} />;
      case 'treasure_altar':
        return <TreasureAltar onWin={winCb} onBack={closeActiveMinigame} />;
      case 'flame_protection':
        return <FlameProtection onWin={winCb} onBack={closeActiveMinigame} />;
      default:
        return null;
    }
  };

  return (
    <div className="app-root">
      {screen === 'title' && (
        <TitleScreen
          save={save}
          onStartNew={handleStartNew}
          onContinue={handleContinue}
          onOpenHowToPlay={() => setModal('howto')}
          onOpenSettings={() => setModal('settings')}
          onToggleSound={toggleSound}
        />
      )}

      {screen === 'playing' && (
        <ExplorationView
          key={`${level.id}-${levelResetKey}`}
          level={level}
          save={save}
          paused={Boolean(modal || activeMinigame)}
          taraMessage={taraMessage}
          onInteract={handleInteract}
          onAskTara={handleAskTara}
          onOpenJournal={() => setModal('journal')}
          onOpenMap={() => setModal('map')}
          onOpenPause={() => setModal('pause')}
          onToggleSound={toggleSound}
          getInteractableState={getInteractableState}
          openedDoors={openedDoors}
          levelCompleted={levelCompleted}
          hintRequestTick={hintTick}
          hintTargetPos={hintTargetPos}
        />
      )}

      {screen === 'victory' && (
        <VictoryScreen
          save={save}
          onExploreRestored={() => startLevel(1, false)}
          onReturnTitle={() => {
            setScreen('title');
            setModal(null);
          }}
        />
      )}

      {activeMinigame && (
        <MinigameHost
          title={MINIGAME_META[activeMinigame]?.title || 'Challenge'}
          subtitle={MINIGAME_META[activeMinigame]?.subtitle}
          onClose={closeActiveMinigame}
        >
          {renderMinigameBody()}
        </MinigameHost>
      )}

      {modal === 'pause' && (
        <PauseModal
          level={level}
          onResume={() => setModal(null)}
          onRestartLevel={() => {
            setLevelResetKey((k) => k + 1);
            levelStartRef.current = Date.now();
            setModal(null);
            showTara('Fresh start! Let us explore again.');
          }}
          onOpenMap={() => setModal('map')}
          onOpenJournal={() => setModal('journal')}
          onOpenSettings={() => setModal('settings')}
          onOpenHowToPlay={() => setModal('howto')}
          onQuitToTitle={() => {
            setModal(null);
            setScreen('title');
          }}
        />
      )}

      {modal === 'map' && (
        <MysteryMap
          save={save}
          currentLevelId={currentLevelId}
          onTravel={(lvlId) => startLevel(lvlId, true)}
          onClose={() => setModal(null)}
        />
      )}

      {modal === 'journal' && (
        <FestivalJournal
          save={save}
          onSelectDiya={(diyaStyle) => updateSettings({ diyaStyle })}
          onSelectRangoli={(rangoliStyle) => updateSettings({ rangoliStyle })}
          onClose={() => setModal(null)}
        />
      )}

      {modal === 'settings' && (
        <SettingsModal
          settings={save.settings}
          onUpdate={updateSettings}
          onResetProgress={() => {
            clearSave();
            setSave(createDefaultSave());
            setModal(null);
            setScreen('title');
          }}
          onClose={() => setModal(null)}
        />
      )}

      {modal === 'howto' && <HowToPlayModal onClose={() => setModal(null)} />}

      {modal === 'levelComplete' && levelCompleteStats && (
        <LevelCompleteModal
          level={level}
          stats={levelCompleteStats}
          onNextLevel={() => {
            setLevelCompleteStats(null);
            startLevel(Math.min(5, level.id + 1), true);
          }}
          onKeepExploring={() => {
            setLevelCompleteStats(null);
            setModal(null);
          }}
        />
      )}
    </div>
  );
}
