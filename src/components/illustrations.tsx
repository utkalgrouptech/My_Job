import { useId } from 'react';
import { type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

/**
 * MyJob's own flat illustrations (vector, transparent background, brand colours). Used on the
 * onboarding slides and the welcome screen. Scale to any size without blurring.
 */
export type IllustrationName = 'find' | 'apply' | 'track' | 'welcome' | 'submitted';

const C = {
  blue: '#0B63F6',
  blueLight: '#2E8CFF',
  blueDeep: '#0B4FE0',
  navy: '#1D3A8A',
  blob: '#EAF1FF',
  line: '#DCE5FA',
  lineSoft: '#C9D6F5',
  shadow: '#D6E2FB',
  green: '#22C55E',
  greenSoft: '#D5F5E3',
  amber: '#FBBF24',
  purple: '#7C3AED',
  pink: '#EC4899',
  white: '#FFFFFF',
};

export function Illustration({ name, style }: { name: IllustrationName; style?: StyleProp<ViewStyle> }) {
  // Gradient ids must be unique on the page (web renders several slides at once).
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const g = `grad-${id}`;
  const Art = ART[name];
  return (
    <Svg viewBox="0 0 320 260" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" style={style}>
      <Defs>
        <LinearGradient id={g} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={C.blueLight} />
          <Stop offset="1" stopColor={C.blueDeep} />
        </LinearGradient>
      </Defs>
      <Art fill={`url(#${g})`} />
    </Svg>
  );
}

/** Soft background shape + a few sparkles shared by all scenes. */
function Backdrop() {
  return (
    <G>
      <Path
        d="M160 20c58 0 114 20 130 72s-8 118-64 142-132 14-170-22S10 132 32 86 100 20 160 20z"
        fill={C.blob}
      />
      <Circle cx="48" cy="62" r="5" fill={C.amber} />
      <Circle cx="290" cy="58" r="4" fill={C.green} />
      <Circle cx="34" cy="186" r="4" fill={C.lineSoft} />
      <Path d="M282 196l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" fill={C.lineSoft} />
    </G>
  );
}

function Check({ x, y, r, color }: { x: number; y: number; r: number; color: string }) {
  const s = r / 11;
  return (
    <G>
      <Circle cx={x} cy={y} r={r} fill={color} />
      <Path
        d={`M${x - 5 * s} ${y}l${3.5 * s} ${3.5 * s} ${6.5 * s} ${-7 * s}`}
        stroke={C.white}
        strokeWidth={2.6 * s}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </G>
  );
}

/** Find jobs: job cards under a magnifying glass. */
function Find({ fill }: { fill: string }) {
  return (
    <G>
      <Backdrop />
      {/* back card, tilted */}
      <G transform="rotate(-8 160 100)">
        <Rect x="84" y="60" width="168" height="70" rx="14" fill={C.white} stroke={C.line} strokeWidth="2" />
        <Rect x="98" y="74" width="28" height="28" rx="8" fill={C.purple} />
        <Rect x="136" y="78" width="72" height="8" rx="4" fill={C.lineSoft} />
        <Rect x="136" y="94" width="48" height="7" rx="3.5" fill={C.line} />
      </G>
      {/* front card */}
      <Rect x="58" y="128" width="190" height="86" rx="16" fill={C.shadow} />
      <Rect x="52" y="120" width="190" height="86" rx="16" fill={C.white} />
      <Rect x="68" y="136" width="36" height="36" rx="10" fill={fill} />
      <Rect x="78" y="150" width="16" height="12" rx="3" fill={C.white} />
      <Rect x="82" y="146" width="8" height="5" rx="2" fill="none" stroke={C.white} strokeWidth="2" />
      <Rect x="114" y="140" width="92" height="10" rx="5" fill={C.navy} />
      <Rect x="114" y="158" width="62" height="8" rx="4" fill={C.lineSoft} />
      <Rect x="68" y="182" width="56" height="14" rx="7" fill={C.greenSoft} />
      <Rect x="130" y="182" width="46" height="14" rx="7" fill="#DCE8FF" />
      {/* magnifying glass */}
      <Path d="M252 138l28 28" stroke={C.navy} strokeWidth="16" strokeLinecap="round" />
      <Circle cx="226" cy="110" r="40" fill={C.white} fillOpacity={0.6} stroke={fill} strokeWidth="12" />
      <Path d="M206 92a26 26 0 0 1 22-11" stroke={C.white} strokeWidth="5" strokeLinecap="round" fill="none" />
    </G>
  );
}

/** Apply in one tap: a CV with a tick, flying off as a paper plane. */
function Apply({ fill }: { fill: string }) {
  return (
    <G>
      <Backdrop />
      {/* trail */}
      <Path d="M168 196C196 178 206 150 216 118" stroke="#9DB7F5" strokeWidth="3" strokeDasharray="6 8" strokeLinecap="round" fill="none" />
      {/* CV */}
      <Rect x="76" y="58" width="132" height="164" rx="16" fill={C.shadow} />
      <Rect x="70" y="50" width="132" height="164" rx="16" fill={C.white} />
      <Circle cx="102" cy="84" r="16" fill={fill} />
      <Circle cx="102" cy="79" r="6" fill={C.white} />
      <Path d="M92 94a10 8 0 0 1 20 0" fill={C.white} />
      <Rect x="126" y="74" width="58" height="9" rx="4.5" fill={C.navy} />
      <Rect x="126" y="90" width="40" height="7" rx="3.5" fill={C.lineSoft} />
      <Rect x="86" y="116" width="100" height="7" rx="3.5" fill={C.line} />
      <Rect x="86" y="132" width="86" height="7" rx="3.5" fill={C.line} />
      <Rect x="86" y="148" width="94" height="7" rx="3.5" fill={C.line} />
      <Rect x="86" y="174" width="60" height="22" rx="11" fill={fill} />
      <Check x={196} y={204} r={20} color={C.green} />
      {/* paper plane */}
      <Path d="M206 100L296 52 252 112z" fill={C.blueLight} />
      <Path d="M252 112L296 52 268 138z" fill={C.blueDeep} />
      <Path d="M252 112L296 52 244 128z" fill={C.navy} fillOpacity={0.35} />
    </G>
  );
}

/** Track applications: a status timeline card. */
function Track({ fill }: { fill: string }) {
  return (
    <G>
      <Backdrop />
      <Rect x="68" y="50" width="196" height="176" rx="18" fill={C.shadow} />
      <Rect x="62" y="42" width="196" height="176" rx="18" fill={C.white} />
      {/* header */}
      <Rect x="78" y="58" width="30" height="30" rx="9" fill={fill} />
      <Rect x="118" y="62" width="84" height="9" rx="4.5" fill={C.navy} />
      <Rect x="118" y="78" width="56" height="7" rx="3.5" fill={C.lineSoft} />
      {/* timeline */}
      <Path d="M92 116v80" stroke={C.line} strokeWidth="4" strokeLinecap="round" />
      <Check x={92} y={116} r={11} color={C.green} />
      <Rect x="112" y="110" width="70" height="8" rx="4" fill={C.lineSoft} />
      <Check x={92} y={156} r={11} color={C.blue} />
      <Rect x="112" y="150" width="54" height="8" rx="4" fill={C.lineSoft} />
      <Rect x="174" y="146" width="62" height="16" rx="8" fill="#DCE8FF" />
      <Circle cx="92" cy="196" r="11" fill={C.white} stroke={C.lineSoft} strokeWidth="3" />
      <Rect x="112" y="190" width="76" height="8" rx="4" fill={C.line} />
      {/* notification bell */}
      <Circle cx="262" cy="56" r="22" fill={C.amber} />
      <Path d="M253 62h18l-3-5v-7a6 6 0 0 0-12 0v7z" fill={C.white} />
      <Circle cx="262" cy="66" r="2.6" fill={C.white} />
      <Circle cx="276" cy="42" r="6" fill={C.pink} stroke={C.white} strokeWidth="2" />
    </G>
  );
}

/** Welcome: a briefcase with floating job cards and badges. */
function Welcome({ fill }: { fill: string }) {
  return (
    <G>
      <Backdrop />
      {/* left floating card */}
      <G transform="rotate(-10 78 92)">
        <Rect x="30" y="70" width="96" height="46" rx="12" fill={C.white} stroke={C.line} strokeWidth="2" />
        <Rect x="40" y="80" width="24" height="24" rx="7" fill={C.purple} />
        <Rect x="70" y="84" width="44" height="7" rx="3.5" fill={C.lineSoft} />
        <Rect x="70" y="96" width="30" height="6" rx="3" fill={C.line} />
      </G>
      {/* briefcase */}
      <Path d="M138 92V80a10 10 0 0 1 10-10h24a10 10 0 0 1 10 10v12" stroke={C.navy} strokeWidth="10" fill="none" />
      <Rect x="102" y="98" width="128" height="100" rx="20" fill={C.shadow} />
      <Rect x="96" y="90" width="128" height="100" rx="20" fill={fill} />
      <Rect x="96" y="126" width="128" height="10" fill={C.navy} fillOpacity={0.25} />
      <Rect x="150" y="120" width="20" height="22" rx="5" fill={C.white} />
      {/* right floating badge */}
      <Check x={258} y={112} r={22} color={C.green} />
      {/* bottom pill */}
      <Rect x="188" y="196" width="92" height="30" rx="15" fill={C.white} stroke={C.line} strokeWidth="2" />
      <Circle cx="206" cy="211" r="8" fill={C.amber} />
      <Rect x="220" y="207" width="46" height="8" rx="4" fill={C.lineSoft} />
      {/* star */}
      <Path d="M70 170l5 11 12 2-9 8 2 12-10-6-10 6 2-12-9-8 12-2z" fill={C.amber} />
    </G>
  );
}

/** Application submitted: a big tick in a ring with confetti and a small paper plane. */
function Submitted({ fill }: { fill: string }) {
  // [x, y, width, height, rotation, colour]
  const confetti: [number, number, number, number, number, string][] = [
    [62, 70, 12, 6, -30, C.purple],
    [96, 40, 10, 5, 20, C.amber],
    [222, 38, 12, 6, 35, C.pink],
    [262, 92, 10, 5, -20, C.green],
    [50, 150, 10, 5, 40, C.blueLight],
    [272, 160, 12, 6, 15, C.amber],
    [86, 208, 10, 5, -40, C.green],
    [236, 214, 10, 5, 30, C.purple],
  ];
  return (
    <G>
      <Backdrop />
      {confetti.map(([x, y, w, h, r, color], i) => (
        <Rect key={i} x={x} y={y} width={w} height={h} rx={2} fill={color} transform={`rotate(${r} ${x + w / 2} ${y + h / 2})`} />
      ))}
      <Circle cx="70" cy="110" r="4" fill={C.amber} />
      <Circle cx="252" cy="128" r="4" fill={C.pink} />
      {/* rings + tick */}
      <Circle cx="160" cy="132" r="76" fill={C.white} fillOpacity={0.7} />
      <Circle cx="160" cy="132" r="60" fill="#DCE8FF" />
      <Circle cx="160" cy="132" r="46" fill={fill} />
      <Path d="M138 133l15 15 30-32" stroke={C.white} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {/* small paper plane leaving */}
      <Path d="M226 70L270 48 250 78z" fill={C.blueLight} />
      <Path d="M250 78L270 48 258 92z" fill={C.blueDeep} />
      <Path d="M206 92C214 86 220 80 226 72" stroke="#9DB7F5" strokeWidth="2.5" strokeDasharray="4 6" strokeLinecap="round" fill="none" />
    </G>
  );
}

const ART: Record<IllustrationName, (p: { fill: string }) => React.JSX.Element> = {
  submitted: Submitted,
  find: Find,
  apply: Apply,
  track: Track,
  welcome: Welcome,
};
