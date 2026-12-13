import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { StoreScreen } from '@/components/store-layout';
import { Icon, PageTitle, PrimaryButton, ProductCard, palette } from '@/components/store-ui';
import { useStore } from '@/state/store';

export default function WishlistScreen() {
  const { wishlistIds, products } = useStore();
  const saved = products.filter((product) => wishlistIds.includes(product.id));

  return (
    <StoreScreen>
      <PageTitle eyebrow="The pieces you love" title="Wishlist." subtitle={`${saved.length} saved ${saved.length === 1 ? 'piece' : 'pieces'}`} />
      {saved.length === 0 ? (
        <View className="min-h-[440px] items-center justify-center gap-3 px-[26px]">
          <Icon name={{ ios: 'shippingbox', android: 'inventory_2', web: 'inventory_2' }} size={30} color={palette.ink} />
          <Text className="text-base font-bold text-ink">Nothing saved yet</Text>
          <Text className="mb-1 text-center text-[11px] leading-[17px] text-muted">Tap the heart on a piece you love to keep it here.</Text>
          <PrimaryButton title="EXPLORE COLLECTION" dark onPress={() => router.replace('/search')} />
        </View>
      ) : (
        <View className="flex-row flex-wrap justify-between px-[22px] pt-1.5">{saved.map((product) => <ProductCard key={product.id} product={product} />)}</View>
      )}
    </StoreScreen>
  );
}


