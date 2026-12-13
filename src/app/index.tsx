import { router } from 'expo-router';
import { Image } from 'expo-image';
import { Pressable, Text, View } from 'react-native';

import { StoreScreen } from '@/components/store-layout';
import { Eyebrow, ImageTile, ProductCard, SectionHeading, SearchField } from '@/components/store-ui';
import { categories } from '@/data/catalog';
import { useStore } from '@/state/store';

export default function HomeScreen() {
  const { products } = useStore();
  return (
    <StoreScreen>
      <View className="gap-2 px-5.5 pb-3.75 pt-5.75">
        <Eyebrow>Curated for the everyday</Eyebrow>
        <Text className="mb-1.5 text-[31px] font-bold leading-9.25 tracking-[-1.5px] text-ink">Your new uniform.</Text>
        <Pressable onPress={() => router.push('/search')}>
          <View pointerEvents="none">
            <SearchField value="" onChangeText={() => { }} />
          </View>
        </Pressable>
      </View>

      <Pressable className="h-101.25 justify-end overflow-hidden bg-[#222a29]" onPress={() => router.push('/search?category=Jackets')}>
        <Image source={{ uri: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1400&q=90' }} style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }} contentFit="cover" contentPosition="center" transition={250} />
        <View className="absolute inset-0 bg-black/40" />
        <View className="items-start gap-3 px-6 pb-7.5">
          <Eyebrow>THE NEW EDIT</Eyebrow>
          <Text className="text-[39px] font-bold leading-9.75 tracking-[-1.8px] text-white">DEFINE YOUR{'\n'}EVERYDAY.</Text>
          <Text className="text-[11px] leading-4.25 text-white">Precision silhouettes and effortless layers,{'\n'}made to move with the pace of now.</Text>
          <View className="mt-1 h-11 min-w-34.5 items-center justify-center rounded bg-molla"><Text className="text-[10px] font-extrabold tracking-[0.4px] text-ink">SHOP NOW →</Text></View>
        </View>
      </Pressable>

      <View className="px-5.5 pt-6.5">
        <SectionHeading title="New Arrivals" action="View all" onAction={() => router.push('/search?sort=new')} />
        <View className="flex-row flex-wrap justify-between">
          {products.slice(0, 4).map((product) => <ProductCard key={product.id} product={product} />)}
        </View>
      </View>

      <View className="px-5.5 pt-6.5">
        <SectionHeading title="Shop by Category" action="See all" onAction={() => router.push('/categories')} />
        <View className="flex-row flex-wrap justify-between">
          <ImageTile title="Women's Clothing" image={categories[0].image!} onPress={() => router.push('/search?category=Women')} />
          <ImageTile title="Men's Clothing" image={categories[1].image!} onPress={() => router.push('/search?category=Men')} />
          <ImageTile title="Accessories" image={categories[9].image!} onPress={() => router.push('/search?category=Accessories')} />
          <ImageTile title="Jackets" image={products[2].image} onPress={() => router.push('/search?category=Jackets')} />
        </View>
      </View>

      <View className="px-5.5 pt-6.5">
        <SectionHeading title="Trending Products" action="Explore" onAction={() => router.push('/search')} />
        <View className="flex-row flex-wrap justify-between">
          {products.slice(4, 8).map((product) => <ProductCard key={product.id} product={product} />)}
        </View>
      </View>

      <View className="px-5.5 pt-6.5">
        <SectionHeading title="The MOLLA Edit" />
        <Pressable className="h-65 justify-end overflow-hidden bg-[#333]" onPress={() => router.push('/search?collection=after-hours')}>
          <Image source={{ uri: products[6].image }} style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }} contentFit="cover" transition={200} />
          <View className="absolute inset-0 bg-black/40" />
          <View className="gap-2 p-5.5">
            <Eyebrow>MOLLA EDITION 01</Eyebrow>
            <Text className="text-[30px] font-bold leading-9 tracking-[-1px] text-white">After hours.</Text>
            <Text className="mt-1 text-[10px] font-bold text-white underline">DISCOVER THE EDIT →</Text>
          </View>
        </Pressable>
      </View>

      <View className="mx-5.5 mt-6 gap-2 bg-molla px-5 py-5.5">
        <Eyebrow>CONSIDERED STYLE</Eyebrow>
        <Text className="text-[23px] font-bold tracking-[-0.8px] text-ink">Good things, less.</Text>
        <Text className="text-[11px] text-ink">Selected essentials at considered prices.</Text>
        <Pressable onPress={() => router.push('/search?sort=sale')}><Text className="mt-3 text-[10px] font-bold text-ink underline">SHOP THE EDIT →</Text></Pressable>
      </View>
      
    </StoreScreen>
  );
}


