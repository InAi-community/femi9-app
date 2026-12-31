import { Redirect, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { markSeen, useSeen } from '@/components/community/posts';
import { STORIES } from '@/data/content';
import { useApp } from '@/state/store';
import { Button, goUp, Moment, Pic, Press, RoundButton, Screen, showToast, T, useRoom } from '@/ui';

const SECONDS = 8;
const shut = () => goUp('/community');

/** E2. New stories play one after another, starting with the one she tapped. Tap the right side for the next one. */
export default function Story() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const teen = useApp((s) => s.stage === 'teen');
  const [list] = useState(() => {
    const seen = useSeen.getState().seen;
    const first = STORIES.findIndex((s) => s.id === id);
    if (first < 0) return [];
    return [...STORIES.slice(first), ...STORIES.slice(0, first)].filter((s) => seen.includes(s.id) === seen.includes(id));
  });
  const [at, setAt] = useState(0);
  const story = list[at];
  const last = at + 1 >= list.length;
  useEffect(() => {
    if (!story) return;
    if (!useApp.getState().demo) markSeen(story.id);
    if (process.env.EXPO_PUBLIC_STILL) return;
    const t = setTimeout(() => (last ? shut() : setAt(at + 1)), SECONDS * 1000);
    return () => clearTimeout(t);
  }, [story, last, at]);

  if (teen) return <Redirect href="/community" />;
  if (!story) {
    return <Screen foot={<Button onPress={shut}>Back to Community</Button>}><Moment pic="v-orb" title="This story has ended">Stories stay up for 24 hours.</Moment></Screen>;
  }
  return (
    <Screen look="st" under={<>
      {/* TODO(backend): each story brings its own full-height picture or video. */}
      <Pic name="v-welcome" fit="cover" style={[StyleSheet.absoluteFill, { width: '100%', height: '100%' }]} />
      <View style={[StyleSheet.absoluteFill, { backgroundImage: 'linear-gradient(180deg, rgba(43,23,75,0.38), rgba(43,23,75,0) 26%, rgba(43,23,75,0) 45%, rgba(43,23,75,0.78) 82%)' }]} />
    </>} over={
      <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
        <View style={[StyleSheet.absoluteFill, { flexDirection: 'row' }]}>
          <Press scale={1} accessibilityLabel="Story before" onPress={() => setAt(Math.max(0, at - 1))} style={{ flex: 1 }} />
          <Press scale={1} accessibilityLabel="Next story" onPress={() => (last ? shut() : setAt(at + 1))} style={{ flex: 2 }} />
        </View>
        <Bars count={list.length} at={at} />
        <View pointerEvents="box-none" style={{ position: 'absolute', left: 24, right: 24, bottom: 58 }}>
          <T c="white" w={500} accessibilityRole="header" style={{ fontSize: 36, lineHeight: 42, letterSpacing: -0.72 }}>{story.title}</T>
          <T c="white" style={{ fontSize: 17, lineHeight: 25, marginTop: 14, marginBottom: 30 }}>{story.text}</T>
          <Button kind="second" href={`/articles/${story.article}`}>Read more</Button>
        </View>
      </View>
    } />
  );
}
function Bars({ count, at }: { count: number; at: number }) {
  const { top } = useRoom();
  return (
  <View style={{ position: 'absolute', left: 24, right: 24, top: top + 9 }} pointerEvents="box-none">
    <View accessible accessibilityLabel={`Story ${at + 1} of ${count}`} style={{ flexDirection: 'row', gap: 6 }}>{Array.from({ length: count }, (_, i) => <View key={i} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i <= at ? '#fff' : 'rgba(255,255,255,0.45)' }} />)}</View>
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48, marginTop: 12 }}>
      <T w={700} c="white">Femi9 team, 3 h</T>
      <View style={{ flexDirection: 'row', marginRight: -10 }}>
        <RoundButton icon="mute" c="white" label="Sound" onPress={() => showToast({ text: 'This story has no sound.', icon: 'mute' })} />
        <RoundButton icon="x" c="white" label="Close" onPress={shut} />
      </View>
    </View>
  </View>
  );
}
