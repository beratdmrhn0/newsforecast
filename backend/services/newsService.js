const axios = require('axios');

class NewsService {
  constructor() {
    this.newsApiKey = process.env.NEWS_API_KEY;
    this.newsDataApiKey = process.env.NEWSDATA_API_KEY;
  }

  /**
   * Belirli bir crypto ile ilgili haberleri ara (NewsAPI kullanarak)
   */
  async searchCryptoNews(cryptoName, cryptoSymbol, days = 7) {
    if (!this.newsApiKey) {
      return this.searchCryptoNewsWithNewsData(cryptoName, cryptoSymbol, days);
    }

    try {
      const fromDate = new Date();
      fromDate.setDate(fromDate.getDate() - days);
      
      // Arama terimleri - crypto ismi ve sembolü
      const searchTerms = [
        cryptoName,
        cryptoSymbol,
        `${cryptoName} crypto`,
        `${cryptoSymbol} cryptocurrency`
      ].join(' OR ');

      const response = await axios.get('https://newsapi.org/v2/everything', {
        params: {
          q: searchTerms,
          from: fromDate.toISOString().split('T')[0],
          sortBy: 'publishedAt',
          language: 'en',
          pageSize: 50
        },
        headers: {
          'X-API-Key': this.newsApiKey
        }
      });

      const filteredArticles = this.filterRelevantNews(response.data.articles, cryptoName, cryptoSymbol);

      return {
        success: true,
        data: {
          totalResults: filteredArticles.length,
          articles: filteredArticles.map(article => ({
            title: article.title,
            description: article.description,
            url: article.url,
            source: article.source.name,
            publishedAt: article.publishedAt,
            urlToImage: article.urlToImage,
            relevanceScore: this.calculateRelevanceScore(article, cryptoName, cryptoSymbol)
          }))
        }
      };
    } catch (error) {
      console.error('NewsAPI hatası:', error.response?.data || error.message);
      return {
        success: false,
        error: 'Haber verileri alınırken hata oluştu',
        details: error.response?.data?.message || error.message
      };
    }
  }

  /**
   * NewsData.io kullanarak crypto haberleri ara (alternatif)
   */
  async searchCryptoNewsWithNewsData(cryptoName, cryptoSymbol, days = 7) {
    if (!this.newsDataApiKey) {
      return {
        success: false,
        error: 'Haber API anahtarı bulunamadı',
        details: 'NEWS_API_KEY veya NEWSDATA_API_KEY çevre değişkenlerinden birini ayarlayın'
      };
    }

    try {
      const response = await axios.get('https://newsdata.io/api/1/news', {
        params: {
          apikey: this.newsDataApiKey,
          q: `${cryptoName} OR ${cryptoSymbol} OR cryptocurrency OR crypto`,
          language: 'en',
          category: 'business,technology',
          size: 50
        }
      });

      const filteredArticles = this.filterRelevantNews(response.data.results || [], cryptoName, cryptoSymbol);

      return {
        success: true,
        data: {
          totalResults: filteredArticles.length,
          articles: filteredArticles.map(article => ({
            title: article.title,
            description: article.description,
            url: article.link,
            source: article.source_id,
            publishedAt: article.pubDate,
            urlToImage: article.image_url,
            relevanceScore: this.calculateRelevanceScore(article, cryptoName, cryptoSymbol)
          }))
        }
      };
    } catch (error) {
      console.error('NewsData API hatası:', error.response?.data || error.message);
      return {
        success: false,
        error: 'Haber verileri alınırken hata oluştu',
        details: error.response?.data?.message || error.message
      };
    }
  }

  /**
   * Haberleri crypto ile ilgili olup olmadığına göre filtrele
   */
  filterRelevantNews(articles, cryptoName, cryptoSymbol) {
    if (!articles || !Array.isArray(articles)) return [];

    return articles.filter(article => {
      const text = `${article.title || ''} ${article.description || ''}`.toLowerCase();
      const cryptoNameLower = cryptoName.toLowerCase();
      const cryptoSymbolLower = cryptoSymbol.toLowerCase();

      // Crypto ismi veya sembolü geçiyor mu?
      const hasName = text.includes(cryptoNameLower);
      const hasSymbol = text.includes(cryptoSymbolLower);
      
      // Genel crypto terimleri var mı?
      const hasCryptoTerms = text.includes('crypto') || 
                            text.includes('cryptocurrency') || 
                            text.includes('bitcoin') ||
                            text.includes('blockchain') ||
                            text.includes('digital currency');

      return (hasName || hasSymbol) && hasCryptoTerms;
    });
  }

  /**
   * Haberin crypto ile ne kadar ilgili olduğunu hesapla (0-100 arası)
   */
  calculateRelevanceScore(article, cryptoName, cryptoSymbol) {
    const text = `${article.title || ''} ${article.description || ''}`.toLowerCase();
    const cryptoNameLower = cryptoName.toLowerCase();
    const cryptoSymbolLower = cryptoSymbol.toLowerCase();

    let score = 0;

    // Başlıkta crypto ismi/sembolü varsa yüksek puan
    if (article.title?.toLowerCase().includes(cryptoNameLower)) score += 40;
    if (article.title?.toLowerCase().includes(cryptoSymbolLower)) score += 35;

    // Açıklamada crypto ismi/sembolü varsa orta puan
    if (article.description?.toLowerCase().includes(cryptoNameLower)) score += 20;
    if (article.description?.toLowerCase().includes(cryptoSymbolLower)) score += 15;

    // Genel crypto terimleri için düşük puan
    if (text.includes('cryptocurrency')) score += 10;
    if (text.includes('crypto')) score += 8;
    if (text.includes('blockchain')) score += 5;

    // Negatif/pozitif haber tespiti için bonus
    const positiveWords = ['surge', 'rise', 'gain', 'bull', 'up', 'high', 'growth'];
    const negativeWords = ['drop', 'fall', 'crash', 'bear', 'down', 'low', 'loss'];
    
    const hasPositive = positiveWords.some(word => text.includes(word));
    const hasNegative = negativeWords.some(word => text.includes(word));
    
    if (hasPositive || hasNegative) score += 5;

    return Math.min(score, 100);
  }

  /**
   * Genel crypto haberleri getir
   */
  async getGeneralCryptoNews(limit = 20) {
    try {
      const response = await axios.get('https://newsapi.org/v2/everything', {
        params: {
          q: 'cryptocurrency OR bitcoin OR ethereum OR crypto',
          sortBy: 'publishedAt',
          language: 'en',
          pageSize: limit
        },
        headers: {
          'X-API-Key': this.newsApiKey
        }
      });

      return {
        success: true,
        data: {
          totalResults: response.data.totalResults,
          articles: response.data.articles.map(article => ({
            title: article.title,
            description: article.description,
            url: article.url,
            source: article.source.name,
            publishedAt: article.publishedAt,
            urlToImage: article.urlToImage
          }))
        }
      };
    } catch (error) {
      console.error('Genel crypto haber hatası:', error.response?.data || error.message);
      return {
        success: false,
        error: 'Genel crypto haberleri alınırken hata oluştu',
        details: error.response?.data?.message || error.message
      };
    }
  }
}

module.exports = new NewsService();
