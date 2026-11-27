import { PandaMood } from '../types/tracker';

export const MOTIVATIONAL_QUIPS: Record<PandaMood, string[]> = {
  idle: [
    'One problem beats zero.',
    'Keep the streak warm.',
    'Small loops build big skills.',
    'Shades on, syntax sharp.',
    'Two challenges, pure momentum.',
    'Code steady, stay chill.',
  ],
  focusing: [
    'Locked in. Solve one cleanly.',
    'Read twice, code once.',
    'Edge cases fear cool pandas.',
    'Steady logic wins the test.',
  ],
  excited: [
    'First solve down! Rolling now.',
    'Great start! Keep the rhythm.',
    'Momentum unlocked. Next up!',
    'One on the board! Smooth.',
  ],
  celebrating: [
    'Daily goal crushed! Smooth work.',
    'Streak locked. Cool panda approved.',
    'Clean pass! Bamboo break earned.',
    'Consistency looks good on you.',
    'All green tests, zero stress.',
  ],
  sleepy: [
    'Done for today. Rest easy.',
    'Streak safe. See you tomorrow.',
    'Night mode on, brain recharging.',
  ],
  wiggling: [
    'Tap accepted. Ready to code?',
    'Cool shades, sharper logic.',
    'Skillrack awaits, coding champ.',
    'Stay calm and debug on.',
  ],
};

export function pickQuip(mood: PandaMood, currentIndex?: number): { text: string; index: number } {
  const list = MOTIVATIONAL_QUIPS[mood];
  if (typeof currentIndex === 'number') {
    const next = (currentIndex + 1) % list.length;
    return { text: list[next], index: next };
  }
  const idx = Math.floor(Math.random() * list.length);
  return { text: list[idx], index: idx };
}
