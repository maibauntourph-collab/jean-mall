import { ChevronDown } from "lucide-react";
import { Link } from "wouter";

export default function HeroSection() {
  const scrollToProducts = () => {
    const element = document.getElementById('products');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="home" className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background image */}
      <div className="absolute inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1469334031218-e382a71b716b?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=2070&q=80" 
          alt="Modern fashion model in contemporary clothing" 
          className="w-full h-full object-cover brightness-75" 
        />
      </div>
      
      <div className="absolute inset-0 bg-black/40 z-10"></div>
      
      <div className="relative z-20 text-center px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-display font-black text-white mb-6 text-shadow text-glow float-animation bounce-in" data-testid="hero-title">
            <span className="text-impact">WEAR WHAT</span>
            <span className="gradient-text block text-glow">MOVES YOU</span>
          </h1>
          
          <p className="text-xl-bold md:text-3xl text-white/90 mb-12 font-black tracking-wide slide-up text-impact" data-testid="hero-subtitle" style={{animationDelay: '0.3s'}}>
            WARDROBE UPGRADE STARTS HERE
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link href="/shop">
              <button 
                className="gradient-bg text-foreground px-12 py-5 rounded-2xl font-black text-xl hover:shadow-2xl transform hover:scale-110 transition-all duration-500 pulse-animation neon-border text-impact"
                data-testid="button-shop-collection"
                style={{animationDelay: '0.6s'}}
              >
                SHOP NOW
              </button>
            </Link>
            <button 
              onClick={() => scrollToProducts()}
              className="border-2 border-white/80 text-white px-12 py-5 rounded-2xl font-black text-xl hover:bg-white hover:text-foreground transition-all duration-500 glass-effect hover:scale-110 text-impact"
              data-testid="button-view-lookbook"
              style={{animationDelay: '0.9s'}}
            >
              LOOKBOOK
            </button>
          </div>
        </div>
      </div>
      
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20">
        <button onClick={scrollToProducts} className="animate-bounce" data-testid="scroll-indicator">
          <ChevronDown className="text-white text-2xl" />
        </button>
      </div>
    </section>
  );
}
