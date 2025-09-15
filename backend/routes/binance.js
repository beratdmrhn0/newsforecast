const express = require('express');
const router = express.Router();
const binanceService = require('../services/binanceService');

/**
 * @route   GET /api/binance/status
 * @desc    Binance sunucu durumu
 * @access  Public
 */
router.get('/status', async (req, res) => {
  try {
    const result = await binanceService.getServerStatus();
    
    if (result.success) {
      res.json({
        success: true,
        data: result.data
      });
    } else {
      res.status(500).json({
        success: false,
        error: result.error,
        details: result.details
      });
    }
  } catch (error) {
    console.error('Binance status hatası:', error);
    res.status(500).json({
      success: false,
      error: 'Sunucu hatası',
      message: 'Binance status kontrol edilirken hata oluştu'
    });
  }
});

/**
 * @route   GET /api/binance/prices
 * @desc    Tüm crypto fiyatları (Binance)
 * @access  Public
 */
router.get('/prices', async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 50, 100);
    const result = await binanceService.getTopCryptos(limit);
    
    if (result.success) {
      res.json({
        success: true,
        data: result.data,
        count: result.data.length,
        source: 'binance',
        timestamp: Date.now()
      });
    } else {
      res.status(500).json({
        success: false,
        error: result.error,
        details: result.details
      });
    }
  } catch (error) {
    console.error('Binance prices hatası:', error);
    res.status(500).json({
      success: false,
      error: 'Sunucu hatası',
      message: 'Binance fiyatları alınırken hata oluştu'
    });
  }
});

/**
 * @route   GET /api/binance/search
 * @desc    Crypto ara (Binance)
 * @access  Public
 */
router.get('/search', async (req, res) => {
  try {
    const { q: query } = req.query;

    if (!query || query.trim().length < 1) {
      return res.status(400).json({
        success: false,
        error: 'Geçersiz arama sorgusu',
        message: 'Arama terimi gereklidir'
      });
    }

    const result = await binanceService.searchCrypto(query.trim());
    
    if (result.success) {
      res.json({
        success: true,
        data: result.data,
        query: query.trim(),
        count: result.data.length,
        source: 'binance'
      });
    } else {
      res.status(500).json({
        success: false,
        error: result.error,
        details: result.details
      });
    }
  } catch (error) {
    console.error('Binance search hatası:', error);
    res.status(500).json({
      success: false,
      error: 'Sunucu hatası',
      message: 'Binance arama sırasında hata oluştu'
    });
  }
});

/**
 * @route   GET /api/binance/symbol/:symbol
 * @desc    Belirli crypto'nun 24hr istatistikleri
 * @access  Public
 */
router.get('/symbol/:symbol', async (req, res) => {
  try {
    const { symbol } = req.params;

    if (!symbol) {
      return res.status(400).json({
        success: false,
        error: 'Geçersiz sembol',
        message: 'Crypto sembolü gereklidir'
      });
    }

    // USDT çifti olarak formatla
    const formattedSymbol = symbol.toUpperCase().endsWith('USDT') 
      ? symbol.toUpperCase() 
      : `${symbol.toUpperCase()}USDT`;

    const result = await binanceService.get24hrStats(formattedSymbol);
    
    if (result.success) {
      res.json({
        success: true,
        data: result.data,
        source: 'binance'
      });
    } else {
      res.status(500).json({
        success: false,
        error: result.error,
        details: result.details
      });
    }
  } catch (error) {
    console.error('Binance symbol hatası:', error);
    res.status(500).json({
      success: false,
      error: 'Sunucu hatası',
      message: 'Binance sembol verileri alınırken hata oluştu'
    });
  }
});

/**
 * @route   POST /api/binance/symbols
 * @desc    Birden fazla crypto'nun fiyatları
 * @access  Public
 */
router.post('/symbols', async (req, res) => {
  try {
    const { symbols } = req.body;

    if (!symbols || !Array.isArray(symbols) || symbols.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Geçersiz sembol listesi',
        message: 'En az bir sembol gereklidir'
      });
    }

    if (symbols.length > 20) {
      return res.status(400).json({
        success: false,
        error: 'Çok fazla sembol',
        message: 'Maksimum 20 sembol sorgulanabilir'
      });
    }

    // Sembolleri USDT çifti olarak formatla
    const formattedSymbols = symbols.map(s => 
      s.toUpperCase().endsWith('USDT') 
        ? s.toUpperCase() 
        : `${s.toUpperCase()}USDT`
    );

    const result = await binanceService.getSymbolPrices(formattedSymbols);
    
    if (result.success) {
      res.json({
        success: true,
        data: result.data,
        count: result.data.length,
        source: 'binance'
      });
    } else {
      res.status(500).json({
        success: false,
        error: result.error,
        details: result.details
      });
    }
  } catch (error) {
    console.error('Binance symbols hatası:', error);
    res.status(500).json({
      success: false,
      error: 'Sunucu hatası',
      message: 'Binance sembol fiyatları alınırken hata oluştu'
    });
  }
});

module.exports = router;
