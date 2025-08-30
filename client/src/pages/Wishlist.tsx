import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/hooks/useAuth';
import { apiRequest } from '@/lib/queryClient';
import { Heart, ShoppingCart, Trash2, ArrowLeft, Store } from 'lucide-react';
import { Link } from 'wouter';
import { useLanguage } from '@/contexts/LanguageContext';

interface WishlistItem {
  id: string;
  customerId: string;
  productId: string;
  addedAt: string;
}

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  discountPrice?: number;
  category: string;
  sizes: string[];
  colors: string[];
  imageUrls: string[];
  stockQuantity: number;
  isActive: boolean;
}

export default function Wishlist() {
  const { toast } = useToast();
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const { t } = useLanguage();

  // 찜상품 목록 조회
  const { data: wishlistItems = [], isLoading, error } = useQuery<WishlistItem[]>({
    queryKey: ['/api/wishlist'],
    enabled: isAuthenticated,
  });

  // 찜상품에서 제거
  const removeFromWishlistMutation = useMutation({
    mutationFn: async (productId: string) => {
      await apiRequest("DELETE", `/api/wishlist/${productId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/wishlist'] });
      toast({
        title: t('toast.removedFromWishlist'),
        description: t('toast.removedFromWishlistDesc', '상품'),
      });
    },
    onError: () => {
      toast({
        title: t('common.error'),
        description: t('toast.removedFromWishlist') + ' ' + t('common.error'),
        variant: "destructive",
      });
    }
  });

  // 장바구니에 추가
  const handleAddToCart = async (product: Product) => {
    const cartItem = {
      productId: product.id,
      productName: product.name,
      quantity: 1,
      size: product.sizes && product.sizes.length > 0 ? product.sizes[0] : undefined,
      color: product.colors && product.colors.length > 0 ? product.colors[0] : undefined,
      price: product.discountPrice || product.price,
      imageUrl: product.imageUrls && product.imageUrls.length > 0 ? product.imageUrls[0] : '',
    };

    addToCart(cartItem);
    toast({
      title: t('toast.addedToCart'),
      description: t('toast.addedToCartDesc', product.name),
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">{t('auth.loginRequired')}</h1>
          <p className="text-gray-600 mb-6">{t('auth.loginRequired')}</p>
          <Link href="/auth/login">
            <Button>{t('nav.login')}</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, index) => (
              <div key={index} className="h-80 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">{t('common.error')}</h1>
          <p className="text-gray-600">{t('wishlist.empty')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2" data-testid="wishlist-title">내 찜상품</h1>
          <p className="text-gray-600">마음에 든 상품들을 모아보세요</p>
        </div>
        
        {/* 쇼핑 계속하기 버튼 */}
        <Link href="/shop">
          <Button variant="outline" className="flex items-center gap-2 hover:bg-orange-50 border-orange-200" data-testid="button-continue-shopping">
            <Store className="w-4 h-4" />
            쇼핑 계속하기
          </Button>
        </Link>
      </div>

      {wishlistItems.length === 0 ? (
        <div className="text-center py-12">
          <Heart className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <h2 className="text-xl font-semibold mb-2">찜상품이 없습니다</h2>
          <p className="text-gray-600 mb-6">마음에 드는 상품을 찜해보세요!</p>
          <Link href="/shop">
            <Button data-testid="button-go-shopping">쇼핑하러 가기</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlistItems.map((item) => (
            <WishlistCard 
              key={item.id} 
              item={item} 
              onRemove={() => removeFromWishlistMutation.mutate(item.productId)}
              onAddToCart={handleAddToCart}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface WishlistCardProps {
  item: WishlistItem;
  onRemove: () => void;
  onAddToCart: (product: Product) => void;
}

function WishlistCard({ item, onRemove, onAddToCart }: WishlistCardProps) {
  // 상품 정보 조회
  const { data: product, isLoading } = useQuery<Product>({
    queryKey: ['/api/products', item.productId],
  });

  if (isLoading || !product) {
    return (
      <Card className="animate-pulse">
        <div className="h-48 bg-gray-200 rounded-t-lg"></div>
        <CardContent className="p-4">
          <div className="h-4 bg-gray-200 rounded mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-2/3"></div>
        </CardContent>
      </Card>
    );
  }

  const currentPrice = product.discountPrice || product.price;
  const originalPrice = product.price;
  const discountPercent = product.discountPrice 
    ? Math.round(((originalPrice - currentPrice) / originalPrice) * 100)
    : 0;

  return (
    <Card className="group hover:shadow-lg transition-shadow duration-300">
      <div className="relative overflow-hidden rounded-t-lg">
        <Link href={`/product/${product.id}`}>
          <img
            src={product.imageUrls && product.imageUrls.length > 0 ? product.imageUrls[0] : ''}
            alt={product.name}
            className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </Link>
        {discountPercent > 0 && (
          <div className="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 rounded text-sm font-medium">
            -{discountPercent}%
          </div>
        )}
        <button
          onClick={onRemove}
          className="absolute top-2 right-2 p-2 bg-white rounded-full shadow-md hover:bg-gray-50 transition-colors"
          data-testid={`button-remove-${product.id}`}
        >
          <Trash2 className="w-4 h-4 text-gray-600" />
        </button>
      </div>
      
      <CardContent className="p-4">
        <div className="mb-2">
          <span className="text-sm text-gray-500">{product.category}</span>
        </div>
        
        <Link href={`/product/${product.id}`}>
          <h3 className="font-semibold mb-2 hover:text-orange-600 transition-colors" data-testid={`product-name-${product.id}`}>
            {product.name}
          </h3>
        </Link>
        
        <div className="flex items-center gap-2 mb-3">
          <span className="text-lg font-bold text-orange-600" data-testid={`product-price-${product.id}`}>
            ₱{Number(currentPrice).toFixed(2)}
          </span>
          {discountPercent > 0 && (
            <span className="text-sm text-gray-500 line-through">
              ₱{Number(originalPrice).toFixed(2)}
            </span>
          )}
        </div>

        <div className="space-y-2">
          <Button 
            onClick={() => onAddToCart(product)}
            className="w-full"
            disabled={product.stockQuantity === 0}
            data-testid={`button-add-to-cart-${product.id}`}
          >
            <ShoppingCart className="w-4 h-4 mr-2" />
            {product.stockQuantity === 0 ? '품절' : '장바구니에 담기'}
          </Button>
        </div>
        
        <div className="text-xs text-gray-500 mt-2">
          찜한 날짜: {new Date(item.addedAt).toLocaleDateString('ko-KR')}
        </div>
      </CardContent>
    </Card>
  );
}