// Product localizations for multi-language support
export type Language = 'ko' | 'en' | 'zh' | 'ja';

export interface ProductLocalization {
  name: string;
  description: string;
  category: string;
  materials?: string[];
  tags?: string[];
}

export const productLocalizations: Record<string, Record<Language, ProductLocalization>> = {
  'bf6cfe50-afac-4404-93b6-216b5b4ed9c2': {
    ko: {
      name: '시트리니 오버사이즈 후드티',
      description: '프리미엄 면 소재로 제작된 편안한 오버사이즈 후드티입니다. 캐주얼한 일상복으로 완벽하며, 시트리니 브랜드의 아이코닉한 로고가 특징입니다.',
      category: '스트리트웨어',
      materials: ['면 100%', '프리미엄 원단'],
      tags: ['스트리트', '캐주얼', '후드티', '오버사이즈', '프리미엄']
    },
    en: {
      name: 'Citrinee Oversized Hoodie',
      description: 'Comfortable oversized hoodie made from premium cotton. Perfect for casual daily wear, featuring the iconic Citrinee brand logo.',
      category: 'Streetwear',
      materials: ['100% Cotton', 'Premium Fabric'],
      tags: ['Street', 'Casual', 'Hoodie', 'Oversized', 'Premium']
    },
    zh: {
      name: 'Citrinee 宽松连帽衫',
      description: '采用优质棉料制作的舒适宽松连帽衫。适合日常休闲穿着，印有标志性的 Citrinee 品牌标志。',
      category: '街头服饰',
      materials: ['100% 纯棉', '优质面料'],
      tags: ['街头', '休闲', '连帽衫', '宽松', '优质']
    },
    ja: {
      name: 'Citrinee オーバーサイズフーディー',
      description: 'プレミアムコットン素材で作られた快適なオーバーサイズフーディーです。カジュアルな日常着として最適で、Citrineeブランドのアイコニックなロゴが特徴です。',
      category: 'ストリートウェア',
      materials: ['100% コットン', 'プレミアム生地'],
      tags: ['ストリート', 'カジュアル', 'フーディー', 'オーバーサイズ', 'プレミアム']
    }
  },
  'c9129abc-344d-43fd-84ec-7824308b8614': {
    ko: {
      name: '시트리니 크롭 자켓',
      description: '모던한 실루엣의 크롭 자켓으로 레이어링에 완벽합니다. 고급스러운 디테일과 편안한 핏이 특징입니다.',
      category: '아우터',
      materials: ['폴리에스터 85%', '면 15%'],
      tags: ['크롭', '자켓', '레이어링', '모던', '스타일리시']
    },
    en: {
      name: 'Citrinee Crop Jacket',
      description: 'Modern silhouette crop jacket perfect for layering. Features luxurious details and comfortable fit.',
      category: 'Outerwear',
      materials: ['85% Polyester', '15% Cotton'],
      tags: ['Crop', 'Jacket', 'Layering', 'Modern', 'Stylish']
    },
    zh: {
      name: 'Citrinee 短款夹克',
      description: '现代剪裁的短款夹克，非常适合层次搭配。具有奢华的细节和舒适的版型。',
      category: '外套',
      materials: ['85% 聚酯纤维', '15% 棉'],
      tags: ['短款', '夹克', '层次搭配', '现代', '时尚']
    },
    ja: {
      name: 'Citrinee クロップジャケット',
      description: 'モダンなシルエットのクロップジャケットで、レイヤリングに最適です。高級感のあるディテールと快適なフィットが特徴です。',
      category: 'アウター',
      materials: ['ポリエステル85%', 'コットン15%'],
      tags: ['クロップ', 'ジャケット', 'レイヤリング', 'モダン', 'スタイリッシュ']
    }
  },
  'a1234567-89ab-cdef-0123-456789abcdef': {
    ko: {
      name: '시트리니 스키니 진',
      description: '완벽한 핏의 스키니 진으로 다양한 스타일링이 가능합니다. 신축성 있는 원단으로 편안함과 스타일을 모두 제공합니다.',
      category: '바텀스',
      materials: ['면 78%', '폴리에스터 20%', '엘라스테인 2%'],
      tags: ['진', '스키니', '신축성', '편안함', '데일리']
    },
    en: {
      name: 'Citrinee Skinny Jeans',
      description: 'Perfect-fit skinny jeans suitable for various styling options. Stretchy fabric provides both comfort and style.',
      category: 'Bottoms',
      materials: ['78% Cotton', '20% Polyester', '2% Elastane'],
      tags: ['Jeans', 'Skinny', 'Stretch', 'Comfort', 'Daily']
    },
    zh: {
      name: 'Citrinee 紧身牛仔裤',
      description: '完美贴身的紧身牛仔裤，适合多种风格搭配。弹性面料同时提供舒适性和时尚感。',
      category: '下装',
      materials: ['78% 棉', '20% 聚酯纤维', '2% 氨纶'],
      tags: ['牛仔裤', '紧身', '弹性', '舒适', '日常']
    },
    ja: {
      name: 'Citrinee スキニージーンズ',
      description: '完璧なフィットのスキニージーンズで、様々なスタイリングが可能です。ストレッチ素材で快適さとスタイルの両方を提供します。',
      category: 'ボトムス',
      materials: ['コットン78%', 'ポリエステル20%', 'エラスタン2%'],
      tags: ['ジーンズ', 'スキニー', 'ストレッチ', '快適', 'デイリー']
    }
  },
  'b2345678-90bc-def0-1234-56789abcdef0': {
    ko: {
      name: '시트리니 아기자기 백팩',
      description: '도시적인 디자인의 실용적인 백팩입니다. 넉넉한 수납공간과 튼튼한 제작으로 일상과 여행 모두에 적합합니다.',
      category: '액세서리',
      materials: ['나일론', '가죽 트림'],
      tags: ['백팩', '실용적', '도시적', '여행', '수납']
    },
    en: {
      name: 'Citrinee Urban Backpack',
      description: 'Practical backpack with urban design. Ample storage space and durable construction suitable for both daily use and travel.',
      category: 'Accessories',
      materials: ['Nylon', 'Leather Trim'],
      tags: ['Backpack', 'Practical', 'Urban', 'Travel', 'Storage']
    },
    zh: {
      name: 'Citrinee 都市背包',
      description: '具有都市设计的实用背包。充足的储物空间和耐用的结构，适合日常使用和旅行。',
      category: '配饰',
      materials: ['尼龙', '皮革装饰'],
      tags: ['背包', '实用', '都市', '旅行', '储物']
    },
    ja: {
      name: 'Citrinee アーバンバックパック',
      description: 'アーバンデザインの実用的なバックパック。十分な収納スペースと丈夫な作りで、日常使いと旅行の両方に適しています。',
      category: 'アクセサリー',
      materials: ['ナイロン', 'レザートリム'],
      tags: ['バックパック', '実用的', 'アーバン', '旅行', '収納']
    }
  }
};

