const express = require('express');
const router = express.Router();
const cryptoService = require('../services/cryptoService');

/**
 * @route   GET /api/crypto
 * @desc    Tüm crypto'ları listele
 * @access  Public
 */
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const perPage = Math.min(parseInt(req.query.per_page) || 50, 100); // Maksimum 100

    const result = await cryptoService.getAllCryptos(page, perPage);
    
    if (result.success) {
      res.json({
        success: true,
        data: result.data,
        pagination: {
          page,
          per_page: perPage,
          total_items: result.data.length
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
    console.error('Crypto listesi hatası:', error);
    res.status(500).json({
      success: false,
      error: 'Sunucu hatası',
      message: 'Crypto verileri alınırken beklenmeyen bir hata oluştu'
    });
  }
});

/**
 * @route   GET /api/crypto/search
 * @desc    Crypto ara
 * @access  Public
 */
router.get('/search', async (req, res) => {
  try {
    const { q: query } = req.query;

    if (!query || query.trim().length < 2) {
      return res.status(400).json({
        success: false,
        error: 'Geçersiz arama sorgusu',
        message: 'Arama terimi en az 2 karakter olmalıdır'
      });
    }

    const result = await cryptoService.searchCrypto(query.trim());
    
    if (result.success) {
      res.json({
        success: true,
        data: result.data,
        query: query.trim()
      });
    } else {
      res.status(500).json({
        success: false,
        error: result.error,
        details: result.details
      });
    }
  } catch (error) {
    console.error('Crypto arama hatası:', error);
    res.status(500).json({
      success: false,
      error: 'Sunucu hatası',
      message: 'Crypto arama sırasında beklenmeyen bir hata oluştu'
    });
  }
});

/**
 * @route   GET /api/crypto/trending
 * @desc    Popüler crypto'ları getir
 * @access  Public
 */
router.get('/trending', async (req, res) => {
  try {
    const result = await cryptoService.getTrendingCryptos();
    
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
    console.error('Trending crypto hatası:', error);
    res.status(500).json({
      success: false,
      error: 'Sunucu hatası',
      message: 'Popüler crypto verileri alınırken beklenmeyen bir hata oluştu'
    });
  }
});

/**
 * @route   GET /api/crypto/:id
 * @desc    Belirli bir crypto'nun detaylarını getir
 * @access  Public
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || id.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Geçersiz crypto ID',
        message: 'Crypto ID boş olamaz'
      });
    }

    const result = await cryptoService.getCryptoDetails(id);
    
    if (result.success) {
      res.json({
        success: true,
        data: result.data
      });
    } else {
      // 404 durumu için özel kontrol
      if (result.details && result.details.includes('not found')) {
        res.status(404).json({
          success: false,
          error: 'Crypto bulunamadı',
          message: `'${id}' ID'li crypto bulunamadı`
        });
      } else {
        res.status(500).json({
          success: false,
          error: result.error,
          details: result.details
        });
      }
    }
  } catch (error) {
    console.error('Crypto detay hatası:', error);
    res.status(500).json({
      success: false,
      error: 'Sunucu hatası',
      message: 'Crypto detayları alınırken beklenmeyen bir hata oluştu'
    });
  }
});

module.exports = router;
