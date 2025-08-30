import React from 'react';
import { useLocation, Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, Package, Home, ShoppingBag } from 'lucide-react';

export default function CheckoutSuccess() {
  const [, navigate] = useLocation();

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto text-center">
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <div className="flex justify-center mb-4">
              <CheckCircle className="w-16 h-16 text-green-600" />
            </div>
            <CardTitle className="text-2xl text-green-800">
              결제가 완료되었습니다!
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-gray-600">
              주문이 성공적으로 처리되었습니다. 주문 확인 이메일을 곧 받으실 예정입니다.
            </p>
            
            <div className="bg-white p-4 rounded-lg border">
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <Package className="w-5 h-5 text-orange-500" />
                <span>
                  배송 준비가 완료되면 배송 추적 정보를 이메일로 알려드리겠습니다.
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/orders">
                <Button 
                  variant="outline" 
                  className="flex items-center gap-2"
                  data-testid="button-view-orders"
                >
                  <Package className="w-4 h-4" />
                  주문 내역 보기
                </Button>
              </Link>
              
              <Link href="/shop">
                <Button 
                  className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 flex items-center gap-2"
                  data-testid="button-continue-shopping"
                >
                  <ShoppingBag className="w-4 h-4" />
                  쇼핑 계속하기
                </Button>
              </Link>
              
              <Link href="/">
                <Button 
                  variant="ghost" 
                  className="flex items-center gap-2"
                  data-testid="button-go-home"
                >
                  <Home className="w-4 h-4" />
                  홈으로
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}