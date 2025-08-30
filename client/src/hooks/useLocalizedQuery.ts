import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import { useLanguage } from '@/contexts/LanguageContext';
import { getQueryFn } from '@/lib/queryClient';

// Custom hook for localized queries
export function useLocalizedQuery<T>(
  queryKey: string[],
  options?: Omit<UseQueryOptions<T>, 'queryKey' | 'queryFn'>
) {
  const { language } = useLanguage();
  
  return useQuery<T>({
    queryKey,
    queryFn: getQueryFn({ on401: "throw", language }),
    ...options,
  });
}

// Hook specifically for product queries with localization
export function useLocalizedProducts(options?: { category?: string; featured?: boolean }) {
  const { language } = useLanguage();
  
  let queryKey = ['/api/products'];
  
  if (options?.featured) {
    queryKey.push('?featured=true');
  } else if (options?.category) {
    queryKey.push(`?category=${options.category}`);
  }
  
  return useQuery({
    queryKey,
    queryFn: getQueryFn({ on401: "throw", language }),
  });
}

// Hook for individual product queries with localization
export function useLocalizedProduct(productId: string) {
  const { language } = useLanguage();
  
  return useQuery({
    queryKey: ['/api/products', productId],
    queryFn: getQueryFn({ on401: "throw", language }),
  });
}