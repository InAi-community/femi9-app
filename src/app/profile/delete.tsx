import { closeAccount } from '@/components/profile/close-account';
import { MONTHS, parts, plural } from '@/lib/dates';
import { hasLog, useCycle } from '@/state/selectors';
import { useApp } from '@/state/store';
import { Button, Row, Rows, Screen, Sheet, Title, TopBar, useSheet } from '@/ui';

/** E32 and E33: two steps, and the second one says it plainly. */
export default function DeleteAccount() {
  const { logs, periods } = useApp();
  const c = useCycle();
  const { name, open, close } = useSheet();
  const days = Object.keys(logs).filter((d) => hasLog(logs[d]));
  const first = [...days, ...periods.map((p) => p.start)].sort()[0];
  const what = [c.cycles.length && plural(c.cycles.length, 'cycle'), plural(days.length, 'log')].filter(Boolean).join(' and ');
  return (
    <>
      <Screen look="calm" foot={<><Button kind="second" href="/profile/download">Download first</Button><Button kind="danger" onPress={() => open('confirm')}>Continue</Button></>}>
        <TopBar back="/profile/privacy" />
        <Title sub="This removes all your logs, chats and settings, for good.">Delete your account?</Title>
        <Rows>
          <Row icon="cal" title={what} sub={first && `Since ${MONTHS[parts(first).m - 1]} ${parts(first).y}`} />
          <Row icon="chat" title="Your chats and comments" />
        </Rows>
      </Screen>
      {name === 'confirm' && (
        <Sheet firm title="Delete permanently?" sub="All your logs and chats will be gone for good. You can’t undo this."
          actions={<><Button kind="danger" onPress={closeAccount}>Delete permanently</Button><Button kind="second" onPress={close}>Keep my account</Button></>} />
      )}
    </>
  );
}
