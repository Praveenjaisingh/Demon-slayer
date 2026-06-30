
const characters = [
  {
    id: "water",
    name: "Water Breathing",
    jp: "壱ノ型 — First Form",
    image: "images/char3_hd.jpg",
    accent: "#3fd0ff",
    description:
      "Fluid, relentless, and calm even in the depths of battle. The first form taught, the last form mastered."
  },
  {
    id: "thunder",
    name: "Thunder Breathing",
    jp: "壱ノ型 — Thunderclap and Flash",
    image: "images/char2_hd.jpg",
    accent: "#ffd23f",
    description:
      "A single strike, faster than the eye. Speed born from fear, sharpened into devastating precision."
  },
  {
    id: "corps",
    name: "The Corps Stands Together",
    jp: "鬼殺隊 — Demon Slayer Corps",
    image: "images/group_hd.jpg",
    accent: "#ff5d5d",
    description:
      "Alone, a slayer is strong. Together, they are an unbroken wall against the night.",
    wide: true
  }
];

const techniques = [
  { id: "water", label: "Water Breathing", jp: "水の呼吸", color: "#3fd0ff" },
  { id: "thunder", label: "Thunder Breathing", jp: "雷の呼吸", color: "#ffd23f" },
  { id: "flame", label: "Flame Breathing", jp: "炎の呼吸", color: "#ff5d3a" }
];

const demons = [
  {
    id: "spider",
    name: "Lower Rank Shadow",
    jp: "下弦の鬼 — Lower Moon",
    image: "images/char1_hd.jpg",
    accent: "#a64dff",
    threat: "Threat: High",
    description:
      "Moves between the trees like smoke. By the time you hear it, it has already chosen its prey."
  },
  {
    id: "blood",
    name: "Upper Rank Horror",
    jp: "上弦の鬼 — Upper Moon",
    image: "images/char2_hd.jpg",
    accent: "#ff2d4a",
    threat: "Threat: Severe",
    description:
      "Regeneration faster than steel can cut. Only total concentration and an unbroken will can end it."
  },
  {
    id: "mist",
    name: "Nameless Wanderer",
    jp: "鬼 — Oni of the Mist",
    image: "images/char3_hd.jpg",
    accent: "#5dffb0",
    threat: "Threat: Unknown",
    description:
      "No record of its first sighting exists. Slayers who return from the mist rarely agree on what they saw."
  }
];

const quotes = [
  "No matter how many people you may lose, you have no choice but to go on living.",
  "Keep moving forward, no matter how slow.",
  "Total concentration, constant and unbroken, is the first form of strength.",
  "A blade is only as sharp as the will behind it.",
  "Even in the deepest night, a single breath can carry you to dawn."
];

module.exports = { characters, techniques, quotes, demons };
