// Level definitions: scene name, time budget, and where each hidden
// difference sits (scene coordinates, 600x450) with its click radius.
export const LEVELS = [
  {
    id: 'harbor',
    name: 'Harbor Dawn',
    tagline: 'Easy warm-up by the water',
    seconds: 120,
    hints: 3,
    diffs: [
      { id: 'lighthouse-band', x: 92, y: 219, r: 36, label: 'the lighthouse band changed colour' },
      { id: 'sail', x: 382, y: 262, r: 40, label: 'the big sail turned teal' },
      { id: 'gull', x: 214, y: 88, r: 32, label: 'a seagull flew away' },
      { id: 'buoy', x: 478, y: 362, r: 32, label: 'the buoy swapped its paint' },
      { id: 'cottage-window', x: 178, y: 302, r: 30, label: 'a cottage window went dark' },
      { id: 'boat-flag', x: 360, y: 182, r: 30, label: 'the pennant flag vanished' },
      { id: 'starfish', x: 118, y: 398, r: 30, label: 'the dock starfish changed colour' },
    ],
  },
  {
    id: 'market',
    name: 'Night Market',
    tagline: 'Lanterns, dumplings and one smug cat',
    seconds: 140,
    hints: 3,
    diffs: [
      { id: 'lantern', x: 104, y: 128, r: 36, label: 'the big lantern turned gold' },
      { id: 'awning', x: 302, y: 232, r: 42, label: 'the middle awning was re-striped' },
      { id: 'sign', x: 492, y: 104, r: 32, label: 'the shop sign swapped moon for star' },
      { id: 'dumplings', x: 196, y: 338, r: 34, label: 'a dumpling went missing' },
      { id: 'bulb', x: 392, y: 86, r: 30, label: 'one string bulb burned out' },
      { id: 'cat-bow', x: 462, y: 352, r: 32, label: "the cat's bow changed colour" },
      { id: 'jar', x: 352, y: 322, r: 30, label: 'the pickle jar turned into jam' },
      { id: 'window', x: 66, y: 196, r: 28, label: 'an upstairs window lit up' },
    ],
  },
  {
    id: 'alpine',
    name: 'Alpine Cabin',
    tagline: 'Snow, smoke and a fox with secrets',
    seconds: 160,
    hints: 3,
    diffs: [
      { id: 'smoke', x: 392, y: 96, r: 36, label: 'an extra puff of chimney smoke' },
      { id: 'cabin-window', x: 298, y: 298, r: 32, label: 'the cabin curtains changed' },
      { id: 'snowman-hat', x: 118, y: 288, r: 32, label: "the snowman's hat changed colour" },
      { id: 'snowman-buttons', x: 118, y: 390, r: 28, label: 'the snowman lost a button' },
      { id: 'pine-star', x: 508, y: 192, r: 32, label: 'the tall pine lost its star' },
      { id: 'sled', x: 438, y: 388, r: 36, label: 'the sled was repainted blue' },
      { id: 'moon', x: 84, y: 68, r: 34, label: 'the moon slipped into a crescent' },
      { id: 'icicle', x: 226, y: 268, r: 28, label: 'one icicle grew longer' },
      { id: 'fox-tail', x: 578, y: 388, r: 30, label: "the fox's tail-tip lost its white" },
    ],
  },
  {
    id: 'reef',
    name: 'Coral Reef',
    tagline: 'Expert dive — ten tiny betrayals',
    seconds: 180,
    hints: 4,
    diffs: [
      { id: 'turtle-spot', x: 296, y: 186, r: 38, label: 'the turtle grew an extra spot' },
      { id: 'clownfish', x: 148, y: 138, r: 34, label: 'the clownfish lost a stripe' },
      { id: 'pearl', x: 472, y: 368, r: 34, label: 'the clam lost its pearl' },
      { id: 'reef-starfish', x: 92, y: 388, r: 30, label: 'the starfish turned purple' },
      { id: 'bubble', x: 524, y: 118, r: 30, label: 'an extra bubble escaped' },
      { id: 'jellyfish', x: 428, y: 106, r: 36, label: 'the jellyfish changed colour' },
      { id: 'coral-flower', x: 198, y: 348, r: 30, label: 'a coral flower bloomed' },
      { id: 'seahorse', x: 362, y: 302, r: 32, label: 'the seahorse blushed pink' },
      { id: 'school-fish', x: 238, y: 88, r: 30, label: 'one school fish turned orange' },
      { id: 'seaweed', x: 548, y: 318, r: 30, label: 'the seaweed grew a new leaf' },
    ],
  },
];

export function totalDifferences() {
  return LEVELS.reduce((sum, level) => sum + level.diffs.length, 0);
}
