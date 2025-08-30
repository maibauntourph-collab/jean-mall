import { useState, useEffect } from "react";
import { Menu, X, Heart, ShoppingCart, User, Package } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/contexts/CartContext";

export default function Navigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [location] = useLocation();
  const { isAuthenticated } = useAuth();
  const { getTotalItems } = useCart();
  const totalItems = getTotalItems();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 100);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isActive = (path: string) => location === path;

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 glass-effect ${
      isScrolled ? 'backdrop-blur-2xl' : 'backdrop-blur-xl'
    } border-b border-border/50`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex-shrink-0">
            <Link href="/">
              <h1 className="text-3xl font-black gradient-text text-impact cursor-pointer" data-testid="brand-logo">CITRINEE</h1>
            </Link>
          </div>
          
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-8">
              <Link href="/">
                <span className={`text-foreground hover:text-primary font-black text-sm transition-colors hover:scale-110 duration-300 text-impact ${isActive('/') ? 'text-primary' : ''}`} data-testid="nav-home">
                  홈
                </span>
              </Link>
              <Link href="/shop">
                <span className={`text-foreground hover:text-primary font-black text-sm transition-colors hover:scale-110 duration-300 text-impact ${isActive('/shop') ? 'text-primary' : ''}`} data-testid="nav-shop">
                  쇼핑
                </span>
              </Link>
              {isAuthenticated && (
                <>
                  <Link href="/wishlist">
                    <span className={`text-foreground hover:text-primary font-black text-sm transition-colors hover:scale-110 duration-300 text-impact ${isActive('/wishlist') ? 'text-primary' : ''}`} data-testid="nav-wishlist">
                      찜상품
                    </span>
                  </Link>
                  <Link href="/orders">
                    <span className={`text-foreground hover:text-primary font-black text-sm transition-colors hover:scale-110 duration-300 text-impact ${isActive('/orders') ? 'text-primary' : ''}`} data-testid="nav-orders">
                      주문상품
                    </span>
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="hidden md:flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                <Link href="/wishlist">
                  <div className="relative text-foreground hover:text-primary transition-colors hover:scale-125 duration-300" data-testid="icon-wishlist">
                    <Heart className="w-5 h-5" />
                  </div>
                </Link>
                <Link href="/checkout">
                  <div className="relative text-foreground hover:text-primary transition-colors hover:scale-125 duration-300" data-testid="icon-cart">
                    <ShoppingCart className="w-5 h-5" />
                    {totalItems > 0 && (
                      <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                        {totalItems}
                      </span>
                    )}
                  </div>
                </Link>
                <Link href="/orders">
                  <div className="text-foreground hover:text-primary transition-colors hover:scale-125 duration-300" data-testid="icon-user">
                    <User className="w-5 h-5" />
                  </div>
                </Link>
              </>
            ) : (
              <Link href="/auth/login">
                <span className="text-foreground hover:text-primary font-medium text-sm transition-colors" data-testid="nav-login">
                  로그인
                </span>
              </Link>
            )}
          </div>

          <div className="md:hidden">
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-foreground hover:text-primary"
              data-testid="menu-toggle"
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-white/95 backdrop-blur-lg border-t border-border">
          <div className="px-4 pt-2 pb-3 space-y-1">
            <Link href="/" onClick={() => setIsMenuOpen(false)}>
              <div className="block text-foreground hover:text-primary font-medium py-2" data-testid="mobile-nav-home">
                홈
              </div>
            </Link>
            <Link href="/shop" onClick={() => setIsMenuOpen(false)}>
              <div className="block text-foreground hover:text-primary font-medium py-2" data-testid="mobile-nav-shop">
                쇼핑
              </div>
            </Link>
            {isAuthenticated ? (
              <>
                <Link href="/wishlist" onClick={() => setIsMenuOpen(false)}>
                  <div className="flex items-center text-foreground hover:text-primary font-medium py-2" data-testid="mobile-nav-wishlist">
                    <Heart className="w-4 h-4 mr-2" />
                    찜상품
                  </div>
                </Link>
                <Link href="/orders" onClick={() => setIsMenuOpen(false)}>
                  <div className="flex items-center text-foreground hover:text-primary font-medium py-2" data-testid="mobile-nav-orders">
                    <Package className="w-4 h-4 mr-2" />
                    주문상품
                  </div>
                </Link>
                <Link href="/checkout" onClick={() => setIsMenuOpen(false)}>
                  <div className="flex items-center text-foreground hover:text-primary font-medium py-2" data-testid="mobile-nav-cart">
                    <ShoppingCart className="w-4 h-4 mr-2" />
                    장바구니 {totalItems > 0 && `(${totalItems})`}
                  </div>
                </Link>
              </>
            ) : (
              <Link href="/auth/login" onClick={() => setIsMenuOpen(false)}>
                <div className="block text-foreground hover:text-primary font-medium py-2" data-testid="mobile-nav-login">
                  로그인
                </div>
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