// Category localizations
export const categoryLocalizations: Record<Language, Record<string, string>> = {
  ko: {
    'Streetwear': '스트리트웨어',
    'Outerwear': '아우터',
    'Bottoms': '바텀스', 
    'Accessories': '액세서리',
    'Tops': '상의',
    'Dresses': '원피스',
    'Shoes': '신발',
    'Bags': '가방',
    'Jewelry': '주얼리',
    'Citrine Collection': '시트리니 컬렉션',
    'Urban Collection': '어반 컬렉션',
    'Premium Line': '프리미엄 라인'
  },
  en: {
    'Streetwear': 'Streetwear',
    'Outerwear': 'Outerwear', 
    'Bottoms': 'Bottoms',
    'Accessories': 'Accessories',
    'Tops': 'Tops',
    'Dresses': 'Dresses',
    'Shoes': 'Shoes',
    'Bags': 'Bags',
    'Jewelry': 'Jewelry',
    'Citrine Collection': 'Citrine Collection',
    'Urban Collection': 'Urban Collection',
    'Premium Line': 'Premium Line'
  },
  zh: {
    'Streetwear': '街头服饰',
    'Outerwear': '外套',
    'Bottoms': '下装',
    'Accessories': '配饰',
    'Tops': '上衣',
    'Dresses': '连衣裙',
    'Shoes': '鞋类',
    'Bags': '包包',
    'Jewelry': '珠宝',
    'Citrine Collection': '柠檬石系列',
    'Urban Collection': '都市系列',
    'Premium Line': '高端系列'
  },
  ja: {
    'Streetwear': 'ストリートウェア',
    'Outerwear': 'アウター',
    'Bottoms': 'ボトムス',
    'Accessories': 'アクセサリー',
    'Tops': 'トップス',
    'Dresses': 'ワンピース',
    'Shoes': 'シューズ',
    'Bags': 'バッグ',
    'Jewelry': 'ジュエリー',
    'Citrine Collection': 'シトリンコレクション',
    'Urban Collection': 'アーバンコレクション',
    'Premium Line': 'プレミアムライン'
  }
};

// Helper function to get localized product data
export function getLocalizedProduct(product: any, language: Language): any {
  const localization = productLocalizations[product.id];
  
  if (!localization || !localization[language]) {
    // Fallback to original product data if no localization exists
    return {
      ...product,
      category: categoryLocalizations[language]?.[product.category] || product.category
    };
  }

  return {
    ...product,
    name: localization[language].name,
    description: localization[language].description,
    category: localization[language].category,
    materials: localization[language].materials || product.materials,
    tags: localization[language].tags || product.tags
  };
}

// Helper function to get localized category
export function getLocalizedCategory(category: string, language: Language): string {
  return categoryLocalizations[language]?.[category] || category;
}

// Helper function to get all localized products
export function getLocalizedProducts(products: any[], language: Language): any[] {
  return products.map(product => getLocalizedProduct(product, language));
}