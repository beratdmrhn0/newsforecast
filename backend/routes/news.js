const express = require('express');
const router = express.Router();
const newsService = require('../services/newsService');

/**
 * @route   GET /api/news/crypto/:cryptoId
 * @desc    Belirli bir crypto ile ilgili haberleri getir
 * @access  Public
 */
router.get('/crypto/:cryptoId', async (req, res) => {
  try {
    const { cryptoId } = req.params;
    const { name, symbol, days = 7 } = req.query;

    if (!cryptoId) {
      return res.status(400).json({
        success: false,
        error: 'Geçersiz crypto ID',
        message: 'Crypto ID gereklidir'
      });
    }

    if (!name || !symbol) {
      return res.status(400).json({
        success: false,
        error: 'Eksik parametreler',
        message: 'Crypto ismi (name) ve sembolü (symbol) gereklidir'
      });
    }

    const daysNum = Math.min(parseInt(days) || 7, 30); // Maksimum 30 gün

    const result = await newsService.searchCryptoNews(name, symbol, daysNum);
    
    if (result.success) {
      res.json({
        success: true,
        data: {
          ...result.data,
          crypto: {
            id: cryptoId,
            name,
            symbol: symbol.toUpperCase()
          },
          searchPeriod: `${daysNum} gün`,
          searchDate: new Date().toISOString()
        }
      });
    } else {
      res.status(500).json({
        success: false,
        error: result.error,
        details: result.details
      });
    }
  } catch (error) {
    console.error('Crypto haber hatası:', error);
    res.status(500).json({
      success: false,
      error: 'Sunucu hatası',
      message: 'Crypto haberleri alınırken beklenmeyen bir hata oluştu'
    });
  }
});

/**
 * @route   GET /api/news/general
 * @desc    Genel crypto haberleri getir
 * @access  Public
 */
router.get('/general', async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 20, 100); // Maksimum 100

    const result = await newsService.getGeneralCryptoNews(limit);
    
    if (result.success) {
      res.json({
        success: true,
        data: result.data,
        searchDate: new Date().toISOString()
      });
    } else {
      res.status(500).json({
        success: false,
        error: result.error,
        details: result.details
      });
    }
  } catch (error) {
    console.error('Genel crypto haber hatası:', error);
    res.status(500).json({
      success: false,
      error: 'Sunucu hatası',
      message: 'Genel crypto haberleri alınırken beklenmeyen bir hata oluştu'
    });
  }
});

/**
 * @route   POST /api/news/search
 * @desc    Özel arama terimleri ile haber ara
 * @access  Public
 */
router.post('/search', async (req, res) => {
  try {
    const { cryptoName, cryptoSymbol, days = 7, customTerms } = req.body;

    if (!cryptoName || !cryptoSymbol) {
      return res.status(400).json({
        success: false,
        error: 'Eksik parametreler',
        message: 'cryptoName ve cryptoSymbol gereklidir'
      });
    }

    const daysNum = Math.min(parseInt(days) || 7, 30);

    // Özel terimler varsa bunları da ekle
    let searchName = cryptoName;
    if (customTerms && Array.isArray(customTerms)) {
      searchName = `${cryptoName} ${customTerms.join(' ')}`;
    }

    const result = await newsService.searchCryptoNews(searchName, cryptoSymbol, daysNum);
    
    if (result.success) {
      res.json({
        success: true,
        data: {
          ...result.data,
          searchParams: {
            cryptoName,
            cryptoSymbol: cryptoSymbol.toUpperCase(),
            days: daysNum,
            customTerms: customTerms || []
          },
          searchDate: new Date().toISOString()
        }
      });
    } else {
      res.status(500).json({
        success: false,
        error: result.error,
        details: result.details
      });
    }
  } catch (error) {
    console.error('Özel haber arama hatası:', error);
    res.status(500).json({
      success: false,
      error: 'Sunucu hatası',
      message: 'Haber arama sırasında beklenmeyen bir hata oluştu'
    });
  }
});

module.exports = router;
