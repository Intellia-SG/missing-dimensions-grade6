// src/features/practice/PracticePhase.jsx
import React, { useState, useEffect, useRef } from 'react';
import { FloatingSymbols } from '../../components/FloatingSymbols.jsx';
import { KingdomMap } from '../../components/gamification/KingdomMap.jsx';
import { BadgesModal } from '../../components/gamification/BadgesModal.jsx';
import { QuestionRenderer } from './QuestionRenderer.jsx';
import { BossBattleModal } from './BossBattleModal.jsx';
import { FeedbackOverlay } from '../../components/FeedbackOverlay.jsx';
import { WORLDS, PRACTICE_MODES, XP_REWARDS } from '../../config/worlds.config.js';
import { generateModeQuestions } from '../../core/questions/questionFactory.js';
import { calcStarsNormalised, calcXP } from '../../utils/scoring.js';
import { sounds, narrate, stopNarration, playClickSound } from '../../utils/audio.js';
import {
  playPracticeIntroNarration,
  playCorrectNarration,
  playWrongNarration,
  playHintNarration,
  bossBattleNarration,
  bossWinNarration,
  worldCompleteNarration,
} from '../../utils/narration.js';

export default function PracticePhase({
  muted = false,
  xp = 0,
  streak = 0,
  badges = [],
  worldResults = Array(10).fill(null),
  onUpdateScore,
  onGoReflect,
}) {
  const [selectedMode, setSelectedMode] = useState('guided');
  const [pendingWorld, setPendingWorld] = useState(null);
  const [activeWorld, setActiveWorld] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [qIdx, setQIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [hintLevel, setHintLevel] = useState(0);
  const [lives, setLives] = useState(3);
  const [timeLeft, setTimeLeft] = useState(60);
  const [correctInSession, setCorrectInSession] = useState(0);
  const [showBossIntro, setShowBossIntro] = useState(false);
  const [showBadgesModal, setShowBadgesModal] = useState(false);

  const timerRef = useRef(null);
  const justFinishedWorldRef = useRef(false);

  const totalStars = worldResults.reduce((a, b) => a + (b || 0), 0);
  const anyWorldDone = worldResults.some((r) => r != null && r > 0);
  const allWorldsCompleted = worldResults.every((r) => r != null && r > 0);

  // Alice narration when entering Play map (StrictMode-safe; skips overwriting world-win audio)
  useEffect(() => {
    if (!muted && activeWorld === null) {
      if (justFinishedWorldRef.current) {
        justFinishedWorldRef.current = false;
      } else {
        narrate(playPracticeIntroNarration(), true);
      }
    }
    return () => {
      if (!justFinishedWorldRef.current) stopNarration();
    };
  }, [muted, activeWorld]);

  // 60-second sprint timer for Timed Challenge (runs while answering questions)
  useEffect(() => {
    clearInterval(timerRef.current);
    if (activeWorld !== null && selectedMode === 'timed' && !feedback && !showBossIntro) {
      timerRef.current = setInterval(() => {
        setTimeLeft((t) => {
          if (t <= 1) {
            clearInterval(timerRef.current);
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [activeWorld, selectedMode, feedback, showBossIntro]);

  // Handle time expiration cleanly outside render
  useEffect(() => {
    if (activeWorld !== null && selectedMode === 'timed' && timeLeft === 0 && !feedback) {
      sounds.wrong();
      setFeedback({
        status: 'wrong',
        timedOut: true,
        title: "Time's Up! ⏱️",
        explanation: `Your 60-second sprint ended! You solved ${correctInSession} of ${questions.length} challenges.`,
        xpGained: 0,
      });
    }
  }, [activeWorld, selectedMode, timeLeft, feedback, correctInSession, questions.length]);

  const launchWorld = (worldIdx, modeId = selectedMode) => {
    const modeCfg = PRACTICE_MODES.find((m) => m.id === modeId) || PRACTICE_MODES[0];
    const qs = generateModeQuestions(worldIdx, modeCfg.questionCount, {
      excludeHard: modeId === 'guided',
    });

    setQuestions(qs);
    setQIdx(0);
    setSelectedOption(null);
    setFeedback(null);
    setHintLevel(0);
    setCorrectInSession(0);
    setTimeLeft(modeCfg.timeLimit || 60);
    setLives(3);
    setPendingWorld(null);
    setActiveWorld(worldIdx);
  };

  const handleWorldClick = (worldIdx) => {
    if (selectedMode === 'boss') {
      setPendingWorld(worldIdx);
      setShowBossIntro(true);
    } else {
      launchWorld(worldIdx, selectedMode);
    }
  };

  const handleOptionSelect = (opt) => {
    if (selectedOption !== null || feedback !== null) return;
    setSelectedOption(opt);

    const q = questions[qIdx];
    const isCorrect = opt === q.correctAnswer;

    if (isCorrect) {
      sounds.correct();
      const nextCorrect = correctInSession + 1;
      setCorrectInSession(nextCorrect);
      const earnedXP = calcXP({
        attempts: 1,
        hintsUsed: hintLevel,
        streak: streak + 1,
        timed: selectedMode === 'timed',
      });

      if (!muted) {
        narrate(playCorrectNarration(nextCorrect), true);
      }

      onUpdateScore?.({
        xpDelta: earnedXP,
        isCorrect: true,
      });

      setFeedback({
        status: 'correct',
        title: 'Spot On! 🎯',
        explanation: q.explanation,
        xpGained: earnedXP,
      });
    } else {
      sounds.wrong();
      let nextLives = lives;
      if (selectedMode === 'boss') {
        nextLives = Math.max(0, lives - 1);
        setLives(nextLives);
      }

      if (!muted) {
        narrate(playWrongNarration(qIdx), true);
      }

      onUpdateScore?.({
        xpDelta: 0,
        isCorrect: false,
      });

      setFeedback({
        status: 'wrong',
        bossOut: selectedMode === 'boss' && nextLives <= 0,
        title: selectedMode === 'boss' && nextLives <= 0 ? 'Out of Lives! 💔' : 'Not Quite! 🔍',
        explanation: q.explanation,
        xpGained: 0,
      });
    }
  };

  const finishQuizSession = (finalCorrect, bossDefeated = false) => {
    clearInterval(timerRef.current);
    const totalQ = questions.length;
    const starsEarned = calcStarsNormalised(finalCorrect, totalQ);
    const world = WORLDS[activeWorld];

    if (bossDefeated) {
      sounds.badge();
      onUpdateScore?.({
        xpDelta: XP_REWARDS.BOSS_WIN,
        worldIdx: activeWorld,
        stars: starsEarned,
        bossWon: true,
      });
      justFinishedWorldRef.current = true;
      if (!muted) narrate(bossWinNarration(), true);
    } else {
      onUpdateScore?.({
        worldIdx: activeWorld,
        stars: starsEarned,
        bossWon: false,
      });
      if (!muted && starsEarned >= 1 && world) {
        justFinishedWorldRef.current = true;
        narrate(worldCompleteNarration(world.name, starsEarned), true);
      }
    }

    setFeedback(null);
    setSelectedOption(null);
    setActiveWorld(null);
  };

  const handleNextQuestion = () => {
    playClickSound();
    const wasTimedOut = Boolean(feedback?.timedOut);
    const wasBossOut = Boolean(feedback?.bossOut);
    setFeedback(null);
    setSelectedOption(null);
    setHintLevel(0);

    if (wasTimedOut || wasBossOut) {
      finishQuizSession(correctInSession, false);
      return;
    }

    if (qIdx < questions.length - 1) {
      setQIdx((i) => i + 1);
    } else {
      const wonBoss = selectedMode === 'boss' && lives > 0;
      finishQuizSession(correctInSession, wonBoss);
    }
  };

  const handleUseHint = () => {
    playClickSound();
    if (hintLevel < 2 && currentQ) {
      const nextHint = hintLevel + 1;
      setHintLevel(nextHint);
      const hintText = nextHint === 1 ? currentQ.hint1 : currentQ.hint2;
      if (!muted && hintText) {
        narrate(playHintNarration(hintText), true);
      }
    }
  };

  const currentQ = questions[qIdx];

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-2 sm:p-4 relative overflow-hidden select-none z-10">
      <FloatingSymbols />

      <div className="w-full max-w-6xl max-h-[calc(100dvh-var(--header-h,56px)-16px)] h-full glass-card flex flex-col items-center text-center fade-in-up z-20 my-auto py-3 sm:py-4 px-4 sm:px-6 overflow-hidden bg-[#160b38]/95 border-2 border-purple-400/40 rounded-3xl shadow-2xl backdrop-blur-md">
        <div className="phase-band phase-band--play w-24 h-1.5 bg-emerald-400 rounded-full mb-2 shadow-[0_0_18px_rgba(52,211,153,0.85)] shrink-0" />

        {/* VIEW 1: WORLD SELECTION & MODES */}
        {activeWorld === null && (
          <div className="w-full flex flex-col items-center flex-1 min-h-0 overflow-hidden">
            <div className="w-full flex items-center justify-between flex-wrap gap-2 mb-2.5 shrink-0">
              <div className="flex items-center gap-2.5">
                <span className="text-2xl sm:text-3xl">🎮</span>
                <div className="text-left">
                  <h2 className="font-display text-emerald-200 text-lg sm:text-2xl font-black leading-tight">
                    Play Dimension Worlds
                  </h2>
                  <span className="text-xs font-extrabold text-emerald-300">
                    10 Themed Worlds · Choose a mode below and play any world!
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    playClickSound();
                    setShowBadgesModal(true);
                  }}
                  className="bg-[#14082c]/90 border border-purple-400/40 rounded-full px-3 py-1.5 flex items-center gap-1.5 shadow-md cursor-pointer hover:border-amber-400 transition"
                >
                  <span className="text-sm">🎖️</span>
                  <span className="font-display font-black text-white text-xs sm:text-sm">
                    {badges.length} Badges
                  </span>
                </button>

                <div className="bg-[#14082c]/90 border border-emerald-400/40 rounded-full px-3 py-1.5 flex items-center gap-1.5 shadow-md">
                  <span className="text-amber-400 text-sm">⭐</span>
                  <span className="font-display font-black text-white text-xs sm:text-sm">
                    {totalStars} / 30
                  </span>
                </div>

                {(anyWorldDone || allWorldsCompleted) && (
                  <button
                    onClick={() => {
                      playClickSound();
                      onGoReflect?.();
                    }}
                    className="btn-gold text-xs sm:text-sm font-black px-4 py-1.5 shadow-lg cursor-pointer"
                  >
                    Go to Reflect 📝
                  </button>
                )}
              </div>
            </div>

            {/* 4 Mode Selector Tabs */}
            <div className="w-full max-w-2xl bg-[#120726]/80 border border-white/10 rounded-2xl p-1.5 mb-2.5 flex items-center justify-center gap-1.5 shrink-0">
              {PRACTICE_MODES.map((m) => {
                const isActive = selectedMode === m.id;
                return (
                  <button
                    key={m.id}
                    onClick={() => {
                      playClickSound();
                      setSelectedMode(m.id);
                    }}
                    className={`flex-1 py-1.5 px-2 rounded-xl font-display font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      isActive
                        ? 'bg-emerald-500 text-slate-950 shadow-md font-black scale-[1.02]'
                        : 'text-slate-300 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <span>{m.icon}</span>
                    <span className="truncate">{m.name}</span>
                  </button>
                );
              })}
            </div>

            {/* 10 Worlds Grid */}
            <div className="w-full flex-1 min-h-0 overflow-y-auto">
              <KingdomMap worldResults={worldResults} onSelectWorld={handleWorldClick} />
            </div>
          </div>
        )}

        {/* VIEW 2: ACTIVE QUESTION SESSION */}
        {activeWorld !== null && currentQ && (
          <div className="w-full flex flex-col items-center flex-1 min-h-0 overflow-y-auto overflow-x-hidden">
            <div className="w-full max-w-4xl flex items-center justify-between border-b border-white/10 pb-2 mb-2 shrink-0">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    playClickSound();
                    clearInterval(timerRef.current);
                    setActiveWorld(null);
                  }}
                  className="bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-3 py-1 rounded-full transition cursor-pointer"
                >
                  ← Map
                </button>
                <div className="flex items-baseline gap-1.5 text-left">
                  <span className="font-display font-black text-sm sm:text-base text-white">
                    {WORLDS[activeWorld].emoji} {WORLDS[activeWorld].name}
                  </span>
                  <span className="text-[11px] font-bold text-slate-400 hidden sm:inline">
                    ({PRACTICE_MODES.find((m) => m.id === selectedMode)?.name})
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {selectedMode === 'boss' && (
                  <div className="flex items-center gap-1 bg-rose-950/70 border border-rose-400/40 px-2.5 py-0.5 rounded-full text-rose-300 text-xs font-bold">
                    <span>❤️</span>
                    <span>{lives}</span>
                  </div>
                )}

                {selectedMode === 'timed' && (
                  <div
                    className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-xs font-black ${
                      timeLeft <= 10
                        ? 'bg-rose-950/80 border-rose-400 text-rose-300 animate-pulse'
                        : 'bg-white/10 border-white/20 text-amber-300'
                    }`}
                  >
                    <span>⏱️</span>
                    <span>{timeLeft}s</span>
                  </div>
                )}

                <div className="flex items-center gap-1 bg-[#14082c]/90 border border-amber-400/40 px-2.5 py-0.5 rounded-full text-xs font-black text-amber-300">
                  <span>🔥</span>
                  <span>{streak}</span>
                </div>

                <div className="bg-white/10 border border-white/15 px-2.5 py-0.5 rounded-full text-xs font-black text-slate-200">
                  Q {qIdx + 1} / {questions.length}
                </div>

                <div className="hidden sm:flex items-center gap-1 bg-[#14082c]/90 border border-purple-400/40 px-2.5 py-0.5 rounded-full text-xs font-black text-purple-200">
                  <span>✨</span>
                  <span>{xp} XP</span>
                </div>
              </div>
            </div>

            <QuestionRenderer
              question={currentQ}
              selectedOption={selectedOption}
              onSelectOption={handleOptionSelect}
              showHints={selectedMode === 'guided'}
              hintLevel={hintLevel}
              onUseHint={handleUseHint}
              disabled={selectedOption !== null || feedback !== null}
            />

            {feedback && (
              <FeedbackOverlay
                status={feedback.status}
                title={feedback.title}
                explanation={feedback.explanation}
                xpGained={feedback.xpGained}
                onNext={handleNextQuestion}
                nextLabel={
                  feedback.timedOut || feedback.bossOut
                    ? 'Return to Map ✓'
                    : qIdx < questions.length - 1
                    ? 'Next Question →'
                    : 'Finish World ✓'
                }
              />
            )}
          </div>
        )}

        {/* Boss Battle Intro Modal */}
        <BossBattleModal
          isOpen={showBossIntro && pendingWorld !== null}
          boss={pendingWorld !== null ? WORLDS[pendingWorld].boss : null}
          worldName={pendingWorld !== null ? WORLDS[pendingWorld].name : ''}
          onClose={() => {
            setShowBossIntro(false);
            setPendingWorld(null);
          }}
          onStart={() => {
            const target = pendingWorld;
            setShowBossIntro(false);
            if (!muted) narrate(bossBattleNarration(), true);
            launchWorld(target, 'boss');
          }}
        />

        {/* Badges Modal */}
        <BadgesModal
          isOpen={showBadgesModal}
          onClose={() => setShowBadgesModal(false)}
          unlockedBadges={badges}
        />
      </div>
    </div>
  );
}
