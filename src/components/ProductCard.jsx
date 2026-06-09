import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Star } from 'lucide-react';
import { trackImpression, trackClick, trackAddToCart } from '../utils/analytics';
import { useCart } from '../contexts/CartContext';

export default function ProductCard({ product }) {
  const cardRef = useRef(null);
  const [hasTrackedImpression, setHasTrackedImpression] = useState(false);
  const { addToCart } = useCart();

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting && !hasTrackedImpression) {
          trackImpression(product.id, product.name);
          setHasTrackedImpression(true);
        }
      },
      { threshold: 0.5 } // Track when at least 50% visible
    );

    if (cardRef.current) {
      observer.observe(cardRef.current);
    }

    return () => {
      if (cardRef.current) {
        observer.unobserve(cardRef.current);
      }
    };
  }, [product, hasTrackedImpression]);

  const handleProductClick = () => {
    trackClick(product.id, product.name);
  };

  const handleAddToCart = (e) => {
    e.preventDefault(); // Prevent navigating to product detail
    e.stopPropagation();
    trackAddToCart(product.id);
    addToCart(product);
  };

  return (
    <div 
      ref={cardRef}
      className="group relative bg-white rounded-2xl p-4 shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-100 flex flex-col h-full overflow-hidden"
    >
      <Link to={`/products/${product.id}`} onClick={handleProductClick} className="flex-1 flex flex-col">
        <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-slate-100 mb-4">
          <img 
            src={product.image} 
            alt={product.name} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full flex items-center text-xs font-bold text-slate-700 shadow-sm">
            <Star className="w-3 h-3 text-yellow-400 mr-1 fill-current" />
            {product.rating}
          </div>
        </div>
        
        <h3 className="text-lg font-bold text-slate-900 mb-1 line-clamp-1">{product.name}</h3>
        <p className="text-sm text-slate-500 mb-4">{product.category}</p>
        
        <div className="mt-auto flex items-center justify-between">
          <span className="text-xl font-black text-slate-900">₹{product.price.toFixed(2)}</span>
          <button 
            onClick={handleAddToCart}
            className="bg-slate-900 text-white p-2 rounded-full hover:bg-blue-600 transition-colors shadow-sm hover:shadow-md transform active:scale-95"
            aria-label="Add to cart"
          >
            <ShoppingCart className="w-5 h-5" />
          </button>
        </div>
      </Link>
    </div>
  );
}
