import { Link } from "wouter";

export default function FeaturedProducts() {
  const products = [
    {
      id: 'urban-collection',
      image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=720&h=960',
      alt: 'Modern streetwear fashion model',
      title: 'Urban Collection',
      description: 'Premium streetwear essentials',
      buttonText: 'Shop Now'
    },
    {
      id: 'citrine-accessories',
      image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=720&h=960',
      alt: 'Citrine jewelry and golden accessories',
      title: 'Citrine Accessories',
      description: 'Handcrafted golden statement pieces',
      buttonText: 'Explore'
    },
    {
      id: 'designer-line',
      image: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=720&h=960',
      alt: 'Contemporary fashion model in designer clothing',
      title: 'Designer Line',
      description: 'Contemporary cuts and premium fabrics',
      buttonText: 'Discover'
    }
  ];

  return (
    <section id="products" className="py-20 bg-muted/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-display font-black mb-4 bounce-in" data-testid="products-heading">
            <span className="gradient-text text-impact">TRENDING</span> <span className="text-impact">NOW</span>
          </h2>
          <p className="text-xl-bold text-muted-foreground max-w-3xl mx-auto slide-up" data-testid="products-description" style={{animationDelay: '0.3s'}}>
            Discover our latest collection featuring premium materials and unique designs that define your individual style
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {products.map((product) => (
            <div key={product.id} className="group cursor-pointer slide-up" data-testid={`product-card-${product.id}`} style={{animationDelay: `${0.6 + (products.indexOf(product) * 0.2)}s`}}>
              <div className="relative overflow-hidden rounded-2xl bg-card hover-scale">
                <img 
                  src={product.image} 
                  alt={product.alt} 
                  className="w-full h-96 object-cover transition-transform duration-500 group-hover:scale-110" 
                  data-testid={`product-image-${product.id}`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="absolute bottom-6 left-6 right-6 text-white transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300 opacity-0 group-hover:opacity-100">
                  <h3 className="text-2xl font-bold mb-2" data-testid={`product-title-${product.id}`}>{product.title}</h3>
                  <p className="text-sm mb-4" data-testid={`product-description-${product.id}`}>{product.description}</p>
                  <Link href="/shop">
                    <button className="gradient-bg-static text-foreground px-8 py-3 rounded-xl font-black text-sm hover:scale-110 transition-transform duration-300 text-impact" data-testid={`product-button-${product.id}`}>
                      {product.buttonText}
                    </button>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-16">
          <Link href="/shop">
            <button className="border-2 border-primary text-primary px-16 py-5 rounded-2xl font-black text-xl hover:bg-primary hover:text-primary-foreground transition-all duration-500 hover:scale-110 pulse-animation text-impact" data-testid="button-view-all-products">
              VIEW ALL PRODUCTS
            </button>
          </Link>
        </div>
      </div>
    </section>
  );
}
