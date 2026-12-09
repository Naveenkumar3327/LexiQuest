import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.resolve(__dirname, '../client/public');
const vocabImgDir = path.join(publicDir, 'images', 'vocab');
const soundsDir = path.join(publicDir, 'sounds');
const animDir = path.join(publicDir, 'animations');

fs.mkdirSync(vocabImgDir, { recursive: true });
fs.mkdirSync(soundsDir, { recursive: true });
fs.mkdirSync(animDir, { recursive: true });

// Category motif SVGs & icons
const categoryEmojis = {
  Animals: '🐾',
  Fruits: '🍓',
  Vegetables: '🥕',
  Colors: '🎨',
  Nature: '🌿',
  'Household items': '🛋️',
  Transportation: '🚆',
  Education: '📚',
  Food: '🥐',
  'Human body': '🫀',
  Emotions: '✨',
  'Daily activities': '☀️',
};

const wordIcons = {
  elephant: '🐘', dolphin: '🐬', butterfly: '🦋', penguin: '🐧', squirrel: '🐿️', chameleon: '🦎', octopus: '🐙', migration: '🕊️', nocturnal: '🦉',
  apple: '🍎', banana: '🍌', strawberry: '🍓', mango: '🥭', pineapple: '🍍', pomegranate: '🫐', avocado: '🥑', citrus: '🍊', orchard: '🌳',
  carrot: '🥕', tomato: '🍅', broccoli: '🥦', potato: '🥔', cucumber: '🥒', spinach: '🥬', eggplant: '🍆', artichoke: '🪴', harvest: '🌾',
  crimson: '🟥', turquoise: '🩵', lavender: '🪻', indigo: '🟦', emerald: '💚', amber: '🟨', violet: '🟪', monochrome: '⬛', iridescent: '🫧',
  mountain: '⛰️', waterfall: '💧', rainbow: '🌈', forest: '🌲', glacier: '🧊', canyon: '🏜️', horizon: '🌅', ecosystem: '🪸', photosynthesis: '🌱',
  lamp: '💡', sofa: '🛋️', mirror: '🪞', kettle: '🫖', curtain: '🪟', bookshelf: '📚', thermostat: '🌡️', appliance: '🔌', chandelier: '✨',
  bicycle: '🚲', train: '🚆', airplane: '✈️', subway: '🚇', helicopter: '🚁', ferry: '⛴️', scooter: '🛴', commute: '🚊', itinerary: '🗺️',
  notebook: '📓', library: '🏛️', dictionary: '📖', backpack: '🎒', experiment: '🧪', scholarship: '🎓', presentation: '📊', curriculum: '📝', comprehension: '🧠',
  bread: '🍞', cheese: '🧀', pancake: '🥞', soup: '🍲', sandwich: '🥪', noodles: '🍜', croissant: '🥐', ingredient: '🌿', nutritious: '🥗',
  brain: '🧠', heart: '❤️', shoulder: '💪', elbow: '🦾', skeleton: '🦴', muscle: '🏋️', lungs: '🫁', posture: '🧘', circulation: '💓',
  cheerful: '😊', curious: '🧐', calm: '😌', proud: '🌟', grateful: '🙏', anxious: '💭', determined: '🔥', resilient: '🛡️', empathetic: '🤝',
  breakfast: '🥣', exercise: '🏃', journal: '✍️', stretch: '🤸', organize: '🗂️', collaborate: '🤝', volunteer: '💛', prioritize: '📌', reflect: '🪞',
};

