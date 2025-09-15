# News Forecast Backend

Crypto haber analizi için Node.js/Express backend API servisi.

## 🚀 Başlangıç

### Kurulum
```bash
npm install
```

### Çevre Değişkenleri
`.env` dosyası oluşturun:
```env
COINGECKO_API_KEY=your_api_key
NEWS_API_KEY=your_api_key
NEWSDATA_API_KEY=your_api_key
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### Çalıştırma
```bash
# Development
npm run dev

# Production
npm start
```

## 📚 API Endpoints

### Crypto Endpoints

#### GET /api/crypto
Tüm crypto'ları listele
```bash
curl "http://localhost:5000/api/crypto?page=1&per_page=20"
```

#### GET /api/crypto/search
Crypto ara
```bash
curl "http://localhost:5000/api/crypto/search?q=bitcoin"
```

#### GET /api/crypto/trending
Popüler crypto'lar
```bash
curl "http://localhost:5000/api/crypto/trending"
```

#### GET /api/crypto/:id
Crypto detayları
```bash
curl "http://localhost:5000/api/crypto/bitcoin"
```

### News Endpoints

#### GET /api/news/crypto/:cryptoId
Crypto haberleri
```bash
curl "http://localhost:5000/api/news/crypto/bitcoin?name=Bitcoin&symbol=BTC&days=7"
```

#### GET /api/news/general
Genel crypto haberleri
```bash
curl "http://localhost:5000/api/news/general?limit=20"
```

#### POST /api/news/search
Özel haber arama
```bash
curl -X POST "http://localhost:5000/api/news/search" \
  -H "Content-Type: application/json" \
  -d '{
    "cryptoName": "Bitcoin",
    "cryptoSymbol": "BTC",
    "days": 7,
    "customTerms": ["bull", "market"]
  }'
```

### Analysis Endpoints

#### GET /api/analysis/:cryptoId
Crypto analizi
```bash
curl "http://localhost:5000/api/analysis/bitcoin?days=7"
```

#### POST /api/analysis/compare
Crypto karşılaştırması
```bash
curl -X POST "http://localhost:5000/api/analysis/compare" \
  -H "Content-Type: application/json" \
  -d '{
    "cryptoIds": ["bitcoin", "ethereum", "cardano"],
    "days": 7
  }'
```

## 🏗️ Proje Yapısı

```
backend/
├── routes/
│   ├── crypto.js      # Crypto API routes
│   ├── news.js        # News API routes
│   └── analysis.js    # Analysis API routes
├── services/
│   ├── cryptoService.js  # CoinGecko API service
│   └── newsService.js    # News API service
├── server.js          # Express server
├── package.json
└── README.md
```

## 🔧 Servisler

### CryptoService
- CoinGecko API entegrasyonu
- Crypto fiyat verileri
- Market istatistikleri
- Trend verileri

### NewsService
- NewsAPI entegrasyonu
- NewsData.io alternatifi
- Haber filtreleme
- Sentiment analizi

## 📊 Analiz Algoritması

### Fiyat Analizi
- 24s, 7g, 30g değişim yüzdeleri
- Volatilite hesaplama
- Trend belirleme

### Haber Analizi
- Keyword tabanlı filtreleme
- İlgililik skoru hesaplama
- Sentiment analizi (pozitif/negatif/nötr)

### Risk Değerlendirmesi
- Fiyat volatilitesi
- Market cap rank
- Haber sayısı ve sentiment

## 🛡️ Güvenlik

- Rate limiting (15 dakikada 100 istek)
- CORS koruması
- Input validasyonu
- Error handling
- Helmet.js güvenlik headers

## 🔄 Error Handling

Tüm API endpoints standardize edilmiş error response döner:
```json
{
  "success": false,
  "error": "Hata mesajı",
  "details": "Detaylı hata bilgisi"
}
```

## 📈 Performance

- Axios timeout: 30 saniye
- Rate limiting
- Error retry logic
- Efficient data processing

## 🧪 Test

```bash
# Test endpoints
npm test
```

## 🚀 Deployment

### Environment Variables
Production için gerekli env değişkenleri:
```env
NODE_ENV=production
PORT=5000
COINGECKO_API_KEY=prod_key
NEWS_API_KEY=prod_key
FRONTEND_URL=https://yourdomain.com
```

### Docker
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

## 📝 Logging

- Request/response logging
- Error logging
- API call tracking

## 🔗 External APIs

### CoinGecko API
- Rate limit: 50 calls/minute (free)
- Documentation: https://www.coingecko.com/en/api/documentation

### NewsAPI
- Rate limit: 1000 requests/day (free)
- Documentation: https://newsapi.org/docs

### NewsData.io
- Rate limit: 200 requests/month (free)
- Documentation: https://newsdata.io/documentation
