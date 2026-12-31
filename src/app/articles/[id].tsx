import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { Pill } from '@/components/daily/parts';
import { article, SAVEABLE } from '@/data/content';
import { toggleNotUseful, toggleSaved } from '@/state/actions';
import { useApp } from '@/state/store';
import { Button, Fine, glass, type ImageName, Pic, Screen, showToast, T, Title, TopBar } from '@/ui';

/** C21. The food card on Home opens it with ?tip=..., so Save keeps the tip and not the article. */
export default function Article() {
  const { id, tip } = useLocalSearchParams<{ id: string; tip?: string }>();
  const a = article(id);
  const key = SAVEABLE.some((x) => x.id === tip) ? tip! : a.id;
  const saved = useApp((s) => s.saved.includes(key));
  const notUseful = useApp((s) => s.notUseful.includes(key));
  const save = () => { toggleSaved(key); showToast(saved ? 'Removed from Saved' : 'Saved. Find it in Profile.'); };
  const dislike = () => { toggleNotUseful(key); if (!notUseful) showToast('Thank you. We’ll show fewer like this.'); };
  return (
    <Screen>
      <TopBar back />
      <View style={[glass, { borderRadius: 28, marginTop: -12 }]}>
        <Pic name={a.image as ImageName} fit="cover" style={{ width: '100%', height: 220, borderRadius: 27 }} />
      </View>
      <Title apart>{a.title}</Title>
      <Fine style={{ marginTop: -22 }}>{`${a.minutes} min read`}</Fine>
      {/* TODO(content, backend): play a.audio here once the recordings exist. */}
      <Button kind="second" icon="play" onPress={() => showToast({ text: 'The audio isn’t ready yet.', icon: 'mute' })}>Listen</Button>
      <View style={{ gap: 18 }}>
        {a.body.map((b) => (
          <View key={b.text} style={{ gap: 18 }}>
            {b.heading && <T v="sectionTitle" accessibilityRole="header">{b.heading}</T>}
            <T style={{ fontSize: 17, lineHeight: 26 }}>{b.text}</T>
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Pill icon="save" done={saved} onPress={save}>{saved ? 'Saved' : 'Save'}</Pill>
        <Pill done={notUseful} onPress={dislike}>Not useful</Pill>
      </View>
      <Fine>General guidance, not medical advice. Please see a doctor if you are worried.</Fine>
    </Screen>
  );
}
