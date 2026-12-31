import { router } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { create } from 'zustand';
import { type Post, POSTS, STORIES, TEEN_POST } from '@/data/content';
import { fmtCount } from '@/lib/dates';
import { community } from '@/services/community';
import { toggleLiked } from '@/state/actions';
import { get, useApp } from '@/state/store';
import { color } from '@/styles/tokens';
import { buzz, Fine, glass, Icon, type IconName, type ImageName, Pic, Pop, Press, showToast, T, useFrameUi, useSheet } from '@/ui';

export const allPosts = [...POSTS, TEEN_POST];
export const postOf = (id?: string) => allPosts.find((p) => p.id === id);

/** Stories she has opened since the app started. TODO(backend): keep this with her account. */
export const useSeen = create<{ seen: string[] }>(() => ({ seen: STORIES.filter((s) => s.seen).map((s) => s.id) }));
export const markSeen = (id: string) => useSeen.setState((s) => (s.seen.includes(id) ? s : { seen: [...s.seen, id] }));

/** Opens her private chat about a post, or a new comment. */
export const askHref = (id: string) => `/community/${get().chats[id]?.length ? 'chat' : 'comment'}/${id}`;

const Act = ({ icon, label, on, onPress, end, hint }: { icon: IconName; label: string; on?: boolean; onPress: () => void; end?: boolean; hint: string }) => (
  <Press scale={1} pressedStyle={{ opacity: 0.6 }} accessibilityLabel={hint} accessibilityState={{ selected: !!on }} onPress={onPress} style={[{ flexDirection: 'row', alignItems: 'center', gap: 7, minHeight: 44, minWidth: 52 }, end && { marginLeft: 'auto' }]}>
    <Pop on={on} by={1.25}><Icon name={icon} c={on ? 'violet' : 'ink3'} fill={on ? color.violet : 'none'} /></Pop><T c="ink3" style={{ fontSize: 15, lineHeight: 21 }}>{label}</T>
  </Press>
);
/** Like, Ask us, Share. Under 18s have no Ask us. */
export function PostActions({ post }: { post: Post }) {
  const liked = useApp((s) => s.liked.includes(post.id));
  const teen = useApp((s) => s.stage === 'teen');
  const { open } = useSheet();
  const like = () => { buzz('pick'); toggleLiked(post.id); community.like(post.id, !liked).catch(() => { toggleLiked(post.id); showToast({ text: 'You’re offline. Try again soon.', icon: 'wifi' }); }); };
  const ask = () => (get().consent.comment ? router.push(askHref(post.id) as never) : open('comment-consent', { post: post.id }));
  return (
    <View style={{ flexDirection: 'row', gap: 22, marginTop: 18 }}>
      <Act icon="heart" on={liked} label={`Like (${fmtCount(post.likes + (liked ? 1 : 0))})`} hint={liked ? 'Liked. Tap to take it back' : 'Like'} onPress={like} />
      {!teen && <Act icon="chat" label={`Ask us (${fmtCount(post.comments)})`} hint="Ask us, in private" onPress={ask} />}
      <Act end icon="share" label="Share" hint="Share this post" onPress={() => open('share', { post: post.id })} />
    </View>
  );
}

const PostTitle = ({ children }: { children: string }) => <T w={600} accessibilityRole="header" style={{ fontSize: 18, lineHeight: 24 }}>{children}</T>;
const Body = ({ children }: { children: ReactNode }) => <View style={{ paddingTop: 20, paddingHorizontal: 22, paddingBottom: 22 }}>{children}</View>;
const top = { borderTopLeftRadius: 27, borderTopRightRadius: 27, overflow: 'hidden' } as const;

