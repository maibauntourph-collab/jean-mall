import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'wouter';
import { useStripe, useElements, PaymentElement, Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/contexts/CartContext';
import { apiRequest } from '@/lib/queryClient';
import { ArrowLeft, CreditCard, MapPin, User, Phone, LogIn, ShoppingBag, Edit3 } from 'lucide-react';
import type { CartItem } from '@/contexts/CartContext';
import EditCartItemModal from '@/components/EditCartItemModal';
import { useLanguage } from '@/contexts/LanguageContext';

// Stripe 설정
if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

// CartItem은 이제 전역 Context에서 import됨

interface CustomerInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
}

const CheckoutForm = ({ cart, onSuccess }: { cart: CartItem[], onSuccess: () => void }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const { customer } = useAuth();
  const { t } = useLanguage();
  const [isProcessing, setIsProcessing] = useState(false);
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo>({
    firstName: '',
    lastName: '',
    email: customer?.email || '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    country: 'PH'
  });

  const handleCustomerInfoChange = (field: keyof CustomerInfo, value: string) => {
    setCustomerInfo(prev => ({ ...prev, [field]: value }));
  };

  const getTotalAmount = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    // 고객 정보 유효성 검사
    const requiredFields = ['firstName', 'lastName', 'email', 'phone', 'address', 'city', 'country'];
    const missingFields = requiredFields.filter(field => !customerInfo[field as keyof CustomerInfo]);
    
    if (missingFields.length > 0) {
      toast({
        title: t('form.required'),
        description: t('form.required'),
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);

    try {
      const { error } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: window.location.origin + '/checkout/success',
          receipt_email: customerInfo.email,
        },
        redirect: 'if_required'
      });

      if (error) {
        toast({
          title: t('checkout.failed'),
          description: error.message,
          variant: "destructive",
        });
      } else {
        // 결제 성공 - 주문 생성
        await createOrder();
        onSuccess();
      }
    } catch (err) {
      toast({
        title: t('checkout.failed'),
        description: t('common.error'),
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const createOrder = async () => {
    try {
      const orderData = {
        totalAmount: getTotalAmount().toString(), // Convert to string for decimal field
        status: 'pending',
        shippingAddress: `${customerInfo.address}, ${customerInfo.city}, ${customerInfo.country} ${customerInfo.postalCode}`,
        billingAddress: `${customerInfo.address}, ${customerInfo.city}, ${customerInfo.country} ${customerInfo.postalCode}`,
        paymentMethod: 'card',
        paymentStatus: 'paid',
        notes: ''
      };

      const items = cart.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        size: item.size || '',
        color: item.color || '',
        price: item.price.toString() // Convert to string for decimal field
      }));

      await apiRequest('POST', '/api/orders', { orderData, items });
      
      toast({
        title: t('checkout.success'),
        description: t('checkout.thankYou'),
      });
    } catch (error) {
      console.error('주문 생성 실패:', error);
      toast({
        title: t('checkout.failed'),
        description: t('checkout.failed'),
        variant: "destructive",
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* 고객 정보 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="w-5 h-5" />
            배송 정보
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="firstName">이름 *</Label>
              <Input
                id="firstName"
                value={customerInfo.firstName}
                onChange={(e) => handleCustomerInfoChange('firstName', e.target.value)}
                required
                data-testid="input-first-name"
              />
            </div>
            <div>
              <Label htmlFor="lastName">성 *</Label>
              <Input
                id="lastName"
                value={customerInfo.lastName}
                onChange={(e) => handleCustomerInfoChange('lastName', e.target.value)}
                required
                data-testid="input-last-name"
              />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="email">이메일 *</Label>
              <Input
                id="email"
                type="email"
                value={customerInfo.email}
                onChange={(e) => handleCustomerInfoChange('email', e.target.value)}
                required
                data-testid="input-email"
              />
            </div>
            <div>
              <Label htmlFor="phone">전화번호 *</Label>
              <Input
                id="phone"
                value={customerInfo.phone}
                onChange={(e) => handleCustomerInfoChange('phone', e.target.value)}
                required
                data-testid="input-phone"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="address">주소 *</Label>
            <Input
              id="address"
              value={customerInfo.address}
              onChange={(e) => handleCustomerInfoChange('address', e.target.value)}
              required
              data-testid="input-address"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="city">도시 *</Label>
              <Input
                id="city"
                value={customerInfo.city}
                onChange={(e) => handleCustomerInfoChange('city', e.target.value)}
                required
                data-testid="input-city"
              />
            </div>
            <div>
              <Label htmlFor="postalCode">우편번호</Label>
              <Input
                id="postalCode"
                value={customerInfo.postalCode}
                onChange={(e) => handleCustomerInfoChange('postalCode', e.target.value)}
                data-testid="input-postal-code"
              />
            </div>
            <div>
              <Label htmlFor="country">국가 *</Label>
              <Select value={customerInfo.country} onValueChange={(value) => handleCustomerInfoChange('country', value)}>
                <SelectTrigger data-testid="select-country">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PH">Philippines</SelectItem>
                  <SelectItem value="KR">South Korea</SelectItem>
                  <SelectItem value="JP">Japan</SelectItem>
                  <SelectItem value="US">United States</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 결제 정보 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="w-5 h-5" />
            결제 정보
          </CardTitle>
        </CardHeader>
        <CardContent>
          <PaymentElement />
        </CardContent>
      </Card>

      {/* 주문 요약 */}
      <Card>
        <CardHeader>
          <CardTitle>주문 요약</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {cart.map((item, index) => (
            <div key={index} className="flex items-center gap-4 py-2 border-b last:border-b-0">
              <Link href={`/product/${item.productId}`}>
                <img 
                  src={item.imageUrl} 
                  alt={item.productName}
                  className="w-16 h-16 object-cover rounded cursor-pointer hover:opacity-80 transition-opacity"
                  data-testid={`product-image-${item.productId}`}
                />
              </Link>
              <div className="flex-1">
                <Link href={`/product/${item.productId}`}>
                  <h4 className="font-medium hover:text-orange-600 cursor-pointer transition-colors" data-testid={`product-name-${item.productId}`}>
                    {item.productName}
                  </h4>
                </Link>
                <p className="text-sm text-gray-600">
                  {item.size && `사이즈: ${item.size}`} {item.color && `색상: ${item.color}`}
                </p>
                <p className="text-sm">수량: {item.quantity}</p>
              </div>
              <div className="flex items-center gap-2">
                <EditCartItemModal item={item} />
                <div className="text-right">
                  <p className="font-semibold">₱{(Number(item.price) * item.quantity).toFixed(2)}</p>
                </div>
              </div>
            </div>
          ))}
          
          <div className="border-t pt-4">
            <div className="flex justify-between items-center">
              <span className="text-lg font-semibold">총 금액</span>
              <span className="text-lg font-bold text-orange-600">₱{getTotalAmount().toFixed(2)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Button 
        type="submit" 
        disabled={!stripe || isProcessing}
        className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white"
        data-testid="button-submit-payment"
      >
        {isProcessing ? '결제 처리 중...' : `₱${getTotalAmount().toFixed(2)} 결제하기`}
      </Button>
    </form>
  );
};

export default function Checkout() {
  const [, navigate] = useLocation();
  const { isAuthenticated } = useAuth();
  const { cart, clearCart } = useCart();
  const { toast } = useToast();
  const { t } = useLanguage();
  const [clientSecret, setClientSecret] = useState("");

  // 결제 Intent 생성
  useEffect(() => {
    if (cart.length === 0) return;

    const createPaymentIntent = async () => {
      try {
        const totalAmount = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
        

        const response = await apiRequest("POST", "/api/create-payment-intent", { 
          amount: totalAmount,
          items: cart 
        });
        const data = await response.json();
        setClientSecret(data.clientSecret);
        
        // 작은 금액일 때 USD로 처리되는 경우 사용자에게 알림
        if (data.currency === "USD" && data.actualAmount !== data.chargedAmount) {
          toast({
            title: t('checkout.paymentMethod'),
            description: `작은 금액(₱${data.actualAmount.toFixed(2)})은 USD $${data.chargedAmount}로 처리됩니다.`,
            variant: "default",
          });
        }
      } catch (error: any) {
        console.error('결제 Intent 생성 실패:', error);
        
        if (error.message && error.message.includes('Minimum order amount')) {
          toast({
            title: t('checkout.total'),
            description: t('checkout.total'),
            variant: "destructive",
          });
        } else {
          toast({
            title: t('checkout.failed'),
            description: t('common.error'),
            variant: "destructive",
          });
        }
      }
    };

    createPaymentIntent();
  }, [cart]);

  const handleSuccess = () => {
    clearCart(); // 결제 성공 후 장바구니 비우기
    navigate('/checkout/success');
  };

  // 인증되지 않은 사용자를 위한 UI
  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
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

          <Card className="text-center p-8">
            <CardHeader>
              <div className="flex justify-center mb-4">
                <LogIn className="w-16 h-16 text-orange-500" />
              </div>
              <CardTitle className="text-2xl mb-2">
                로그인이 필요합니다
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <p className="text-gray-600">
                결제를 진행하려면 먼저 로그인해주세요.
              </p>
              
              {cart.length > 0 && (
                <div className="bg-orange-50 p-4 rounded-lg">
                  <div className="flex items-center gap-2 text-orange-700 mb-2">
                    <ShoppingBag className="w-5 h-5" />
                    <span className="font-semibold">
                      장바구니에 {cart.length}개 상품이 담겨있습니다
                    </span>
                  </div>
                  <p className="text-sm text-orange-600">
                    로그인 후 바로 결제를 진행할 수 있습니다.
                  </p>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/auth/login">
                  <Button 
                    className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 flex items-center gap-2"
                    data-testid="button-login"
                  >
                    <LogIn className="w-4 h-4" />
                    로그인하기
                  </Button>
                </Link>
                
                <Link href="/auth/register">
                  <Button 
                    variant="outline" 
                    className="flex items-center gap-2"
                    data-testid="button-register"
                  >
                    <User className="w-4 h-4" />
                    회원가입
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">장바구니가 비어있습니다</h1>
          <Button onClick={() => navigate('/shop')} data-testid="button-back-to-shop">
            쇼핑 계속하기
          </Button>
        </div>
      </div>
    );
  }

  if (!clientSecret) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="h-screen flex items-center justify-center">
          <div className="animate-spin w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full" aria-label="Loading"/>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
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

      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 text-center">결제하기</h1>
        
        <Elements stripe={stripePromise} options={{ clientSecret }}>
          <CheckoutForm cart={cart} onSuccess={handleSuccess} />
        </Elements>
      </div>
    </div>
  );
}