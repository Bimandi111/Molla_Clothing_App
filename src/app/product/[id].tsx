import { router, useLocalSearchParams } from 'expo-router';
import { Image } from 'expo-image';
import { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon, PrimaryButton, StoreHeader, palette } from '@/components/store-ui';
import { useStore } from '@/state/store';

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { addToBag, wishlistIds, toggleWishlist, products } = useStore();
  const product = useMemo(() => products.find((item) => item.id === id) ?? products[0], [id, products]);
  const { width } = useWindowDimensions();
  const galleryImages = useMemo(() => [...new Set([
    ...(product.images?.length ? product.images : [product.image]),
    ...products.filter((item) => item.id !== product.id && item.category === product.category).map((item) => item.image),
  ])], [product, products]);
  const [selection, setSelection] = useState<{ productId: string; size: string; colorName: string } | null>(null);
  const size = selection?.productId === product.id ? selection.size : product.sizes[0];
  const colorName = selection?.productId === product.id ? selection.colorName : product.colors[0].name;
  const color = product.colors.find((item) => item.name === colorName) ?? product.colors[0];
  const [activeImage, setActiveImage] = useState(0);
  const saved = wishlistIds.includes(product.id);

  return (
    <SafeAreaView className="flex-1 bg-paper" edges={['top']}>
      <StoreHeader back backFallback="/search" />
      <ScrollView className="flex-1" directionalLockEnabled>
        <View className="relative aspect-[0.82] w-full overflow-hidden bg-[#e9e8e3]">
          <ScrollView
            horizontal
            pagingEnabled
            directionalLockEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={(event) => setActiveImage(Math.round(event.nativeEvent.contentOffset.x / width))}
            scrollEventThrottle={16}
          >
            {galleryImages.map((image, index) => (
              <View key={image + index} style={{ width, aspectRatio: 0.82, backgroundColor: '#e9e8e3' }}>
                <Image source={{ uri: image }} style={StyleSheet.absoluteFill} contentFit="cover" transition={180} />
              </View>
            ))}
          </ScrollView>
          {product.badge && <Text className="absolute left-[18px] top-[18px] bg-white px-2.5 py-2 text-[9px] font-bold text-ink">{product.badge}</Text>}
          <Pressable onPress={() => toggleWishlist(product.id)} className="absolute right-3.5 top-3.5 h-10 w-10 items-center justify-center rounded-full bg-white" accessibilityLabel={saved ? 'Remove from wishlist' : 'Add to wishlist'}>
            <Icon name={{ ios: saved ? 'heart.fill' : 'heart', android: saved ? 'favorite' : 'favorite_border', web: saved ? 'favorite' : 'favorite_border' }} color={saved ? palette.lime : palette.ink} />
          </Pressable>
          {galleryImages.length > 1 && <View className="absolute bottom-3 right-3 rounded-full bg-white/90 px-3 py-1.5"><Text className="text-[10px] font-semibold text-ink">{activeImage + 1}/{galleryImages.length}</Text></View>}
        </View>
        <View className="gap-3 px-[22px] py-[22px]">
          <Text className="text-[9px] font-bold tracking-[1.8px] text-muted">{product.category.toUpperCase()}</Text>
          <Text className="text-2xl font-bold tracking-[-1px] text-ink">{product.name}</Text>
          <View className="flex-row items-center gap-2"><Text className="text-sm font-bold text-ink">{'$'}{product.price.toFixed(2)}</Text>{product.compareAt && <Text className="text-xs text-muted line-through">{'$'}{product.compareAt.toFixed(2)}</Text>}</View>
          <Text className="mb-1.5 mt-1 text-xs leading-[19px] text-[#555650]">{product.description}</Text>
          <Text className="mt-1 text-[11px] font-semibold text-ink">Colour · {color.name}</Text>
          <View className="mb-1 flex-row gap-2.5">{product.colors.map((item) => (
            <Pressable key={item.name} onPress={() => setSelection({ productId: product.id, size, colorName: item.name })} className={color.name === item.name ? 'h-7 w-7 rounded-full border-2 border-ink' : 'h-7 w-7 rounded-full border border-line'} style={{ backgroundColor: item.hex }} accessibilityLabel={item.name} />
          ))}</View>
          <Text className="mt-1 text-[11px] font-semibold text-ink">Select size</Text>
          <View className="mb-1 flex-row flex-wrap gap-2">{product.sizes.map((item) => (
            <Pressable key={item} onPress={() => setSelection({ productId: product.id, size: item, colorName: color.name })} className={size === item ? 'h-[39px] min-w-[43px] items-center justify-center border border-ink bg-ink px-2.5' : 'h-[39px] min-w-[43px] items-center justify-center border border-line bg-white px-2.5'}><Text className={size === item ? 'text-[10px] font-bold text-white' : 'text-[10px] text-ink'}>{item}</Text></Pressable>
          ))}</View>
          <PrimaryButton title="ADD TO BAG" dark onPress={() => { void addToBag(product.id, size, color.name).then(() => router.push('/bag')).catch((error: unknown) => Alert.alert('Could not add to bag', error instanceof Error ? error.message : 'Please try again.')); }} />
          <Text className="mt-0.5 text-center text-[9px] text-muted">Complimentary delivery on selected orders.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}








