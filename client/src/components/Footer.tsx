export default function Footer() {
  const footerSections = {
    shop: [
      { name: "New Arrivals", href: "#" },
      { name: "Collections", href: "#" },
      { name: "Sale", href: "#" },
      { name: "Lookbook", href: "#" }
    ],
    company: [
      { name: "About Us", href: "#about" },
      { name: "Careers", href: "#" },
      { name: "Press", href: "#" },
      { name: "Contact", href: "#contact" }
    ],
    support: [
      { name: "Size Guide", href: "#" },
      { name: "Shipping", href: "#" },
      { name: "Returns", href: "#" },
      { name: "FAQ", href: "#" }
    ]
  };

  const socialLinks = [
    { icon: "fab fa-instagram", href: "#", testId: "footer-social-instagram" },
    { icon: "fab fa-facebook", href: "#", testId: "footer-social-facebook" },
    { icon: "fab fa-tiktok", href: "#", testId: "footer-social-tiktok" },
    { icon: "fab fa-twitter", href: "#", testId: "footer-social-twitter" }
  ];

  const scrollToSection = (href: string) => {
    if (href.startsWith('#')) {
      const element = document.getElementById(href.slice(1));
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <footer className="bg-foreground text-background py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          <div>
            <h3 className="text-3xl font-bold gradient-text mb-6" data-testid="footer-brand">Just Citrinee</h3>
            <p className="text-background/80 mb-6 leading-relaxed" data-testid="footer-description">
              Fashion that moves you. Premium materials, unique designs, and individual expression from Cebu, Philippines.
            </p>
            <div className="flex space-x-4">
              {socialLinks.map((social, index) => (
                <a key={index} href={social.href} className="text-background hover:text-primary transition-colors" data-testid={social.testId}>
                  <i className={`${social.icon} text-xl`}></i>
                </a>
              ))}
            </div>
          </div>
          
          <div>
            <h4 className="text-lg font-bold mb-6 text-primary" data-testid="footer-shop-heading">Shop</h4>
            <ul className="space-y-3">
              {footerSections.shop.map((link, index) => (
                <li key={index}>
                  <button onClick={() => scrollToSection(link.href)} className="text-background/80 hover:text-primary transition-colors" data-testid={`footer-shop-${index}`}>
                    {link.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          
          <div>
            <h4 className="text-lg font-bold mb-6 text-primary" data-testid="footer-company-heading">Company</h4>
            <ul className="space-y-3">
              {footerSections.company.map((link, index) => (
                <li key={index}>
                  <button onClick={() => scrollToSection(link.href)} className="text-background/80 hover:text-primary transition-colors" data-testid={`footer-company-${index}`}>
                    {link.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          
          <div>
            <h4 className="text-lg font-bold mb-6 text-primary" data-testid="footer-support-heading">Support</h4>
            <ul className="space-y-3">
              {footerSections.support.map((link, index) => (
                <li key={index}>
                  <button onClick={() => scrollToSection(link.href)} className="text-background/80 hover:text-primary transition-colors" data-testid={`footer-support-${index}`}>
                    {link.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
        
        <div className="border-t border-background/20 mt-16 pt-8 text-center">
          <p className="text-background/60" data-testid="footer-copyright">
            © 2025 Just Citrinee. All rights reserved. Made with ❤️ in Cebu City, Philippines.
          </p>
        </div>
      </div>
    </footer>
  );
}
