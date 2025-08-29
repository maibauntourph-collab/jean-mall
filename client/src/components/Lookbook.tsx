export default function Lookbook() {
  const lookbookImages = [
    {
      id: 'spring-essentials',
      image: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=600&h=800',
      alt: 'Modern fashion photography with model in contemporary outfit',
      title: 'Spring Essentials',
      description: 'Perfect for city adventures'
    },
    {
      id: 'statement-pieces',
      image: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=600&h=800',
      alt: 'Gen Z lifestyle fashion featuring young model in trendy outfit',
      title: 'Statement Pieces',
      description: 'Bold choices for bold people'
    },
    {
      id: 'minimalist-chic',
      image: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=600&h=800',
      alt: 'Fashion model in contemporary clothing with modern styling',
      title: 'Minimalist Chic',
      description: 'Less is always more'
    },
    {
      id: 'casual-vibes',
      image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=600&h=800',
      alt: 'Gen Z fashion lifestyle showing young person in trendy casual wear',
      title: 'Casual Vibes',
      description: 'Comfort meets style'
    },
    {
      id: 'evening-elegance',
      image: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=600&h=800',
      alt: 'Modern fashion photography featuring contemporary model in designer outfit',
      title: 'Evening Elegance',
      description: 'Night out ready'
    },
    {
      id: 'street-style',
      image: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=600&h=800',
      alt: 'Fashion model wearing modern clothing with contemporary styling',
      title: 'Street Style',
      description: 'Urban inspiration'
    }
  ];

  return (
    <section id="lookbook" className="py-20 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-6xl font-black mb-4" data-testid="lookbook-heading">
            <span className="gradient-text">LOOKBOOK</span> 2025
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto" data-testid="lookbook-description">
            Style inspiration featuring real people wearing our latest collections
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {lookbookImages.map((item) => (
            <div key={item.id} className="group relative overflow-hidden rounded-2xl aspect-[3/4] hover-scale cursor-pointer" data-testid={`lookbook-item-${item.id}`}>
              <img 
                src={item.image} 
                alt={item.alt} 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                data-testid={`lookbook-image-${item.id}`}
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300"></div>
              <div className="absolute bottom-6 left-6 right-6 text-white transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300 opacity-0 group-hover:opacity-100">
                <p className="font-bold text-lg" data-testid={`lookbook-title-${item.id}`}>{item.title}</p>
                <p className="text-sm opacity-90" data-testid={`lookbook-description-${item.id}`}>{item.description}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-16">
          <button className="gradient-bg text-foreground px-12 py-4 rounded-full font-bold text-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300" data-testid="button-instagram">
            Follow Us on Instagram
          </button>
        </div>
      </div>
    </section>
  );
}
