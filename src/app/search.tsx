import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Text, View } from 'react-native';

import { StoreScreen } from '@/components/store-layout';
import { Eyebrow, ProductCard, SearchField } from '@/components/store-ui';
import { useStore } from '@/state/store';

export default function SearchScreen() {
  const { products } = useStore();
  const params = useLocalSearchParams<{ category?: string; sort?: string; collection?: string }>();
  const category = typeof params.category === 'string' ? params.category : '';
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    let list = products;
    const categoryLower = category.toLowerCase();
    if (categoryLower === 'women' || categoryLower === 'women\'s clothing') {
      list = list.filter((item) => item.audience === 'Women');
    } else if (categoryLower === 'men' || categoryLower === 'men\'s clothing') {
      list = list.filter((item) => item.audience === 'Men');
    } else if (category) {
      list = list.filter((item) => item.category.toLowerCase() === categoryLower);
    }
    if (params.collection === 'after-hours') {
      list = list.filter((item) => ['after-hours-dress', 'soft-structure-blazer', 'everyday-trench'].includes(item.id));
    }
    if (params.sort === 'sale') list = list.filter((item) => item.compareAt);
    if (query.trim()) {
      const term = query.trim().toLowerCase();
      list = list.filter((item) => `${item.name} ${item.category} ${item.description}`.toLowerCase().includes(term));
    }
    return list;
  }, [category, params.collection, params.sort, query, products]);

  return (
    <StoreScreen>
      <View className="gap-2.5 px-[22px] pb-5 pt-[22px]">
        <Eyebrow>Find your next favourite</Eyebrow>
        <Text className="mb-1 text-[31px] font-bold leading-9 tracking-[-1.4px] text-ink">Search.</Text>
        <SearchField value={query} onChangeText={setQuery} />
      </View>
      <View className="mb-3.5 flex-row items-baseline justify-between px-[22px]">
        <Text className="text-lg font-bold tracking-[-0.6px] text-ink">{category ? category : query ? 'Search results' : 'Suggested for you'}</Text>
        <Text className="text-[10px] text-muted">{results.length} pieces</Text>
      </View>
      {results.length > 0 ? (
        <View className="flex-row flex-wrap justify-between px-[22px]">{results.map((product) => <ProductCard key={product.id} product={product} />)}</View>
      ) : (
        <View className="min-h-[250px] items-center justify-center gap-2 px-7">
          <Text className="text-base font-bold text-ink">No pieces found.</Text>
          <Text className="text-center text-xs text-muted">Try another search or browse the collection.</Text>
        </View>
      )}
    </StoreScreen>
  );
}



