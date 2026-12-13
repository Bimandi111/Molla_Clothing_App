import '../../tailwind.css';
import { Stack, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { View } from 'react-native';

import { BottomNavigation, palette } from '@/components/store-ui';
import { StoreProvider } from '@/state/store';

const tabPaths = ['/', '/index', '/categories', '/search', '/wishlist', '/profile'];

function AppFrame() {
  const pathname = usePathname();
  const showTabs = tabPaths.includes(pathname);

  return (
    <View className="flex-1 bg-paper">
      <StatusBar style="dark" />
      <Stack screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: palette.paper },
        animation: 'fade',
      }} />
      {showTabs && <BottomNavigation pathname={pathname} />}
    </View>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <AppFrame />
      </StoreProvider>
    </SafeAreaProvider>
  );
}

