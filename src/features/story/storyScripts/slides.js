// src/features/story/storyScripts/slides.js
// Story Phase — Strictly 3 Sections (A, B, C), aligned 1-to-1 with
// Simulate Stations A, B, and C, using the existing pre-generated
// Alice narration tracks and high-resolution Fun Fair illustrations.

const BASE_URL = import.meta.env.BASE_URL || '/';

export const STORY_SLIDES = [
  {
    section: 'A',
    panel: 1,
    title: "Zara & Milo's Fun Fair Booth",
    text: "Zara and Milo are building a game booth for the school Fun Fair. They know the booth floor area and fencing plan, and they have already measured one side — but the other side is a mystery. Before they cut any more wood or floor mats, they wonder... how can we find the missing side without guessing?",
    highlight: "Area = Length × Width  →  Missing Side = Area ÷ Known Side",
    formulaTag: "Section A · Flat Surface & Area",
    character: "Zara",
    characterEmoji: "🧑‍🔧",
    image: `${BASE_URL}assets/story/story_a.png`,
    imageAlt: "Zara and Milo measuring their Fun Fair game booth frame with a tape measure",
    imageBg: "#2d1b6b",
    imageEmoji: "🏗️",
    bubble: "We know the target area and one side — let's work backwards to find the missing length!"
  },
  {
    section: 'B',
    panel: 2,
    title: "The Work-Backwards Secret",
    text: "Ollie the Owl swooped in with a secret every rectangle keeps! If you know the area or the perimeter, and all but one dimension, you can always work backwards. Zara measured 36 cm of model perimeter with one 10 cm side: half the perimeter is 18 cm, so the missing side is 18 − 10 = 8 cm!",
    highlight: "Perimeter = 2 × (L + W)  →  Half Perimeter − Known Side = Missing Side",
    formulaTag: "Section B · Edges & Perimeter",
    character: "Ollie the Owl",
    characterEmoji: "🦉",
    image: `${BASE_URL}assets/story/story_b.png`,
    imageAlt: "Ollie the Owl pointing to a glowing rectangle blueprint showing the work-backwards arrow",
    imageBg: "#1a0f4e",
    imageEmoji: "📐",
    bubble: "Half of 36 cm is 18 cm — subtract the 10 cm side and you get 8 cm every time!"
  },
  {
    section: 'C',
    panel: 3,
    title: "Three Ways Dimensions Go Missing",
    text: "Dimensions can go missing in three real-world ways! A flat booth floor uses Area (L × W). A fence around the outside uses Perimeter (2 × (L + W)). And a 3D prize crate uses Volume (L × W × H). Whichever shape you are building, multiply forwards to get the total, and divide backwards to find what's missing!",
    highlight: "Area = L × W   ·   Perimeter = 2(L + W)   ·   Volume = L × W × H",
    formulaTag: "Section C · 3D Space & Volume",
    character: "Milo",
    characterEmoji: "🧑",
    image: `${BASE_URL}assets/story/story_c.png`,
    imageAlt: "Glowing diagrams of Area floor tiles, Perimeter boundary arrows, and a 3D Volume crate",
    imageBg: "#160b36",
    imageEmoji: "📦",
    bubble: "For a 3D prize crate, divide the total Volume by (Length × Width) to find the Height!"
  }
];
