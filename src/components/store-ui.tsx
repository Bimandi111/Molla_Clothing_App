import { SymbolView } from 'expo-symbols';
import { Image } from 'expo-image';
import { router, useCanGoBack } from 'expo-router';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import type { Product } from '@/data/catalog';
import { useStore } from '@/state/store';

const INK = '#191a18';
const MUTED = '#85857f';
const PAPER = '#f7f6f2';
const LINE = '#e8e7e2';
const LIME = '#d6ff43';

export const palette = { ink: INK, muted: MUTED, paper: PAPER, line: LINE, lime: LIME };

export function Icon({ name, size = 21, color = INK }: {
  name: ComponentProps<typeof SymbolView>['name'];
  size?: number;
  color?: string;
}) {
  return <SymbolView name={name} size={size} tintColor={color} />;
}

export function PageWidth({ children, style, className }: { children: ReactNode; style?: object; className?: string }) {
  return <View className={`w-full max-w-[430px] self-center ${className ?? ''}`} style={style}>{children}</View>;
}

export function StoreHeader({ back = false, actions = true, backFallback = '/' }: { back?: boolean; actions?: boolean; backFallback?: '/' | '/profile' | '/search' | '/sign-in' }) {
  const { bagCount } = useStore();
  const canGoBack = useCanGoBack();
  const goBack = () => {
    if (canGoBack) {
      router.back();
      return;
    }
    router.replace(backFallback);
  };
  return (
    <PageWidth className="h-[68px] flex-row items-center border-b border-line bg-paper px-[22px]">
      {back ? (
        <Pressable onPress={goBack} hitSlop={12} className="h-11 w-11 items-start justify-center" accessibilityRole="button" accessibilityLabel="Go back" accessibilityHint="Returns to the previous screen">
          <Icon name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }} />
        </Pressable>
      ) : (
        <Pressable onPress={() => router.replace('/')} accessibilityRole="button" accessibilityLabel="Go to home">
          <Text className="text-[23px] font-extrabold tracking-[-1.2px] text-ink">MOLLA</Text>
        </Pressable>
      )}
      {back && <Text pointerEvents="none" className="absolute left-0 right-0 text-center text-[18px] font-extrabold tracking-[-0.8px] text-ink">MOLLA</Text>}
      <View className="ml-auto flex-row items-center gap-5">
        {actions && (
          <>
            {!back && <Pressable onPress={() => router.push('/search')} className="h-11 w-8 items-center justify-center" accessibilityRole="button" accessibilityLabel="Search">
              <Icon name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} />
            </Pressable>}
            <Pressable onPress={() => router.push('/bag')} className="h-11 w-8 items-center justify-center" accessibilityRole="button" accessibilityLabel={`Shopping bag, ${bagCount} items`}>
              <Icon name={{ ios: 'bag', android: 'shopping_bag', web: 'shopping_bag' }} />
              {bagCount > 0 && <View className="absolute right-0 top-0 h-4 w-4 items-center justify-center rounded-full bg-molla"><Text className="text-[9px] font-bold text-ink">{bagCount}</Text></View>}
            </Pressable>
          </>
        )}
      </View>
    </PageWidth>
  );
}

const TAB_ITEMS = [
  { label: 'Home', route: '/', icon: { ios: 'house', android: 'home', web: 'home' } },
  { label: 'Categories', route: '/categories', icon: { ios: 'square.grid.2x2', android: 'grid_view', web: 'grid_view' } },
  { label: 'Search', route: '/search', icon: { ios: 'magnifyingglass', android: 'search', web: 'search' } },
  { label: 'Wishlist', route: '/wishlist', icon: { ios: 'heart', android: 'favorite_border', web: 'favorite_border' } },
  { label: 'Profile', route: '/profile', icon: { ios: 'person.crop.circle', android: 'person_outline', web: 'person_outline' } },
] as const;

export function BottomNavigation({ pathname }: { pathname: string }) {
  return (
    <View className="border-t border-line bg-white">
      <PageWidth className="h-[66px] flex-row items-center justify-around px-2">
        {TAB_ITEMS.map((item) => {
          const active = pathname === item.route || (item.route === '/' && pathname === '/index');
          return (
            <Pressable key={item.route} onPress={() => router.replace(item.route)} className="h-[62px] flex-1 items-center justify-center gap-[3px]" accessibilityRole="tab" accessibilityState={{ selected: active }} accessibilityLabel={item.label}>
              <Icon name={item.icon} size={21} color={active ? INK : '#9a9a94'} />
              <Text className={active ? 'text-[9px] font-bold text-ink' : 'text-[9px] font-medium text-muted'}>{item.label}</Text>
            </Pressable>
          );
        })}
      </PageWidth>
    </View>
  );
}

export function SectionHeading({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
      <View className="mb-3.5 flex-row items-center justify-between">
      <Text className="text-[23px] font-bold tracking-[-1px] text-ink">{title}</Text>
      {action && <Pressable onPress={onAction} hitSlop={8}><Text className="text-[11px] font-semibold text-ink underline">{action} →</Text></Pressable>}
    </View>
  );
}

