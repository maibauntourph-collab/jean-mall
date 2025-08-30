import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useCart, type CartItem } from '@/contexts/CartContext';
import { useQuery } from '@tanstack/react-query';
import { Plus, Minus, Edit3, Trash2 } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  discountPrice?: number;
  category: string;
  sizes: string[];
  colors: string[];
  images: string[];
  stockQuantity: number;
  isActive: boolean;
}

interface EditCartItemModalProps {
  item: CartItem;
  trigger?: React.ReactNode;
}

export default function EditCartItemModal({ item, trigger }: EditCartItemModalProps) {
  const { toast } = useToast();
  const { updateCartItem, removeFromCart } = useCart();
  const [open, setOpen] = useState(false);
  
  const [selectedSize, setSelectedSize] = useState(item.size || '');
  const [selectedColor, setSelectedColor] = useState(item.color || '');
  const [quantity, setQuantity] = useState(item.quantity);

  const { data: product } = useQuery<Product>({
    queryKey: ['/api/products', item.productId],
    enabled: open, // 모달이 열릴 때만 데이터 로드
  });

  // 모달이 열릴 때마다 초기값으로 리셋
  useEffect(() => {
    if (open) {
      setSelectedSize(item.size || '');
      setSelectedColor(item.color || '');
      setQuantity(item.quantity);
    }
  }, [open, item]);

  const handleQuantityChange = (newQuantity: number) => {
    if (newQuantity >= 1 && newQuantity <= (product?.stockQuantity || item.quantity)) {
      setQuantity(newQuantity);
    }
  };

  const handleSave = () => {
    if (!product) return;

    // 사이즈가 필수인데 선택되지 않은 경우
    if (product.sizes.length > 0 && !selectedSize) {
      toast({
        title: "사이즈를 선택해주세요",
        variant: "destructive",
      });
      return;
    }

    // 색상이 필수인데 선택되지 않은 경우
    if (product.colors.length > 0 && !selectedColor) {
      toast({
        title: "색상을 선택해주세요",
        variant: "destructive",
      });
      return;
    }

    // 업데이트
    updateCartItem(item.productId, {
      quantity,
      size: selectedSize || undefined,
      color: selectedColor || undefined,
      price: product.discountPrice || product.price,
    }, item.size, item.color);

    toast({
      title: "장바구니 상품이 수정되었습니다",
      description: `${product.name}의 옵션이 변경되었습니다.`,
    });

    setOpen(false);
  };

  const handleRemove = () => {
    removeFromCart(item.productId, item.size, item.color);
    toast({
      title: "상품이 장바구니에서 제거되었습니다",
      description: `${item.productName}이 장바구니에서 제거되었습니다.`,
    });
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button 
            variant="ghost" 
            size="sm" 
            className="h-8 w-8 p-0"
            data-testid={`edit-cart-item-${item.productId}`}
          >
            <Edit3 className="w-4 h-4" />
          </Button>
        )}
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Edit3 className="w-5 h-5" />
            상품 옵션 수정
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* 상품 정보 */}
          <div className="flex items-center gap-4">
            <img
              src={item.imageUrl}
              alt={item.productName}
              className="w-16 h-16 object-cover rounded"
            />
            <div className="flex-1">
              <h3 className="font-medium">{item.productName}</h3>
              <p className="text-sm text-gray-600">
                {product && (
                  <>
                    {product.discountPrice ? (
                      <>
                        <span className="font-semibold text-orange-600">
                          ₱{Number(product.discountPrice).toFixed(2)}
                        </span>
                        <span className="ml-2 text-gray-500 line-through">
                          ₱{Number(product.price).toFixed(2)}
                        </span>
                      </>
                    ) : (
                      <span className="font-semibold">₱{Number(product.price).toFixed(2)}</span>
                    )}
                  </>
                )}
              </p>
            </div>
          </div>

          {/* 옵션 선택 */}
          {product && (
            <div className="space-y-4">
              {/* 사이즈 선택 */}
              {product.sizes.length > 0 && (
                <div>
                  <Label htmlFor="size" className="text-sm font-medium">사이즈</Label>
                  <Select value={selectedSize} onValueChange={setSelectedSize}>
                    <SelectTrigger data-testid="select-size-modal">
                      <SelectValue placeholder="사이즈 선택" />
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
              {product.colors.length > 0 && (
                <div>
                  <Label htmlFor="color" className="text-sm font-medium">색상</Label>
                  <Select value={selectedColor} onValueChange={setSelectedColor}>
                    <SelectTrigger data-testid="select-color-modal">
                      <SelectValue placeholder="색상 선택" />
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
                <Label htmlFor="quantity" className="text-sm font-medium">수량</Label>
                <div className="flex items-center gap-3 mt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleQuantityChange(quantity - 1)}
                    disabled={quantity <= 1}
                    data-testid="button-decrease-quantity-modal"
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
                    data-testid="input-quantity-modal"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleQuantityChange(quantity + 1)}
                    disabled={quantity >= product.stockQuantity}
                    data-testid="button-increase-quantity-modal"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                  <span className="text-sm text-gray-500">
                    (재고: {product.stockQuantity}개)
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* 총 가격 */}
          {product && (
            <div className="border-t pt-4">
              <div className="flex justify-between items-center">
                <span className="text-lg font-medium">총 가격</span>
                <span className="text-lg font-bold text-orange-600">
                  ₱{(Number(product.discountPrice || product.price) * quantity).toFixed(2)}
                </span>
              </div>
            </div>
          )}

          {/* 액션 버튼들 */}
          <div className="flex gap-3">
            <Button
              onClick={handleSave}
              className="flex-1 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600"
              data-testid="button-save-cart-item"
            >
              변경사항 저장
            </Button>
            <Button
              onClick={handleRemove}
              variant="destructive"
              className="flex items-center gap-2"
              data-testid="button-remove-cart-item"
            >
              <Trash2 className="w-4 h-4" />
              삭제
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}