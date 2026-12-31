import * as Clipboard from 'expo-clipboard';
import { Platform, View } from 'react-native';
import { shareLink } from '@/services/community';
import { giveConsent } from '@/state/actions';
import { shadow } from '@/styles/tokens';
import { Button, Fine, follow, Icon, type IconName, Press, Row, Rows, Sheet, showToast, T, useSheet } from '@/ui';
import { askHref, postOf } from './posts';

/** E5 and E6: they open over the feed and over a single post. */
export function CommunitySheets() {
  const { name, param } = useSheet();
  const post = postOf(param('post'));
  if (!post) return null;
  if (name === 'share') return <ShareSheet title={post.title} />;
  if (name === 'comment-consent') return <CommentConsent id={post.id} />;
  return null;
}

/** Asked once, before her first comment. */
function CommentConsent({ id }: { id: string }) {
  const { leave } = useSheet();
  return (
    <Sheet title="Your comment is private" actions={<Button onPress={() => { giveConsent({ comment: true }); leave(askHref(id)); }}>I understand</Button>}>
      <Rows>
        <Row icon="lock" title="Only you and our team see it" sub="Never other users" />
        <Row icon="user" title="We see your nickname" sub="Not your number or your logs" />
        <Row icon="timer" title="We reply within 2 working days" sub="Not for emergencies" />
      </Rows>
    </Sheet>
  );
}

// TODO(client): the app store link.
const LINK = 'https://femi9.in';
function ShareSheet({ title }: { title: string }) {
  const { close } = useSheet();
  const text = encodeURIComponent(`${title}\n${LINK}`);
  const ways: [IconName, string, () => void][] = [
    ['chat', 'Messages', () => follow(`sms:${Platform.OS === 'ios' ? '&' : '?'}body=${text}`)],
    ['mail', 'Email', () => follow(`mailto:?subject=${encodeURIComponent(title)}&body=${text}`)],
    ['copy', 'Copy link', () => { Clipboard.setStringAsync(LINK).then(() => showToast('Link copied'), () => showToast({ text: 'We couldn’t copy the link.', icon: 'alert' })); }],
    ['share', 'More', () => { shareLink(title); }],
  ];
  return (
    <Sheet title="Share this post">
      <View style={{ flexDirection: 'row', gap: 18 }}>
        {ways.map(([icon, label, go]) => (
          <Press key={label} onPress={() => { close(); go(); }} style={{ width: 68, alignItems: 'center' }}>
            <View style={{ width: 60, height: 60, borderRadius: 18, backgroundColor: '#fff', boxShadow: shadow.hairline, alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}><Icon name={icon} c="violetDeep" /></View>
            <T center style={{ fontSize: 13.5, lineHeight: 18 }}>{label}</T>
          </Press>
        ))}
      </View>
      <Fine>Shares the post title and a link to get the app. Nothing about you.</Fine>
    </Sheet>
  );
}
