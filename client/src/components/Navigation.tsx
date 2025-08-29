import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";

export default function Navigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 100);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setIsMenuOpen(false);
    }
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 glass-effect ${
      isScrolled ? 'backdrop-blur-2xl' : 'backdrop-blur-xl'
    } border-b border-border/50`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex-shrink-0">
            <h1 className="text-3xl font-black gradient-text text-impact" data-testid="brand-logo">CITRINEE</h1>
          </div>
          
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-8">
              <button onClick={() => scrollToSection('home')} className="text-foreground hover:text-primary font-black text-sm transition-colors hover:scale-110 duration-300 text-impact" data-testid="nav-home">
                Home
              </button>
              <button onClick={() => scrollToSection('products')} className="text-foreground hover:text-primary font-black text-sm transition-colors hover:scale-110 duration-300 text-impact" data-testid="nav-products">
                Products
              </button>
              <button onClick={() => scrollToSection('lookbook')} className="text-foreground hover:text-primary font-black text-sm transition-colors hover:scale-110 duration-300 text-impact" data-testid="nav-lookbook">
                Lookbook
              </button>
              <button onClick={() => scrollToSection('about')} className="text-foreground hover:text-primary font-black text-sm transition-colors hover:scale-110 duration-300 text-impact" data-testid="nav-about">
                About
              </button>
              <button onClick={() => scrollToSection('contact')} className="text-foreground hover:text-primary font-black text-sm transition-colors hover:scale-110 duration-300 text-impact" data-testid="nav-contact">
                Contact
              </button>
            </div>
          </div>

          <div className="hidden md:flex items-center space-x-4">
            <a href="#" className="text-foreground hover:text-primary transition-colors hover:scale-125 duration-300" data-testid="social-instagram">
              <i className="fab fa-instagram text-xl"></i>
            </a>
            <a href="#" className="text-foreground hover:text-primary transition-colors hover:scale-125 duration-300" data-testid="social-facebook">
              <i className="fab fa-facebook text-xl"></i>
            </a>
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
            <button onClick={() => scrollToSection('home')} className="block text-foreground hover:text-primary font-medium py-2" data-testid="mobile-nav-home">
              Home
            </button>
            <button onClick={() => scrollToSection('products')} className="block text-foreground hover:text-primary font-medium py-2" data-testid="mobile-nav-products">
              Products
            </button>
            <button onClick={() => scrollToSection('lookbook')} className="block text-foreground hover:text-primary font-medium py-2" data-testid="mobile-nav-lookbook">
              Lookbook
            </button>
            <button onClick={() => scrollToSection('about')} className="block text-foreground hover:text-primary font-medium py-2" data-testid="mobile-nav-about">
              About
            </button>
            <button onClick={() => scrollToSection('contact')} className="block text-foreground hover:text-primary font-medium py-2" data-testid="mobile-nav-contact">
              Contact
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
