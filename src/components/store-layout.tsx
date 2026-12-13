import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PageWidth, StoreHeader } from '@/components/store-ui';

export function StoreScreen({ children, withHeader = true, back = false, headerActions = true, backFallback = '/', pageStyle }: {
  children: ReactNode;
  withHeader?: boolean;
  back?: boolean;
  headerActions?: boolean;
  backFallback?: '/' | '/profile' | '/search' | '/sign-in';
  pageStyle?: object;
}) {
  return (
    <SafeAreaView className="flex-1 bg-paper" edges={['top']}>
      {withHeader && <StoreHeader back={back} actions={headerActions} backFallback={backFallback} />}
      <ScrollView className="flex-1" contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <PageWidth style={pageStyle}>{children}</PageWidth>
      </ScrollView>
    </SafeAreaView>
  );
}

export function ScreenSection({ children, style }: { children: ReactNode; style?: object }) {
  return <View style={style}>{children}</View>;
}

const styles = StyleSheet.create({
  content: { alignItems: 'center', paddingBottom: 28 },
});

