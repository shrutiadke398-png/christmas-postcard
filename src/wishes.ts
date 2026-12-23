/**
 * One wish per caught snowflake, in this order; none repeats until every one has been seen.
 * Each has one or two short paragraphs and a small picture, by name from components/Toy.tsx. Add, remove or reword freely.
 */
export interface Wish {
  art: string
  lines: string[]
}

export const WISHES: Wish[] = [
  {
    art: 'tree',
    lines: [
      'May your days be filled with little moments of happiness, unexpected surprises, warm memories and people who make life beautiful.',
      'Wishing you a Christmas filled with love, laughter and a little bit of magic!',
    ],
  },
  {
    art: 'mug',
    lines: [
      'May your home be warm, your cocoa be sweet and your heart be light this Christmas.',
      'Here’s to slow mornings, cosy evenings and nowhere else to be.',
    ],
  },
  {
    art: 'mitten',
    lines: [
      'No two snowflakes are the same, and there is nobody quite like you.',
      'May this Christmas remind you how loved you truly are.',
    ],
  },
  {
    art: 'star',
    lines: [
      'May the lights on the tree find their way into your heart, and stay there long after the snow has melted.',
      'Wishing you a bright and gentle Christmas.',
    ],
  },
  {
    art: 'gingerbread',
    lines: [
      'May you laugh until your cheeks hurt, eat one more cookie than you planned and hug everyone a little longer.',
      'That is what Christmas is for!',
    ],
  },
  {
    art: 'candle',
    lines: [
      'If this year was heavy, may Christmas be soft. If it was wonderful, may this be its sweetest page.',
      'Wishing you peace, rest and quiet joy.',
    ],
  },
  {
    art: 'robin',
    lines: [
      'May you find a surprise under the tree, a song in the air and a friend at the door.',
      'Wishing you a Christmas full of happy little moments.',
    ],
  },
  {
    art: 'globe',
    lines: [
      'Make a wish on this snowflake. It travelled a long way through the winter sky just to find you.',
      'May the wish you’re holding in your heart come true.',
    ],
  },
  {
    art: 'teddy',
    lines: [
      'May old memories keep you warm and new ones be waiting just around the corner.',
      'Wishing you a Christmas you’ll smile about for years.',
    ],
  },
  {
    art: 'bell',
    lines: [
      'May the new year bring you brave dreams, kind days and many reasons to celebrate.',
      'But first, a very cosy and very merry Christmas to you!',
    ],
  },
]
