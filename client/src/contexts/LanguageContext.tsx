import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type Language = 'ko' | 'en' | 'zh' | 'ja';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, ...args: string[]) => string;
}

const translations = {
  ko: {
    // Navigation
    'nav.home': '홈',
    'nav.shop': '쇼핑',
    'nav.wishlist': '찜상품',
    'nav.cart': '장바구니',
    'nav.orders': '주문내역',
    'nav.login': '로그인',
    'nav.register': '회원가입',
    'nav.logout': '로그아웃',
    'nav.admin': '관리자',
    'nav.profile': '프로필',
    
    // Product
    'product.addToCart': '장바구니에 담기',
    'product.addToWishlist': '찜하기',
    'product.removeFromWishlist': '찜 해제',
    'product.selectSize': '사이즈 선택',
    'product.selectColor': '색상 선택',
    'product.quantity': '수량',
    'product.price': '가격',
    'product.sale': '할인',
    'product.soldOut': '품절',
    
    // Cart
    'cart.title': '장바구니',
    'cart.empty': '장바구니가 비어있습니다',
    'cart.continueShopping': '쇼핑 계속하기',
    'cart.checkout': '결제하기',
    'cart.total': '총 금액',
    'cart.remove': '삭제',
    
    // Wishlist
    'wishlist.title': '찜상품',
    'wishlist.continueShopping': '쇼핑 계속하기',
    'wishlist.empty': '찜상품이 없습니다',
    'wishlist.emptyDesc': '마음에 드는 상품을 찜해보세요!',
    'wishlist.addedDate': '찜한 날짜',
    
    // Orders
    'orders.title': '주문내역',
    'orders.orderNumber': '주문번호',
    'orders.date': '주문일자',
    'orders.status': '상태',
    'orders.total': '총 금액',
    'orders.empty': '주문내역이 없습니다',
    'orders.statusPending': '주문 대기',
    'orders.statusProcessing': '처리 중',
    'orders.statusShipped': '배송 중',
    'orders.statusDelivered': '배송 완료',
    'orders.statusCancelled': '주문 취소',
    
    // Toast messages for returns
    'toast.returnRequested': '반품 요청 완료',
    'toast.returnRequestedDesc': '반품 요청이 성공적으로 접수되었습니다.',
    'toast.returnFailed': '반품 요청 실패',
    'toast.returnFailedDesc': '반품 요청 처리 중 오류가 발생했습니다.',
    
    // Auth
    'auth.loginRequired': '로그인이 필요합니다',
    'auth.email': '이메일',
    'auth.password': '비밀번호',
    'auth.firstName': '이름',
    'auth.lastName': '성',
    'auth.phone': '전화번호',
    'auth.address': '주소',
    
    // Toast messages
    'toast.addedToCart': '장바구니에 추가됨',
    'toast.addedToCartDesc': '{0}이(가) 장바구니에 추가되었습니다.',
    'toast.addedToWishlist': '찜상품에 추가됨',
    'toast.addedToWishlistDesc': '{0}이(가) 찜상품에 추가되었습니다.',
    'toast.removedFromWishlist': '찜상품에서 제거됨',
    'toast.removedFromWishlistDesc': '{0}이(가) 찜상품에서 제거되었습니다.',
    
    // Filters and sorting
    'filter.category': '카테고리',
    'filter.all': '전체',
    'filter.sortBy': '정렬',
    'filter.name': '이름순',
    'filter.priceLow': '저가순',
    'filter.priceHigh': '고가순',
    'filter.newest': '최신순',
    'filter.viewMode': '보기 모드',
    'filter.grid': '그리드',
    'filter.list': '리스트',
    
    // Shop
    'shop.description': '최신 스트리트웨어와 액세서리를 만나보세요',
    'shop.itemCount': '{0}개 상품',
    'shop.discount': '{0}% 할인',
    
    // Common
    'common.loading': '로딩 중...',
    'common.error': '오류 발생',
    'common.success': '성공',
    'common.cancel': '취소',
    'common.confirm': '확인',
    'common.save': '저장',
    'common.delete': '삭제',
    'common.edit': '편집',
  },
  
  en: {
    // Navigation
    'nav.home': 'Home',
    'nav.shop': 'Shop',
    'nav.wishlist': 'Wishlist',
    'nav.cart': 'Cart',
    'nav.orders': 'Orders',
    'nav.login': 'Login',
    'nav.register': 'Register',
    'nav.logout': 'Logout',
    'nav.admin': 'Admin',
    'nav.profile': 'Profile',
    
    // Product
    'product.addToCart': 'Add to Cart',
    'product.addToWishlist': 'Add to Wishlist',
    'product.removeFromWishlist': 'Remove from Wishlist',
    'product.selectSize': 'Select Size',
    'product.selectColor': 'Select Color',
    'product.quantity': 'Quantity',
    'product.price': 'Price',
    'product.sale': 'Sale',
    'product.soldOut': 'Sold Out',
    
    // Cart
    'cart.title': 'Shopping Cart',
    'cart.empty': 'Your cart is empty',
    'cart.continueShopping': 'Continue Shopping',
    'cart.checkout': 'Checkout',
    'cart.total': 'Total',
    'cart.remove': 'Remove',
    
    // Wishlist
    'wishlist.title': 'Wishlist',
    'wishlist.continueShopping': 'Continue Shopping',
    'wishlist.empty': 'Your wishlist is empty',
    'wishlist.emptyDesc': 'Save your favorite items here!',
    'wishlist.addedDate': 'Added Date',
    
    // Orders
    'orders.title': 'Order History',
    'orders.orderNumber': 'Order Number',
    'orders.date': 'Order Date',
    'orders.status': 'Status',
    'orders.total': 'Total',
    'orders.empty': 'No orders found',
    'orders.statusPending': 'Pending',
    'orders.statusProcessing': 'Processing',
    'orders.statusShipped': 'Shipped',
    'orders.statusDelivered': 'Delivered',
    'orders.statusCancelled': 'Cancelled',
    
    // Toast messages for returns
    'toast.returnRequested': 'Return Requested',
    'toast.returnRequestedDesc': 'Your return request has been submitted successfully.',
    'toast.returnFailed': 'Return Request Failed',
    'toast.returnFailedDesc': 'An error occurred while processing your return request.',
    
    // Auth
    'auth.loginRequired': 'Login Required',
    'auth.email': 'Email',
    'auth.password': 'Password',
    'auth.firstName': 'First Name',
    'auth.lastName': 'Last Name',
    'auth.phone': 'Phone',
    'auth.address': 'Address',
    
    // Toast messages
    'toast.addedToCart': 'Added to Cart',
    'toast.addedToCartDesc': '{0} has been added to your cart.',
    'toast.addedToWishlist': 'Added to Wishlist',
    'toast.addedToWishlistDesc': '{0} has been added to your wishlist.',
    'toast.removedFromWishlist': 'Removed from Wishlist',
    'toast.removedFromWishlistDesc': '{0} has been removed from your wishlist.',
    
    // Filters and sorting
    'filter.category': 'Category',
    'filter.all': 'All',
    'filter.sortBy': 'Sort By',
    'filter.name': 'Name',
    'filter.priceLow': 'Price: Low to High',
    'filter.priceHigh': 'Price: High to Low',
    'filter.newest': 'Newest',
    'filter.viewMode': 'View Mode',
    'filter.grid': 'Grid',
    'filter.list': 'List',
    
    // Shop
    'shop.description': 'Discover the latest streetwear and accessories',
    'shop.itemCount': '{0} items',
    'shop.discount': '{0}% off',
    
    // Common
    'common.loading': 'Loading...',
    'common.error': 'Error',
    'common.success': 'Success',
    'common.cancel': 'Cancel',
    'common.confirm': 'Confirm',
    'common.save': 'Save',
    'common.delete': 'Delete',
    'common.edit': 'Edit',
  },
  
  zh: {
    // Navigation
    'nav.home': '首页',
    'nav.shop': '购物',
    'nav.wishlist': '收藏',
    'nav.cart': '购物车',
    'nav.orders': '订单记录',
    'nav.login': '登录',
    'nav.register': '注册',
    'nav.logout': '登出',
    'nav.admin': '管理员',
    'nav.profile': '个人资料',
    
    // Product
    'product.addToCart': '加入购物车',
    'product.addToWishlist': '加入收藏',
    'product.removeFromWishlist': '取消收藏',
    'product.selectSize': '选择尺寸',
    'product.selectColor': '选择颜色',
    'product.quantity': '数量',
    'product.price': '价格',
    'product.sale': '特价',
    'product.soldOut': '售罄',
    
    // Cart
    'cart.title': '购物车',
    'cart.empty': '购物车为空',
    'cart.continueShopping': '继续购物',
    'cart.checkout': '结账',
    'cart.total': '总计',
    'cart.remove': '删除',
    
    // Wishlist
    'wishlist.title': '收藏',
    'wishlist.continueShopping': '继续购物',
    'wishlist.empty': '收藏为空',
    'wishlist.emptyDesc': '收藏您喜欢的商品！',
    'wishlist.addedDate': '收藏日期',
    
    // Orders
    'orders.title': '订单记录',
    'orders.orderNumber': '订单号',
    'orders.date': '订单日期',
    'orders.status': '状态',
    'orders.total': '总计',
    'orders.empty': '没有订单记录',
    'orders.statusPending': '等待处理',
    'orders.statusProcessing': '处理中',
    'orders.statusShipped': '已发货',
    'orders.statusDelivered': '已送达',
    'orders.statusCancelled': '已取消',
    
    // Toast messages for returns
    'toast.returnRequested': '退货请求已提交',
    'toast.returnRequestedDesc': '您的退货请求已成功提交。',
    'toast.returnFailed': '退货请求失败',
    'toast.returnFailedDesc': '处理您的退货请求时发生错误。',
    
    // Auth
    'auth.loginRequired': '需要登录',
    'auth.email': '邮箱',
    'auth.password': '密码',
    'auth.firstName': '名',
    'auth.lastName': '姓',
    'auth.phone': '电话',
    'auth.address': '地址',
    
    // Toast messages
    'toast.addedToCart': '已加入购物车',
    'toast.addedToCartDesc': '{0}已加入购物车。',
    'toast.addedToWishlist': '已加入收藏',
    'toast.addedToWishlistDesc': '{0}已加入您的收藏。',
    'toast.removedFromWishlist': '已从收藏中移除',
    'toast.removedFromWishlistDesc': '{0}已从您的收藏中移除。',
    
    // Filters and sorting
    'filter.category': '分类',
    'filter.all': '全部',
    'filter.sortBy': '排序',
    'filter.name': '名称',
    'filter.priceLow': '价格：低到高',
    'filter.priceHigh': '价格：高到低',
    'filter.newest': '最新',
    'filter.viewMode': '视图模式',
    'filter.grid': '网格',
    'filter.list': '列表',
    
    // Shop
    'shop.description': '发现最新的街头服饰和配饰',
    'shop.itemCount': '{0}件商品',
    'shop.discount': '折扣{0}%',
    
    // Common
    'common.loading': '加载中...',
    'common.error': '错误',
    'common.success': '成功',
    'common.cancel': '取消',
    'common.confirm': '确认',
    'common.save': '保存',
    'common.delete': '删除',
    'common.edit': '编辑',
  },
  
  ja: {
    // Navigation
    'nav.home': 'ホーム',
    'nav.shop': 'ショップ',
    'nav.wishlist': 'お気に入り',
    'nav.cart': 'カート',
    'nav.orders': '注文履歴',
    'nav.login': 'ログイン',
    'nav.register': '会員登録',
    'nav.logout': 'ログアウト',
    'nav.admin': '管理者',
    'nav.profile': 'プロフィール',
    
    // Product
    'product.addToCart': 'カートに追加',
    'product.addToWishlist': 'お気に入りに追加',
    'product.removeFromWishlist': 'お気に入りから削除',
    'product.selectSize': 'サイズを選択',
    'product.selectColor': '色を選択',
    'product.quantity': '数量',
    'product.price': '価格',
    'product.sale': 'セール',
    'product.soldOut': '売り切れ',
    
    // Cart
    'cart.title': 'ショッピングカート',
    'cart.empty': 'カートが空です',
    'cart.continueShopping': 'ショッピングを続ける',
    'cart.checkout': 'チェックアウト',
    'cart.total': '合計',
    'cart.remove': '削除',
    
    // Wishlist
    'wishlist.title': 'お気に入り',
    'wishlist.continueShopping': 'ショッピングを続ける',
    'wishlist.empty': 'お気に入りが空です',
    'wishlist.emptyDesc': 'お気に入りの商品を保存してください！',
    'wishlist.addedDate': '追加日',
    
    // Orders
    'orders.title': '注文履歴',
    'orders.orderNumber': '注文番号',
    'orders.date': '注文日',
    'orders.status': 'ステータス',
    'orders.total': '合計',
    'orders.empty': '注文履歴がありません',
    'orders.statusPending': '注文待ち',
    'orders.statusProcessing': '処理中',
    'orders.statusShipped': '配送中',
    'orders.statusDelivered': '配送完了',
    'orders.statusCancelled': 'キャンセル済み',
    
    // Toast messages for returns
    'toast.returnRequested': '返品リクエスト完了',
    'toast.returnRequestedDesc': '返品リクエストが正常に提出されました。',
    'toast.returnFailed': '返品リクエスト失敗',
    'toast.returnFailedDesc': '返品リクエストの処理中にエラーが発生しました。',
    
    // Auth
    'auth.loginRequired': 'ログインが必要です',
    'auth.email': 'メール',
    'auth.password': 'パスワード',
    'auth.firstName': '名前',
    'auth.lastName': '姓',
    'auth.phone': '電話番号',
    'auth.address': '住所',
    
    // Toast messages
    'toast.addedToCart': 'カートに追加しました',
    'toast.addedToCartDesc': '{0}をカートに追加しました。',
    'toast.addedToWishlist': 'お気に入りに追加しました',
    'toast.addedToWishlistDesc': '{0}をお気に入りに追加しました。',
    'toast.removedFromWishlist': 'お気に入りから削除しました',
    'toast.removedFromWishlistDesc': '{0}をお気に入りから削除しました。',
    
    // Filters and sorting
    'filter.category': 'カテゴリー',
    'filter.all': 'すべて',
    'filter.sortBy': '並び替え',
    'filter.name': '名前',
    'filter.priceLow': '価格：安い順',
    'filter.priceHigh': '価格：高い順',
    'filter.newest': '新しい順',
    'filter.viewMode': '表示モード',
    'filter.grid': 'グリッド',
    'filter.list': 'リスト',
    
    // Shop
    'shop.description': '最新のストリートウェアとアクセサリーを発見してください',
    'shop.itemCount': '{0}個の商品',
    'shop.discount': '{0}%オフ',
    
    // Common
    'common.loading': '読み込み中...',
    'common.error': 'エラー',
    'common.success': '成功',
    'common.cancel': 'キャンセル',
    'common.confirm': '確認',
    'common.save': '保存',
    'common.delete': '削除',
    'common.edit': '編集',
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>('ko');

  useEffect(() => {
    // Load saved language from localStorage
    const savedLanguage = localStorage.getItem('language') as Language;
    if (savedLanguage && ['ko', 'en', 'zh', 'ja'].includes(savedLanguage)) {
      setLanguageState(savedLanguage);
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('language', lang);
  };

  const t = (key: string, ...args: string[]): string => {
    let translation = translations[language][key as keyof typeof translations[typeof language]] || key;
    
    // Simple placeholder replacement for {0}, {1}, etc.
    args.forEach((arg, index) => {
      translation = translation.replace(`{${index}}`, arg);
    });
    
    return translation;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}