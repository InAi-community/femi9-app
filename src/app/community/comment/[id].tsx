import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { TextInput, View } from 'react-native';
import { PostHead } from '@/components/community/post-head';
import { postOf } from '@/components/community/posts';
import { sendComment } from '@/components/community/send';
import { LIMITS } from '@/data/limits';
import { commentError } from '@/lib/validate';
import { useApp } from '@/state/store';
import { color, radius, shadow } from '@/styles/tokens';
import { Button, ErrorLine, Fine, font, Screen, scriptOf, showToast, useFrameUi } from '@/ui';

/** E7. Checked as she types, so nothing with a phone number or a link leaves the phone. */
export default function NewComment() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const post = postOf(id);
  const allowed = useApp((s) => s.consent.comment);
  const [text, setText] = useState(useFrameUi()('text', ''));
  const [busy, setBusy] = useState(false);
  if (!post) return <Redirect href="/community" />;
  if (!allowed) return <Redirect href={{ pathname: '/community', params: { sheet: 'comment-consent', post: post.id } }} />;
  const error = commentError(text);
  const send = async () => {
    if (error) return;
    if (!text.trim()) return showToast({ text: 'Write your question first.', icon: 'edit' });
    setBusy(true);
    if (await sendComment(post.id, text.trim())) router.replace(`/community/chat/${post.id}`);
    else setBusy(false);
  };
  return (
    <Screen foot={<><Button off={!!error || !text.trim()} busy={busy && 'Sending'} onPress={send}>Send</Button>{!error && <Fine center>We usually reply within 2 working days.</Fine>}</>}>
      <PostHead post={post} />
      <View style={{ marginTop: 2 }}>
        <TextInput multiline value={text} onChangeText={setText} accessibilityLabel="Your question" placeholder="Write your question" placeholderTextColor={color.placeholder} maxFontSizeMultiplier={1.4} textAlignVertical="top"
          style={{ height: 180, borderRadius: radius.field, padding: 18, backgroundColor: '#fff', boxShadow: error ? shadow.error : shadow.field, fontSize: 17, lineHeight: 25, color: color.ink, fontFamily: font(500, scriptOf(text)), outlineWidth: 0 }} />
        <Fine style={{ textAlign: 'right', marginTop: 12 }}>{`${text.length} of ${LIMITS.comment.max}`}</Fine>
        {error && <View style={{ marginTop: 20 }}><ErrorLine>{error}</ErrorLine></View>}
      </View>
    </Screen>
  );
}
