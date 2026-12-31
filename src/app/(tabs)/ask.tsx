import { useIsFocused, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { View } from 'react-native';
import { Bubble, CallButton, LimitNote, UrgentBox } from '@/components/community/chat';
import { LIMITS } from '@/data/limits';
import { isSelfHarm } from '@/lib/validate';
import { askQuestion } from '@/services/ask';
import { giveConsent } from '@/state/actions';
import { get, today as todayNow, update, useApp, useToday } from '@/state/store';
import { color, shadow } from '@/styles/tokens';
import { Banner, Button, Composer, Fine, Press, Row, Rows, Screen, Sheet, showToast, T, TabTitle, useFrameUi, useSheet } from '@/ui';

const IDEAS = ['Why am I so tired before my period?', 'What helps with cramps at work?', 'How much water should I drink?'];
const LIMIT = LIMITS.askPerDay;

/** Counts one message more (or takes one back) for today. */
const count = (by: number) => update((s) => {
  const day = todayNow();
  return { ask: { ...s.ask, day, used: Math.max(0, (s.ask.day === day ? s.ask.used : 0) + by) } };
});

/** E13 to E19. Adults only: the guard in _layout keeps under-18s out. */
export default function Ask() {
  const ui = useFrameUi();
  const { ask, consent } = useApp();
  const today = useToday();
  const router = useRouter();
  const here = useIsFocused();
  const { name, close } = useSheet();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(ui('busy', false));
  const [failed, setFailed] = useState(ui('failed', false));
  const turn = useRef(0);
  const left = LIMIT - (ask.day === today ? ask.used : 0);

  const answer = async (question: string) => {
    const mine = ++turn.current;
    setBusy(true); setFailed(false); count(1);
    try {
      const reply = await askQuestion(question);
      if (mine === turn.current) update((s) => ({ ask: { ...s.ask, messages: [...s.ask.messages, reply] } }));
    } catch { if (mine === turn.current) { count(-1); setFailed(true); } }
    if (mine === turn.current) setBusy(false);
  };
  const send = (question: string) => {
    if (busy || !question.trim()) return;
    if (left <= 0) return;
    setText('');
    update((s) => ({ ask: { ...s.ask, messages: [...s.ask.messages, { from: 'me', text: question.trim() }] } }));
    answer(question.trim());
  };
  const again = () => { const q = [...get().ask.messages].reverse().find((m) => m.from === 'me'); if (q && !busy) answer(q.text); };
  /** Takes the question out again and puts it back in the box. */
  const stop = () => {
    turn.current++;
    setBusy(false); count(-1);
    const last = get().ask.messages.at(-1);
    if (last?.from !== 'me') return;
    setText(last.text);
    update((s) => ({ ask: { ...s.ask, messages: s.ask.messages.slice(0, -1) } }));
  };
  const clear = () => {
    turn.current++; setBusy(false); setFailed(false);
    // TODO(backend): delete them on the server too.
    update((s) => ({ ask: { ...s.ask, messages: [] } }));
    close(); showToast({ text: 'All your chats are deleted', icon: 'trash' });
  };

  return (
    <>
      <Screen tab="Ask" stickToEnd={ask.messages.length ? `${ask.messages.length}${busy}${failed}` : undefined}
        foot={left > 0 || busy
          ? <><Composer value={text} onChange={setText} onSend={() => send(text)} placeholder="Ask a question" busy={busy} onStop={stop} maxLength={500} /><Fine center style={{ marginTop: 6 }}>{`${left} of ${LIMIT} messages left today`}</Fine></>
          : <View style={{ marginBottom: 4 }}><LimitNote title="You have reached today’s limit">{`Come back tomorrow for ${LIMIT} more messages.`}</LimitNote></View>}>
        <TabTitle>Ask</TabTitle>
        <Fine style={{ marginTop: -18 }}>AI answers are general guidance, not medical advice. Please see a doctor for any health concern.</Fine>
        {!ask.messages.length ? (
          <View style={{ marginTop: 6 }}>
            <T v="sectionTitle" accessibilityRole="header" style={{ marginBottom: 14 }}>You could ask</T>
            <View style={{ gap: 12 }}>
              {IDEAS.map((q) => <Press key={q} onPress={() => send(q)} style={{ borderRadius: 24, backgroundColor: '#fff', boxShadow: shadow.hairline, paddingVertical: 14, paddingHorizontal: 20, minHeight: 54, justifyContent: 'center' }}><T style={{ fontSize: 16.5, lineHeight: 23 }}>{q}</T></Press>)}
            </View>
          </View>
        ) : (
          <View style={{ gap: 18 }}>
            {ask.messages.map((m, i) => {
              if (m.from === 'me') return <Bubble key={i} me>{m.text}</Bubble>;
              if (m.urgent) {
                const harm = isSelfHarm(ask.messages[i - 1]?.text ?? '');
                return <View key={i} style={{ gap: 18 }}><UrgentBox title={harm ? 'Please talk to someone now' : 'Please go to the hospital now'}>{m.text}</UrgentBox><CallButton helpline={harm} /></View>;
              }
              return (
                <View key={i} style={{ gap: 18 }}>
                  <Bubble wide>{m.text}</Bubble>
                  {m.seeDoctor && <Bubble wide><T w={700} style={{ lineHeight: 23 }}>See a doctor if</T><T style={{ lineHeight: 23 }}>{m.seeDoctor}</T></Bubble>}
                </View>
              );
            })}
            {busy && (
              <Bubble style={{ width: 286 }}>
                <View accessible accessibilityLiveRegion="polite" accessibilityLabel="Writing" style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                  {[color.violet, '#8E7AB8', color.violetSoft].map((c) => <View key={c} style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: c }} />)}
                  <T c="ink3" style={{ marginLeft: 6, lineHeight: 23 }}>Writing</T>
                </View>
              </Bubble>
            )}
            {failed && <Banner warn icon="alert" action="Try again" onAction={again}>{`No answer this time. This one won’t count towards your ${LIMIT}.`}</Banner>}
          </View>
        )}
      </Screen>
      {here && !consent.ask && (
        <Sheet firm title="About AI chat" onClose={() => router.navigate('/home')} actions={<Button onPress={() => giveConsent({ ask: true })}>I understand</Button>}>
          <Rows>
            <Row icon="chat" title="It answers general questions" sub="In English, Tamil or Hindi" />
            <Row icon="no" title="It never diagnoses" sub="And never gives medicine doses" />
            <Row icon="user" title="It knows your stage" sub="Not your name or number" />
            <Row icon="lock" title="Chats stay in India" sub="You can delete them any time" />
          </Rows>
        </Sheet>
      )}
      {here && consent.ask && name === 'delete-chats' && (
        <Sheet firm title="Delete all your chats?" sub="This clears every question and answer. You can’t undo it."
          actions={<><Button kind="danger" onPress={clear}>Delete all</Button><Button kind="second" onPress={close}>Keep them</Button></>} />
      )}
    </>
  );
}
