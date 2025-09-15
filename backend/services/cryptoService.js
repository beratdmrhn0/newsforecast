const axios = require('axios');

class CryptoService {
  constructor() {
    this.baseURL = 'https://api.coingecko.com/api/v3';
    this.apiKey = process.env.COINGECKO_API_KEY;
  }

  /**
   * Tüm crypto'ları listele (sayfalama ile)
   */
  async getAllCryptos(page = 1, perPage = 50) {
    try {
      const response = await axios.get(`${this.baseURL}/coins/markets`, {
        params: {
          vs_currency: 'usd',
          order: 'market_cap_desc',
          per_page: perPage,
          page: page,
          sparkline: false,
          price_change_percentage: '1h,24h,7d'
        },
        headers: this.apiKey ? { 'x-cg-demo-api-key': this.apiKey } : {}
      });

      return {
        success: true,
        data: response.data.map(crypto => ({
          id: crypto.id,
          symbol: crypto.symbol.toUpperCase(),
          name: crypto.name,
          image: crypto.image,
          current_price: crypto.current_price,
          market_cap: crypto.market_cap,
          market_cap_rank: crypto.market_cap_rank,
          price_change_24h: crypto.price_change_24h,
          price_change_percentage_24h: crypto.price_change_percentage_24h,
          price_change_percentage_1h: crypto.price_change_percentage_1h_in_currency,
          price_change_percentage_7d: crypto.price_change_percentage_7d_in_currency
        }))
      };
    } catch (error) {
      console.error('CoinGecko API hatası:', error.response?.data || error.message);
      return {
        success: false,
        error: 'Crypto verileri alınırken hata oluştu',
        details: error.response?.data?.error || error.message
      };
    }
  }

  /**
   * Belirli bir crypto'yu ara
   */
  async searchCrypto(query) {
    try {
      const response = await axios.get(`${this.baseURL}/search`, {
        params: { query },
        headers: this.apiKey ? { 'x-cg-demo-api-key': this.apiKey } : {}
      });

      return {
        success: true,
        data: {
          coins: response.data.coins.map(coin => ({
            id: coin.id,
            name: coin.name,
            symbol: coin.symbol.toUpperCase(),
            market_cap_rank: coin.market_cap_rank,
            thumb: coin.thumb
          }))
        }
      };
    } catch (error) {
      console.error('Crypto arama hatası:', error.response?.data || error.message);
      return {
        success: false,
        error: 'Crypto arama sırasında hata oluştu',
        details: error.response?.data?.error || error.message
      };
    }
  }

  /**
   * Belirli bir crypto'nun detaylarını getir
   */
  async getCryptoDetails(coinId) {
    try {
      const response = await axios.get(`${this.baseURL}/coins/${coinId}`, {
        params: {
          localization: false,
          tickers: false,
          market_data: true,
          community_data: false,
          developer_data: false,
          sparkline: false
        },
        headers: this.apiKey ? { 'x-cg-demo-api-key': this.apiKey } : {}
      });

      const coin = response.data;
      return {
        success: true,
        data: {
          id: coin.id,
          symbol: coin.symbol.toUpperCase(),
          name: coin.name,
          description: coin.description?.en?.substring(0, 500) + '...' || 'Açıklama yok',
          image: coin.image?.large,
          current_price: coin.market_data?.current_price?.usd,
          market_cap: coin.market_data?.market_cap?.usd,
          market_cap_rank: coin.market_cap_rank,
          total_volume: coin.market_data?.total_volume?.usd,
          price_change_24h: coin.market_data?.price_change_24h,
          price_change_percentage_24h: coin.market_data?.price_change_percentage_24h,
          price_change_percentage_7d: coin.market_data?.price_change_percentage_7d,
          price_change_percentage_30d: coin.market_data?.price_change_percentage_30d,
          circulating_supply: coin.market_data?.circulating_supply,
          total_supply: coin.market_data?.total_supply,
          max_supply: coin.market_data?.max_supply,
          ath: coin.market_data?.ath?.usd,
          ath_date: coin.market_data?.ath_date?.usd,
          atl: coin.market_data?.atl?.usd,
          atl_date: coin.market_data?.atl_date?.usd,
          last_updated: coin.last_updated
        }
      };
    } catch (error) {
      console.error('Crypto detay hatası:', error.response?.data || error.message);
      return {
        success: false,
        error: 'Crypto detayları alınırken hata oluştu',
        details: error.response?.data?.error || error.message
      };
    }
  }

  /**
   * Popüler crypto'ları getir
   */
  async getTrendingCryptos() {
    try {
      const response = await axios.get(`${this.baseURL}/search/trending`, {
        headers: this.apiKey ? { 'x-cg-demo-api-key': this.apiKey } : {}
      });

      return {
        success: true,
        data: response.data.coins.map(item => ({
          id: item.item.id,
          name: item.item.name,
          symbol: item.item.symbol.toUpperCase(),
          market_cap_rank: item.item.market_cap_rank,
          thumb: item.item.thumb,
          score: item.item.score
        }))
      };
    } catch (error) {
      console.error('Trending crypto hatası:', error.response?.data || error.message);
      return {
        success: false,
        error: 'Popüler crypto\'lar alınırken hata oluştu',
        details: error.response?.data?.error || error.message
      };
    }
  }
}

module.exports = new CryptoService();
