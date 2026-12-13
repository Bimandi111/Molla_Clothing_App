import { router } from 'expo-router';
import { View } from 'react-native';

import { StoreScreen } from '@/components/store-layout';
import { ImageTile, InfoRow, PageTitle } from '@/components/store-ui';
import { categories } from '@/data/catalog';

function openCategory(category: string) {
  router.push({ pathname: '/search', params: { category } });
}

export default function CategoriesScreen() {
  return (
    <StoreScreen>
      <PageTitle eyebrow="The collection" title="Shop categories." subtitle="Find your form. Discover pieces made for every version of you." />
      <View className="mb-2.5 flex-row justify-between gap-2.5 px-[22px]">
        <ImageTile title="Women's Clothing" image={categories[0].image!} onPress={() => openCategory('Women')} />
        <ImageTile title="Men's Clothing" image={categories[1].image!} onPress={() => openCategory('Men')} />
      </View>
      <View className="px-[22px] pb-5">
        {categories.slice(0, 2).map((category) => (
          <InfoRow key={category.name} title={category.name} onPress={() => openCategory(category.name)} trailing="↗" />
        ))}
        {categories.slice(2).map((category) => (
          <InfoRow key={category.name} title={category.name} onPress={() => openCategory(category.name)} trailing="↗" />
        ))}
      </View>
    </StoreScreen>
  );
}


