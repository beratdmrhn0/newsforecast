import axios from 'axios';

// API base URL - production'da değiştirilmeli
const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

// Axios instance oluştur
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000, // 30 saniye timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - istekleri loglayabilir veya auth token ekleyebiliriz
api.interceptors.request.use(
  (config) => {
    console.log(`🚀 API İsteği: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('❌ Request hatası:', error);
    return Promise.reject(error);
  }
);

// Response interceptor - hataları merkezi olarak yönetir
api.interceptors.response.use(
  (response) => {
    console.log(`✅ API Yanıtı: ${response.config.method?.toUpperCase()} ${response.config.url}`, response.status);
    return response;
  },
  (error) => {
    console.error('❌ Response hatası:', error.response?.data || error.message);
    
    // Hata mesajını daha kullanıcı dostu hale getir
    if (error.response) {
      // Sunucu hatası (4xx, 5xx)
      const message = error.response.data?.message || error.response.data?.error || 'Sunucu hatası oluştu';
      error.userMessage = message;
    } else if (error.request) {
      // Network hatası
      error.userMessage = 'İnternet bağlantınızı kontrol edin';
    } else {
      // Diğer hatalar
      error.userMessage = 'Beklenmeyen bir hata oluştu';
    }
    
    return Promise.reject(error);
  }
);

// Crypto API servisleri
export const cryptoAPI = {
  // Tüm crypto'ları listele
  getAll: (page = 1, perPage = 50) => 
    api.get('/crypto', { params: { page, per_page: perPage } }),

  // Crypto ara
  search: (query) => 
    api.get('/crypto/search', { params: { q: query } }),

  // Popüler crypto'ları getir
  getTrending: () => 
    api.get('/crypto/trending'),

  // Belirli crypto detayları
  getDetails: (cryptoId) => 
    api.get(`/crypto/${cryptoId}`),
};

// Haber API servisleri
export const newsAPI = {
  // Belirli crypto için haberler
  getCryptoNews: (cryptoId, name, symbol, days = 7) => 
    api.get(`/news/crypto/${cryptoId}`, { 
      params: { name, symbol, days } 
    }),

  // Genel crypto haberleri
  getGeneralNews: (limit = 20) => 
    api.get('/news/general', { params: { limit } }),

  // Özel arama
  searchNews: (cryptoName, cryptoSymbol, days = 7, customTerms = []) => 
    api.post('/news/search', { 
      cryptoName, 
      cryptoSymbol, 
      days, 
      customTerms 
    }),
};

// Analiz API servisleri
export const analysisAPI = {
  // Tek crypto analizi
  analyzeCrypto: (cryptoId, days = 7) => 
    api.get(`/analysis/${cryptoId}`, { params: { days } }),

  // Crypto karşılaştırması
  compareCryptos: (cryptoIds, days = 7) => 
    api.post('/analysis/compare', { cryptoIds, days }),
};

// Utility fonksiyonlar
export const apiUtils = {
  // Hata mesajını kullanıcı dostu formatta al
  getErrorMessage: (error) => {
    return error.userMessage || error.message || 'Bilinmeyen hata';
  },

  // Loading state yönetimi için helper
  createAsyncHandler: (asyncFn) => {
    return async (...args) => {
      try {
        const response = await asyncFn(...args);
        return { success: true, data: response.data };
      } catch (error) {
        return { 
          success: false, 
          error: apiUtils.getErrorMessage(error),
          details: error.response?.data 
        };
      }
    };
  },

  // Debounce fonksiyonu - arama için kullanılır
  debounce: (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  },
};

export default api;
