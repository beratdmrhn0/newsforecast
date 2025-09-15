import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { 
  ArrowLeftIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon
} from '@heroicons/react/24/outline';

import { cryptoAPI, newsAPI, apiUtils } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const CryptoDetails = () => {
  const { cryptoId } = useParams();
  const [crypto, setCrypto] = useState(null);
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newsLoading, setNewsLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  useEffect(() => {
    if (cryptoId) {
      loadCryptoDetails();
      loadCryptoNews();
      
      // 2 saniyede bir otomatik yenileme
      const interval = setInterval(() => {
        loadCryptoDetails();
        loadCryptoNews();
      }, 2000);

      // Cleanup function
      return () => clearInterval(interval);
    }
  }, [cryptoId]);

  const loadCryptoDetails = async () => {
    try {
      setLoading(true);
      const response = await cryptoAPI.getDetails(cryptoId);
      setCrypto(response.data.data);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Crypto detayları yüklenirken hata:', error);
      toast.error('Crypto detayları yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const loadCryptoNews = async () => {
    try {
      setNewsLoading(true);
      // Crypto yüklendikten sonra haberleri yükle
      if (crypto) {
        const response = await newsAPI.getCryptoNews(cryptoId, crypto.name, crypto.symbol, 7);
        setNews(response.data.data.articles || []);
      }
    } catch (error) {
      console.error('Crypto haberleri yüklenirken hata:', error);
      toast.error('Haberler yüklenemedi');
    } finally {
      setNewsLoading(false);
    }
  };

  // Crypto yüklendikten sonra haberleri yükle
  useEffect(() => {
    if (crypto) {
      loadCryptoNews();
    }
  }, [crypto]);

  const formatPrice = (price) => {
    if (!price) return '$0.00';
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

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!crypto) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Crypto Bulunamadı</h2>
          <Link to="/" className="text-blue-600 hover:text-blue-800">Ana Sayfaya Dön</Link>
        </div>
      </div>
    );
  }

  const isPositive24h = crypto.price_change_percentage_24h >= 0;

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-4xl mx-auto p-4">
        {/* Back Button */}
        <div className="mb-6">
          <Link to="/" className="inline-flex items-center text-gray-600 hover:text-gray-900">
            <ArrowLeftIcon className="w-5 h-5 mr-1" />
            Geri Dön
          </Link>
        </div>

        {/* Crypto Info */}
        <div className="bg-gray-50 rounded-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-4">
            {crypto.image && (
              <img src={crypto.image} alt={crypto.name} className="w-12 h-12 rounded-full" />
            )}
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{crypto.name}</h1>
              <p className="text-gray-600">{crypto.symbol}</p>
            </div>
            </div>
            <div className="text-sm text-gray-500">
              Son güncelleme: {lastUpdated.toLocaleTimeString('tr-TR')}
              <span className="ml-2 inline-block w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-gray-500">Güncel Fiyat</p>
              <p className="text-xl font-bold text-gray-900">{formatPrice(crypto.current_price)}</p>
              <div className="flex items-center space-x-1 mt-1">
                {isPositive24h ? (
                  <ArrowTrendingUpIcon className="w-4 h-4 text-green-500" />
                ) : (
                  <ArrowTrendingDownIcon className="w-4 h-4 text-red-500" />
                )}
                <span className={`text-sm font-medium ${isPositive24h ? 'text-green-600' : 'text-red-600'}`}>
                  {formatPercentage(crypto.price_change_percentage_24h)}
                </span>
              </div>
            </div>

            <div>
              <p className="text-sm text-gray-500">Market Cap</p>
              <p className="text-lg font-semibold text-gray-900">
                ${crypto.market_cap?.toLocaleString() || 'N/A'}
              </p>
              <p className="text-sm text-gray-500">Sıralama #{crypto.market_cap_rank}</p>
            </div>

            <div>
              <p className="text-sm text-gray-500">24s İşlem Hacmi</p>
              <p className="text-lg font-semibold text-gray-900">
                ${crypto.total_volume?.toLocaleString() || 'N/A'}
              </p>
            </div>
          </div>
        </div>

        {/* News Section */}
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">Son Haberler</h2>
          
          {newsLoading ? (
            <div className="text-center py-8">
              <LoadingSpinner size="lg" />
            </div>
          ) : news.length > 0 ? (
            <div className="space-y-4">
              {news.slice(0, 10).map((article, index) => (
                <div key={index} className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-2">{article.title}</h3>
                  {article.description && (
                    <p className="text-gray-600 text-sm mb-3">{article.description}</p>
                  )}
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-500">
                      {article.source} • {new Date(article.publishedAt).toLocaleDateString('tr-TR')}
                    </span>
                    <a
                      href={article.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      Haberi Oku →
                    </a>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              Son 7 günde haber bulunamadı.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CryptoDetails;