const vocabItems = [
  ['elephant', 'Animals', '#6366f1'], ['dolphin', 'Animals', '#0ea5e9'], ['butterfly', 'Animals', '#ec4899'],
  ['penguin', 'Animals', '#3b82f6'], ['squirrel', 'Animals', '#f59e0b'], ['chameleon', 'Animals', '#10b981'],
  ['octopus', 'Animals', '#8b5cf6'], ['migration', 'Animals', '#6366f1'], ['nocturnal', 'Animals', '#4f46e5'],
  ['apple', 'Fruits', '#ef4444'], ['banana', 'Fruits', '#eab308'], ['strawberry', 'Fruits', '#f43f5e'],
  ['mango', 'Fruits', '#f97316'], ['pineapple', 'Fruits', '#f59e0b'], ['pomegranate', 'Fruits', '#be123c'],
  ['avocado', 'Fruits', '#16a34a'], ['citrus', 'Fruits', '#fb923c'], ['orchard', 'Fruits', '#15803d'],
  ['carrot', 'Vegetables', '#f97316'], ['tomato', 'Vegetables', '#dc2626'], ['broccoli', 'Vegetables', '#16a34a'],
  ['potato', 'Vegetables', '#ca8a04'], ['cucumber', 'Vegetables', '#22c55e'], ['spinach', 'Vegetables', '#15803d'],
  ['eggplant', 'Vegetables', '#7e22ce'], ['artichoke', 'Vegetables', '#4d7c0f'], ['harvest', 'Vegetables', '#b45309'],
  ['crimson', 'Colors', '#dc2626'], ['turquoise', 'Colors', '#06b6d4'], ['lavender', 'Colors', '#a855f7'],
  ['indigo', 'Colors', '#4f46e5'], ['emerald', 'Colors', '#10b981'], ['amber', 'Colors', '#f59e0b'],
  ['violet', 'Colors', '#8b5cf6'], ['monochrome', 'Colors', '#475569'], ['iridescent', 'Colors', '#ec4899'],
  ['mountain', 'Nature', '#64748b'], ['waterfall', 'Nature', '#0ea5e9'], ['rainbow', 'Nature', '#8b5cf6'],
  ['forest', 'Nature', '#16a34a'], ['glacier', 'Nature', '#38bdf8'], ['canyon', 'Nature', '#ea580c'],
  ['horizon', 'Nature', '#f59e0b'], ['ecosystem', 'Nature', '#0d9488'], ['photosynthesis', 'Nature', '#15803d'],
  ['lamp', 'Household items', '#f59e0b'], ['sofa', 'Household items', '#6366f1'], ['mirror', 'Household items', '#38bdf8'],
  ['kettle', 'Household items', '#64748b'], ['curtain', 'Household items', '#8b5cf6'], ['bookshelf', 'Household items', '#b45309'],
  ['thermostat', 'Household items', '#0ea5e9'], ['appliance', 'Household items', '#475569'], ['chandelier', 'Household items', '#eab308'],
  ['bicycle', 'Transportation', '#10b981'], ['train', 'Transportation', '#3b82f6'], ['airplane', 'Transportation', '#0ea5e9'],
  ['subway', 'Transportation', '#6366f1'], ['helicopter', 'Transportation', '#ef4444'], ['ferry', 'Transportation', '#0284c7'],
  ['scooter', 'Transportation', '#ec4899'], ['commute', 'Transportation', '#4f46e5'], ['itinerary', 'Transportation', '#7c3aed'],
  ['notebook', 'Education', '#6366f1'], ['library', 'Education', '#8b5cf6'], ['dictionary', 'Education', '#0ea5e9'],
  ['backpack', 'Education', '#f59e0b'], ['experiment', 'Education', '#10b981'], ['scholarship', 'Education', '#3b82f6'],
  ['presentation', 'Education', '#ec4899'], ['curriculum', 'Education', '#4f46e5'], ['comprehension', 'Education', '#7c3aed'],
  ['bread', 'Food', '#d97706'], ['cheese', 'Food', '#eab308'], ['pancake', 'Food', '#f59e0b'],
  ['soup', 'Food', '#ef4444'], ['sandwich', 'Food', '#10b981'], ['noodles', 'Food', '#f97316'],
  ['croissant', 'Food', '#ca8a04'], ['ingredient', 'Food', '#16a34a'], ['nutritious', 'Food', '#059669'],
  ['brain', 'Human body', '#ec4899'], ['heart', 'Human body', '#ef4444'], ['shoulder', 'Human body', '#6366f1'],
  ['elbow', 'Human body', '#8b5cf6'], ['skeleton', 'Human body', '#64748b'], ['muscle', 'Human body', '#f43f5e'],
  ['lungs', 'Human body', '#0ea5e9'], ['posture', 'Human body', '#4f46e5'], ['circulation', 'Human body', '#dc2626'],
  ['cheerful', 'Emotions', '#f59e0b'], ['curious', 'Emotions', '#6366f1'], ['calm', 'Emotions', '#0ea5e9'],
  ['proud', 'Emotions', '#8b5cf6'], ['grateful', 'Emotions', '#10b981'], ['anxious', 'Emotions', '#f97316'],
  ['determined', 'Emotions', '#4f46e5'], ['resilient', 'Emotions', '#059669'], ['empathetic', 'Emotions', '#ec4899'],
  ['breakfast', 'Daily activities', '#f59e0b'], ['exercise', 'Daily activities', '#10b981'], ['journal', 'Daily activities', '#8b5cf6'],
  ['stretch', 'Daily activities', '#0ea5e9'], ['organize', 'Daily activities', '#6366f1'], ['collaborate', 'Daily activities', '#3b82f6'],
  ['volunteer', 'Daily activities', '#ec4899'], ['prioritize', 'Daily activities', '#4f46e5'], ['reflect', 'Daily activities', '#7c3aed'],
];

