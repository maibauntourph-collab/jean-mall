import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/contexts/LanguageContext';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { apiRequest } from '@/lib/queryClient';
import {
  Package,
  Truck,
  Clock,
  CheckCircle,
  XCircle,
  RotateCcw,
  ArrowLeft,
  Calendar,
  MapPin,
  CreditCard,
  Box
} from 'lucide-react';

interface OrderWithDetails {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: string;
  paymentStatus: string;
  paymentMethod: string | null;
  shippingAddress: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  orderItems: {
    id: string;
    quantity: number;
    size: string | null;
    color: string | null;
    price: string;
    product: {
      id: string;
      name: string;
      imageUrls: string[];
      category: string;
    };
  }[];
  shipment?: {
    id: string;
    trackingNumber: string | null;
    carrier: string | null;
    status: string;
    shippedAt: string | null;
    estimatedDeliveryAt: string | null;
    deliveredAt: string | null;
  };
  returns: {
    id: string;
    reason: string;
    description: string | null;
    status: string;
    requestedAt: string;
  }[];
}

export default function OrderHistory() {
  const { toast } = useToast();
  const { t } = useLanguage();
  const { customer, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);
  const [returnReason, setReturnReason] = useState('');
  const [returnDescription, setReturnDescription] = useState('');

  // Fetch orders for the authenticated customer
  const { data: orders = [], isLoading } = useQuery<OrderWithDetails[]>({
    queryKey: ['/api/orders/my-orders'],
    enabled: isAuthenticated,
  });

  // Return request mutation
  const returnMutation = useMutation({
    mutationFn: async (data: { orderId: string; reason: string; description: string }) => {
      return await apiRequest('POST', '/api/returns', data);
    },
    onSuccess: () => {
      toast({
        title: t('toast.returnRequested'),
        description: t('toast.returnRequestedDesc'),
      });
      queryClient.invalidateQueries({ queryKey: ['/api/orders/my-orders'] });
      setSelectedOrder(null);
      setReturnReason('');
      setReturnDescription('');
    },
    onError: (error: Error) => {
      toast({
        title: t('toast.returnFailed'),
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const handleReturnRequest = () => {
    if (!selectedOrder || !returnReason) return;

    returnMutation.mutate({
      orderId: selectedOrder,
      reason: returnReason,
      description: returnDescription,
    });
  };

  const getOrderStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { label: t('orders.statusPending'), variant: 'outline' as const, icon: Clock, className: '' },
      processing: { label: t('orders.statusProcessing'), variant: 'default' as const, icon: Package, className: '' },
      shipped: { label: t('orders.statusShipped'), variant: 'secondary' as const, icon: Truck, className: '' },
      delivered: { label: t('orders.statusDelivered'), variant: 'default' as const, icon: CheckCircle, className: 'bg-green-500' },
      cancelled: { label: t('orders.statusCancelled'), variant: 'destructive' as const, icon: XCircle, className: '' },
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className={config.className}>
        <Icon className="w-3 h-3 mr-1" />
        {config.label}
      </Badge>
    );
  };

  const getShippingStatusBadge = (status: string) => {
    const statusConfig = {
      preparing: { label: '배송 준비', variant: 'outline' as const, className: '' },
      shipped: { label: '발송됨', variant: 'secondary' as const, className: '' },
      in_transit: { label: '이동 중', variant: 'default' as const, className: '' },
      out_for_delivery: { label: '배송 중', variant: 'secondary' as const, className: '' },
      delivered: { label: '배송 완료', variant: 'default' as const, className: 'bg-green-500' },
      failed: { label: '배송 실패', variant: 'destructive' as const, className: '' },
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.preparing;

    return (
      <Badge variant={config.variant} className={config.className}>
        {config.label}
      </Badge>
    );
  };

  const getPaymentStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { label: '결제 대기', variant: 'outline' as const, className: '' },
      paid: { label: '결제 완료', variant: 'default' as const, className: 'bg-green-500' },
      failed: { label: '결제 실패', variant: 'destructive' as const, className: '' },
      refunded: { label: '환불 완료', variant: 'secondary' as const, className: '' },
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;

    return (
      <Badge variant={config.variant} className={config.className}>
        {config.label}
      </Badge>
    );
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 dark:from-gray-900 dark:to-black flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">
              로그인이 필요합니다
            </CardTitle>
            <CardDescription>
              주문 내역을 확인하려면 로그인해주세요.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex gap-2">
            <Link href="/auth/login" className="flex-1">
              <Button className="w-full">로그인</Button>
            </Link>
            <Link href="/shop" className="flex-1">
              <Button variant="outline" className="w-full">쇼핑 계속하기</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 dark:from-gray-900 dark:to-black">
      {/* Header */}
      <div className="bg-white/90 dark:bg-black/90 backdrop-blur-sm shadow-lg">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-4">
            <Link href="/shop">
              <Button variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                쇼핑하기
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
                주문 내역
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                {customer?.firstName} {customer?.lastName}님의 주문 내역
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-8 h-8 animate-spin rounded-full border-4 border-orange-500 border-t-transparent"></div>
            <span className="ml-3 text-lg">주문 내역을 불러오는 중...</span>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-16">
            <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-400 mb-2">
              주문 내역이 없습니다
            </h3>
            <p className="text-gray-500 dark:text-gray-500 mb-6">
              첫 번째 주문을 시작해보세요!
            </p>
            <Link href="/shop">
              <Button className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600">
                쇼핑하기
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <Card key={order.id} className="bg-white/90 dark:bg-black/90 backdrop-blur-sm">
                <CardHeader>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        주문번호: {order.orderNumber}
                        {getOrderStatusBadge(order.status)}
                      </CardTitle>
                      <CardDescription className="flex items-center gap-4 mt-2">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {new Date(order.createdAt).toLocaleDateString('ko-KR')}
                        </span>
                        <span className="flex items-center gap-1">
                          <CreditCard className="w-4 h-4" />
                          {getPaymentStatusBadge(order.paymentStatus)}
                        </span>
                      </CardDescription>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-orange-600">
                        ₱{parseFloat(order.totalAmount).toFixed(2)}
                      </div>
                      {order.paymentMethod && (
                        <div className="text-sm text-gray-500">
                          {order.paymentMethod}
                        </div>
                      )}
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Shipping Info */}
                  {order.shipment && (
                    <div className="border-t pt-4">
                      <h4 className="font-semibold mb-2 flex items-center gap-2">
                        <Truck className="w-4 h-4" />
                        배송 정보
                      </h4>
                      <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span>배송 상태:</span>
                          {getShippingStatusBadge(order.shipment.status)}
                        </div>
                        {order.shipment.trackingNumber && (
                          <div className="flex items-center justify-between mb-2">
                            <span>운송장 번호:</span>
                            <code className="bg-white dark:bg-gray-700 px-2 py-1 rounded text-sm">
                              {order.shipment.trackingNumber}
                            </code>
                          </div>
                        )}
                        {order.shipment.carrier && (
                          <div className="flex items-center justify-between mb-2">
                            <span>배송업체:</span>
                            <span>{order.shipment.carrier}</span>
                          </div>
                        )}
                        {order.shipment.estimatedDeliveryAt && (
                          <div className="flex items-center justify-between">
                            <span>예상 배송일:</span>
                            <span>{new Date(order.shipment.estimatedDeliveryAt).toLocaleDateString('ko-KR')}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Order Items */}
                  <div className="border-t pt-4">
                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                      <Box className="w-4 h-4" />
                      주문 상품 ({order.orderItems?.length || 0}개)
                    </h4>
                    <div className="space-y-3">
                      {(order.orderItems || []).map((item) => (
                        <div key={item.id} className="flex items-center gap-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                          <img
                            src={item.product?.imageUrls?.[0] || '/placeholder-image.jpg'}
                            alt={item.product.name}
                            className="w-16 h-16 object-cover rounded"
                          />
                          <div className="flex-1">
                            <h5 className="font-medium">{item.product.name}</h5>
                            <div className="text-sm text-gray-600 dark:text-gray-400">
                              카테고리: {item.product.category}
                            </div>
                            {(item.size || item.color) && (
                              <div className="text-sm text-gray-600 dark:text-gray-400">
                                {item.size && `사이즈: ${item.size}`}
                                {item.size && item.color && ' • '}
                                {item.color && `색상: ${item.color}`}
                              </div>
                            )}
                          </div>
                          <div className="text-right">
                            <div className="font-semibold">
                              ₱{parseFloat(item.price).toFixed(2)} x {item.quantity}
                            </div>
                            <div className="text-sm text-gray-600 dark:text-gray-400">
                              총 ₱{(parseFloat(item.price) * item.quantity).toFixed(2)}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Shipping Address */}
                  <div className="border-t pt-4">
                    <h4 className="font-semibold mb-2 flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      배송 주소
                    </h4>
                    <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
                      {order.shippingAddress}
                    </div>
                  </div>

                  {/* Returns Section */}
                  {order.returns && order.returns.length > 0 && (
                    <div className="border-t pt-4">
                      <h4 className="font-semibold mb-3 flex items-center gap-2">
                        <RotateCcw className="w-4 h-4" />
                        {t('returns.request')}
                      </h4>
                      <div className="space-y-2">
                        {(order.returns || []).map((returnRequest) => (
                          <div key={returnRequest.id} className="bg-yellow-50 dark:bg-yellow-900/20 p-3 rounded-lg">
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-medium">반품 사유: {returnRequest.reason}</span>
                              <Badge variant="outline">{returnRequest.status}</Badge>
                            </div>
                            {returnRequest.description && (
                              <div className="text-sm text-gray-600 dark:text-gray-400">
                                {returnRequest.description}
                              </div>
                            )}
                            <div className="text-xs text-gray-500 mt-2">
                              요청일: {new Date(returnRequest.requestedAt).toLocaleDateString('ko-KR')}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="border-t pt-4 flex gap-2">
                    {(order.status === 'delivered' && (!order.returns || order.returns.length === 0)) && (
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="outline"
                            onClick={() => setSelectedOrder(order.id)}
                            className="flex items-center gap-2"
                          >
                            <RotateCcw className="w-4 h-4" />
                            {t('returns.request')}
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>{t('returns.request')}</DialogTitle>
                            <DialogDescription>
                              {t('orders.orderNumber')} {order.orderNumber}
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div>
                              <label className="text-sm font-medium">{t('returns.reason')}</label>
                              <Select value={returnReason} onValueChange={setReturnReason}>
                                <SelectTrigger>
                                  <SelectValue placeholder={t('returns.reason')} />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="defective">{t('returns.defective')}</SelectItem>
                                  <SelectItem value="wrong_item">{t('returns.wrongItem')}</SelectItem>
                                  <SelectItem value="size_issue">{t('returns.wrongSize')}</SelectItem>
                                  <SelectItem value="not_as_described">{t('returns.notAsDescribed')}</SelectItem>
                                  <SelectItem value="change_of_mind">{t('returns.changedMind')}</SelectItem>
                                  <SelectItem value="other">{t('returns.other')}</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <label className="text-sm font-medium">{t('returns.description')} ({t('form.optional')})</label>
                              <Textarea
                                value={returnDescription}
                                onChange={(e) => setReturnDescription(e.target.value)}
                                placeholder={t('returns.description')}
                                rows={3}
                              />
                            </div>
                            <div className="flex gap-2">
                              <Button
                                variant="outline"
                                onClick={() => {
                                  setSelectedOrder(null);
                                  setReturnReason('');
                                  setReturnDescription('');
                                }}
                                className="flex-1"
                              >
                                {t('common.cancel')}
                              </Button>
                              <Button
                                onClick={handleReturnRequest}
                                disabled={!returnReason || returnMutation.isPending}
                                className="flex-1 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600"
                              >
                                {returnMutation.isPending ? t('common.loading') : t('returns.request')}
                              </Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}