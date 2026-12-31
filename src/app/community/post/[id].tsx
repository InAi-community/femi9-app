import { Redirect, useLocalSearchParams } from 'expo-router';
import { PostCard, postOf } from '@/components/community/posts';
import { CommunitySheets } from '@/components/community/sheets';
import { useApp } from '@/state/store';
import { Screen, TopBar } from '@/ui';

/** E3 and E4 */
export default function PostPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const teen = useApp((s) => s.stage === 'teen');
  const post = postOf(id);
  // Under 18s only get the posts picked for them.
  if (!post || (teen && !post.id.startsWith('teen-'))) return <Redirect href="/community" />;
  return <><Screen tab="Community"><TopBar back="/community" /><PostCard post={post} /></Screen><CommunitySheets /></>;
}
