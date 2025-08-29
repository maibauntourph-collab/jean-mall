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
    <footer className="bg-foreground text-background py-20 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          <div>
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-10 right-20 w-40 h-40 rounded-full bg-primary/20 animate-pulse"></div>
              <div className="absolute bottom-20 left-10 w-32 h-32 rounded-full bg-secondary/20 animate-pulse" style={{animationDelay: '1.5s'}}></div>
            </div>
            <h3 className="text-4xl font-black gradient-text mb-8 text-impact relative z-10" data-testid="footer-brand">CITRINEE</h3>
            <p className="text-background/90 mb-8 leading-relaxed font-bold text-lg relative z-10" data-testid="footer-description">
              Fashion that moves you. ✨ Premium materials, unique designs, and individual expression from Cebu, Philippines. 🇺🇸
            </p>
            <div className="flex space-x-6 relative z-10">
              {socialLinks.map((social, index) => (
                <a key={index} href={social.href} className="text-background hover:text-primary transition-all duration-500 hover:scale-150 pulse-animation" data-testid={social.testId} style={{animationDelay: `${index * 0.2}s`}}>
                  <i className={`${social.icon} text-3xl`}></i>
                </a>
              ))}
            </div>
          </div>
          
          <div>
            <h4 className="text-xl font-black mb-8 text-primary text-impact relative z-10" data-testid="footer-shop-heading">SHOP</h4>
            <ul className="space-y-3">
              {footerSections.shop.map((link, index) => (
                <li key={index}>
                  <button onClick={() => scrollToSection(link.href)} className="text-background/90 hover:text-primary transition-all duration-300 hover:scale-110 font-bold relative z-10" data-testid={`footer-shop-${index}`}>
                    {link.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          
          <div>
            <h4 className="text-xl font-black mb-8 text-primary text-impact relative z-10" data-testid="footer-company-heading">COMPANY</h4>
            <ul className="space-y-3">
              {footerSections.company.map((link, index) => (
                <li key={index}>
                  <button onClick={() => scrollToSection(link.href)} className="text-background/90 hover:text-primary transition-all duration-300 hover:scale-110 font-bold relative z-10" data-testid={`footer-company-${index}`}>
                    {link.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          
          <div>
            <h4 className="text-xl font-black mb-8 text-primary text-impact relative z-10" data-testid="footer-support-heading">SUPPORT</h4>
            <ul className="space-y-3">
              {footerSections.support.map((link, index) => (
                <li key={index}>
                  <button onClick={() => scrollToSection(link.href)} className="text-background/90 hover:text-primary transition-all duration-300 hover:scale-110 font-bold relative z-10" data-testid={`footer-support-${index}`}>
                    {link.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
        
        <div className="border-t border-background/20 mt-16 pt-8 text-center">
          <p className="text-background/70 font-bold text-lg relative z-10" data-testid="footer-copyright">
            © 2025 CITRINEE. All rights reserved. Made with 💛 in Cebu City, Philippines. 🇵🇭
          </p>
        </div>
      </div>
    </footer>
  );
}
