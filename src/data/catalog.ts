export type Product = {
  id: string;
  name: string;
  category: string;
  audience?: 'Women' | 'Men' | 'Unisex';
  price: number;
  compareAt?: number;
  badge?: string;
  description: string;
  image: string;
  images?: string[];
  colors: { name: string; hex: string }[];
  sizes: string[];
};

export const products: Product[] = [
  {
    id: 'everyday-trench',
    audience: 'Men',
    name: 'The Everyday Trench',
    category: 'Jackets',
    price: 129,
    compareAt: 159,
    badge: 'NEW',
    description: 'A considered everyday layer with a relaxed shape and clean, timeless lines.',
    image: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=85',
    colors: [{ name: 'Olive', hex: '#6e684c' }, { name: 'Black', hex: '#252525' }, { name: 'Beige', hex: '#c9b89a' }],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
  },
  {
    id: 'relaxed-poplin-shirt',
    audience: 'Women',
    name: 'Relaxed Poplin Shirt',
    category: 'Shirts',
    price: 54,
    compareAt: 68,
    badge: '-21%',
    description: 'Crisp cotton poplin, cut with room to move and made for effortless layering.',
    image: 'https://images.unsplash.com/photo-1598554747436-c9293d6a588f?auto=format&fit=crop&w=900&q=85',
    colors: [{ name: 'White', hex: '#f4f2ec' }, { name: 'Blue', hex: '#8295a8' }],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
  },
  {
    id: 'studio-denim-jacket',
    audience: 'Women',
    name: 'Studio Denim Jacket',
    category: 'Jackets',
    price: 89,
    compareAt: 110,
    badge: 'BESTSELLER',
    description: 'A modern denim essential with considered structure and an easy, oversized fit.',
    image: 'https://images.unsplash.com/photo-1551537482-f2075a1d41f2?auto=format&fit=crop&w=900&q=85',
    colors: [{ name: 'Indigo', hex: '#354a5f' }, { name: 'Washed Blue', hex: '#71879a' }],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
  },
  {
    id: 'oversized-city-hoodie',
    audience: 'Men',
    name: 'Oversized City Hoodie',
    category: 'Hoodies',
    price: 72,
    compareAt: 90,
    badge: 'NEW',
    description: 'Soft, substantial cotton blend in a generous silhouette for everyday comfort.',
    image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=85',
    colors: [{ name: 'Charcoal', hex: '#55595a' }, { name: 'Cream', hex: '#ded9ce' }],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
  },
  {
    id: 'minimal-tote',
    audience: 'Women',
    name: 'The Minimal Tote',
    category: 'Accessories',
    price: 65,
    compareAt: 80,
    badge: '-19%',
    description: 'A sculptural carryall sized for your daily essentials, finished with clean lines.',
    image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85',
    colors: [{ name: 'Cognac', hex: '#a34f2f' }, { name: 'Black', hex: '#222222' }],
    sizes: ['One size'],
  },
  {
    id: 'form-t-shirt',
    audience: 'Men',
    name: 'Form T-Shirt',
    category: 'T-Shirts',
    price: 32,
    compareAt: 40,
    badge: 'ESSENTIAL',
    description: 'The everyday tee, refined with a soft hand feel and a clean, relaxed shape.',
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85',
    colors: [{ name: 'White', hex: '#f4f2ec' }, { name: 'Black', hex: '#222222' }],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
  },
  {
    id: 'after-hours-dress',
    audience: 'Women',
    name: 'After Hours Dress',
    category: 'Dresses',
    price: 105,
    compareAt: 130,
    badge: 'EXCLUSIVE',
    description: 'A confident evening silhouette designed for late plans and long nights.',
    image: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=900&q=85',
    colors: [{ name: 'Black', hex: '#171717' }, { name: 'Burgundy', hex: '#593338' }],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
  },
  {
    id: 'soft-structure-blazer',
    audience: 'Women',
    name: 'Soft Structure Blazer',
    category: 'Jackets',
    price: 112,
    compareAt: 140,
    badge: 'NEW',
    description: 'An easy, softly tailored blazer that brings a little structure to daily dressing.',
    image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=85',
    colors: [{ name: 'Sand', hex: '#c6b59c' }, { name: 'Black', hex: '#222222' }],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
  },
];

export const categories = [
  { name: "Women's Clothing", image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=85' },
  { name: "Men's Clothing", image: 'https://images.unsplash.com/photo-1516257984-b1b4d707412e?auto=format&fit=crop&w=900&q=85' },
  { name: 'T-Shirts' },
  { name: 'Shirts' },
  { name: 'Trousers' },
  { name: 'Jeans' },
  { name: 'Hoodies' },
  { name: 'Jackets' },
  { name: 'Dresses' },
  { name: 'Accessories', image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85' },
];





