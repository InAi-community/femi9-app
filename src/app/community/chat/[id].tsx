import { Redirect, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Bubble, CallButton, LimitNote, UrgentBox, Who } from '@/components/community/chat';
import { PostHead } from '@/components/community/post-head';
import { postOf } from '@/components/community/posts';
import { sendComment } from '@/components/community/send';
import { LIMITS } from '@/data/limits';
import { fmtMoment, plural } from '@/lib/dates';
import { commentError, isSelfHarm, isUrgent } from '@/lib/validate';
import { community } from '@/services/community';
import { update, useApp, useToday } from '@/state/store';
import type { ChatMessage } from '@/state/types';
import { Button, Composer, ErrorLine, Fine, goUp, Screen, Sheet, showToast, TextLink, TopBar, useFrameUi, useSheet } from '@/ui';

const NONE: ChatMessage[] = [];

/** E8 to E12: her private chat with the team about one post. */
export default function Chat() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const post = postOf(id);
  const chat = useApp((s) => s.chats[id]) ?? NONE;
  const today = useToday();
  const { name, open, close } = useSheet();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  // Two replies until the team answers. The first comment itself doesn't count.
  const answered = chat.findLastIndex((m) => m.from === 'team');
  const mine = chat.slice(answered + 1).filter((m) => m.from === 'me');
  const used = useFrameUi()('sent', answered < 0 ? Math.max(0, mine.length - 1) : mine.length);
  const left = Math.max(0, LIMITS.comment.followUps - used);
  if (!post) return <Redirect href="/community" />;
  if (!chat.length && name !== 'delete') return <Redirect href={`/community/comment/${post.id}`} />;

  const error = commentError(text);
  const send = async () => {
    if (error) return;
    setBusy(true);
    if (await sendComment(post.id, text.trim())) setText('');
    setBusy(false);
  };
  const remove = async () => {
    try { await community.remove(post.id); } catch { close(); return showToast({ text: 'You’re offline. Try again soon.', icon: 'wifi' }); }
    goUp('/community');
    update((s) => ({ chats: Object.fromEntries(Object.entries(s.chats).filter(([k]) => k !== post.id)) }));
    showToast({ text: 'Comment deleted', icon: 'trash' });
  };
  const when = (at: string) => fmtMoment(at, today).replace(/^(Today|Yesterday), /, (_, d: string) => `${d.toLowerCase()} `);
  const thread = (
    <View style={{ gap: 14 }}>
      {chat.map((m, i) => (
        <View key={i} style={{ gap: 14 }}>
          {m.from !== 'me' && <Who first={i < 2}>{m.from === 'auto' ? 'Automatic reply' : `Femi9 team, ${when(m.at)}`}</Who>}
          <Bubble me={m.from === 'me'}>{m.text}</Bubble>
        </View>
      ))}
    </View>
  );
  // Until the team has answered, an urgent message puts the call button first.
  const urgent = mine.some((m) => isUrgent(m.text));
  if (urgent) {
    const harm = mine.some((m) => isSelfHarm(m.text));
    return (
      <Screen>
        <TopBar back="/community" />
        <UrgentBox title={harm ? 'You don’t have to carry this alone. Please call now, or ask someone near you to stay with you.' : 'If this is urgent, please call your doctor or visit the nearest hospital now.'} />
        <CallButton helpline={harm} />
        {thread}
      </Screen>
    );
  }
  return (
    <>
      <Screen stickToEnd={chat.length} foot={left > 0 ? (
        <View style={{ marginTop: 15 }}>
          <Composer value={text} onChange={setText} onSend={send} placeholder="Write a reply" busy={busy} disabled={!!error} />
          {error ? <ErrorLine>{error}</ErrorLine> : <Fine center style={{ marginTop: 11 }}>{`${plural(left, 'reply', 'replies')} left. We usually reply within 2 working days.`}</Fine>}
        </View>
      ) : <View style={{ marginTop: 23 }}><LimitNote title={`You’ve sent ${LIMITS.comment.followUps} replies`}>You can write again once our team answers.</LimitNote></View>}>
        <PostHead post={post} right={<TextLink onPress={() => open('delete')}>Delete</TextLink>} />
        {thread}
      </Screen>
      {name === 'delete' && (
        <Sheet firm title="Delete this comment?" sub="Our team won’t see it any more. You can’t undo this."
          actions={<><Button kind="danger" onPress={remove}>Delete</Button><Button kind="second" onPress={close}>Keep it</Button></>} />
      )}
    </>
  );
}
