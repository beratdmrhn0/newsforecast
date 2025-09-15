import axios from 'axios';

// Binance API base URL
const BINANCE_BASE_URL = 'https://api.binance.com/api/v3';

class BinanceAPI {
  constructor() {
    this.baseURL = BINANCE_BASE_URL;
  }

  /**
   * En popüler crypto'ları al (volume'a göre sıralı)
   */
  async getTopCryptos(limit = 20) {
    try {
      const response = await axios.get(`${this.baseURL}/ticker/24hr`);
      
      // USDT çiftlerini filtrele ve volume'a göre sırala
      const usdtPairs = response.data
        .filter(item => item.symbol.endsWith('USDT'))
        .sort((a, b) => parseFloat(b.quoteVolume) - parseFloat(a.quoteVolume))
        .slice(0, limit)
        .map(item => ({
          id: item.symbol.toLowerCase().replace('usdt', ''),
          symbol: item.symbol.replace('USDT', ''),
          name: item.symbol.replace('USDT', ''),
          current_price: parseFloat(item.lastPrice),
          price_change_24h: parseFloat(item.priceChange),
          price_change_percentage_24h: parseFloat(item.priceChangePercent),
          high_24h: parseFloat(item.highPrice),
          low_24h: parseFloat(item.lowPrice),
          market_cap: null, // Binance'da market cap yok
          market_cap_rank: null,
          volume_24h: parseFloat(item.volume),
          quote_volume_24h: parseFloat(item.quoteVolume),
          last_updated: new Date().toISOString(),
          source: 'binance'
        }));

      return {
        success: true,
        data: usdtPairs
      };
    } catch (error) {
      console.error('Binance top cryptos hatası:', error);
      return {
        success: false,
        error: 'Binance verilerini alırken hata oluştu',
        details: error.message
      };
    }
  }

  /**
   * Crypto ara
   */
  async searchCrypto(query) {
    try {
      const response = await axios.get(`${this.baseURL}/ticker/24hr`);
      
      const searchTerm = query.toUpperCase();
      const results = response.data
        .filter(item => 
          item.symbol.includes(searchTerm) && 
          item.symbol.endsWith('USDT')
        )
        .sort((a, b) => parseFloat(b.quoteVolume) - parseFloat(a.quoteVolume))
        .slice(0, 10)
        .map(item => ({
          id: item.symbol.toLowerCase().replace('usdt', ''),
          symbol: item.symbol.replace('USDT', ''),
          name: item.symbol.replace('USDT', ''),
          current_price: parseFloat(item.lastPrice),
          price_change_percentage_24h: parseFloat(item.priceChangePercent),
          market_cap_rank: null,
          source: 'binance'
        }));

      return {
        success: true,
        data: { coins: results }
      };
    } catch (error) {
      console.error('Binance search hatası:', error);
      return {
        success: false,
        error: 'Arama sırasında hata oluştu',
        details: error.message
      };
    }
  }

  /**
   * Belirli crypto'nun detaylarını al
   */
  async getCryptoDetails(cryptoId) {
    try {
      const symbol = `${cryptoId.toUpperCase()}USDT`;
      const response = await axios.get(`${this.baseURL}/ticker/24hr?symbol=${symbol}`);
      
      const data = response.data;
      
      return {
        success: true,
        data: {
          id: cryptoId.toLowerCase(),
          symbol: cryptoId.toUpperCase(),
          name: cryptoId.toUpperCase(),
          current_price: parseFloat(data.lastPrice),
          price_change_24h: parseFloat(data.priceChange),
          price_change_percentage_24h: parseFloat(data.priceChangePercent),
          price_change_percentage_7d: null, // Binance'da 7d yok
          price_change_percentage_30d: null, // Binance'da 30d yok
          market_cap: null,
          market_cap_rank: null,
          total_volume: parseFloat(data.quoteVolume),
          high_24h: parseFloat(data.highPrice),
          low_24h: parseFloat(data.lowPrice),
          circulating_supply: null,
          total_supply: null,
          max_supply: null,
          ath: null,
          ath_date: null,
          atl: null,
          atl_date: null,
          last_updated: new Date().toISOString(),
          description: `${cryptoId.toUpperCase()} canlı fiyat verileri (Binance)`,
          image: null,
          source: 'binance'
        }
      };
    } catch (error) {
      console.error('Binance crypto details hatası:', error);
      return {
        success: false,
        error: 'Crypto detayları alınırken hata oluştu',
        details: error.message
      };
    }
  }

  /**
   * Gerçek zamanlı fiyat al
   */
  async getPrice(symbol) {
    try {
      const formattedSymbol = symbol.toUpperCase().endsWith('USDT') 
        ? symbol.toUpperCase() 
        : `${symbol.toUpperCase()}USDT`;
        
      const response = await axios.get(`${this.baseURL}/ticker/price?symbol=${formattedSymbol}`);
      
      return {
        success: true,
        data: {
          symbol: formattedSymbol,
          price: parseFloat(response.data.price),
          timestamp: Date.now()
        }
      };
    } catch (error) {
      console.error('Binance price hatası:', error);
      return {
        success: false,
        error: 'Fiyat alınırken hata oluştu',
        details: error.message
      };
    }
  }

  /**
   * Server durumu kontrol
   */
  async ping() {
    try {
      const response = await axios.get(`${this.baseURL}/ping`);
      return {
        success: true,
        data: {
          status: 'online',
          timestamp: Date.now()
        }
      };
    } catch (error) {
      return {
        success: false,
        error: 'Binance sunucusuna erişilemiyor',
        details: error.message
      };
    }
  }
}

export default new BinanceAPI();
