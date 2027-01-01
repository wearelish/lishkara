export default function Footer() {
  return (
    <footer className="bg-secondary text-white mt-auto">
      <div className="container-custom py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* About */}
          <div>
            <h3 className="text-xl font-bold mb-4">
              <span className="text-primary">Lish</span>kara
            </h3>
            <p className="text-gray-400">
              Your one-stop shop for mobile covers and electronics.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-gray-400">
              <li>
                <a href="/products" className="hover:text-primary transition-colors">
                  Products
                </a>
              </li>
              <li>
                <a href="/categories" className="hover:text-primary transition-colors">
                  Categories
                </a>
              </li>
              <li>
                <a href="/orders" className="hover:text-primary transition-colors">
                  My Orders
                </a>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h4 className="font-semibold mb-4">Customer Service</h4>
            <ul className="space-y-2 text-gray-400">
              <li>
                <a href="/contact" className="hover:text-primary transition-colors">
                  Contact Us
                </a>
              </li>
              <li>
                <a href="/shipping" className="hover:text-primary transition-colors">
                  Shipping Info
                </a>
              </li>
              <li>
                <a href="/returns" className="hover:text-primary transition-colors">
                  Returns
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold mb-4">Contact</h4>
            <ul className="space-y-2 text-gray-400">
              <li>Email: support@lishkara.com</li>
              <li>Phone: +91 7988574773</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400">
          <p>&copy; 2024 Lishkara. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
