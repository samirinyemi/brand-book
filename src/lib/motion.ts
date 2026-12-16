/**
 * Motion styles a brand can pick. Each is a set of easing curves and
 * durations that together give movement one character. The names and
 * curves are Brand Book's own.
 */
export interface MotionStyle {
  id: string;
  name: string;
  /** One line on how it feels. */
  feel: string;
  /** cubic-bezier control points [x1, y1, x2, y2] for each kind of movement. */
  ease: { enter: Bezier; move: Bezier; exit: Bezier };
  /** Milliseconds. */
  ms: { micro: number; ui: number; reveal: number; stagger: number };
}
export type Bezier = [number, number, number, number];

export const MOTION_STYLES: MotionStyle[] = [
  {
    id: 'gentle', name: 'Gentle', feel: 'Soft starts and long, quiet landings.',
    ease: { enter: [0.22, 1, 0.36, 1], move: [0.65, 0, 0.35, 1], exit: [0.55, 0, 1, 0.45] },
    ms: { micro: 120, ui: 280, reveal: 760, stagger: 60 },
  },
  {
    id: 'crisp', name: 'Crisp', feel: 'Quick and exact. Things arrive and stop.',
    ease: { enter: [0.16, 1, 0.3, 1], move: [0.4, 0, 0.2, 1], exit: [0.4, 0, 1, 1] },
    ms: { micro: 90, ui: 200, reveal: 480, stagger: 40 },
  },
  {
    id: 'bouncy', name: 'Bouncy', feel: 'A little overshoot, with spring in it.',
    ease: { enter: [0.34, 1.56, 0.64, 1], move: [0.68, -0.4, 0.32, 1.4], exit: [0.36, 0, 0.66, -0.56] },
    ms: { micro: 140, ui: 320, reveal: 800, stagger: 70 },
  },
  {
    id: 'measured', name: 'Measured', feel: 'Slow and even, like turning a page.',
    ease: { enter: [0.25, 0.1, 0.25, 1], move: [0.45, 0, 0.55, 1], exit: [0.5, 0, 0.75, 0] },
    ms: { micro: 160, ui: 360, reveal: 1000, stagger: 90 },
  },
];

export const motionStyle = (id?: string) => MOTION_STYLES.find((m) => m.id === id) ?? MOTION_STYLES[0];
export const bezierCss = (b: Bezier) => `cubic-bezier(${b.join(', ')})`;

/** The motion style as CSS variables, ready to paste. */
export function motionCss(m: MotionStyle) {
  return [
    ':root {',
    `  --ease-enter: ${bezierCss(m.ease.enter)};`,
    `  --ease-move: ${bezierCss(m.ease.move)};`,
    `  --ease-exit: ${bezierCss(m.ease.exit)};`,
    `  --duration-micro: ${m.ms.micro}ms;`,
    `  --duration-ui: ${m.ms.ui}ms;`,
    `  --duration-reveal: ${m.ms.reveal}ms;`,
    `  --stagger: ${m.ms.stagger}ms;`,
    '}',
  ].join('\n');
}