/** One post on its card: words, a picture, pictures to swipe, or a video. */
export function PostCard({ post }: { post: Post }) {
  if (post.type === 'text') {
    return (
      <View style={[glass, { borderRadius: 28, padding: 22 }]}>
        {post.pinned && <Fine style={{ marginBottom: 8 }}>Pinned by the Femi9 team</Fine>}
        <T w={700} style={{ fontSize: 21, lineHeight: 28 }}>{post.title}</T>
        <PostActions post={post} />
      </View>
    );
  }
  return (
    <View style={[glass, { borderRadius: 28 }]}>
      {post.type === 'carousel' ? <Slides post={post} /> : (
        <>
          <View style={top}>
            <Pic name={post.image as ImageName} fit="cover" style={{ width: '100%', height: post.type === 'video' ? 420 : 200 }} />
            {post.type === 'video' && <Play post={post} />}
          </View>
          <Body>
            <PostTitle>{post.title}</PostTitle>
            {post.text && <T style={{ marginTop: 8, lineHeight: 23 }}>{post.text}</T>}
            {post.reviewed && <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10 }}><Icon name="tick" small c="afterPeriod" /><T w={600} style={{ fontSize: 14, lineHeight: 20, color: '#1C6448' }}>Reviewed by a doctor</T></View>}
            <PostActions post={post} />
          </Body>
        </>
      )}
    </View>
  );
}
/** TODO(backend): play the real video here. There is no file yet, so the button says so. */
const Play = ({ post }: { post: Post }) => (
  <>
    <Press accessibilityLabel="Play the video" onPress={() => showToast({ text: 'This video isn’t ready yet.', icon: 'play' })} style={{ position: 'absolute', left: '50%', top: '50%', width: 68, height: 68, marginLeft: -34, marginTop: -34, borderRadius: 34, backgroundColor: 'rgba(255,255,255,0.92)', alignItems: 'center', justifyContent: 'center' }}><Icon name="play" c="violetDeep" /></Press>
    <View style={{ position: 'absolute', right: 14, bottom: 14, backgroundColor: 'rgba(43,23,75,0.75)', borderRadius: 12, paddingVertical: 3, paddingHorizontal: 10 }}><T c="white" style={{ fontSize: 14, lineHeight: 20 }}>{`0:${String(post.seconds ?? 0).padStart(2, '0')}`}</T></View>
  </>
);
function Slides({ post }: { post: Post }) {
  const slides = post.slides ?? [];
  const first = useFrameUi()('slide', 0);
  const [at, setAt] = useState(first);
  const [width, setWidth] = useState(0);
  return (
    <>
      <View style={[top, { height: 300, backgroundColor: color.fertile }]} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        {width > 0 && (
          <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} accessibilityLabel={`${slides.length} pictures, swipe to see them`} scrollEventThrottle={32}
            contentOffset={{ x: first * width, y: 0 }} ref={(r) => { if (first && r && at === first) r.scrollTo({ x: first * width, animated: false }); }}
            onScroll={(e) => { const n = Math.round(e.nativeEvent.contentOffset.x / width); if (n !== at && n >= 0 && n < slides.length) setAt(n); }}>
            {slides.map((s, i) => <View key={i} style={{ width, height: 300, padding: s.image === 'papaya' ? 30 : 0 }}><Pic name={s.image as ImageName} fit={s.image === 'papaya' ? 'contain' : 'cover'} style={{ width: '100%', height: '100%' }} /></View>)}
          </ScrollView>
        )}
      </View>
      <Body>
        <View importantForAccessibility="no-hide-descendants" style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: -4, marginBottom: 14 }}>
          {slides.map((_, i) => <View key={i} style={{ width: i === at ? 22 : 8, height: 8, borderRadius: 4, backgroundColor: i === at ? color.violet : color.violetSoft }} />)}
        </View>
        <PostTitle>{post.title}</PostTitle>
        <T accessibilityLiveRegion="polite" style={{ marginTop: 8, lineHeight: 23 }}>{`${at + 1} of ${slides.length}: ${slides[at]?.text}`}</T>
        <PostActions post={post} />
      </Body>
    </>
  );
}

/** Round pictures at the top. A ring in full violet means she hasn't opened it yet. */
export function StoryRow() {
  const seen = useSeen((s) => s.seen);
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -24, flexGrow: 0 }} contentContainerStyle={{ gap: 18, paddingHorizontal: 24, paddingTop: 4, paddingBottom: 4 }}>
      {STORIES.map((s) => {
        const old = seen.includes(s.id);
        return (
          <Press key={s.id} href={`/community/story/${s.id}`} accessibilityLabel={`${s.label} story${old ? ', seen' : ', new'}`} style={{ width: 72, alignItems: 'center' }}>
            <View style={{ width: 68, height: 68, borderRadius: 34, marginBottom: 8, alignItems: 'center', justifyContent: 'center', backgroundImage: `radial-gradient(circle at 32% 22%, #fff, ${color.tint} 75%)`, boxShadow: `0px 0px 0px 2.5px #F4EDFD, 0px 0px 0px ${old ? '4px #B9A8DC' : `5px ${color.violet}`}` }}>
              <Pic name={s.image as ImageName} style={{ width: 46, height: 46 }} />
            </View>
            <T style={{ fontSize: 13.5, lineHeight: 18 }}>{s.label}</T>
          </Press>
        );
      })}
    </ScrollView>
  );
}
