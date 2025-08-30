import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/contexts/LanguageContext';
import { 
  ShoppingCart, 
  Package, 
  LogOut, 
  Plus, 
  Edit, 
  Trash2, 
  Users,
  DollarSign,
  TrendingUp,
  Eye
} from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  status: string;
  totalAmount: string;
  shippingAddress: string;
  paymentMethod: string;
  createdAt: string;
  items?: OrderItem[];
}

interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  price: string;
  size?: string;
  color?: string;
}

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

interface Customer {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  country: string;
  createdAt: string;
}

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isProductDialogOpen, setIsProductDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  // Check admin status
  const { data: adminStatus, isLoading: adminLoading } = useQuery({
    queryKey: ['/api/admin/status'],
    retry: false,
  });

  // Fetch orders
  const { data: orders = [], isLoading: ordersLoading } = useQuery<Order[]>({
    queryKey: ['/api/admin/orders'],
    enabled: !!(adminStatus as any)?.isAdmin,
  });

  // Fetch customers
  const { data: customers = [], isLoading: customersLoading } = useQuery<Customer[]>({
    queryKey: ['/api/admin/customers'],
    enabled: !!(adminStatus as any)?.isAdmin,
  });

  // Fetch products
  const { data: products = [], isLoading: productsLoading } = useQuery<Product[]>({
    queryKey: ['/api/products'],
    enabled: !!(adminStatus as any)?.isAdmin,
  });

  // Redirect if not admin
  useEffect(() => {
    if (!adminLoading && !(adminStatus as any)?.isAdmin) {
      setLocation('/admin/login');
    }
  }, [adminStatus, adminLoading, setLocation]);

  // Logout mutation
  const logoutMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/admin/logout', { method: 'POST' });
      if (!response.ok) throw new Error('Logout failed');
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: t('nav.logout'),
        description: t('admin.dashboard') + ' ' + t('nav.logout'),
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/status'] });
      setLocation('/admin/login');
    },
  });

  // Update order status mutation
  const updateOrderStatusMutation = useMutation({
    mutationFn: async ({ orderId, status }: { orderId: string; status: string }) => {
      const response = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) throw new Error('Status update failed');
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: t('orders.status'),
        description: t('common.success'),
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/orders'] });
    },
  });

  const getCustomerName = (customerId: string) => {
    const customer = customers.find(c => c.id === customerId);
    return customer ? `${customer.firstName} ${customer.lastName}` : 'Unknown Customer';
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500';
      case 'processing': return 'bg-blue-500';
      case 'shipped': return 'bg-green-500';
      case 'delivered': return 'bg-emerald-500';
      case 'cancelled': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return '대기중';
      case 'processing': return '처리중';
      case 'shipped': return '배송중';
      case 'delivered': return '배송완료';
      case 'cancelled': return '취소됨';
      default: return status;
    }
  };

  if (adminLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">로딩중...</div>
      </div>
    );
  }

  if (!(adminStatus as any)?.isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 dark:from-gray-900 dark:to-black">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
              CITRINEE 관리자
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              주문 관리 및 상품 관리 시스템
            </p>
          </div>
          <Button
            onClick={() => logoutMutation.mutate()}
            variant="outline"
            size="lg"
            className="border-red-300 text-red-600 hover:bg-red-50"
            data-testid="button-logout"
          >
            <LogOut className="w-5 h-5 mr-2" />
            로그아웃
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-white/90 dark:bg-black/90 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center">
                <ShoppingCart className="w-8 h-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">전체 주문</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{orders.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white/90 dark:bg-black/90 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center">
                <Users className="w-8 h-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">고객 수</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{customers.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white/90 dark:bg-black/90 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center">
                <Package className="w-8 h-8 text-orange-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">상품 수</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{products.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white/90 dark:bg-black/90 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center">
                <TrendingUp className="w-8 h-8 text-purple-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">총 매출</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    ₱{orders.reduce((sum, order) => sum + parseFloat(order.totalAmount || '0'), 0).toFixed(2)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="orders" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="orders" className="text-lg">
              <ShoppingCart className="w-5 h-5 mr-2" />
              주문 관리
            </TabsTrigger>
            <TabsTrigger value="products" className="text-lg">
              <Package className="w-5 h-5 mr-2" />
              상품 관리
            </TabsTrigger>
          </TabsList>

          {/* Orders Tab */}
          <TabsContent value="orders">
            <Card className="bg-white/90 dark:bg-black/90 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <ShoppingCart className="w-6 h-6 mr-2 text-orange-600" />
                  주문 내역
                </CardTitle>
                <CardDescription>
                  고객의 주문을 확인하고 상태를 관리할 수 있습니다.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {ordersLoading ? (
                  <div className="flex justify-center py-8">
                    <div>주문을 불러오는 중...</div>
                  </div>
                ) : orders.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    아직 주문이 없습니다.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>주문번호</TableHead>
                          <TableHead>고객명</TableHead>
                          <TableHead>금액</TableHead>
                          <TableHead>상태</TableHead>
                          <TableHead>주문일</TableHead>
                          <TableHead>액션</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {orders.map((order) => (
                          <TableRow key={order.id}>
                            <TableCell className="font-mono text-sm">
                              {order.orderNumber}
                            </TableCell>
                            <TableCell>{getCustomerName(order.customerId)}</TableCell>
                            <TableCell className="font-semibold">
                              ₱{parseFloat(order.totalAmount).toFixed(2)}
                            </TableCell>
                            <TableCell>
                              <Badge className={`${getStatusBadgeColor(order.status)} text-white`}>
                                {getStatusText(order.status)}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {new Date(order.createdAt).toLocaleDateString('ko-KR')}
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-2">
                                <Select
                                  value={order.status}
                                  onValueChange={(status) => 
                                    updateOrderStatusMutation.mutate({ orderId: order.id, status })
                                  }
                                >
                                  <SelectTrigger className="w-32">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="pending">대기중</SelectItem>
                                    <SelectItem value="processing">처리중</SelectItem>
                                    <SelectItem value="shipped">배송중</SelectItem>
                                    <SelectItem value="delivered">배송완료</SelectItem>
                                    <SelectItem value="cancelled">취소됨</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Products Tab */}
          <TabsContent value="products">
            <Card className="bg-white/90 dark:bg-black/90 backdrop-blur-sm">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle className="flex items-center">
                      <Package className="w-6 h-6 mr-2 text-orange-600" />
                      상품 관리
                    </CardTitle>
                    <CardDescription>
                      상품을 추가, 수정, 삭제하고 재고를 관리할 수 있습니다.
                    </CardDescription>
                  </div>
                  <Button
                    onClick={() => {
                      setEditingProduct(null);
                      setIsProductDialogOpen(true);
                    }}
                    className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600"
                    data-testid="button-add-product"
                  >
                    <Plus className="w-5 h-5 mr-2" />
                    상품 추가
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {productsLoading ? (
                  <div className="flex justify-center py-8">
                    <div>상품을 불러오는 중...</div>
                  </div>
                ) : products.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    등록된 상품이 없습니다.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>이미지</TableHead>
                          <TableHead>상품명</TableHead>
                          <TableHead>카테고리</TableHead>
                          <TableHead>가격</TableHead>
                          <TableHead>재고</TableHead>
                          <TableHead>상태</TableHead>
                          <TableHead>액션</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {products.map((product) => (
                          <TableRow key={product.id}>
                            <TableCell>
                              {product.imageUrls.length > 0 ? (
                                <img
                                  src={product.imageUrls[0]}
                                  alt={product.name}
                                  className="w-12 h-12 rounded-md object-cover"
                                />
                              ) : (
                                <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-md flex items-center justify-center">
                                  <Package className="w-6 h-6 text-gray-400" />
                                </div>
                              )}
                            </TableCell>
                            <TableCell>
                              <div>
                                <div className="font-semibold">{product.name}</div>
                                <div className="text-sm text-gray-500">SKU: {product.sku}</div>
                              </div>
                            </TableCell>
                            <TableCell>{product.category}</TableCell>
                            <TableCell className="font-semibold">
                              ₱{parseFloat(product.price).toFixed(2)}
                            </TableCell>
                            <TableCell>
                              <div className={`font-semibold ${
                                product.stockQuantity < 10 ? 'text-red-600' : 
                                product.stockQuantity < 50 ? 'text-yellow-600' : 'text-green-600'
                              }`}>
                                {product.stockQuantity}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant={product.isActive ? "default" : "secondary"}>
                                {product.isActive ? '활성' : '비활성'}
                              </Badge>
                              {product.isFeatured && (
                                <Badge className="ml-1 bg-orange-500">추천</Badge>
                              )}
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    setEditingProduct(product);
                                    setIsProductDialogOpen(true);
                                  }}
                                  data-testid={`button-edit-${product.id}`}
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}