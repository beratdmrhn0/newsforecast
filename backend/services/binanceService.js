const axios = require('axios');

class BinanceService {
  constructor() {
    this.baseURL = 'https://api.binance.com/api/v3';
    this.wsURL = 'wss://stream.binance.com:944p3/ws';
  }

  /**
   * Tüm crypto'ların gerçek zamanlı fiyatlarını al
   */
  async getAllPrices() {
    try {
      const response = await axios.get(`${this.baseURL}/ticker/price`);
      
      return {
        success: true,
        data: response.data.map(item => ({
          symbol: item.symbol,
          price: parseFloat(item.price),
          timestamp: Date.now()
        }))
      };
    } catch (error) {
      console.error('Binance fiyat hatası:', error.response?.data || error.message);
      return {
        success: false,
        error: 'Binance fiyat verileri alınırken hata oluştu',
        details: error.response?.data || error.message
      };
    }
  }

  /**
   * Belirli crypto'ların fiyatlarını al
   */
  async getSymbolPrices(symbols) {
    try {
      const symbolsParam = symbols.map(s => `"${s}"`).join(',');
      const response = await axios.get(`${this.baseURL}/ticker/price?symbols=[${symbolsParam}]`);
      
      return {
        success: true,
        data: response.data.map(item => ({
          symbol: item.symbol,
          price: parseFloat(item.price),
          timestamp: Date.now()
        }))
      };
    } catch (error) {
      console.error('Binance sembol fiyat hatası:', error.response?.data || error.message);
      return {
        success: false,
        error: 'Binance sembol fiyat verileri alınırken hata oluştu',
        details: error.response?.data || error.message
      };
    }
  }

  /**
   * 24 saatlik değişim verileri
   */
  async get24hrStats(symbol = null) {
    try {
      const url = symbol 
        ? `${this.baseURL}/ticker/24hr?symbol=${symbol}`
        : `${this.baseURL}/ticker/24hr`;
        
      const response = await axios.get(url);
      
      const formatStats = (data) => ({
        symbol: data.symbol,
        priceChange: parseFloat(data.priceChange),
        priceChangePercent: parseFloat(data.priceChangePercent),
        weightedAvgPrice: parseFloat(data.weightedAvgPrice),
        prevClosePrice: parseFloat(data.prevClosePrice),
        lastPrice: parseFloat(data.lastPrice),
        lastQty: parseFloat(data.lastQty),
        bidPrice: parseFloat(data.bidPrice),
        askPrice: parseFloat(data.askPrice),
        openPrice: parseFloat(data.openPrice),
        highPrice: parseFloat(data.highPrice),
        lowPrice: parseFloat(data.lowPrice),
        volume: parseFloat(data.volume),
        quoteVolume: parseFloat(data.quoteVolume),
        openTime: data.openTime,
        closeTime: data.closeTime,
        count: data.count,
        timestamp: Date.now()
      });

      return {
        success: true,
        data: Array.isArray(response.data) 
          ? response.data.map(formatStats)
          : formatStats(response.data)
      };
    } catch (error) {
      console.error('Binance 24hr stats hatası:', error.response?.data || error.message);
      return {
        success: false,
        error: 'Binance 24hr verileri alınırken hata oluştu',
        details: error.response?.data || error.message
      };
    }
  }

  /**
   * En popüler crypto'ları volume'a göre al
   */
  async getTopCryptos(limit = 50) {
    try {
      const response = await axios.get(`${this.baseURL}/ticker/24hr`);
      
      // USDT çiftlerini filtrele ve volume'a göre sırala
      const usdtPairs = response.data
        .filter(item => item.symbol.endsWith('USDT'))
        .sort((a, b) => parseFloat(b.quoteVolume) - parseFloat(a.quoteVolume))
        .slice(0, limit)
        .map(item => ({
          symbol: item.symbol,
          baseAsset: item.symbol.replace('USDT', ''),
          price: parseFloat(item.lastPrice),
          priceChange: parseFloat(item.priceChange),
          priceChangePercent: parseFloat(item.priceChangePercent),
          volume: parseFloat(item.volume),
          quoteVolume: parseFloat(item.quoteVolume),
          high24h: parseFloat(item.highPrice),
          low24h: parseFloat(item.lowPrice),
          timestamp: Date.now()
        }));

      return {
        success: true,
        data: usdtPairs
      };
    } catch (error) {
      console.error('Binance top cryptos hatası:', error.response?.data || error.message);
      return {
        success: false,
        error: 'Binance top crypto verileri alınırken hata oluştu',
        details: error.response?.data || error.message
      };
    }
  }

  /**
   * Crypto arama (symbol'a göre)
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
        .slice(0, 20)
        .map(item => ({
          symbol: item.symbol,
          baseAsset: item.symbol.replace('USDT', ''),
          price: parseFloat(item.lastPrice),
          priceChangePercent: parseFloat(item.priceChangePercent),
          volume: parseFloat(item.quoteVolume),
          timestamp: Date.now()
        }));

      return {
        success: true,
        data: results
      };
    } catch (error) {
      console.error('Binance search hatası:', error.response?.data || error.message);
      return {
        success: false,
        error: 'Binance arama sırasında hata oluştu',
        details: error.response?.data || error.message
      };
    }
  }

  /**
   * Server status kontrol
   */
  async getServerStatus() {
    try {
      const response = await axios.get(`${this.baseURL}/ping`);
      return {
        success: true,
        data: {
          status: 'online',
          timestamp: Date.now(),
          ping: response.headers['date']
        }
      };
    } catch (error) {
      return {
        success: false,
        error: 'Binance sunucusuna erişim hatası',
        details: error.message
      };
    }
  }
}

module.exports = new BinanceService();
