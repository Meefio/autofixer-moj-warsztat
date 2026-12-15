import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

import { colors } from '../theme';

function Illustration({ id }: { id: string }) {
  switch (id) {
    case 'link':
      return (
        <G rotation={-45} origin="32, 32">
          <Path d="M17 29h30v6H17zM17 15v11m-2-9h-5m44 21v11m-5-2h5" />
          <Circle cx={11} cy={32} r={7} fill={colors.white} />
          <Circle cx={53} cy={32} r={7} fill={colors.white} />
          <Path d="M11 25V15m42 24v10M11 30v4m42-4v4" stroke={colors.orange} />
        </G>
      );
    case 'wipers':
      return (
        <G rotation={-35} origin="32, 32">
          {[0, 17].map((y) => (
            <G key={y} y={y}>
              <Path d="M6 26q26-8 52 0M9 29q23-7 46 0" />
              <Rect x={26} y={18} width={12} height={5} rx={2} fill={colors.white} stroke={colors.orange} />
            </G>
          ))}
        </G>
      );
    case 'cabin':
      return (
        <G rotation={-15} origin="32, 32">
          <Rect x={9} y={14} width={46} height={36} rx={3} />
          <Path d="M16 20v24m6-24v24m6-24v24m8-24v24m6-24v24m6-24v24" stroke={colors.orange} />
        </G>
      );
    case 'pads':
      return (
        <>
          <Circle cx={30} cy={32} r={23} />
          <Circle cx={30} cy={32} r={10} />
          <Circle cx={30} cy={32} r={3} />
          <Path d="M48 13q18 19 0 38l-9-9q9-10 0-20z" fill={colors.white} stroke={colors.orange} />
          <Path d="M16 24l4-4m-4 20 4 4m9-28h3m-3 32h3" />
        </>
      );
    default:
      return (
        <G rotation={20} origin="32, 32">
          <Path d="M15 17h34v31a7 7 0 0 1-7 7H22a7 7 0 0 1-7-7zM20 17v-6h24v6M26 11V7h12v4" />
          <Path d="M22 27v18m7-18v18m6-18v18m7-18v18" stroke={colors.orange} />
        </G>
      );
  }
}

export default function PartIcon({ id }: { id: string }) {
  return (
    <Svg width={56} height={56} viewBox="0 0 64 64" accessible={false}>
      <G stroke={colors.navy} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Illustration id={id} />
      </G>
    </Svg>
  );
}
