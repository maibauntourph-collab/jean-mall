import { ChevronDown } from "lucide-react";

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
          <h1 className="text-5xl md:text-7xl font-black text-white mb-6 text-shadow float-animation" data-testid="hero-title">
            WEAR WHAT 
            <span className="gradient-text block">MOVES YOU</span>
          </h1>
          
          <p className="text-xl md:text-2xl text-white/90 mb-8 font-medium" data-testid="hero-subtitle">
            WARDROBE UPGRADE STARTS HERE
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button 
              onClick={() => scrollToProducts()}
              className="gradient-bg text-foreground px-8 py-4 rounded-full font-bold text-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300"
              data-testid="button-shop-collection"
            >
              Shop Collection
            </button>
            <button 
              onClick={() => scrollToProducts()}
              className="border-2 border-white text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-white hover:text-foreground transition-all duration-300"
              data-testid="button-view-lookbook"
            >
              View Lookbook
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
