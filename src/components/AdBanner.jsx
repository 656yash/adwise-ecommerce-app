import { useEffect, useRef, useState } from 'react';
import { trackAdImpression, trackAdClick } from '../utils/analytics';

export default function AdBanner({ campaignName, title, description, imageUrl, linkUrl }) {
  const [impressionTracked, setImpressionTracked] = useState(false);
  const bannerRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !impressionTracked) {
          trackAdImpression(campaignName);
          setImpressionTracked(true);
        }
      },
      { threshold: 0.5 }
    );

    if (bannerRef.current) {
      observer.observe(bannerRef.current);
    }

    return () => {
      if (bannerRef.current) {
        observer.unobserve(bannerRef.current);
      }
    };
  }, [campaignName, impressionTracked]);

  const handleClick = () => {
    trackAdClick(campaignName);
    // In a real app, this would route to linkUrl using React Router or window.location
  };

  return (
    <div 
      ref={bannerRef}
      onClick={handleClick}
      className="relative w-full overflow-hidden rounded-2xl cursor-pointer group shadow-xl hover:shadow-2xl transition-all duration-300 mb-12 bg-gradient-to-r from-blue-600 to-indigo-700"
    >
      <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors z-10" />
      
      <div className="flex flex-col md:flex-row items-center justify-between p-8 md:p-12 relative z-20">
        <div className="text-white max-w-xl text-center md:text-left mb-6 md:mb-0">
          <div className="inline-block px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-bold uppercase tracking-widest mb-4">
            Sponsored
          </div>
          <h2 className="text-3xl md:text-5xl font-black mb-4 tracking-tight">{title}</h2>
          <p className="text-blue-100 text-lg md:text-xl font-medium">{description}</p>
        </div>
        
        <button className="bg-white text-indigo-700 font-bold py-4 px-10 rounded-full shadow-xl hover:scale-105 transition-transform">
          Shop Now
        </button>
      </div>
      
      {/* Decorative Elements */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-black/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/4" />
    </div>
  );
}
