import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { mockProducts } from '../data/mockProducts';
import { useCart } from '../contexts/CartContext';
import { trackProductView, trackAddToCart } from '../utils/analytics';
import { Star, ShoppingCart, ArrowLeft, ShieldCheck, Truck } from 'lucide-react';

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const foundProduct = mockProducts.find(p => p.id === id);
    if (foundProduct) {
      setProduct(foundProduct);
      trackProductView(foundProduct.id);
    }
  }, [id]);

  if (!product) {
    return <div className="text-center py-20">Loading product...</div>;
  }

  const handleAddToCart = () => {
    trackAddToCart(product.id);
    addToCart({ ...product, quantity });
  };

  const handleBuyNow = () => {
    handleAddToCart();
    navigate('/checkout');
  };

  return (
    <div className="max-w-5xl mx-auto">
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center text-slate-500 hover:text-blue-600 mb-8 transition-colors"
      >
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Products
      </button>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2">
          
          {/* Product Image */}
          <div className="bg-slate-50 p-8 flex items-center justify-center relative">
            <img 
              src={product.image} 
              alt={product.name} 
              className="w-full h-auto max-h-[500px] object-contain mix-blend-multiply drop-shadow-2xl"
            />
          </div>

          {/* Product Info */}
          <div className="p-8 md:p-12 flex flex-col justify-center">
            <div className="mb-2 flex items-center space-x-4">
              <span className="text-sm font-semibold text-blue-600 tracking-wider uppercase">{product.category}</span>
              <div className="flex items-center text-sm font-bold text-slate-700 bg-slate-100 px-2 py-1 rounded-full">
                <Star className="w-4 h-4 text-yellow-400 mr-1 fill-current" />
                {product.rating}
              </div>
            </div>
            
            <h1 className="text-3xl md:text-4xl font-black text-slate-900 mb-4 leading-tight">
              {product.name}
            </h1>
            
            <div className="text-3xl font-black text-slate-900 mb-6">
              ₹{product.price.toFixed(2)}
            </div>
            
            <p className="text-slate-600 mb-8 leading-relaxed">
              {product.description}
            </p>

            <div className="flex items-center space-x-4 mb-8">
              <div className="flex items-center border border-slate-200 rounded-full bg-white">
                <button 
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-10 h-10 flex items-center justify-center text-slate-500 hover:text-blue-600"
                >-</button>
                <span className="w-10 text-center font-bold text-slate-900">{quantity}</span>
                <button 
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-10 h-10 flex items-center justify-center text-slate-500 hover:text-blue-600"
                >+</button>
              </div>
              
              <div className="text-sm text-slate-500">
                Only a few left in stock!
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 mb-8">
              <button 
                onClick={handleAddToCart}
                className="flex-1 bg-slate-100 text-slate-900 font-bold py-4 px-6 rounded-full hover:bg-slate-200 transition-colors flex items-center justify-center"
              >
                <ShoppingCart className="w-5 h-5 mr-2" /> Add to Cart
              </button>
              <button 
                onClick={handleBuyNow}
                className="flex-1 bg-blue-600 text-white font-bold py-4 px-6 rounded-full hover:bg-blue-700 transition-colors shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 duration-200"
              >
                Buy Now
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-6">
              <div className="flex items-center text-slate-600 text-sm">
                <Truck className="w-5 h-5 mr-3 text-blue-600" />
                Free Shipping
              </div>
              <div className="flex items-center text-slate-600 text-sm">
                <ShieldCheck className="w-5 h-5 mr-3 text-blue-600" />
                2 Year Warranty
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
