// src/features/wonder/wonder.constants.js
export const WONDER_QUESTIONS = [
  {
    emoji: '📦',
    question: 'A box has a volume of 24 cm³. Its length is 4 cm and its width is 2 cm. What is its height?',
    subtext: "If you know the volume and two sides, you can always work backwards to find the missing one!",
  },
  {
    emoji: '🔲',
    question: 'A square has an area of 36 cm². How long is each side, without measuring?',
    subtext: 'Think about which number multiplied by itself gives 36!',
  },
  {
    emoji: '📐',
    question: 'What makes finding a missing dimension so special?',
    subtext: 'You can always work backwards using division — even without a ruler!',
  },
  {
    emoji: '🏗️',
    question: 'Why do builders calculate missing dimensions instead of just guessing?',
    subtext: "One wrong guess could mean a door that doesn't fit or a fence that's too short!",
  },
  {
    emoji: '📏',
    question: 'A rectangle has a perimeter of 30 cm and a length of 9 cm. What is its width?',
    subtext: 'Try halving the perimeter first!',
  },
];

export const WONDER_REACTIONS = [
  { id: 'wonder', icon: '🤔', label: 'I Wonder!' },
  { id: 'know',   icon: '💡', label: 'I Think I Know!' },
  { id: 'wow',    icon: '😲', label: 'Wow!' },
];