export function Eyebrow({ children }: { children: string }) {
  return <Text className="text-[9px] font-bold tracking-[2px] text-muted">{children.toUpperCase()}</Text>;
}

export function ProductCard({ product, onOpen }: { product: Product; onOpen?: () => void }) {
  const { wishlistIds, toggleWishlist } = useStore();
  const saved = wishlistIds.includes(product.id);
  return (
    <View className="relative mb-6 w-[48.2%]">
      <Pressable onPress={onOpen ?? (() => router.push({ pathname: '/product/[id]', params: { id: product.id } }))} className="mb-2.5 w-full overflow-hidden bg-line" style={{ aspectRatio: 0.88 }} accessibilityRole="button" accessibilityLabel={`View ${product.name}`}>
        <Image source={{ uri: product.image }} style={StyleSheet.absoluteFill} contentFit="cover" transition={180} />
        {product.badge && <View className="absolute left-2 top-2 bg-white px-2 py-1.5"><Text className="text-[8px] font-bold text-ink">{product.badge}</Text></View>}
      </Pressable>
      <Pressable onPress={() => toggleWishlist(product.id)} className="absolute right-2 top-2 h-[34px] w-[34px] items-center justify-center rounded-full bg-white" accessibilityRole="button" accessibilityLabel={saved ? ['Remove ', product.name, ' from wishlist'].join('') : ['Add ', product.name, ' to wishlist'].join('')}>
          <Icon name={{ ios: saved ? 'heart.fill' : 'heart', android: saved ? 'favorite' : 'favorite_border', web: saved ? 'favorite' : 'favorite_border' }} size={19} color={saved ? LIME : INK} />
      </Pressable>
      <Pressable onPress={onOpen ?? (() => router.push({ pathname: '/product/[id]', params: { id: product.id } }))}>
        <Text numberOfLines={1} className="mb-1.5 text-[11px] font-semibold text-ink">{product.name}</Text>
        <View className="flex-row items-center gap-2">
          <Text className="text-[11px] font-bold text-ink">{'$'}{product.price.toFixed(2)}</Text>
          {product.compareAt && <Text className="text-[10px] text-muted line-through">{'$'}{product.compareAt.toFixed(2)}</Text>}
        </View>
      </Pressable>
    </View>
  );
}

export function SearchField({ value, onChangeText, placeholder = 'Search pieces, styles, collections' }: {
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <View className="h-[50px] flex-row items-center gap-3 border border-line bg-white px-3.5">
      <Icon name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} size={18} color={MUTED} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={MUTED}
        className="flex-1 text-[13px] text-ink"
        returnKeyType="search"
        accessibilityLabel="Search products and collections"
      />
      {value.length > 0 && <Pressable onPress={() => onChangeText('')} accessibilityLabel="Clear search"><Text className="px-1 text-[22px] text-muted">×</Text></Pressable>}
    </View>
  );
}

export function ImageTile({ title, image, onPress, wide = false }: { title: string; image: string; onPress: () => void; wide?: boolean }) {
  return (
    <Pressable onPress={onPress} className={wide ? 'mb-2.5 aspect-[1.16] w-full justify-end overflow-hidden bg-line' : 'mb-2.5 aspect-[1.16] w-[48.5%] justify-end overflow-hidden bg-line'}>
      <Image source={{ uri: image }} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />
      <View className="absolute inset-0 bg-black/20" />
      <Text className="px-3 pb-3 text-xs font-bold text-white">{title} →</Text>
    </Pressable>
  );
}

export function PageTitle({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string }) {
  return (
    <View className="gap-2 px-[22px] pb-[18px] pt-[22px]">
      <Eyebrow>{eyebrow}</Eyebrow>
      <Text className="text-[31px] font-bold leading-9 tracking-[-1.4px] text-ink">{title}</Text>
      {subtitle && <Text className="text-xs leading-[18px] text-muted">{subtitle}</Text>}
    </View>
  );
}

export function PrimaryButton({ title, onPress, dark = false }: { title: string; onPress: () => void; dark?: boolean }) {
  return (
    <Pressable onPress={onPress} className={dark ? 'min-h-12 items-center justify-center rounded bg-ink px-[22px]' : 'min-h-12 items-center justify-center rounded bg-molla px-[22px]'}>
      <Text className={dark ? 'text-[11px] font-extrabold tracking-[0.6px] text-white' : 'text-[11px] font-extrabold tracking-[0.6px] text-ink'}>{title}</Text>
    </Pressable>
  );
}

export function InfoRow({ title, onPress, trailing }: { title: string; onPress: () => void; trailing?: string }) {
  return (
    <Pressable onPress={onPress} className="min-h-[50px] flex-row items-center justify-between border-b border-line">
      <Text className="text-xs font-medium text-ink">{title}</Text>
      <Text className="text-base text-muted">{trailing ?? '↗'}</Text>
    </Pressable>
  );
}



