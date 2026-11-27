import { PandaMood } from '../types/tracker';

export const MOTIVATIONAL_QUIPS: Record<PandaMood, string[]> = {
  idle: [
    'One problem beats zero.',
    'Keep the streak warm.',
    'Shades on, syntax sharp.',
    'Code steady, stay chill.',
  ],
  focusing: [
    'Locked in. Solve cleanly.',
    'Read twice, code once.',
    'Steady logic wins.',
  ],
  excited: [
    'First solve down! Rolling.',
    'Great start! Keep going.',
    'Momentum unlocked!',
  ],
  celebrating: [
    'Goal crushed! Smooth work.',
    'Streak locked. Cool panda!',
    'All green tests today!',
  ],
  happy: [
    'Streak safe. Feeling good!',
    'Happy panda, clean code.',
    'Today’s goal complete!',
  ],
  anxious: [
    'Clock is ticking! Solve one.',
    'Don’t let the streak slip!',
    'Quick Skillrack round?',
  ],
  sad: [
    'Missed yesterday. Restart now!',
    'One solve brings me back.',
    'Shake it off—new streak!',
  ],
  sitting: [
    'Chilling on break mode.',
    'Sitting pretty, recharging.',
    'Rest easy, coder.',
  ],
  sleepy: [
    'Done for today. Rest easy.',
    'Night mode, brain recharging.',
    'See you tomorrow!',
  ],
  wiggling: [
    'Tap received! Ready?',
    'Cool shades, sharp logic.',
    'Skillrack awaits you!',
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
