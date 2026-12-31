import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { type ScrollViewInstance, View } from 'react-native';
import { Button, CheckRow, ErrorLine, Fine, Row, Rows, Screen, T, Title, TopBar, useFrameUi } from '@/ui';
import { stamp, update, useApp } from '@/state/store';

/** Adults: one page, three ticks. For a teen, her parent confirms instead (/teen/parent-code). */
export default function Consent() {
  const ui = useFrameUi();
  const consent = useApp((s) => s.consent);
  const [error, setError] = useState(ui('error', false));
  const page = useRef<ScrollViewInstance>(null);
  const ticksAt = useRef(0);
  const ready = consent.logs && consent.terms;
  const set = (p: Partial<typeof consent>) => { update({ consent: { ...consent, ...p } }); setError(false); };
  const toTicks = () => page.current?.scrollTo({ y: ticksAt.current - 200, animated: true });
  useEffect(() => { if (error) toTicks(); }, [error]);
  const go = () => {
    if (!ready) { setError(true); toTicks(); return; }
    // TODO(backend): record this consent (what, which version of the text, when) on the server.
    update({ consent: { ...consent, at: stamp() }, signedIn: true });
    router.push('/reminders');
  };
  const link = (text: string, href: '/legal' | '/legal?doc=terms') => <T accessibilityRole="link" style={{ textDecorationLine: 'underline' }} onPress={() => router.push(href)}>{text}</T>;
  return (
    <Screen scrollRef={page}>
      <TopBar back="/name" />
      <Title sub="How we look after what you tell us.">Before we begin</Title>
      <Rows>
        <Row icon="doc" title="What we collect" sub="Your stage, dates, symptoms and mood" />
        <Row icon="heart" title="Why we use it" sub="To show your cycle, reminders and tips" />
        <Row icon="no" title="What we never do" sub="Sell your logs or use them for ads" />
        <Row icon="lock" title="Where it is kept" sub="Stored securely in India" />
        <Row icon="sliders" title="You are in control" sub="Download, withdraw or delete any time" />
      </Rows>
      <View onLayout={(e) => { ticksAt.current = e.nativeEvent.layout.y; if (error) toTicks(); }}>
        <Rows>
          <CheckRow soft on={consent.logs} onChange={(logs) => set({ logs })} right="Needed">I agree to the use of my health logs</CheckRow>
          <CheckRow soft on={consent.terms} onChange={(terms) => set({ terms })} right="Needed">I accept the {link('Terms', '/legal?doc=terms')} and {link('Privacy Policy', '/legal')}</CheckRow>
          <CheckRow soft on={consent.offers} onChange={(offers) => set({ offers })} right="Optional">Send me offers and festival messages</CheckRow>
        </Rows>
        {error && <ErrorLine>Please tick both items marked Needed.</ErrorLine>}
      </View>
      <View><Button off={!ready} onPress={go}>I agree and continue</Button><Fine center style={{ marginTop: 14 }}>You can change your mind in Profile</Fine></View>
    </Screen>
  );
}
