import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { useCart } from '@/contexts/CartContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useAuth, useLogout } from '@/hooks/useAuth';
import { useScrollDirection } from '@/hooks/useScrollDirection';
import { useLocalizedProducts } from '@/hooks/useLocalizedQuery';
import { 
  ShoppingCart, 
  Package, 
  Filter,
  Grid3X3,
  List,
  Star,
  Heart,
  Plus,
  Minus,
  User,
  LogIn,
  LogOut,
  History
} from 'lucide-react';

interface Product {
  id: string;
  name: string;
  description?: string;
  category: string;
  price: string;
  originalPrice?: string;
  sku: string;
  sizes: string[];
  colors: string[];
  materials: string[];
  stockQuantity: number;
  imageUrls: string[];
  isActive: boolean;
  isFeatured: boolean;
  tags: string[];
  weight?: string;
  dimensions?: string;
  createdAt: string;
  updatedAt: string;
}

export default function Shop() {
  const { toast } = useToast();
  const { t } = useLanguage();
  const { isHeaderVisible } = useScrollDirection();
  const [, navigate] = useLocation();
  const { cart, addToCart, getTotalItems, getTotalValue } = useCart();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('name');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [quantity, setQuantity] = useState(1);

  // Fetch localized products
  const { data: products = [], isLoading } = useLocalizedProducts() as { data: Product[], isLoading: boolean };

  // Get unique categories
  const categories = Array.from(new Set(products.map(product => product.category)));

  // Filter and sort products
  const filteredProducts = products
    .filter(product => filterCategory === 'all' || product.category === filterCategory)
    .sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'price-low':
          return parseFloat(a.price) - parseFloat(b.price);
        case 'price-high':
          return parseFloat(b.price) - parseFloat(a.price);
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        default:
          return 0;
      }
    });

  // Group products by category for display
  const productsByCategory = categories.reduce((acc, category) => {
    acc[category] = filteredProducts.filter(product => product.category === category);
    return acc;
  }, {} as Record<string, Product[]>);

  const handleAddToCart = (product: Product, size?: string, color?: string) => {
    const cartItem = {
      productId: product.id,
      productName: product.name,
      quantity,
      size,
      color,
      price: parseFloat(product.price),
      imageUrl: product.imageUrls[0] || ''
    };

    addToCart(cartItem);

    toast({
      title: t('toast.addedToCart'),
      description: t('toast.addedToCartDesc', product.name),
    });

    // Reset selections
    setSelectedProduct(null);
    setSelectedSize('');
    setSelectedColor('');
    setQuantity(1);
  };

  const getDiscountPercentage = (originalPrice: string, currentPrice: string) => {
    const original = parseFloat(originalPrice);
    const current = parseFloat(currentPrice);
    return Math.round(((original - current) / original) * 100);
  };

  const getTotalCartItems = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  const getTotalCartValue = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 dark:from-gray-900 dark:to-black">
        <div className="text-xl font-semibold text-orange-600">{t('common.loading')}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 dark:from-gray-900 dark:to-black">
      {/* Header */}
      <div className={`bg-white/90 dark:bg-black/90 backdrop-blur-sm shadow-lg sticky top-0 z-50 transition-transform duration-300 ease-in-out md:transform-none ${
        isHeaderVisible ? 'transform translate-y-0' : 'transform -translate-y-full md:translate-y-0'
      }`}>
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <Link href="/">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent cursor-pointer hover:scale-105 transition-transform duration-300">
                  CITRINEE SHOP
                </h1>
              </Link>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                {t('shop.description')}
              </p>
            </div>
            
            {/* User Actions & Cart Summary */}
            <UserAuthSection />
          </div>

          {/* Filters and Controls */}
          <div className="flex flex-col sm:flex-row gap-4 mt-6">
            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder={t('filter.category')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('filter.all')}</SelectItem>
                {categories.map(category => (
                  <SelectItem key={category} value={category}>{category}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder={t('filter.sortBy')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">{t('filter.name')}</SelectItem>
                <SelectItem value="price-low">{t('filter.priceLow')}</SelectItem>
                <SelectItem value="price-high">{t('filter.priceHigh')}</SelectItem>
                <SelectItem value="newest">{t('filter.newest')}</SelectItem>
              </SelectContent>
            </Select>

            <div className="flex gap-2">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('grid')}
                data-testid="button-grid-view"
              >
                <Grid3X3 className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('list')}
                data-testid="button-list-view"
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {filterCategory === 'all' ? (
          // Show products by category
          <div className="space-y-12">
            {categories.map(category => (
              <div key={category} className="space-y-6">
                <div className="text-center">
                  <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                    {category}
                  </h2>
                  <div className="w-24 h-1 bg-gradient-to-r from-orange-500 to-amber-500 mx-auto rounded"></div>
                </div>

                <div className={`grid ${
                  viewMode === 'grid' 
                    ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' 
                    : 'grid-cols-1'
                } gap-6`}>
                  {productsByCategory[category]?.map(product => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      viewMode={viewMode}
                      t={t}
                      onAddToCart={() => {
                        if (product.sizes.length > 0 || product.colors.length > 0) {
                          setSelectedProduct(product);
                        } else {
                          handleAddToCart(product);
                        }
                      }}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          // Show filtered products
          <div className={`grid ${
            viewMode === 'grid' 
              ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' 
              : 'grid-cols-1'
          } gap-6`}>
            {filteredProducts.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                viewMode={viewMode}
                t={t}
                onAddToCart={() => {
                  if (product.sizes.length > 0 || product.colors.length > 0) {
                    setSelectedProduct(product);
                  } else {
                    handleAddToCart(product);
                  }
                }}
              />
            ))}
          </div>
        )}

        {filteredProducts.length === 0 && (
          <div className="text-center py-16">
            <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-400 mb-2">
              상품이 없습니다
            </h3>
            <p className="text-gray-500 dark:text-gray-500">
              다른 카테고리를 선택해보세요.
            </p>
          </div>
        )}
      </div>

      {/* Product Selection Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-lg">
            <CardHeader>
              <CardTitle>{selectedProduct.name}</CardTitle>
              <CardDescription>옵션을 선택하고 장바구니에 추가하세요</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {selectedProduct.sizes.length > 0 && (
                <div>
                  <label className="text-sm font-medium">사이즈</label>
                  <Select value={selectedSize} onValueChange={setSelectedSize}>
                    <SelectTrigger>
                      <SelectValue placeholder={t('product.selectSize')} />
                    </SelectTrigger>
                    <SelectContent>
                      {selectedProduct.sizes.map(size => (
                        <SelectItem key={size} value={size}>{size}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {selectedProduct.colors.length > 0 && (
                <div>
                  <label className="text-sm font-medium">색상</label>
                  <Select value={selectedColor} onValueChange={setSelectedColor}>
                    <SelectTrigger>
                      <SelectValue placeholder={t('product.selectColor')} />
                    </SelectTrigger>
                    <SelectContent>
                      {selectedProduct.colors.map(color => (
                        <SelectItem key={color} value={color}>{color}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div>
                <label className="text-sm font-medium">수량</label>
                <div className="flex items-center gap-2 mt-1">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    data-testid="button-decrease-quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  <span className="w-12 text-center font-semibold">{quantity}</span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setQuantity(Math.min(selectedProduct.stockQuantity, quantity + 1))}
                    data-testid="button-increase-quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div className="flex gap-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setSelectedProduct(null)}
                  className="flex-1"
                  data-testid="button-cancel"
                >
                  취소
                </Button>
                <Button
                  onClick={() => handleAddToCart(selectedProduct, selectedSize, selectedColor)}
                  disabled={
                    (selectedProduct.sizes.length > 0 && !selectedSize) ||
                    (selectedProduct.colors.length > 0 && !selectedColor)
                  }
                  className="flex-1 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600"
                  data-testid="button-add-to-cart"
                >
                  장바구니 추가
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

interface ProductCardProps {
  product: Product;
  viewMode: 'grid' | 'list';
  onAddToCart: () => void;
  t: (key: string) => string;
}

function ProductCard({ product, viewMode, onAddToCart, t }: ProductCardProps) {
  const isOnSale = product.originalPrice && parseFloat(product.originalPrice) > parseFloat(product.price);
  const discountPercentage = isOnSale ? 
    Math.round(((parseFloat(product.originalPrice!) - parseFloat(product.price)) / parseFloat(product.originalPrice!)) * 100) : 0;

  if (viewMode === 'list') {
    return (
      <Card className="bg-white/90 dark:bg-black/90 backdrop-blur-sm hover:shadow-xl transition-all duration-300">
        <div className="flex flex-col sm:flex-row">
          <div className="relative sm:w-48 h-48">
            <Link href={`/product/${product.id}`}>
              <img
                src={product.imageUrls[0] || '/placeholder-image.jpg'}
                alt={product.name}
                className="w-full h-full object-cover rounded-t-lg sm:rounded-l-lg sm:rounded-t-none cursor-pointer hover:scale-105 transition-transform duration-300"
                data-testid={`product-image-list-${product.id}`}
              />
            </Link>
            {product.isFeatured && (
              <Badge className="absolute top-2 left-2 bg-orange-500">추천</Badge>
            )}
            {isOnSale && (
              <Badge className="absolute top-2 right-2 bg-red-500">-{discountPercentage}%</Badge>
            )}
          </div>
          <div className="flex-1 p-6">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Link href={`/product/${product.id}`}>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white hover:text-orange-600 cursor-pointer transition-colors" data-testid={`product-name-list-${product.id}`}>
                      {product.name}
                    </h3>
                  </Link>
                  <Badge variant="outline">{product.category}</Badge>
                </div>
                <p className="text-gray-600 dark:text-gray-400 text-sm mb-3">
                  {product.description}
                </p>
                <div className="flex flex-wrap gap-2 mb-3">
                  {product.sizes.length > 0 && (
                    <div className="text-xs text-gray-500">
                      사이즈: {product.sizes.join(', ')}
                    </div>
                  )}
                  {product.colors.length > 0 && (
                    <div className="text-xs text-gray-500">
                      색상: {product.colors.join(', ')}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold text-orange-600">
                    ₱{parseFloat(product.price).toFixed(2)}
                  </span>
                  {isOnSale && (
                    <span className="text-lg text-gray-500 line-through">
                      ₱{parseFloat(product.originalPrice!).toFixed(2)}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex flex-col items-end gap-3">
                <div className={`text-sm font-semibold ${
                  product.stockQuantity < 10 ? 'text-red-600' : 
                  product.stockQuantity < 50 ? 'text-yellow-600' : 'text-green-600'
                }`}>
                  재고: {product.stockQuantity}
                </div>
                <Button
                  onClick={onAddToCart}
                  disabled={product.stockQuantity === 0}
                  className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600"
                  data-testid={`button-add-cart-${product.id}`}
                >
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  장바구니
                </Button>
              </div>
            </div>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="bg-white/90 dark:bg-black/90 backdrop-blur-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
      <div className="relative">
        <Link href={`/product/${product.id}`}>
          <img
            src={product.imageUrls[0] || '/placeholder-image.jpg'}
            alt={product.name}
            className="w-full h-64 object-cover rounded-t-lg cursor-pointer hover:scale-105 transition-transform duration-300"
            data-testid={`product-image-${product.id}`}
          />
        </Link>
        {product.isFeatured && (
          <Badge className="absolute top-2 left-2 bg-orange-500">추천</Badge>
        )}
        {isOnSale && (
          <Badge className="absolute top-2 right-2 bg-red-500">-{discountPercentage}%</Badge>
        )}
      </div>
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          <Badge variant="outline" className="text-xs">{product.category}</Badge>
          <div className={`text-xs font-semibold ${
            product.stockQuantity < 10 ? 'text-red-600' : 
            product.stockQuantity < 50 ? 'text-yellow-600' : 'text-green-600'
          }`}>
            재고 {product.stockQuantity}
          </div>
        </div>
        
        <Link href={`/product/${product.id}`}>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2 hover:text-orange-600 cursor-pointer transition-colors" data-testid={`product-name-${product.id}`}>
            {product.name}
          </h3>
        </Link>
        
        {product.description && (
          <p className="text-gray-600 dark:text-gray-400 text-sm mb-3 line-clamp-2">
            {product.description}
          </p>
        )}

        <div className="flex items-center justify-between mb-4">
          <div>
            <span className="text-xl font-bold text-orange-600">
              ₱{parseFloat(product.price).toFixed(2)}
            </span>
            {isOnSale && (
              <div className="text-sm text-gray-500 line-through">
                ₱{parseFloat(product.originalPrice!).toFixed(2)}
              </div>
            )}
          </div>
        </div>

        <Button
          onClick={onAddToCart}
          disabled={product.stockQuantity === 0}
          className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600"
          data-testid={`button-add-cart-${product.id}`}
        >
          <ShoppingCart className="w-4 h-4 mr-2" />
          {product.stockQuantity === 0 ? t('product.outOfStock') : t('cart.addToCart')}
        </Button>
      </CardContent>
    </Card>
  );
}

function UserAuthSection() {
  const { cart, getTotalItems, getTotalValue } = useCart();
  const { customer, isLoading, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const { t } = useLanguage();
  const logoutMutation = useLogout();

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  return (
    <div className="flex items-center gap-4">
      {/* User Authentication */}
      <div className="flex items-center gap-2">
        {isLoading ? (
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 animate-spin rounded-full border-2 border-orange-500 border-t-transparent"></div>
            <span className="text-sm text-gray-600">{t('common.loading')}</span>
          </div>
        ) : isAuthenticated && customer ? (
          <div className="flex items-center gap-3">
            <div className="text-sm">
              <div className="font-semibold text-gray-900 dark:text-white">
                {customer.firstName} {customer.lastName}
              </div>
              <div className="text-gray-600 dark:text-gray-400 text-xs">
                {customer.email}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Link href="/orders">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2"
                  data-testid="button-order-history"
                >
                  <History className="w-4 h-4" />
                  {t('nav.orderHistory')}
                </Button>
              </Link>
              <Link href="/wishlist">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2"
                  data-testid="button-wishlist"
                >
                  <Heart className="w-4 h-4" />
                  {t('nav.wishlist')}
                </Button>
              </Link>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                disabled={logoutMutation.isPending}
                className="flex items-center gap-2"
                data-testid="button-logout"
              >
                <LogOut className="w-4 h-4" />
                {logoutMutation.isPending ? t('common.loading') : t('auth.logout')}
              </Button>
            </div>
          </div>
        ) : (
          <>
            <Link href="/auth/login">
              <Button variant="outline" size="sm" className="flex items-center gap-2">
                <LogIn className="w-4 h-4" />
                {t('auth.login')}
              </Button>
            </Link>
            <Link href="/auth/register">
              <Button size="sm" className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600">
                <User className="w-4 h-4 mr-2" />
                {t('auth.register')}
              </Button>
            </Link>
          </>
        )}
      </div>
      
      {/* Cart Summary */}
      {cart.length > 0 && (
        <div 
          className="bg-gradient-to-r from-orange-500 to-amber-500 text-white px-4 py-2 rounded-lg cursor-pointer hover:from-orange-600 hover:to-amber-600 transition-all duration-200"
          onClick={() => navigate('/checkout')}
          data-testid="cart-summary-checkout"
        >
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5" />
            <span className="font-semibold">
              {getTotalItems()}{t('cart.items')} · ₱{getTotalValue().toFixed(2)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}