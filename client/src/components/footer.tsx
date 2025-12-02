import { Link } from "wouter";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-dark-text text-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div>
            <img 
              src="/attached_assets/OM SAI (2) (2)3_1764139386183.png" 
              alt="Om Sai Rajputana" 
              className="h-20 w-auto object-contain mb-4"
              onError={(e) => {
                console.log('Logo failed to load');
                e.currentTarget.style.display = 'none';
                e.currentTarget.nextElementSibling?.classList.remove('hidden');
              }}
            />
            <h3 className="text-2xl font-bold mb-4 font-['Poppins']" style={{color: 'hsl(50, 100%, 70%)'}}>
              OM SAI RAJPUTANA
            </h3>
            <p className="text-gray-300 mb-4">
              Om Sai Rajputana - Premium traditional and formal wear for the modern Indian man. 
              Quality clothing that defines your style.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-300 transition-colors" onMouseEnter={(e) => e.currentTarget.style.color = 'hsl(0, 84%, 55%)'} onMouseLeave={(e) => e.currentTarget.style.color = ''}>
                <i className="fab fa-facebook-f text-xl"></i>
              </a>
              <a href="#" className="text-gray-300 transition-colors" onMouseEnter={(e) => e.currentTarget.style.color = 'hsl(0, 84%, 55%)'} onMouseLeave={(e) => e.currentTarget.style.color = ''}>
                <i className="fab fa-instagram text-xl"></i>
              </a>
              <a href="#" className="text-gray-300 transition-colors" onMouseEnter={(e) => e.currentTarget.style.color = 'hsl(0, 84%, 55%)'} onMouseLeave={(e) => e.currentTarget.style.color = ''}>
                <i className="fab fa-twitter text-xl"></i>
              </a>
              <a href="#" className="text-gray-300 transition-colors" onMouseEnter={(e) => e.currentTarget.style.color = 'hsl(0, 84%, 55%)'} onMouseLeave={(e) => e.currentTarget.style.color = ''}>
                <i className="fab fa-youtube text-xl"></i>
              </a>
            </div>
          </div>
          
          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/about" className="text-gray-300 hover:text-accent-orange transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <a href="#" className="text-gray-300 hover:text-accent-orange transition-colors">
                  Size Chart
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-300 hover:text-accent-orange transition-colors">
                  Shipping Info
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-300 hover:text-accent-orange transition-colors">
                  Return Policy
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-300 hover:text-accent-orange transition-colors">
                  Track Order
                </a>
              </li>
            </ul>
          </div>
          
          {/* Categories */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Categories</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/category/shirts" className="text-gray-300 hover:text-accent-orange transition-colors">
                  Formal Shirts
                </Link>
              </li>
              <li>
                <Link href="/category/kurtas" className="text-gray-300 hover:text-accent-orange transition-colors">
                  Traditional Kurtas
                </Link>
              </li>
              <li>
                <Link href="/category/sherwanis" className="text-gray-300 hover:text-accent-orange transition-colors">
                  Wedding Sherwanis
                </Link>
              </li>
              <li>
                <Link href="/category/formal" className="text-gray-300 hover:text-accent-orange transition-colors">
                  Formal Trousers
                </Link>
              </li>
              <li>
                <Link href="/category/accessories" className="text-gray-300 hover:text-accent-orange transition-colors">
                  Accessories
                </Link>
              </li>
            </ul>
          </div>
          
          {/* Contact Info */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Contact Us</h4>
            <div className="space-y-3">
              <div className="flex items-center">
                <i className="fas fa-phone mr-3" style={{color: 'hsl(0, 84%, 55%)'}}></i>
                <span className="text-gray-300">+91 9329532002</span>
              </div>
              <div className="flex items-center">
                <i className="fas fa-envelope mr-3" style={{color: 'hsl(0, 84%, 55%)'}}></i>
                <span className="text-gray-300">support@omsaicollection.com</span>
              </div>
              <div className="flex items-start">
                <i className="fas fa-map-marker-alt mr-3 mt-1" style={{color: 'hsl(0, 84%, 55%)'}}></i>
                <span className="text-gray-300">
                  राजपूताना कपड़ो का शानदार कलेकशन, Rajasthan
                </span>
              </div>
              <div className="flex items-center">
                <i className="fab fa-whatsapp mr-3" style={{color: 'hsl(0, 84%, 55%)'}}></i>
                <span className="text-gray-300">WhatsApp Support</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Bottom Bar */}
        <div className="border-t border-gray-700 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-gray-400 text-sm">
            © {currentYear} Om Sai Rajputana. All rights reserved.
          </p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <a href="#" className="text-gray-400 text-sm hover:text-accent-orange transition-colors">
              Privacy Policy
            </a>
            <a href="#" className="text-gray-400 text-sm hover:text-accent-orange transition-colors">
              Terms of Service
            </a>
            <a href="#" className="text-gray-400 text-sm hover:text-accent-orange transition-colors">
              Cookie Policy
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