function createVocabSvg(slug, category, color) {
  const title = slug.charAt(0).toUpperCase() + slug.slice(1);
  const emoji = wordIcons[slug] || categoryEmojis[category] || '📘';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 220" width="320" height="220">
  <defs>
    <linearGradient id="bg-${slug}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${color}" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="${color}" stop-opacity="0.42"/>
    </linearGradient>
    <linearGradient id="badge-${slug}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${color}"/>
      <stop offset="100%" stop-color="#4f46e5"/>
    </linearGradient>
  </defs>
  <rect width="320" height="220" rx="24" fill="url(#bg-${slug})"/>
  <circle cx="270" cy="44" r="36" fill="${color}" fill-opacity="0.16"/>
  <circle cx="48" cy="180" r="28" fill="#6366f1" fill-opacity="0.14"/>
  <rect x="95" y="34" width="130" height="106" rx="28" fill="white" fill-opacity="0.9"/>
  <text x="160" y="102" font-size="62" text-anchor="middle" dominant-baseline="middle">${emoji}</text>
  <rect x="64" y="156" width="192" height="36" rx="18" fill="url(#badge-${slug})"/>
  <text x="160" y="179" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="700" fill="white" text-anchor="middle">${title}</text>
</svg>`;
}

for (const [slug, category, color] of vocabItems) {
  fs.writeFileSync(path.join(vocabImgDir, `${slug}.svg`), createVocabSvg(slug, category, color), 'utf8');
}

// Fallback & Default SVG
fs.writeFileSync(
  path.join(vocabImgDir, 'default.svg'),
  createVocabSvg('lexiquest', 'Education', '#6366f1'),
  'utf8'
);

// Hero Illustration SVG
fs.writeFileSync(
  path.join(publicDir, 'images', 'hero-illustration.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 400" width="560" height="400">
  <defs>
    <linearGradient id="heroGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4f46e5"/>
      <stop offset="50%" stop-color="#7c3aed"/>
      <stop offset="100%" stop-color="#0ea5e9"/>
    </linearGradient>
  </defs>
  <rect width="560" height="400" rx="32" fill="url(#heroGrad)" fill-opacity="0.12"/>
  <circle cx="460" cy="80" r="65" fill="#a78bfa" fill-opacity="0.28"/>
  <circle cx="95" cy="310" r="55" fill="#38bdf8" fill-opacity="0.24"/>
  <rect x="90" y="75" width="380" height="240" rx="28" fill="white" fill-opacity="0.95"/>
  <rect x="118" y="104" width="140" height="26" rx="13" fill="#eef2ff"/>
  <text x="188" y="121" font-family="Segoe UI, Arial" font-size="13" font-weight="700" fill="#4f46e5" text-anchor="middle">XP +120 • STREAK 7</text>
  <circle cx="390" cy="145" r="46" fill="#f5f3ff"/>
  <text x="390" y="160" font-size="52" text-anchor="middle">🦉</text>
  <text x="122" y="185" font-family="Segoe UI, Arial" font-size="24" font-weight="800" fill="#1e1b4b">Master English</text>
  <text x="122" y="216" font-family="Segoe UI, Arial" font-size="15" fill="#475569">Quizzes • Voice • Treasure Map</text>
  <rect x="122" y="244" width="316" height="16" rx="8" fill="#e2e8f0"/>
  <rect x="122" y="244" width="230" height="16" rx="8" fill="url(#heroGrad)"/>
  <text x="122" y="285" font-family="Segoe UI, Arial" font-size="13" font-weight="700" fill="#7c3aed">Adaptive Level: Intermediate Pathfinder</text>
</svg>`,
  'utf8'
);

// Generate local WAV sound files (PCM 16-bit mono 22050Hz)
function writeWavTone(filename, notes) {
  const sampleRate = 22050;
  const samples = [];
  for (const { freq, durationSec, volume = 0.25 } of notes) {
    const numSamples = Math.floor(sampleRate * durationSec);
    for (let i = 0; i < numSamples; i++) {
      const t = i / sampleRate;
      const env = Math.min(1, i / 200) * Math.max(0, 1 - i / numSamples);
      const val = Math.sin(2 * Math.PI * freq * t) * volume * env;
      samples.push(Math.max(-32767, Math.min(32767, Math.floor(val * 32767))));
    }
  }
  const dataSize = samples.length * 2;
  const buffer = Buffer.alloc(44 + dataSize);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);
  for (let i = 0; i < samples.length; i++) {
    buffer.writeInt16LE(samples[i], 44 + i * 2);
  }
  fs.writeFileSync(path.join(soundsDir, filename), buffer);
}

writeWavTone('success.wav', [
  { freq: 523.25, durationSec: 0.11 },
  { freq: 659.25, durationSec: 0.11 },
  { freq: 783.99, durationSec: 0.22 },
]);
writeWavTone('coin.wav', [
  { freq: 987.77, durationSec: 0.08 },
  { freq: 1318.51, durationSec: 0.18 },
]);
writeWavTone('level-up.wav', [
  { freq: 440, durationSec: 0.1 },
  { freq: 554.37, durationSec: 0.1 },
  { freq: 659.25, durationSec: 0.1 },
  { freq: 880, durationSec: 0.28 },
]);
writeWavTone('click.wav', [{ freq: 620, durationSec: 0.04, volume: 0.15 }]);

// Local animation metadata for mascot
fs.writeFileSync(
  path.join(animDir, 'mascot-state.json'),
  JSON.stringify(
    {
      name: 'Lexi Owl Mascot',
      states: ['idle', 'celebrate', 'encourage', 'speak'],
      palette: ['#4f46e5', '#7c3aed', '#0ea5e9'],
    },
    null,
    2
  ),
  'utf8'
);

console.log(`Generated ${vocabItems.length + 1} vocab SVGs, hero SVG, 4 WAV sounds, and animation config.`);
