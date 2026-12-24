// src/utils/badgeEngine.js
import { BADGES } from '../config/worlds.config.js';

export { BADGES };

export function checkBadges(state = {}) {
  const unlocked = [];
  const currentBadges = state.badges || [];

  const {
    totalCorrect = 0,
    totalAnswered = 0,
    streak = 0,
    bestStreak = 0,
    simCompleted = [],
    worldResults = [],
    bossesDefeated = 0,
    journeyComplete = false,
  } = state;

  const effectiveStreak = Math.max(streak, bestStreak);
  const accuracy = totalAnswered > 0 ? totalCorrect / totalAnswered : 0;

  if (totalCorrect >= 1 && !currentBadges.includes('first_dimension')) {
    unlocked.push(BADGES.find((b) => b.id === 'first_dimension'));
  }
  if (effectiveStreak >= 5 && !currentBadges.includes('hot_streak')) {
    unlocked.push(BADGES.find((b) => b.id === 'hot_streak'));
  }
  if (simCompleted.length >= 3 && simCompleted.slice(0, 3).every(Boolean) && !currentBadges.includes('mission_star')) {
    unlocked.push(BADGES.find((b) => b.id === 'mission_star'));
  }
  if (totalAnswered >= 5 && accuracy >= 0.8 && !currentBadges.includes('dimension_master')) {
    unlocked.push(BADGES.find((b) => b.id === 'dimension_master'));
  }
  if (worldResults.some((r) => (r || 0) >= 3) && !currentBadges.includes('perfect_measure')) {
    unlocked.push(BADGES.find((b) => b.id === 'perfect_measure'));
  }
  if (bossesDefeated >= 1 && !currentBadges.includes('boss_slayer')) {
    unlocked.push(BADGES.find((b) => b.id === 'boss_slayer'));
  }
  if (journeyComplete && !currentBadges.includes('full_journey')) {
    unlocked.push(BADGES.find((b) => b.id === 'full_journey'));
  }

  return unlocked.filter(Boolean);
}
