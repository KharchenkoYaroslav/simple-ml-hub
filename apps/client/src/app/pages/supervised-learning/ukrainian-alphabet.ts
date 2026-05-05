import { type MemoryRecord } from './components/patterns-panel';

const stringToPattern = (s: string): number[] => {
  const lines = s.split('\n').filter((line, index, array) => {
    if (index === 0 || index === array.length - 1) {
      return line.trim().length > 0;
    }
    return true;
  });

  const pattern: number[] = [];
  for (let i = 0; i < 10; i++) {
    const rawLine = lines[i] || '';
    const trimmedLine = rawLine.trim();
    if (trimmedLine.length === 0) {
      for (let j = 0; j < 10; j++) pattern.push(-1);
      continue;
    }
    const cleanLine = rawLine.trim();
    for (let j = 0; j < 10; j++) {
      pattern.push(cleanLine[j] === 'X' ? 1 : -1);
    }
  }
  return pattern;
};

export const UKRAINIAN_ALPHABET: MemoryRecord[] = [
  {
    label: 'А',
    pattern: stringToPattern(`
    ....XX....
    ...XXXX...
    ..XX..XX..
    ..XX..XX..
    ..XXXXXX..
    ..XX..XX..
    ..XX..XX..
    ..XX..XX..
    .XX....XX.
    ..........
  `),
  },
  {
    label: 'Б',
    pattern: stringToPattern(`
    .XXXXXXX..
    .XX.......
    .XX.......
    .XXXXXX...
    .XX...XX..
    .XX....XX.
    .XX....XX.
    .XX...XX..
    .XXXXXXX..
    ..........
  `),
  },
  {
    label: 'В',
    pattern: stringToPattern(`
    .XXXXXX...
    .XX...XX..
    .XX...XX..
    .XXXXXX...
    .XX...XX..
    .XX...XX..
    .XX...XX..
    .XX...XX..
    .XXXXXX...
    ..........
  `),
  },
  {
    label: 'Г',
    pattern: stringToPattern(`
    .XXXXXXXX.
    .XX.......
    .XX.......
    .XX.......
    .XX.......
    .XX.......
    .XX.......
    .XX.......
    .XX.......
    ..........
  `),
  },
  {
    label: 'Ґ',
    pattern: stringToPattern(`
    ........X.
    .XXXXXXXX.
    .XX.......
    .XX.......
    .XX.......
    .XX.......
    .XX.......
    .XX.......
    .XX.......
    ..........
  `),
  },
  {
    label: 'Д',
    pattern: stringToPattern(`
    ...XXXX...
    ..XX..XX..
    ..XX..XX..
    ..XX..XX..
    ..XX..XX..
    ..XX..XX..
    .XXXXXXXX.
    .XX....XX.
    .XX....XX.
    ..........
  `),
  },
  {
    label: 'Е',
    pattern: stringToPattern(`
    .XXXXXXXX.
    .XX.......
    .XX.......
    .XX.......
    .XXXXXX...
    .XX.......
    .XX.......
    .XX.......
    .XXXXXXXX.
    ..........
  `),
  },
  {
    label: 'Є',
    pattern: stringToPattern(`
    ...XXXXX..
    ..XX...XX.
    .XX.......
    .XX.......
    .XXXXXXXX.
    .XX.......
    .XX.......
    ..XX...XX.
    ...XXXXX..
    ..........
  `),
  },
  {
    label: 'Ж',
    pattern: stringToPattern(`
    XX..XX..XX
    XX..XX..XX
    XX..XX..XX
    .XX.XX.XX.
    ..XXXXXX..
    .XX.XX.XX.
    XX..XX..XX
    XX..XX..XX
    XX..XX..XX
    ..........
  `),
  },
  {
    label: 'З',
    pattern: stringToPattern(`
    ..XXXXXX..
    .XX....XX.
    .......XX.
    .....XXX..
    ....XXXX..
    .......XX.
    .......XX.
    .XX....XX.
    ..XXXXXX..
    ..........
  `),
  },
  {
    label: 'И',
    pattern: stringToPattern(`
    .XX....XX.
    .XX....XX.
    .XX....XX.
    .XX...XXX.
    .XX..XX.X.
    .XX.XX..X.
    .XXXX...X.
    .XX.....X.
    .XX.....X.
    ..........
  `),
  },
  {
    label: 'І',
    pattern: stringToPattern(`
    ....XX....
    ....XX....
    ....XX....
    ....XX....
    ....XX....
    ....XX....
    ....XX....
    ....XX....
    ....XX....
    ..........
  `),
  },
  {
    label: 'Ї',
    pattern: stringToPattern(`
    ...X..X...
    ..........
    ....XX....
    ....XX....
    ....XX....
    ....XX....
    ....XX....
    ....XX....
    ....XX....
    ..........
  `),
  },
  {
    label: 'Й',
    pattern: stringToPattern(`
    ..XXXXXX..
    ..........
    .XX....XX.
    .XX....XX.
    .XX...XXX.
    .XX..XX.X.
    .XX.XX..X.
    .XXXX...X.
    .XX.....X.
    ..........
  `),
  },
  {
    label: 'К',
    pattern: stringToPattern(`
    .XX....XX.
    .XX...XX..
    .XX..XX...
    .XX.XX....
    .XXXX.....
    .XX.XX....
    .XX..XX...
    .XX...XX..
    .XX....XX.
    ..........
  `),
  },
  {
    label: 'Л',
    pattern: stringToPattern(`
    .....XXXX.
    ....XX..X.
    ...XX...X.
    ..XX....X.
    .XX.....X.
    .XX.....X.
    .XX.....X.
    .XX.....X.
    .XX.....X.
    ..........
  `),
  },
  {
    label: 'М',
    pattern: stringToPattern(`
    .XX....XX.
    .XXX..XXX.
    .XXXX.XXX.
    .XX.XX.XX.
    .XX.XX.XX.
    .XX....XX.
    .XX....XX.
    .XX....XX.
    .XX....XX.
    ..........
  `),
  },
  {
    label: 'Н',
    pattern: stringToPattern(`
    .XX....XX.
    .XX....XX.
    .XX....XX.
    .XX....XX.
    .XXXXXXXX.
    .XX....XX.
    .XX....XX.
    .XX....XX.
    .XX....XX.
    ..........
  `),
  },
  {
    label: 'О',
    pattern: stringToPattern(`
    ...XXXX...
    ..XX..XX..
    .XX....XX.
    .XX....XX.
    .XX....XX.
    .XX....XX.
    .XX....XX.
    ..XX..XX..
    ...XXXX...
    ..........
  `),
  },
  {
    label: 'П',
    pattern: stringToPattern(`
    .XXXXXXXX.
    .XX....XX.
    .XX....XX.
    .XX....XX.
    .XX....XX.
    .XX....XX.
    .XX....XX.
    .XX....XX.
    .XX....XX.
    ..........
  `),
  },
  {
    label: 'Р',
    pattern: stringToPattern(`
    .XXXXXXX..
    .XX....XX.
    .XX....XX.
    .XX....XX.
    .XXXXXXX..
    .XX.......
    .XX.......
    .XX.......
    .XX.......
    ..........
  `),
  },
  {
    label: 'С',
    pattern: stringToPattern(`
    ...XXXXX..
    ..XX...XX.
    .XX.......
    .XX.......
    .XX.......
    .XX.......
    .XX.......
    ..XX...XX.
    ...XXXXX..
    ..........
  `),
  },
  {
    label: 'Т',
    pattern: stringToPattern(`
    .XXXXXXXX.
    ....XX....
    ....XX....
    ....XX....
    ....XX....
    ....XX....
    ....XX....
    ....XX....
    ....XX....
    ..........
  `),
  },
  {
    label: 'У',
    pattern: stringToPattern(`
    .XX....XX.
    .XX....XX.
    .XX....XX.
    ..XX..XX..
    ...XXXX...
    .....XX...
    ....XX....
    ..XXX.....
    .XX.......
    ..........
  `),
  },
  {
    label: 'Ф',
    pattern: stringToPattern(`
    ....XX....
    ..XXXXXX..
    .XX.XX.XX.
    .XX.XX.XX.
    .XX.XX.XX.
    ..XXXXXX..
    ....XX....
    ....XX....
    ....XX....
    ..........
  `),
  },
  {
    label: 'Х',
    pattern: stringToPattern(`
    .XX....XX.
    ..XX..XX..
    ...XXXX...
    ....XX....
    ....XX....
    ...XXXX...
    ..XX..XX..
    .XX....XX.
    .XX....XX.
    ..........
  `),
  },
  {
    label: 'Ц',
    pattern: stringToPattern(`
    .XX....XX.
    .XX....XX.
    .XX....XX.
    .XX....XX.
    .XX....XX.
    .XX....XX.
    .XXXXXXXX.
    .......XX.
    .......XX.
    ..........
  `),
  },
  {
    label: 'Ч',
    pattern: stringToPattern(`
    .XX....XX.
    .XX....XX.
    .XX....XX.
    .XX....XX.
    .XXXXXXXX.
    .......XX.
    .......XX.
    .......XX.
    .......XX.
    ..........
  `),
  },
  {
    label: 'Ш',
    pattern: stringToPattern(`
    XX..XX..XX
    XX..XX..XX
    XX..XX..XX
    XX..XX..XX
    XX..XX..XX
    XX..XX..XX
    XX..XX..XX
    XX..XX..XX
    XXXXXXXXXX
    ..........
  `),
  },
  {
    label: 'Щ',
    pattern: stringToPattern(`
    XX..XX..XX
    XX..XX..XX
    XX..XX..XX
    XX..XX..XX
    XX..XX..XX
    XX..XX..XX
    XX..XX..XX
    XXXXXXXXXX
    ........XX
    ........XX
  `),
  },
  {
    label: 'Ь',
    pattern: stringToPattern(`
    .XX.......
    .XX.......
    .XX.......
    .XX.......
    .XXXXXX...
    .XX...XX..
    .XX...XX..
    .XX...XX..
    .XXXXXX...
    ..........
  `),
  },
  {
    label: 'Ю',
    pattern: stringToPattern(`
    ..........
    .XX..XXXX.
    .XX.XX..XX
    .XX.XX..XX
    .XXXXX..XX
    .XX.XX..XX
    .XX.XX..XX
    .XX..XXXX.
    ..........
    ..........
  `),
  },
  {
    label: 'Я',
    pattern: stringToPattern(`
    ...XXXXXXX
    ..XX....XX
    .XX.....XX
    .XX.....XX
    ..XXXXXXXX
    .....XX.XX
    ....XX..XX
    ...XX...XX
    ..XX....XX
    ..........
  `),
  },
];
