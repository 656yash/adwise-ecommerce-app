import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import ProductCard from '../components/ProductCard';
import AdBanner from '../components/AdBanner';
import { mockProducts } from '../data/mockProducts';

export default function Home() {
  const featuredProducts = mockProducts.slice(0, 4);
  const [promos, setPromos] = useState([]);

  useEffect(() => {
    const fetchPromos = async () => {
      try {
        const q = query(collection(db, 'internal_promos'), where('active', '==', true));
        const snapshot = await getDocs(q);
        const promoData = [];
        snapshot.forEach((doc) => {
          promoData.push({ id: doc.id, ...doc.data() });
        });
        setPromos(promoData);
      } catch (error) {
        console.error("Error fetching internal promos:", error);
      }
    };
    fetchPromos();
  }, []);

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="relative rounded-3xl overflow-hidden bg-slate-900 text-white flex flex-col md:flex-row items-center">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20 mix-blend-overlay"></div>
        <div className="relative z-10 p-8 md:p-16 flex-1 max-w-2xl">
          <span className="inline-block py-1 px-3 rounded-full bg-white/10 text-blue-200 text-sm font-semibold mb-6 backdrop-blur-md">
            New Arrival
          </span>
          <h1 className="text-4xl md:text-6xl font-black mb-6 leading-tight">
            Elevate Your <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">
              Digital Lifestyle
            </span>
          </h1>
          <p className="text-lg text-slate-300 mb-8 max-w-lg">
            Discover premium tech gadgets and accessories designed to seamlessly integrate into your daily life.
          </p>
          <Link 
            to="/products" 
            className="inline-flex items-center px-6 py-3 rounded-full bg-white text-slate-900 font-bold hover:bg-blue-50 transition-colors shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 duration-200"
          >
            Shop Now <ArrowRight className="ml-2 w-5 h-5" />
          </Link>
        </div>
        <div className="relative z-10 hidden md:block flex-1 h-full min-h-[400px]">
          <img 
            src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1200&q=80" 
            alt="Hero Headphones" 
            className="absolute inset-0 w-full h-full object-cover object-center rounded-l-[100px] shadow-2xl"
          />
        </div>
      </section>

      {/* Internal Native Ad Banners */}
      <section className="space-y-8">
        {promos.length > 0 ? (
          promos.map(promo => (
            <AdBanner 
              key={promo.id}
              campaignName={promo.campaignName}
              title={promo.title}
              description={promo.description}
              imageUrl={promo.imageUrl}
              linkUrl={promo.linkUrl}
            />
          ))
        ) : (
          <div className="text-center py-10 text-slate-500">Loading active promotions...</div>
        )}
      </section>

      {/* Featured Products */}
      <section>
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-black text-slate-900">Trending Now</h2>
            <p className="text-slate-500 mt-2">Top picks from our curated collection.</p>
          </div>
          <Link to="/products" className="text-blue-600 font-semibold hover:text-blue-700 hidden sm:block">
            View All
          </Link>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Categories / Banner */}
      <section className="bg-blue-50 rounded-3xl p-8 md:p-12 text-center flex flex-col items-center justify-center border border-blue-100">
        <h2 className="text-3xl font-black text-slate-900 mb-4">Join our Newsletter</h2>
        <p className="text-slate-600 mb-8 max-w-md mx-auto">Get 10% off your first order and be the first to know about new arrivals and sales.</p>
        <div className="flex w-full max-w-md shadow-lg rounded-full overflow-hidden border border-white">
          <input 
            type="email" 
            placeholder="Enter your email" 
            className="flex-1 px-6 py-3 focus:outline-none"
          />
          <button className="bg-blue-600 text-white px-8 py-3 font-bold hover:bg-blue-700 transition-colors">
            Subscribe
          </button>
        </div>
      </section>
    </div>
  );
}
