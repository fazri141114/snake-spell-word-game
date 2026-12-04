// The word list: plain, common English words, grouped by length. Every target
// word comes from here, so the game never needs a dictionary or the network.
// Every word in a list really has that list's length.
export const WORDS_BY_LENGTH = {
  3: [
    'CAT', 'DOG', 'SUN', 'SEA', 'SKY', 'EGG', 'ANT', 'BEE', 'OWL', 'FOX',
    'PIG', 'COW', 'HEN', 'JAM', 'PIE', 'TEA', 'ICE', 'MUD', 'RUN', 'BAT',
    'BOX', 'KEY', 'MAP', 'CAR', 'BUS', 'TOP', 'FUN', 'WIN', 'RED', 'HAT',
  ],
  4: [
    'FISH', 'BIRD', 'FROG', 'BEAR', 'WOLF', 'LION', 'STAR', 'MOON', 'RAIN',
    'WIND', 'FIRE', 'BOOK', 'CAKE', 'MILK', 'SONG', 'GAME', 'PLAY', 'BALL',
    'KITE', 'BOAT', 'TREE', 'ROCK', 'SAND', 'GOLD', 'KING', 'FAST', 'SHIP',
    'SLOW', 'JUMP', 'SWIM', 'READ', 'COOK', 'BLUE', 'FARM', 'DOOR',
  ],
  5: [
    'APPLE', 'BREAD', 'CLOUD', 'DANCE', 'EAGLE', 'FLAME', 'GRAPE', 'HEART',
    'IGLOO', 'JELLY', 'KOALA', 'LEMON', 'MANGO', 'NIGHT', 'OCEAN', 'PIANO',
    'QUILT', 'RIVER', 'SNAKE', 'TIGER', 'UNITY', 'VIVID', 'WATER', 'YOUTH',
    'ZEBRA', 'BERRY', 'CANDY', 'DREAM', 'EARTH', 'FROST', 'GHOST', 'HONEY',
  ],
  6: [
    'BANANA', 'CASTLE', 'DRAGON', 'ENGINE', 'FLOWER', 'GARDEN', 'HAMMER',
    'ISLAND', 'JUNGLE', 'KITTEN', 'RABBIT', 'MAGNET', 'NUGGET', 'ORANGE',
    'PENCIL', 'QUIVER', 'ROCKET', 'SUNSET', 'TURTLE', 'POCKET', 'VELVET',
    'WINDOW', 'YELLOW', 'ZIPPER', 'BRIDGE', 'CIRCLE', 'DESERT', 'FOREST',
  ],
  7: [
    'BALLOON', 'PUMPKIN', 'DOLPHIN', 'LANTERN', 'FREEDOM', 'TRUMPET',
    'AIRPORT', 'JOURNEY', 'KITCHEN', 'LEOPARD', 'MORNING', 'NETWORK',
    'OCTOPUS', 'PENGUIN', 'RAINBOW', 'EMERALD', 'THUNDER', 'UNICORN',
    'VOLCANO', 'WHISPER', 'YOGHURT', 'CAPTAIN', 'BICYCLE', 'CRYSTAL',
  ],
  8: [
    'BACKPACK', 'HONEYDEW', 'PANCAKES', 'DAFFODIL', 'FIREWORK',
    'GRATEFUL', 'HOSPITAL', 'KANGAROO', 'BLIZZARD', 'MOUNTAIN',
    'NOTEBOOK', 'BLUEBIRD', 'QUESTION', 'RAINFALL', 'SUNSHINE',
    'RAINCOAT', 'SEASHELL', 'MOONBEAM', 'SNOWFALL', 'STARFISH',
  ],
};

export const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/** Pick a word of a length inside [minLen, maxLen] that is not `avoid`. */
export function pickWord(rng, minLen, maxLen, avoid) {
  const lengths = [];
  for (let len = minLen; len <= maxLen; len += 1) {
    if (WORDS_BY_LENGTH[len]) lengths.push(len);
  }
  const pool = [];
  for (const len of lengths) {
    for (const word of WORDS_BY_LENGTH[len]) {
      if (word !== avoid) pool.push(word);
    }
  }
  return pool[Math.floor(rng() * pool.length)];
}
