import { View } from 'react-native';
import { SAVEABLE } from '@/data/content';
import { toggleSaved } from '@/state/actions';
import { useApp } from '@/state/store';
import { Button, Moment, Press, RoundButton, Rows, Screen, showToast, T, Title, TopBar } from '@/ui';

/** C23 */
export default function Saved() {
  const saved = useApp((s) => s.saved);
  const list = saved.flatMap((id) => SAVEABLE.find((x) => x.id === id) ?? []);
  if (!list.length) {
    return <Screen foot={<Button href="/articles">See articles</Button>}><TopBar back="/profile" /><Moment pic="v-stages-3" title="Nothing saved yet">Tap Save on any tip or article to keep it here.</Moment></Screen>;
  }
  const remove = (id: string) => { toggleSaved(id); showToast({ text: 'Removed from Saved', action: 'Undo', onAction: () => toggleSaved(id) }); };
  return (
    <Screen>
      <TopBar back="/profile" />
      <Title sub="Tap the ribbon to remove one.">Saved</Title>
      <Rows>
        {list.map((x) => (
          <View key={x.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            <Press scale={1} pressedStyle={{ opacity: 0.6 }} href={`/articles/${x.article}${x.id === x.article ? '' : `?tip=${x.id}`}`} style={{ flex: 1, minHeight: 44, justifyContent: 'center' }}>
              <T v="rowTitle">{x.title}</T><T c="ink2" style={{ fontSize: 15, lineHeight: 20, marginTop: 1 }}>{x.kind}</T>
            </Press>
            <RoundButton icon="save" filled c="violet" label={`Remove ${x.title} from Saved`} onPress={() => remove(x.id)} style={{ marginRight: -10 }} />
          </View>
        ))}
      </Rows>
    </Screen>
  );
}
