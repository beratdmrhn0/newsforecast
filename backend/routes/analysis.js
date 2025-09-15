const express = require('express');
const router = express.Router();
const cryptoService = require('../services/cryptoService');
const newsService = require('../services/newsService');

/**
 * @route   GET /api/analysis/:cryptoId
 * @desc    Belirli bir crypto için detaylı analiz (fiyat + haber)
 * @access  Public
 */
router.get('/:cryptoId', async (req, res) => {
  try {
    const { cryptoId } = req.params;
    const { days = 7 } = req.query;

    if (!cryptoId) {
      return res.status(400).json({
        success: false,
        error: 'Geçersiz crypto ID',
        message: 'Crypto ID gereklidir'
      });
    }

    const daysNum = Math.min(parseInt(days) || 7, 30);

    // Paralel olarak crypto detayları ve haberleri al
    const [cryptoResult, cryptoDetailsResult] = await Promise.all([
      cryptoService.getCryptoDetails(cryptoId),
      cryptoService.getCryptoDetails(cryptoId) // İkinci çağrı gereksiz, düzeltilecek
    ]);

    if (!cryptoResult.success) {
      return res.status(404).json({
        success: false,
        error: 'Crypto bulunamadı',
        message: `'${cryptoId}' ID'li crypto bulunamadı`
      });
    }

    const cryptoData = cryptoResult.data;

    // Crypto haberleri al
    const newsResult = await newsService.searchCryptoNews(
      cryptoData.name, 
      cryptoData.symbol, 
      daysNum
    );

    // Analiz sonuçlarını hazırla
    const analysis = generateAnalysis(cryptoData, newsResult.success ? newsResult.data : null);

    res.json({
      success: true,
      data: {
        crypto: cryptoData,
        news: newsResult.success ? newsResult.data : { totalResults: 0, articles: [] },
        analysis,
        searchPeriod: `${daysNum} gün`,
        generatedAt: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Analiz hatası:', error);
    res.status(500).json({
      success: false,
      error: 'Sunucu hatası',
      message: 'Analiz sırasında beklenmeyen bir hata oluştu'
    });
  }
});

/**
 * @route   POST /api/analysis/compare
 * @desc    Birden fazla crypto'yu karşılaştır
 * @access  Public
 */
router.post('/compare', async (req, res) => {
  try {
    const { cryptoIds, days = 7 } = req.body;

    if (!cryptoIds || !Array.isArray(cryptoIds) || cryptoIds.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Geçersiz crypto ID listesi',
        message: 'En az bir crypto ID gereklidir'
      });
    }

    if (cryptoIds.length > 5) {
      return res.status(400).json({
        success: false,
        error: 'Çok fazla crypto',
        message: 'Maksimum 5 crypto karşılaştırılabilir'
      });
    }

    const daysNum = Math.min(parseInt(days) || 7, 30);

    // Tüm crypto'lar için paralel veri çekme
    const cryptoPromises = cryptoIds.map(id => cryptoService.getCryptoDetails(id));
    const cryptoResults = await Promise.all(cryptoPromises);

    const validCryptos = [];
    const invalidCryptos = [];

    cryptoResults.forEach((result, index) => {
      if (result.success) {
        validCryptos.push(result.data);
      } else {
        invalidCryptos.push(cryptoIds[index]);
      }
    });

    if (validCryptos.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Geçerli crypto bulunamadı',
        message: 'Belirtilen crypto\'lardan hiçbiri bulunamadı'
      });
    }

    // Her crypto için haber analizi
    const newsPromises = validCryptos.map(crypto => 
      newsService.searchCryptoNews(crypto.name, crypto.symbol, daysNum)
    );
    const newsResults = await Promise.all(newsPromises);

    // Karşılaştırma analizi
    const comparison = generateComparison(validCryptos, newsResults);

    res.json({
      success: true,
      data: {
        validCryptos: validCryptos.length,
        invalidCryptos: invalidCryptos,
        comparison,
        searchPeriod: `${daysNum} gün`,
        generatedAt: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Karşılaştırma hatası:', error);
    res.status(500).json({
      success: false,
      error: 'Sunucu hatası',
      message: 'Karşılaştırma sırasında beklenmeyen bir hata oluştu'
    });
  }
});

/**
 * Tek crypto için analiz üret
 */
function generateAnalysis(cryptoData, newsData) {
  const analysis = {
    priceAnalysis: analyzePriceData(cryptoData),
    newsAnalysis: newsData ? analyzeNewsData(newsData) : null,
    overallSentiment: 'nötr',
    riskLevel: 'orta',
    recommendation: 'Daha fazla araştırma gerekli'
  };

  // Genel sentiment hesapla
  if (analysis.priceAnalysis && analysis.newsAnalysis) {
    analysis.overallSentiment = calculateOverallSentiment(
      analysis.priceAnalysis.sentiment,
      analysis.newsAnalysis.sentiment
    );
  } else if (analysis.priceAnalysis) {
    analysis.overallSentiment = analysis.priceAnalysis.sentiment;
  }

  // Risk seviyesi hesapla
  analysis.riskLevel = calculateRiskLevel(cryptoData, newsData);

  // Tavsiye oluştur
  analysis.recommendation = generateRecommendation(analysis);

  return analysis;
}

/**
 * Fiyat verilerini analiz et
 */
function analyzePriceData(cryptoData) {
  const price24h = cryptoData.price_change_percentage_24h || 0;
  const price7d = cryptoData.price_change_percentage_7d || 0;
  const price30d = cryptoData.price_change_percentage_30d || 0;

  let sentiment = 'nötr';
  if (price24h > 5 && price7d > 10) sentiment = 'pozitif';
  else if (price24h < -5 && price7d < -10) sentiment = 'negatif';

  return {
    sentiment,
    volatility: Math.abs(price24h) > 10 ? 'yüksek' : Math.abs(price24h) > 5 ? 'orta' : 'düşük',
    trend: {
      short: price24h > 0 ? 'yükseliş' : 'düşüş',
      medium: price7d > 0 ? 'yükseliş' : 'düşüş',
      long: price30d > 0 ? 'yükseliş' : 'düşüş'
    },
    percentages: {
      price24h: price24h.toFixed(2),
      price7d: price7d.toFixed(2),
      price30d: price30d.toFixed(2)
    }
  };
}

/**
 * Haber verilerini analiz et
 */
function analyzeNewsData(newsData) {
  const articles = newsData.articles || [];
  
  if (articles.length === 0) {
    return {
      sentiment: 'nötr',
      totalNews: 0,
      averageRelevance: 0,
      topSources: []
    };
  }

  // Sentiment analizi (basit keyword tabanlı)
  let positiveCount = 0;
  let negativeCount = 0;
  
  articles.forEach(article => {
    const text = `${article.title} ${article.description}`.toLowerCase();
    
    const positiveWords = ['surge', 'rise', 'gain', 'bull', 'up', 'high', 'growth', 'profit'];
    const negativeWords = ['drop', 'fall', 'crash', 'bear', 'down', 'low', 'loss', 'decline'];
    
    const hasPositive = positiveWords.some(word => text.includes(word));
    const hasNegative = negativeWords.some(word => text.includes(word));
    
    if (hasPositive) positiveCount++;
    if (hasNegative) negativeCount++;
  });

  let sentiment = 'nötr';
  if (positiveCount > negativeCount) sentiment = 'pozitif';
  else if (negativeCount > positiveCount) sentiment = 'negatif';

  // Ortalama relevans skoru
  const totalRelevance = articles.reduce((sum, article) => sum + (article.relevanceScore || 0), 0);
  const averageRelevance = articles.length > 0 ? (totalRelevance / articles.length).toFixed(1) : 0;

  // En çok haber yapan kaynaklar
  const sourceCounts = {};
  articles.forEach(article => {
    const source = article.source || 'Bilinmeyen';
    sourceCounts[source] = (sourceCounts[source] || 0) + 1;
  });

  const topSources = Object.entries(sourceCounts)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5)
    .map(([source, count]) => ({ source, count }));

  return {
    sentiment,
    totalNews: articles.length,
    averageRelevance: parseFloat(averageRelevance),
    topSources,
    sentimentBreakdown: {
      positive: positiveCount,
      negative: negativeCount,
      neutral: articles.length - positiveCount - negativeCount
    }
  };
}

/**
 * Genel sentiment hesapla
 */
function calculateOverallSentiment(priceSentiment, newsSentiment) {
  if (priceSentiment === 'pozitif' && newsSentiment === 'pozitif') return 'çok pozitif';
  if (priceSentiment === 'negatif' && newsSentiment === 'negatif') return 'çok negatif';
  if (priceSentiment === 'pozitif' || newsSentiment === 'pozitif') return 'pozitif';
  if (priceSentiment === 'negatif' || newsSentiment === 'negatif') return 'negatif';
  return 'nötr';
}

/**
 * Risk seviyesi hesapla
 */
function calculateRiskLevel(cryptoData, newsData) {
  let riskScore = 0;

  // Fiyat volatilitesi
  const price24h = Math.abs(cryptoData.price_change_percentage_24h || 0);
  if (price24h > 15) riskScore += 3;
  else if (price24h > 10) riskScore += 2;
  else if (price24h > 5) riskScore += 1;

  // Market cap rank
  if (cryptoData.market_cap_rank > 100) riskScore += 2;
  else if (cryptoData.market_cap_rank > 50) riskScore += 1;

  // Haber sayısı (az haber = yüksek risk)
  const newsCount = newsData?.articles?.length || 0;
  if (newsCount < 5) riskScore += 1;

  if (riskScore >= 5) return 'çok yüksek';
  if (riskScore >= 3) return 'yüksek';
  if (riskScore >= 1) return 'orta';
  return 'düşük';
}

/**
 * Tavsiye oluştur
 */
function generateRecommendation(analysis) {
  const { overallSentiment, riskLevel } = analysis;

  if (overallSentiment === 'çok pozitif' && riskLevel === 'düşük') {
    return 'Güçlü alım sinyali - Pozitif haberler ve düşük risk';
  }
  
  if (overallSentiment === 'çok negatif' && riskLevel === 'yüksek') {
    return 'Güçlü satım sinyali - Negatif haberler ve yüksek risk';
  }

  if (overallSentiment === 'pozitif') {
    return 'Dikkatli alım - Pozitif sinyaller mevcut';
  }

  if (overallSentiment === 'negatif') {
    return 'Dikkatli satım - Negatif sinyaller mevcut';
  }

  if (riskLevel === 'çok yüksek') {
    return 'Yüksek risk - Dikkatli olun';
  }

  return 'Daha fazla araştırma gerekli - Belirsiz sinyaller';
}

/**
 * Crypto karşılaştırması üret
 */
function generateComparison(cryptos, newsResults) {
  const comparisons = cryptos.map((crypto, index) => {
    const newsData = newsResults[index]?.success ? newsResults[index].data : null;
    return {
      crypto: {
        id: crypto.id,
        name: crypto.name,
        symbol: crypto.symbol,
        current_price: crypto.current_price,
        market_cap_rank: crypto.market_cap_rank
      },
      analysis: generateAnalysis(crypto, newsData)
    };
  });

  // En iyi performans gösteren
  const bestPerformer = comparisons.reduce((best, current) => {
    const bestScore = calculatePerformanceScore(best);
    const currentScore = calculatePerformanceScore(current);
    return currentScore > bestScore ? current : best;
  });

  // En riskli
  const riskiest = comparisons.reduce((risky, current) => {
    const riskLevels = { 'düşük': 1, 'orta': 2, 'yüksek': 3, 'çok yüksek': 4 };
    const riskyScore = riskLevels[risky.analysis.riskLevel] || 2;
    const currentScore = riskLevels[current.analysis.riskLevel] || 2;
    return currentScore > riskyScore ? current : risky;
  });

  return {
    comparisons,
    summary: {
      bestPerformer: bestPerformer.crypto,
      riskiest: riskiest.crypto,
      totalCryptos: cryptos.length
    }
  };
}

/**
 * Performans skoru hesapla
 */
function calculatePerformanceScore(comparison) {
  const sentimentScores = { 'çok negatif': 1, 'negatif': 2, 'nötr': 3, 'pozitif': 4, 'çok pozitif': 5 };
  const riskScores = { 'çok yüksek': 1, 'yüksek': 2, 'orta': 3, 'düşük': 4 };
  
  const sentimentScore = sentimentScores[comparison.analysis.overallSentiment] || 3;
  const riskScore = riskScores[comparison.analysis.riskLevel] || 2;
  
  return sentimentScore + riskScore;
}

module.exports = router;
