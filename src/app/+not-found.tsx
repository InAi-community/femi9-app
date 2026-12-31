import { Redirect } from 'expo-router';

/** An old or mistyped link opens Home. */
export default function NotFound() {
  return <Redirect href="/home" />;
}
