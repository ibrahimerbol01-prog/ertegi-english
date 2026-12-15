/* Navigation icons in one line style (15.12.2026, brand stage 2): stroke in
   currentColor, so a tab is coloured by its text colour (ink-2 at rest, the
   brand pomegranate when active). The illustrated icons in Icons.tsx stay for
   places that name a feature inside a screen; the navigation stays quiet.
   Decorative (aria-hidden): the label next to each icon carries the meaning. */

type P = { size?: number; muted?: boolean; className?: string };

const Line = ({ size = 24, className = "", muted, children }: P & { children: React.ReactNode }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={muted ? 1.7 : 2}
    strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true" focusable="false">
    {children}
  </svg>
);

/* Home: a yurt, its shanyraq crown on top and a door. */
export const NavHome = (p: P) => (
  <Line {...p}>
    <path d="M3.5 11.5C5.5 7 9 5 12 5s6.5 2 8.5 6.5" />
    <path d="M4.5 11.5V20h15v-8.5" />
    <path d="M10 20v-4.5a2 2 0 0 1 4 0V20" />
    <circle cx="12" cy="4.5" r="1" />
  </Line>
);

/* Tales: an open book. */
export const NavTales = (p: P) => (
  <Line {...p}>
    <path d="M12 6.5C10.3 5.2 7.6 4.6 4 5v13c3.4-.4 6 .2 8 1.5 2-1.3 4.6-1.9 8-1.5V5c-3.6-.4-6.3.2-8 1.5Z" />
    <path d="M12 6.5V19" />
  </Line>
);

/* Practice: a target. */
export const NavPractice = (p: P) => (
  <Line {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <circle cx="12" cy="12" r="4.5" />
    <circle cx="12" cy="12" r="0.8" fill="currentColor" />
  </Line>
);

/* Words: two cards. */
export const NavWords = (p: P) => (
  <Line {...p}>
    <rect x="4.5" y="7.5" width="11.5" height="13" rx="2" />
    <path d="M8.5 4.5H18a2 2 0 0 1 2 2V16" />
    <path d="M8 12h4.5M8 15.5h3" />
  </Line>
);

/* Me: a learner. */
export const NavMe = (p: P) => (
  <Line {...p}>
    <circle cx="12" cy="8.5" r="3.5" />
    <path d="M5 20c1-3.6 3.8-5.5 7-5.5s6 1.9 7 5.5" />
  </Line>
);

/* Quiz (research build): a cup. */
export const NavQuiz = (p: P) => (
  <Line {...p}>
    <path d="M8 4.5h8v5a4 4 0 0 1-8 0Z" />
    <path d="M8 6.5H5.5a2.5 2.5 0 0 0 2.6 3.4M16 6.5h2.5a2.5 2.5 0 0 1-2.6 3.4" />
    <path d="M12 13.5v3.5M9 20h6M10 17h4" />
  </Line>
);

/* Test and Classes: a board. */
export const NavBoard = (p: P) => (
  <Line {...p}>
    <rect x="3.5" y="4.5" width="17" height="11.5" rx="2" />
    <path d="M8 20l2-4M16 20l-2-4M7.5 9h6M7.5 12h4" />
  </Line>
);
