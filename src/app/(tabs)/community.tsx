import { useIsFocused } from 'expo-router';
import { View } from 'react-native';
import { PostCard, StoryRow } from '@/components/community/posts';
import { CommunitySheets } from '@/components/community/sheets';
import { FeedSkeleton } from '@/components/loading';
import { POSTS, TEEN_POST } from '@/data/content';
import { useFirstLoad } from '@/lib/use-first-load';
import { useOnline } from '@/lib/use-online';
import { useApp } from '@/state/store';
import { Button, Moment, Note, Row, Rows, Screen, showToast, TabTitle, useFrameUi } from '@/ui';

/** E1, and the teen page: no stories, no questions. */
export default function Community() {
  const teen = useApp((s) => s.stage === 'teen');
  const online = useOnline();
  const loading = useFirstLoad();
  const empty = useFrameUi()('empty', false);
  const here = useIsFocused();
  if (loading) return <FeedSkeleton />;
  if (!online) {
    return (
      <Screen tab="Community" foot={<Button onPress={() => showToast({ text: 'Still offline. Check your connection.', icon: 'wifi' })}>Try again</Button>}>
        <Moment pic="v-moon" title="You’re offline">Community needs a connection. Your trackers still work.</Moment>
      </Screen>
    );
  }
  const posts = empty ? [] : teen ? [TEEN_POST] : POSTS;
  if (!posts.length) return <Screen tab="Community"><Moment pic="v-stages-6" title="New posts are on the way">The Femi9 team posts here most days.</Moment></Screen>;
  const open = posts.filter((p) => p.type === 'text' || p.type === 'image');
  const more = posts.filter((p) => p.type === 'carousel' || p.type === 'video');
  return (
    <>
      <Screen tab="Community">
        <TabTitle>Community</TabTitle>
        {!teen && <StoryRow />}
        {open.map((p) => <PostCard key={p.id} post={p} />)}
        {more.length > 0 && <View><Rows>{more.map((p) => <Row key={p.id} title={p.title} sub={p.sub} href={`/community/post/${p.id}`} />)}</Rows></View>}
        {teen && <Note title="Have a question?">Ask a parent, a teacher you trust, or a doctor.</Note>}
      </Screen>
      {here && <CommunitySheets />}
    </>
  );
}
