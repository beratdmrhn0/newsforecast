import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { 
  MagnifyingGlassIcon, 
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon
} from '@heroicons/react/24/outline';

import { cryptoAPI, newsAPI, apiUtils } from '../services/api';
import binanceAPI from '../services/binanceAPI';
import LoadingSpinner from '../components/LoadingSpinner';

const Home = () => {
  const [cryptos, setCryptos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [news, setNews] = useState([]);
  const [newsLoading, setNewsLoading] = useState(true);

  useEffect(() => {
    loadCryptos();
    loadNews();
    
    // 2 saniyede bir otomatik yenileme
    const interval = setInterval(() => {
      loadCryptos();
      loadNews();
    }, 2000);

    // Cleanup function
    return () => clearInterval(interval);
  }, []);

  const loadCryptos = async () => {
    try {
      setLoading(true);
      // Binance API'den canlı veriler al
      const result = await binanceAPI.getTopCryptos(20);
      if (result.success) {
        setCryptos(result.data || []);
        setLastUpdated(new Date());
      } else {
        // Fallback olarak CoinGecko kullan
        const response = await cryptoAPI.getAll(1, 20);
        setCryptos(response.data.data || []);
        setLastUpdated(new Date());
      }
    } catch (error) {
      console.error('Crypto listesi yüklenirken hata:', error);
      toast.error('Crypto verileri yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const loadNews = async () => {
    try {
      setNewsLoading(true);
      // Genel crypto haberlerini al
      const response = await newsAPI.getGeneralNews(10);
      if (response.success && response.data.articles) {
        setNews(response.data.articles);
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
          }
        ]);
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
    } finally {
      setNewsLoading(false);
    }
  };

  const handleSearch = async (query) => {
    setSearchQuery(query);
    if (!query.trim()) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    try {
      setIsSearching(true);
      // Önce Binance'dan ara
      const binanceResult = await binanceAPI.searchCrypto(query);
      if (binanceResult.success && binanceResult.data.coins.length > 0) {
        setSearchResults(binanceResult.data.coins);
      } else {
        // Fallback olarak CoinGecko kullan
        const response = await cryptoAPI.search(query);
        setSearchResults(response.data.data.coins || []);
      }
    } catch (error) {
      console.error('Arama hatası:', error);
      toast.error('Arama sırasında hata oluştu');
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const formatPrice = (price) => {
    if (price >= 1) {
      return `$${price.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
    }
    return `$${price.toFixed(6)}`;
  };

  const formatPercentage = (percentage) => {
    if (!percentage) return '0.00%';
    const formatted = Math.abs(percentage).toFixed(2);
    return `${percentage >= 0 ? '+' : '-'}${formatted}%`;
  };

  return (
    <div className="min-h-screen bg-white p-4">
      <div className="max-w-4xl mx-auto">
        {/* Basit Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Crypto Haber Analizi</h1>
          
          {/* Basit Search */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Bitcoin, Ethereum ara..."
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* Search Results */}
          {searchQuery && (
            <div className="mt-2 bg-white border border-gray-200 rounded-md shadow-sm">
              {isSearching ? (
                <div className="p-4 text-center">
                  <LoadingSpinner size="sm" />
                </div>
              ) : searchResults.length > 0 ? (
                <div className="max-h-48 overflow-y-auto">
                  {searchResults.map((crypto) => (
                    <Link
                      key={crypto.id}
                      to={`/crypto/${crypto.id}`}
                      className="block p-3 hover:bg-gray-50 border-b border-gray-100 last:border-b-0"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">{crypto.name}</p>
                          <p className="text-sm text-gray-500">{crypto.symbol}</p>
                        </div>
                        {crypto.market_cap_rank && (
                          <span className="text-sm text-gray-400">#{crypto.market_cap_rank}</span>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="p-4 text-center text-gray-500">
                  Sonuç bulunamadı
                </div>
              )}
            </div>
          )}
        </div>

        {/* Crypto List */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-900">En Büyük Crypto'lar</h2>
            <div className="text-sm text-gray-500">
              Son güncelleme: {lastUpdated.toLocaleTimeString('tr-TR')}
              <span className="ml-2 inline-block w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
            </div>
          </div>
          
          {loading ? (
            <div className="text-center py-8">
              <LoadingSpinner size="lg" />
            </div>
          ) : (
            <div className="space-y-3">
              {cryptos.map((crypto, index) => (
                <Link
                  key={crypto.id}
                  to={`/crypto/${crypto.id}`}
                  className="block p-4 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <span className="text-gray-500 font-medium w-8">#{index + 1}</span>
                      {crypto.image && (
                        <img src={crypto.image} alt={crypto.name} className="w-8 h-8 rounded-full" />
                      )}
                      <div>
                        <h3 className="font-semibold text-gray-900">{crypto.name}</h3>
                        <p className="text-sm text-gray-500">{crypto.symbol}</p>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">
                        {formatPrice(crypto.current_price)}
                      </p>
                      <div className="flex items-center justify-end space-x-1">
                        {crypto.price_change_percentage_24h >= 0 ? (
                          <ArrowTrendingUpIcon className="w-4 h-4 text-green-500" />
                        ) : (
                          <ArrowTrendingDownIcon className="w-4 h-4 text-red-500" />
                        )}
                        <span className={`text-sm font-medium ${
                          crypto.price_change_percentage_24h >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {formatPercentage(crypto.price_change_percentage_24h)}
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Güncel Haberler Bölümü */}
        <div className="mt-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Güncel Crypto Haberleri</h2>
            <div className="text-sm text-gray-500">
              Son güncelleme: {lastUpdated.toLocaleTimeString('tr-TR')}
              <span className="ml-2 inline-block w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
            </div>
          </div>
          
          {newsLoading ? (
            <div className="text-center py-8">
              <LoadingSpinner size="lg" />
            </div>
          ) : news.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {news.map((article, index) => (
                <div key={index} className="bg-gray-50 hover:bg-gray-100 rounded-lg p-4 transition-colors">
                  <a 
                    href={article.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="block"
                  >
                    {article.urlToImage && (
                      <img 
                        src={article.urlToImage} 
                        alt={article.title}
                        className="w-full h-32 object-cover rounded-md mb-3"
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                      />
                    )}
                    <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                      {article.title}
                    </h3>
                    <p className="text-sm text-gray-600 mb-2 line-clamp-3">
                      {article.description}
                    </p>
                    <div className="flex justify-between items-center text-xs text-gray-500">
                      <span>{article.source?.name || 'Bilinmeyen Kaynak'}</span>
                      <span>{new Date(article.publishedAt).toLocaleDateString('tr-TR')}</span>
                    </div>
                  </a>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              Henüz haber bulunamadı
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;