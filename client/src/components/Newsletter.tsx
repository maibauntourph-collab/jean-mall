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
    <section className="py-20 gradient-bg">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-4xl md:text-6xl font-black text-foreground mb-6" data-testid="newsletter-heading">
          Stay In <span className="text-white">The Loop</span>
        </h2>
        <p className="text-xl text-foreground/80 mb-12 max-w-2xl mx-auto" data-testid="newsletter-description">
          Be the first to know about new collections, exclusive drops, and style inspiration
        </p>
        
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12" data-testid="newsletter-form">
          <input 
            type="email" 
            placeholder="Enter your email address" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={subscribeMutation.isPending}
            className="flex-1 max-w-md px-6 py-4 rounded-full border-2 border-white/20 bg-white/10 backdrop-blur-md text-foreground placeholder-foreground/60 focus:outline-none focus:border-white focus:bg-white/20 transition-all duration-300"
            data-testid="input-newsletter-email"
          />
          <button 
            type="submit" 
            disabled={subscribeMutation.isPending}
            className="bg-white text-foreground px-8 py-4 rounded-full font-bold text-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            data-testid="button-newsletter-subscribe"
          >
            {subscribeMutation.isPending ? "Subscribing..." : "Subscribe"}
          </button>
        </form>
        
        <div className="flex justify-center space-x-8">
          <a href="#" className="text-foreground hover:text-white text-3xl transition-colors duration-300" data-testid="newsletter-social-instagram">
            <i className="fab fa-instagram"></i>
          </a>
          <a href="#" className="text-foreground hover:text-white text-3xl transition-colors duration-300" data-testid="newsletter-social-facebook">
            <i className="fab fa-facebook"></i>
          </a>
          <a href="#" className="text-foreground hover:text-white text-3xl transition-colors duration-300" data-testid="newsletter-social-tiktok">
            <i className="fab fa-tiktok"></i>
          </a>
          <a href="#" className="text-foreground hover:text-white text-3xl transition-colors duration-300" data-testid="newsletter-social-twitter">
            <i className="fab fa-twitter"></i>
          </a>
        </div>
      </div>
    </section>
  );
}
