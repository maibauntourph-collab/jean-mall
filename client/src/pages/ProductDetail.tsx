import React, { useState, useEffect } from 'react';
import { useLocation, useParams, Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useCart } from '@/contexts/CartContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Plus, Minus, ShoppingCart, Heart, Share2, Star } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
import { useAuth } from '@/hooks/useAuth';
import { Badge } from '@/components/ui/badge';
import { useLanguage } from '@/contexts/LanguageContext';
import { useLocalizedProduct } from '@/hooks/useLocalizedQuery';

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
  rating?: number;
  reviewCount?: number;
}

export default function ProductDetail() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const { t } = useLanguage();
  
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  // ID가 없으면 홈으로 리다이렉트
  if (!id) {
    navigate('/');
    return null;
  }

  const { data: product, isLoading, error } = useLocalizedProduct(id);

  // 찜상품 여부 확인
  const { data: wishlistData } = useQuery<{ isInWishlist: boolean }>({
    queryKey: ['/api/wishlist/check', id],
    enabled: !!id && isAuthenticated,
  });

  const isInWishlist = wishlistData?.isInWishlist || false;

  // 찜상품 추가
  const addToWishlistMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", `/api/wishlist/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/wishlist/check', id] });
      queryClient.invalidateQueries({ queryKey: ['/api/wishlist'] });
      toast({
        title: t('toast.addedToWishlist'),
        description: t('toast.addedToWishlistDesc', product?.name || ''),
      });
    },
    onError: () => {
      toast({
        title: t('common.error'),
        description: t('toast.addedToWishlist') + ' ' + t('common.error'),
        variant: "destructive",
      });
    }
  });

  // 찜상품 제거
  const removeFromWishlistMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", `/api/wishlist/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/wishlist/check', id] });
      queryClient.invalidateQueries({ queryKey: ['/api/wishlist'] });
      toast({
        title: t('toast.removedFromWishlist'),
        description: t('toast.removedFromWishlistDesc', product?.name || ''),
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

  const handleWishlistToggle = () => {
    if (!isAuthenticated) {
      toast({
        title: t('auth.loginRequired'),
        description: t('auth.loginRequired'),
        variant: "destructive",
      });
      return;
    }

    if (isInWishlist) {
      removeFromWishlistMutation.mutate();
    } else {
      addToWishlistMutation.mutate();
    }
  };

  useEffect(() => {
    if (product) {
      // 기본값 설정
      if (product.sizes && product.sizes.length > 0 && !selectedSize) {
        setSelectedSize(product.sizes[0]);
      }
      if (product.colors && product.colors.length > 0 && !selectedColor) {
        setSelectedColor(product.colors[0]);
      }
    }
  }, [product, selectedSize, selectedColor]);

  const handleQuantityChange = (newQuantity: number) => {
    if (newQuantity >= 1 && newQuantity <= (product?.stockQuantity || 0)) {
      setQuantity(newQuantity);
    }
  };

  const handleAddToCart = () => {
    if (!product) return;

    if (product.sizes && product.sizes.length > 0 && !selectedSize) {
      toast({
        title: t('product.selectSize'),
        variant: "destructive",
      });
      return;
    }

    if (product.colors && product.colors.length > 0 && !selectedColor) {
      toast({
        title: t('product.selectColor'),
        variant: "destructive",
      });
      return;
    }

    const cartItem = {
      productId: product.id,
      productName: product.name,
      quantity,
      size: selectedSize || undefined,
      color: selectedColor || undefined,
      price: product.discountPrice || product.price,
      imageUrl: product.imageUrls && product.imageUrls.length > 0 ? product.imageUrls[0] : '',
    };

    addToCart(cartItem);
    
    toast({
      title: t('toast.addedToCart'),
      description: `${product.name} ${quantity}개가 장바구니에 추가되었습니다.`,
    });
  };

  const currentPrice = product?.discountPrice || product?.price || 0;
  const originalPrice = product?.price || 0;
  const discountPercent = product?.discountPrice 
    ? Math.round(((originalPrice - currentPrice) / originalPrice) * 100)
    : 0;

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="h-96 bg-gray-200 rounded"></div>
            <div className="space-y-4">
              <div className="h-8 bg-gray-200 rounded w-3/4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              <div className="h-20 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">상품을 찾을 수 없습니다</h1>
          <Button onClick={() => navigate('/shop')} data-testid="button-back-to-shop">
            쇼핑 계속하기
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* 뒤로가기 버튼 */}
      <div className="mb-6">
        <Button 
          variant="ghost" 
          onClick={() => navigate('/shop')}
          className="flex items-center gap-2"
          data-testid="button-back-to-shop"
        >
          <ArrowLeft className="w-4 h-4" />
          쇼핑 계속하기
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* 상품 이미지 */}
        <div className="space-y-4">
          <div className="relative aspect-square overflow-hidden rounded-lg">
            <img
              src={product.imageUrls && product.imageUrls.length > 0 ? product.imageUrls[selectedImageIndex] : ''}
              alt={product.name}
              className="w-full h-full object-cover transition-transform hover:scale-105"
            />
            {discountPercent > 0 && (
              <Badge className="absolute top-4 left-4 bg-red-500 text-white">
                -{discountPercent}%
              </Badge>
            )}
          </div>
          
          {/* 썸네일 이미지들 */}
          {product.imageUrls && product.imageUrls.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {product.imageUrls.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImageIndex(index)}
                  className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 ${
                    index === selectedImageIndex ? 'border-orange-500' : 'border-gray-200'
                  }`}
                  data-testid={`thumbnail-${index}`}
                >
                  <img
                    src={image}
                    alt={`${product.name} ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 상품 정보 */}
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="outline">{product.category}</Badge>
              {product.rating && (
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  <span className="text-sm font-medium">{product.rating}</span>
                  {product.reviewCount && (
                    <span className="text-sm text-gray-500">({product.reviewCount})</span>
                  )}
                </div>
              )}
            </div>
            
            <h1 className="text-3xl font-bold mb-4" data-testid="product-name">
              {product.name}
            </h1>
            
            <div className="flex items-center gap-4 mb-4">
              <span className="text-3xl font-bold text-orange-600" data-testid="product-price">
                ₱{Number(currentPrice).toFixed(2)}
              </span>
              {discountPercent > 0 && (
                <span className="text-xl text-gray-500 line-through" data-testid="original-price">
                  ₱{Number(originalPrice).toFixed(2)}
                </span>
              )}
            </div>
          </div>

          <div>
            <p className="text-gray-600 leading-relaxed" data-testid="product-description">
              {product.description}
            </p>
          </div>

          {/* 옵션 선택 */}
          <div className="space-y-4">
            {/* 사이즈 선택 */}
            {product.sizes && product.sizes.length > 0 && (
              <div>
                <Label htmlFor="size" className="text-base font-medium">사이즈</Label>
                <Select value={selectedSize} onValueChange={setSelectedSize}>
                  <SelectTrigger data-testid="select-size">
                    <SelectValue placeholder={t('product.selectSize')} />
                  </SelectTrigger>
                  <SelectContent>
                    {product.sizes.map((size) => (
                      <SelectItem key={size} value={size}>{size}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* 색상 선택 */}
            {product.colors && product.colors.length > 0 && (
              <div>
                <Label htmlFor="color" className="text-base font-medium">색상</Label>
                <Select value={selectedColor} onValueChange={setSelectedColor}>
                  <SelectTrigger data-testid="select-color">
                    <SelectValue placeholder={t('product.selectColor')} />
                  </SelectTrigger>
                  <SelectContent>
                    {product.colors.map((color) => (
                      <SelectItem key={color} value={color}>{color}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* 수량 선택 */}
            <div>
              <Label htmlFor="quantity" className="text-base font-medium">수량</Label>
              <div className="flex items-center gap-3 mt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleQuantityChange(quantity - 1)}
                  disabled={quantity <= 1}
                  data-testid="button-decrease-quantity"
                >
                  <Minus className="w-4 h-4" />
                </Button>
                <Input
                  type="number"
                  value={quantity}
                  onChange={(e) => handleQuantityChange(parseInt(e.target.value) || 1)}
                  className="w-20 text-center"
                  min="1"
                  max={product.stockQuantity}
                  data-testid="input-quantity"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleQuantityChange(quantity + 1)}
                  disabled={quantity >= product.stockQuantity}
                  data-testid="button-increase-quantity"
                >
                  <Plus className="w-4 h-4" />
                </Button>
                <span className="text-sm text-gray-500">
                  (재고: {product.stockQuantity}개)
                </span>
              </div>
            </div>
          </div>

          {/* 액션 버튼들 */}
          <div className="space-y-4">
            <Button
              onClick={handleAddToCart}
              disabled={product.stockQuantity === 0}
              className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-lg py-6"
              data-testid="button-add-to-cart"
            >
              <ShoppingCart className="w-5 h-5 mr-2" />
              {product.stockQuantity === 0 ? '품절' : '장바구니에 담기'}
            </Button>

            <div className="flex gap-2">
              <Button 
                variant="outline" 
                className={`flex-1 ${isInWishlist ? 'bg-red-50 border-red-200 text-red-600 hover:bg-red-100' : 'hover:bg-gray-50'}`}
                onClick={handleWishlistToggle}
                disabled={addToWishlistMutation.isPending || removeFromWishlistMutation.isPending}
                data-testid="button-wishlist"
              >
                <Heart className={`w-4 h-4 mr-2 ${isInWishlist ? 'fill-red-500 text-red-500' : ''}`} />
                {isInWishlist ? '찜 해제' : '찜하기'}
              </Button>
              <Button variant="outline" className="flex-1" data-testid="button-share">
                <Share2 className="w-4 h-4 mr-2" />
                공유하기
              </Button>
            </div>
          </div>

          {/* 배송 정보 */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">배송 정보</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between">
                <span>배송비</span>
                <span>무료배송 (₱50 이상 주문시)</span>
              </div>
              <div className="flex justify-between">
                <span>예상 배송일</span>
                <span>3-5 영업일</span>
              </div>
              <div className="flex justify-between">
                <span>반품/교환</span>
                <span>7일 이내 가능</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}