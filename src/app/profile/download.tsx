import { useState } from 'react';
import { device } from '@/services/device';
import { get } from '@/state/store';
import { Button, goUp, Note, Row, Rows, Screen, showToast, Title, TopBar } from '@/ui';

const open = () => { device.downloadMyData(get()).catch(() => showToast({ text: 'We couldn’t make the file. Try again.', icon: 'alert', action: 'Try again', onAction: open })); };

/** E29. TODO(backend): the PDF and spreadsheet are made on the server, and a message tells her when they are ready. */
export default function Download() {
  const [busy, setBusy] = useState(false);
  const make = () => {
    setBusy(true);
    goUp('/profile/privacy');
    showToast({ text: 'Your file is ready', action: 'Open', onAction: open });
  };
  return (
    <Screen look="calm" foot={<Button icon="down" busy={busy && 'Making your file'} onPress={make}>Make my file</Button>}>
      <TopBar back />
      <Title sub="We’ll put your logs, answers and chats in one file.">Download your information</Title>
      <Rows><Row title="File type" value="PDF and a spreadsheet" /><Row title="Ready in" value="A few minutes" /></Rows>
      <Note title="Keep it somewhere safe">Anyone with this file can read your health logs.</Note>
    </Screen>
  );
}
