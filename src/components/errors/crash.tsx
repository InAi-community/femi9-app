import type { ErrorBoundaryProps } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { color, paint } from '@/styles/tokens';
import { Button, Moment } from '@/ui';
import { STATUS, STATUS_PIC } from './status';

/** If a page breaks: the same words as "That didn't work". Use it in _layout.tsx: `export { Crash as ErrorBoundary } from '@/components/errors/crash'`. */
export function Crash({ retry }: ErrorBoundaryProps) {
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: color.mist, backgroundImage: paint.page, paddingHorizontal: 24, paddingBottom: 128 }]}>
      <Moment pic={STATUS_PIC} title={STATUS.server.title}>{STATUS.server.text}</Moment>
      <Button onPress={retry}>{STATUS.server.button}</Button>
    </View>
  );
}
