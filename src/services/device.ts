/** What the phone itself does. Each one works on Android and iPhone; the web preview does the nearest thing. */
import * as Crypto from 'expo-crypto';
import { Directory, File, Paths } from 'expo-file-system';
import * as LocalAuthentication from 'expo-local-authentication';
import * as Notifications from 'expo-notifications';
import * as Print from 'expo-print';
import * as SecureStore from 'expo-secure-store';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import type { AppState } from '@/state/types';

const web = Platform.OS === 'web';

export const device = {
  /**
   * Shows the phone's own question. Android 13 and later and iPhone ask once; after a no, only Settings can change it.
   * TODO(backend): then get a push token (FCM on Android, APNs on iPhone) and send it to the server.
   * The three lock screen texts are in docs/HANDOFF.md.
   */
  async askForNotifications(): Promise<'granted' | 'denied'> {
    if (web) return 'denied';
    try {
      // Android shows the question only after a channel exists. "Private" hides the words on the lock screen.
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('reminders', {
          name: 'Reminders', importance: Notifications.AndroidImportance.DEFAULT, lockscreenVisibility: Notifications.AndroidNotificationVisibility.PRIVATE,
        });
      }
      return (await Notifications.requestPermissionsAsync()).granted ? 'granted' : 'denied';
    } catch { return 'denied'; }
  },
  /** Fingerprint on Android, Face ID or Touch ID on iPhone. False if there is none, or she cancelled. */
  async biometrics(): Promise<boolean> {
    if (web || !(await LocalAuthentication.hasHardwareAsync()) || !(await LocalAuthentication.isEnrolledAsync())) return false;
    return (await LocalAuthentication.authenticateAsync({ promptMessage: 'Unlock Femi9', cancelLabel: 'Use my PIN', disableDeviceFallback: true })).success;
  },
  /** The PIN is never kept, only its hash, mixed with a random value from the phone's secure storage. */
  async hashPin(pin: string): Promise<string> {
    return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${await salt()}:${pin}`);
  },
  /** TODO(backend): PDF and spreadsheet made on the server. This shares a plain JSON file. */
  async downloadMyData(state: AppState) {
    const { settings, ...rest } = state;
    const text = JSON.stringify({ ...rest, settings: { ...settings, pinHash: undefined } }, null, 2);
    if (web) return;
    const file = new File(Paths.cache, 'femi9-my-information.json');
    if (file.exists) file.delete();
    file.create();
    file.write(text);
    if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(file.uri, { mimeType: 'application/json' });
    file.delete();
  },
  /** Turns a page of HTML into a PDF and opens the phone's share sheet. */
  async sharePdf(html: string) {
    if (web) return Print.printAsync({ html });
    const { uri } = await Print.printToFileAsync({ html });
    await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
  },
  /**
   * Android lets her pick a folder. iPhone's share sheet has "Save to Files", and a browser's print window has "Save as PDF".
   * False when she closed the folder picker without choosing one.
   */
  async savePdf(html: string, name: string): Promise<boolean> {
    if (Platform.OS !== 'android') { await device.sharePdf(html); return web; }
    let folder: Directory;
    try { folder = await Directory.pickDirectoryAsync(); } catch { return false; }
    const made = new File((await Print.printToFileAsync({ html })).uri);
    folder.createFile(name, 'application/pdf').write(await made.bytes());
    made.delete();
    return true;
  },
  /** Shared PDFs stay in the app's own cache, because the other app may still be reading them. This clears them when she deletes her account. */
  clearPdfs() {
    if (web) return;
    try { const made = new Directory(Paths.cache, 'Print'); if (made.exists) made.delete(); } catch { /* the phone clears its cache itself */ }
  },
};

async function salt() {
  if (web) return 'femi9';
  const key = 'femi9.pin-salt';
  const saved = await SecureStore.getItemAsync(key);
  if (saved) return saved;
  const made = Crypto.randomUUID();
  await SecureStore.setItemAsync(key, made);
  return made;
}
