// src/config/worlds.config.js
export const WORLDS = [
  { id: 0, name: 'Candy Land',     emoji: '🍬', accent: '#ff7043',
    description: 'Work out missing box sides for the candy shop',
    boss: { name: 'Sugar Boss',    emoji: '🍭', reward: 'Candy Dimension Badge 🍬' } },
  { id: 1, name: 'Jungle Trek',    emoji: '🌴', accent: '#4caf50',
    description: 'Measure crates and enclosures deep in the jungle',
    boss: { name: 'Vine Boss',     emoji: '🐍', reward: 'Jungle Dimension Badge 🌴' } },
  { id: 2, name: 'Ocean Deep',     emoji: '🌊', accent: '#0ea5e9',
    description: 'Find missing tank dimensions before the tide rolls in',
    boss: { name: 'Tide Boss',     emoji: '🐙', reward: 'Ocean Dimension Badge 🌊' } },
  { id: 3, name: 'Sky Islands',    emoji: '☁️', accent: '#ffd54f',
    description: 'Design perfectly sized garden beds among the clouds',
    boss: { name: 'Storm Boss',    emoji: '⛈️', reward: 'Sky Dimension Badge ☁️' } },
  { id: 4, name: 'Volcano Peak',   emoji: '🌋', accent: '#ef5350',
    description: 'Check safety-fence dimensions near the rumbling volcano',
    boss: { name: 'Magma Boss',    emoji: '🔥', reward: 'Volcano Dimension Badge 🌋' } },
  { id: 5, name: 'Space Station',  emoji: '🚀', accent: '#9c27b0',
    description: 'Calculate cargo-module dimensions in orbit',
    boss: { name: 'Comet Boss',    emoji: '☄️', reward: 'Space Dimension Badge 🚀' } },
  { id: 6, name: 'Dragon Cave',    emoji: '🐉', accent: '#ff5722',
    description: 'Uncover missing chest dimensions in the treasure hoard',
    boss: { name: 'Ember Boss',    emoji: '🐲', reward: 'Dragon Dimension Badge 🐉' } },
  { id: 7, name: 'Crystal Tower',  emoji: '💎', accent: '#3f51b5',
    description: 'Study display-case dimensions glittering in the tower',
    boss: { name: 'Prism Boss',    emoji: '🔮', reward: 'Crystal Dimension Badge 💎' } },
  { id: 8, name: 'Rainbow Bridge', emoji: '🌈', accent: '#e91e63',
    description: 'Design flower-bed dimensions across the bridge',
    boss: { name: 'Rainbow Boss',  emoji: '🦄', reward: 'Rainbow Dimension Badge 🌈' } },
  { id: 9, name: 'Number Palace',  emoji: '🏰', accent: '#00bcd4',
    description: 'Master every missing-dimension trick in the grand palace',
    boss: { name: 'Number Boss',   emoji: '👑', reward: 'Palace Dimension Badge 🏰' } },
];

// ── Practice modes (within each world) ──
export const PRACTICE_MODES = [
  {
    id: 'guided',
    name: 'Guided Practice',
    icon: '🧭',
    desc: '5 questions with hints, no time pressure',
    questionCount: 5,
    hints: true,
    timed: false,
    lives: false,
  },
  {
    id: 'independent',
    name: 'Independent Practice',
    icon: '✍️',
    desc: '10 questions, no hints, full XP',
    questionCount: 10,
    hints: false,
    timed: false,
    lives: false,
  },
  {
    id: 'timed',
    name: 'Timed Challenge',
    icon: '⏱️',
    desc: '8 questions in 60 seconds, bonus XP',
    questionCount: 8,
    hints: false,
    timed: true,
    timeLimit: 60,
    lives: false,
  },
  {
    id: 'boss',
    name: 'Boss Battle',
    icon: '👑',
    desc: '5 questions, 3 lives — defeat the boss!',
    questionCount: 5,
    hints: false,
    timed: false,
    lives: true,
  },
];

// ── Badges ──
export const BADGES = [
  { id: 'first_dimension',  name: 'First Dimension',   icon: '🏅', desc: 'First correct answer' },
  { id: 'hot_streak',       name: 'Hot Streak',        icon: '🔥', desc: '5 consecutive correct' },
  { id: 'mission_star',     name: 'Mission Star',      icon: '🥈', desc: 'Completed all Simulate missions' },
  { id: 'dimension_master', name: 'Dimension Master',  icon: '🥇', desc: '80%+ correct overall' },
  { id: 'perfect_measure',  name: 'Perfect Measure',   icon: '💎', desc: 'A perfect world score' },
  { id: 'boss_slayer',      name: 'Boss Slayer',       icon: '👑', desc: 'Defeated a boss battle' },
  { id: 'full_journey',     name: 'Full Journey',      icon: '🌟', desc: 'Completed every phase' },
];

// ── XP economy ──
export const XP_REWARDS = {
  CORRECT: 10,
  STREAK_BONUS: 15, // on 5+ streak (replaces base)
  STATION_COMPLETE: 20,
  WORLD_COMPLETE: 50,
  BOSS_WIN: 100,
};
