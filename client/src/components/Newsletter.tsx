import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { subscribeToNewsletter } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const { toast } = useToast();

  const subscribeMutation = useMutation({
    mutationFn: subscribeToNewsletter,
    onSuccess: () => {
      toast({
        title: "Success!",
        description: "You've been subscribed to our newsletter. Welcome to the Just Citrinee family!",
      });
      setEmail("");
    },
    onError: (error: any) => {
      toast({
        title: "Subscription Failed",
        description: error.message || "Failed to subscribe. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast({
        title: "Email Required",
        description: "Please enter your email address to subscribe.",
        variant: "destructive",
      });
      return;
    }
    subscribeMutation.mutate({ email });
  };

  return (
    <section className="py-20 gradient-bg relative overflow-hidden">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-10 left-10 w-32 h-32 rounded-full bg-white/20 animate-pulse"></div>
          <div className="absolute bottom-10 right-10 w-24 h-24 rounded-full bg-white/20 animate-pulse" style={{animationDelay: '1s'}}></div>
          <div className="absolute top-1/2 left-1/4 w-16 h-16 rounded-full bg-white/20 animate-pulse" style={{animationDelay: '2s'}}></div>
        </div>
        <h2 className="text-display font-black text-foreground mb-8 bounce-in text-impact relative z-10" data-testid="newsletter-heading">
          <span className="text-white text-glow">STAY IN</span>
          <span className="block">THE LOOP</span>
        </h2>
        <p className="text-xl-bold text-foreground/90 mb-16 max-w-3xl mx-auto slide-up relative z-10" data-testid="newsletter-description" style={{animationDelay: '0.3s'}}>
          Be the first to know about new collections, exclusive drops, and style inspiration 💎✨
        </p>
        
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12" data-testid="newsletter-form">
          <input 
            type="email" 
            placeholder="your@email.com 📧" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={subscribeMutation.isPending}
            className="flex-1 max-w-md px-8 py-5 rounded-2xl border-2 border-white/30 bg-white/20 backdrop-blur-md text-foreground placeholder-foreground/60 focus:outline-none focus:border-white focus:bg-white/30 transition-all duration-500 font-bold text-lg glass-effect"
            data-testid="input-newsletter-email"
          />
          <button 
            type="submit" 
            disabled={subscribeMutation.isPending}
            className="bg-white text-foreground px-12 py-5 rounded-2xl font-black text-xl hover:shadow-2xl transform hover:scale-110 transition-all duration-500 disabled:opacity-50 disabled:cursor-not-allowed pulse-animation text-impact"
            data-testid="button-newsletter-subscribe"
          >
            {subscribeMutation.isPending ? "SUBSCRIBING..." : "JOIN US! 🚀"}
          </button>
        </form>
        
        <div className="flex justify-center space-x-8 relative z-10">
          <a href="#" className="text-foreground hover:text-white text-4xl transition-all duration-500 hover:scale-150 pulse-animation" data-testid="newsletter-social-instagram">
            <i className="fab fa-instagram"></i>
          </a>
          <a href="#" className="text-foreground hover:text-white text-4xl transition-all duration-500 hover:scale-150 pulse-animation" data-testid="newsletter-social-facebook" style={{animationDelay: '0.2s'}}>
            <i className="fab fa-facebook"></i>
          </a>
          <a href="#" className="text-foreground hover:text-white text-4xl transition-all duration-500 hover:scale-150 pulse-animation" data-testid="newsletter-social-tiktok" style={{animationDelay: '0.4s'}}>
            <i className="fab fa-tiktok"></i>
          </a>
          <a href="#" className="text-foreground hover:text-white text-4xl transition-all duration-500 hover:scale-150 pulse-animation" data-testid="newsletter-social-twitter" style={{animationDelay: '0.6s'}}>
            <i className="fab fa-twitter"></i>
          </a>
        </div>
      </div>
    </section>
  );
}
