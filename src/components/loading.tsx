import { View } from 'react-native';
import { Band, Screen, Skeleton, TabTitle } from '@/ui';

/** F9: shapes only, in the same places, so nothing jumps. */
export const HomeSkeleton = () => (
  <Screen look="hm" tab="Home">
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 48, marginTop: 4 }}>
      <View style={{ gap: 8 }}><Skeleton h={26} w={150} /><Skeleton h={16} w={190} r={8} /></View><Skeleton h={44} w={94} r={22} />
    </View>
    <View style={{ height: 134, marginHorizontal: -24 }}><Band /></View>
    <Skeleton h={238} w={238} r={119} style={{ alignSelf: 'center' }} />
    <Skeleton h={16} w={260} r={8} style={{ alignSelf: 'center', marginVertical: 8 }} />
    <Skeleton h={56} r={28} /><Skeleton h={112} r={26} />
  </Screen>
);
/** F10 */
export const FeedSkeleton = () => (
  <Screen tab="Community">
    <TabTitle>Community</TabTitle>
    <View style={{ flexDirection: 'row', gap: 18 }}>{[0, 1, 2, 3].map((i) => <View key={i} style={{ gap: 8 }}><Skeleton h={68} w={68} r={34} /><Skeleton h={14} w={68} r={7} /></View>)}</View>
    <Skeleton h={190} r={28} /><Skeleton h={300} r={28} />
  </Screen>
);
