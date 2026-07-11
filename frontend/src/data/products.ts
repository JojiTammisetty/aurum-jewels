export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  productType: string;
  purity: string;
  image: string;
  gallery: string[];
  description: string;
  isNew?: boolean;
}

export const products: Product[] = [
  {
    id: 'p1',
    name: 'Imperial Emerald Cut Necklace',
    price: 450000,
    category: 'Diamond',
    productType: 'Necklaces',
    purity: '18K White Gold',
    image: 'https://images.unsplash.com/photo-1608042314453-ae338d80c427?q=80&w=800&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1608042314453-ae338d80c427?q=80&w=1200&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?q=80&w=1200&auto=format&fit=crop'
    ],
    description: 'A breathtaking emerald-cut diamond necklace set in 18K white gold, exuding timeless elegance and sophistication. Certified VVS-IF.',
    isNew: true
  },
  {
    id: 'p2',
    name: 'Royal Heritage Antique Choker',
    price: 850000,
    category: 'Antique',
    productType: 'Necklaces',
    purity: '22K Yellow Gold',
    image: 'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?q=80&w=800&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?q=80&w=1200&auto=format&fit=crop'
    ],
    description: 'An exquisite heirloom piece featuring intricate filigree work and precious gemstone drops, handcrafted by master artisans.',
  },
  {
    id: 'p3',
    name: 'Solitaire Promise Ring',
    price: 125000,
    category: 'Diamond',
    productType: 'Rings',
    purity: '18K Rose Gold',
    image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=800&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=1200&auto=format&fit=crop'
    ],
    description: 'A classic 1-carat brilliant cut solitaire diamond set on a sleek 18K rose gold band. The perfect symbol of eternal love.',
    isNew: true
  },
  {
    id: 'p4',
    name: 'Temple Lakshmi Coin Haram',
    price: 320000,
    category: 'Temple',
    productType: 'Necklaces',
    purity: '22K Yellow Gold',
    image: 'https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?q=80&w=800&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?q=80&w=1200&auto=format&fit=crop'
    ],
    description: 'Traditional South Indian temple jewellery haram featuring Goddess Lakshmi motifs, beautifully studded with rubies and emeralds.',
  },
  {
    id: 'p5',
    name: 'Modernist Platinum Cuff',
    price: 180000,
    category: 'Platinum',
    productType: 'Bracelets',
    purity: '950 Platinum',
    image: 'https://images.unsplash.com/photo-1606761568499-6d2451b23c66?q=80&w=800&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1606761568499-6d2451b23c66?q=80&w=1200&auto=format&fit=crop'
    ],
    description: 'A sleek, contemporary platinum cuff bracelet for the modern individual. Minimalist design with maximum impact.',
  },
  {
    id: 'p6',
    name: 'Bridal Polki Matha Patti',
    price: 210000,
    category: 'Bridal',
    productType: 'Bangles',
    purity: '22K Gold',
    image: 'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?q=80&w=800&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?q=80&w=1200&auto=format&fit=crop'
    ],
    description: 'Stunning bridal hair accessory crafted with uncut diamonds (polki) and pearl drops, essential for the royal bridal look.',
  },
  {
    id: 'p7',
    name: 'Vintage Pearl Drop Earrings',
    price: 85000,
    category: 'Gold',
    productType: 'Earrings',
    purity: '22K Yellow Gold',
    image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=800&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=1200&auto=format&fit=crop'
    ],
    description: 'Elegant drop earrings featuring lustrous South Sea pearls suspended from intricate 22K gold motifs.',
  },
  {
    id: 'p8',
    name: 'Ruby & Diamond Cocktail Ring',
    price: 275000,
    category: 'Diamond',
    productType: 'Rings',
    purity: '18K White Gold',
    image: 'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?q=80&w=800&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?q=80&w=1200&auto=format&fit=crop'
    ],
    description: 'A magnificent cocktail ring centering a vivid red Burmese ruby, surrounded by a halo of brilliant cut diamonds.',
    isNew: true
  }
];
