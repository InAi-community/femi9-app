import { Tabs } from 'expo-router';

/**
 * The five tabs. Each page draws the Moonlight tab bar itself (Screen tab="Home"), so this one is hidden.
 * Android's back button goes to Home first, then leaves the app.
 */
export default function TabsLayout() {
  return (
    <Tabs backBehavior="initialRoute" tabBar={() => null} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: 'transparent' } }}>
      <Tabs.Screen name="home" />
    </Tabs>
  );
}
export const unstable_settings = { initialRouteName: 'home' };
