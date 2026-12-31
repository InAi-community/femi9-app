import { Redirect } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { FRAMES_ON } from '@/dev/frames';
import { fmtFull, fmtTime } from '@/lib/dates';
import { useNow, useToday } from '@/state/store';
import { Fine, Logo, Pic, Press, Screen, T } from '@/ui';

const MESSAGES = [
  { text: 'Your daily tip is ready', when: 'now', href: '/home' },
  { text: 'You have a new update', when: '1 h', href: '/track' },
  { text: 'You have a new reply', when: '2 h', href: '/community/chat/breakfast' },
];

/** C26: how our messages look on her phone. A sample, for the team: the phone draws the real one, and release builds don't have this page. */
export default function LockScreen() {
  return FRAMES_ON ? <Sample /> : <Redirect href="/" />;
}
function Sample() {
  const time = fmtTime(useNow()).split(' ')[0];
  const day = fmtFull(useToday());
  return (
    <Screen look="st" under={<>
      <Pic name="v-welcome" fit="cover" style={[StyleSheet.absoluteFill, { width: '100%', height: '100%' }]} />
      <View style={[StyleSheet.absoluteFill, { backgroundImage: 'linear-gradient(180deg, rgba(43,23,75,0.5), rgba(43,23,75,0.18) 60%, rgba(43,23,75,0.5))' }]} />
    </>} over={
      <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
        <View style={{ position: 'absolute', left: 0, right: 0, top: 96 }}>
          <T center c="white" style={{ fontSize: 20, lineHeight: 28 }}>{day}</T>
          <T center c="white" w={300} style={{ fontSize: 104, lineHeight: 112, letterSpacing: -3.1 }}>{time}</T>
        </View>
        <View style={{ position: 'absolute', left: 16, right: 16, bottom: 96, gap: 10 }}>
          {MESSAGES.map((m) => (
            <Press key={m.text} href={m.href} style={{ borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.93)', paddingVertical: 14, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 13 }}>
              <View style={{ width: 34, alignItems: 'center' }}><Logo height={34} /></View>
              <View style={{ flex: 1 }}><T w={700} style={{ lineHeight: 21 }}>Femi9</T><T>{m.text}</T></View><Fine>{m.when}</Fine>
            </Press>
          ))}
        </View>
      </View>
    } />
  );
}
