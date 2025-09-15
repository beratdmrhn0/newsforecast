import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { 
  ArrowTopRightOnSquareIcon,
  ClockIcon
} from '@heroicons/react/24/outline';

import { newsAPI, apiUtils } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const News = () => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  useEffect(() => {
    loadNews();
    
    // 2 saniyede bir otomatik yenileme
    const interval = setInterval(() => {
      loadNews();
    }, 2000);

    // Cleanup function
    return () => clearInterval(interval);
  }, []);

  const loadNews = async () => {
    try {
      setLoading(true);
      // Genel crypto haberlerini al
      const response = await newsAPI.getGeneralNews(20);
      if (response.success && response.data.articles) {
        setNews(response.data.articles);
        setLastUpdated(new Date());
      } else {
        // API key yoksa mock data kullan
        setNews([
          {
            title: "Bitcoin Reaches New All-Time High as Institutional Adoption Grows",
            description: "Bitcoin continues its upward trajectory as more institutional investors enter the crypto market, driving prices to unprecedented levels.",
            url: "#",
            source: { name: "Crypto News" },
            publishedAt: new Date().toISOString(),
            urlToImage: "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=400"
          },
          {
            title: "Ethereum 2.0 Upgrade Shows Promising Results in Energy Efficiency",
            description: "The recent Ethereum upgrade demonstrates significant improvements in network efficiency and reduced environmental impact.",
            url: "#",
            source: { name: "Blockchain Today" },
            publishedAt: new Date(Date.now() - 3600000).toISOString(),
            urlToImage: "https://images.unsplash.com/photo-1621761191319-c6fb62004040?w=400"
          },
          {
            title: "Major Banks Begin Offering Cryptocurrency Services to Clients",
            description: "Traditional financial institutions are increasingly embracing digital currencies, offering crypto trading and custody services.",
            url: "#",
            source: { name: "Financial Times" },
            publishedAt: new Date(Date.now() - 7200000).toISOString(),
            urlToImage: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=400"
          },
          {
            title: "DeFi Protocols Show Resilience Despite Market Volatility",
            description: "Decentralized Finance platforms continue to attract users and capital, demonstrating the growing maturity of the ecosystem.",
            url: "#",
            source: { name: "DeFi Weekly" },
            publishedAt: new Date(Date.now() - 10800000).toISOString(),
            urlToImage: "https://images.unsplash.com/photo-1640340434855-6084b1f4901c?w=400"
          },
          {
            title: "NFT Market Sees Renewed Interest in Digital Art Collections",
            description: "Non-fungible tokens are experiencing a resurgence as new platforms and artists enter the digital collectibles space.",
            url: "#",
            source: { name: "NFT Today" },
            publishedAt: new Date(Date.now() - 14400000).toISOString(),
            urlToImage: "https://images.unsplash.com/photo-1642104704074-907c0698cbd9?w=400"
          },
          {
            title: "Central Bank Digital Currencies Gain Momentum Worldwide",
            description: "More countries are exploring and implementing their own digital currencies as the future of money continues to evolve.",
            url: "#",
            source: { name: "Central Bank News" },
            publishedAt: new Date(Date.now() - 18000000).toISOString(),
            urlToImage: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=400"
          }
        ]);
        setLastUpdated(new Date());
      }
    } catch (error) {
      console.error('Haberler yüklenirken hata:', error);
      // Hata durumunda da mock data göster
      setNews([
        {
          title: "Crypto Market Shows Strong Performance This Week",
          description: "Digital assets continue to gain momentum as market sentiment remains positive across major cryptocurrencies.",
          url: "#",
          source: { name: "Demo News" },
          publishedAt: new Date().toISOString(),
          urlToImage: "https://images.unsplash.com/photo-1640340434855-6084b1f4901c?w=400"
        }
      ]);
      setLastUpdated(new Date());
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) {
      return 'Az önce';
    } else if (diffInHours < 24) {
      return `${diffInHours} saat önce`;
    } else {
      return date.toLocaleDateString('tr-TR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    }
  };

  return (
    <div className="min-h-screen bg-white p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-3xl font-bold text-gray-900">Güncel Crypto Haberleri</h1>
            <div className="flex items-center text-sm text-gray-500">
              <ClockIcon className="w-4 h-4 mr-1" />
              Son güncelleme: {lastUpdated.toLocaleTimeString('tr-TR')}
              <span className="ml-2 inline-block w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
            </div>
          </div>
          <p className="text-gray-600">
            Cryptocurrency dünyasından en son haberler ve gelişmeler. 2 saniyede bir otomatik güncellenir.
          </p>
        </div>

        {/* News Grid */}
        {loading ? (
          <div className="text-center py-12">
            <LoadingSpinner size="lg" />
            <p className="mt-4 text-gray-500">Haberler yükleniyor...</p>
          </div>
        ) : news.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {news.map((article, index) => (
              <article key={index} className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow duration-200">
                <a 
                  href={article.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="block"
                >
                  {article.urlToImage && (
                    <div className="relative">
                      <img 
                        src={article.urlToImage} 
                        alt={article.title}
                        className="w-full h-48 object-cover"
                        onError={(e) => {
                          e.target.parentElement.style.display = 'none';
                        }}
                      />
                      <div className="absolute top-2 right-2 bg-white bg-opacity-90 rounded-full p-1">
                        <ArrowTopRightOnSquareIcon className="w-4 h-4 text-gray-600" />
                      </div>
                    </div>
                  )}
                  
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded">
                        {article.source?.name || 'Bilinmeyen Kaynak'}
                      </span>
                      <span className="text-xs text-gray-500">
                        {formatDate(article.publishedAt)}
                      </span>
                    </div>
                    
                    <h2 className="font-semibold text-gray-900 mb-2 line-clamp-2 leading-tight">
                      {article.title}
                    </h2>
                    
                    <p className="text-sm text-gray-600 line-clamp-3 leading-relaxed">
                      {article.description}
                    </p>
                  </div>
                </a>
              </article>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Henüz haber bulunamadı</h3>
            <p className="text-gray-500">Haberler yüklenirken bir sorun oluştu. Lütfen daha sonra tekrar deneyin.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default News;
