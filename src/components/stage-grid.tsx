import { View } from 'react-native';
import { ADULT_STAGES, STAGES } from '@/data/stages';
import type { StageId } from '@/state/types';
import { color, paint } from '@/styles/tokens';
import { buzz, Icon, type ImageName, Pic, Pop, Press, T } from '@/ui';

/** A glass bubble with a stage's picture. */
export function Lens({ image, on, size = 104 }: { image: ImageName; on?: boolean; size?: number }) {
  const pic = Math.round(size * 0.76);
  const lift = '0px 16px 28px -14px rgba(74,44,140,0.42), inset 0px -8px 18px rgba(160,130,230,0.22)';
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', backgroundImage: paint.lens, borderWidth: 1, borderColor: 'rgba(255,255,255,0.95)', boxShadow: on ? `0px 0px 0px 3px #fff, 0px 0px 0px 6px ${color.violet}, 0px 20px 34px -10px rgba(82,50,160,0.6)` : lift }}>
      <Pic name={image} style={{ width: pic, height: pic }} />
      {on && <View style={{ position: 'absolute', right: -6, top: 4, width: 30, height: 30, borderRadius: 15, borderWidth: 3, borderColor: '#fff', backgroundColor: color.violet, alignItems: 'center', justifyContent: 'center' }}><Icon name="tick" size={15} stroke={2.6} c="white" /></View>}
    </View>
  );
}
export function StageGrid({ value, onChange, current }: { value: StageId; onChange: (s: StageId) => void; current?: StageId | null }) {
  return (
    <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', rowGap: 14, marginTop: -10, marginHorizontal: -7 }}>
      {ADULT_STAGES.map((id) => {
        const s = STAGES[id];
        const on = id === value;
        return (
          <Press key={id} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => { buzz('pick'); onChange(id); }} style={{ width: '50%', paddingHorizontal: 4, alignItems: 'center' }}>
            <Pop on={on} by={1.05}><Lens image={s.image as ImageName} on={on} size={84} /></Pop>
            <T center w={600} style={{ lineHeight: 21, marginTop: 9, color: on ? '#4A2A92' : color.ink }}>{s.name}</T>
            <T center c="ink3" style={{ fontSize: 14.5, lineHeight: 19 }}>{id === current ? 'Your stage now' : s.hint}</T>
          </Press>
        );
      })}
    </View>
  );
}
