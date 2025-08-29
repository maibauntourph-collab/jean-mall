export default function BrandStory() {
  const values = [
    "Premium Quality Materials",
    "Unique Design Philosophy", 
    "Individual Expression",
    "Sustainable Practices"
  ];

  return (
    <section id="about" className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="text-display font-black mb-8 bounce-in text-impact" data-testid="about-heading">
              OUR <span className="gradient-text">STORY</span>
            </h2>
            <div className="space-y-6 text-lg text-muted-foreground leading-relaxed">
              <p data-testid="about-paragraph-1">
                Founded in 2025 in the vibrant city of Cebu, Philippines, <strong className="text-foreground">Just Citrinee</strong> emerged from a passion for creating fashion that truly moves people—both literally and emotionally.
              </p>
              <p data-testid="about-paragraph-2">
                We believe that clothing should be more than fabric and thread. It should be an extension of your personality, a statement of your values, and a source of confidence that radiates from within.
              </p>
              <p data-testid="about-paragraph-3">
                Our commitment to <strong className="text-foreground">premium materials</strong> and <strong className="text-foreground">unique designs</strong> ensures that every piece in your wardrobe tells your story authentically.
              </p>
            </div>
            <div className="mt-12">
              <h3 className="text-3xl font-black mb-8 text-impact gradient-text" data-testid="values-heading">OUR VALUES</h3>
              <div className="space-y-4">
                {values.map((value, index) => (
                  <div key={index} className="flex items-center space-x-6 slide-up" data-testid={`value-item-${index}`} style={{animationDelay: `${0.6 + (index * 0.1)}s`}}>
                    <div className="w-4 h-4 rounded-full gradient-bg pulse-animation"></div>
                    <span className="font-bold text-lg">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          <div className="relative">
            <div className="relative rounded-3xl overflow-hidden">
              <img 
                src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=1000" 
                alt="Gen Z fashion lifestyle photography showing diverse young models" 
                className="w-full h-96 lg:h-full object-cover"
                data-testid="about-image"
              />
              <div className="absolute inset-0 bg-gradient-to-br from-primary/30 to-secondary/30"></div>
            </div>
            
            <div className="absolute -bottom-8 -right-8 bg-white rounded-3xl p-10 shadow-2xl bounce-in neon-border" style={{animationDelay: '1s'}}>
              <div className="text-center" data-testid="founded-badge">
                <div className="text-4xl font-black gradient-text text-impact">2025</div>
                <div className="text-sm text-muted-foreground font-black text-impact">FOUNDED</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
