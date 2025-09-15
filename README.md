# News Forecast - Crypto Haber Analizi

Crypto piyasalarındaki haberleri analiz ederek akıllı yatırım kararları almanıza yardımcı olan modern web uygulaması.

## 🚀 Özellikler

- **Canlı Crypto Verileri**: Binance API ile gerçek zamanlı fiyat bilgileri (2 saniyede bir güncelleme)
- **Haber Analizi**: NewsAPI ile crypto ile ilgili haberleri otomatik toplama
- **Otomatik Yenileme**: Veriler 2 saniyede bir otomatik olarak güncellenir
- **Canlı Fiyat Takibi**: Bitcoin, Ethereum, Solana ve diğer popüler crypto'ların anlık fiyatları
- **Responsive Tasarım**: Mobil ve masaüstü uyumlu sade ve modern arayüz
- **Gerçek Zamanlı Arama**: Crypto arama ve filtreleme
- **Fallback Sistemi**: Binance API'si çalışmadığında CoinGecko API'si devreye girer

## 🛠️ Teknoloji Yığını

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **Axios** - HTTP client
- **Binance API** - Canlı crypto market verileri (ana kaynak)
- **CoinGecko API** - Crypto market verileri (fallback)
- **NewsAPI** - Haber verileri

### Frontend
- **React.js** - Modern UI framework
- **Tailwind CSS** - Utility-first CSS framework
- **React Router** - SPA routing
- **Heroicons** - Beautiful icons
- **React Hot Toast** - Notification system

## 📦 Kurulum

### Gereksinimler
- Node.js (v16 veya üzeri)
- npm veya yarn

### 1. Projeyi Klonlayın
```bash
git clone <repository-url>
cd newsForecast
```

### 2. Backend Kurulumu
```bash
cd backend
npm install
```

### 3. Çevre Değişkenlerini Ayarlayın
```bash
# backend dizininde .env dosyası oluşturun
cp env.example .env
```

`.env` dosyasını düzenleyin:
```env
# API Keys
COINGECKO_API_KEY=your_coingecko_api_key_here
NEWS_API_KEY=your_news_api_key_here
NEWSDATA_API_KEY=your_newsdata_api_key_here

# Server Configuration
PORT=8000
NODE_ENV=development

# CORS Configuration
FRONTEND_URL=http://localhost:3000
```

### 4. Frontend Kurulumu
```bash
cd ../frontend
npm install
```

### 5. Uygulamayı Başlatın

Backend sunucusunu başlatın:
```bash
cd backend
npm run dev
```

Frontend uygulamasını başlatın (yeni terminal):
```bash
cd frontend
npm start
```

Uygulama şu adreslerde çalışacak:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000

## 🔧 API Anahtarları

### CoinGecko API
- Ücretsiz: https://www.coingecko.com/en/api
- Pro plan daha yüksek rate limit sağlar

### NewsAPI
- Ücretsiz: https://newsapi.org/register
- Günlük 1000 istek limiti

### NewsData.io (Alternatif)
- Ücretsiz: https://newsdata.io/register
- Aylık 200 istek limiti

## 📚 API Endpoints

### Crypto Endpoints
- `GET /api/crypto` - Tüm crypto'ları listele
- `GET /api/crypto/search?q=bitcoin` - Crypto ara
- `GET /api/crypto/trending` - Popüler crypto'lar
- `GET /api/crypto/:id` - Crypto detayları

### News Endpoints
- `GET /api/news/crypto/:cryptoId` - Crypto haberleri
- `GET /api/news/general` - Genel crypto haberleri
- `POST /api/news/search` - Özel haber arama

### Analysis Endpoints
- `GET /api/analysis/:cryptoId` - Crypto analizi
- `POST /api/analysis/compare` - Crypto karşılaştırması

## 🎯 Kullanım

1. **Ana Sayfa**: Popüler crypto'ları görün ve arama yapın
2. **Crypto Detayları**: Belirli bir crypto'nun fiyat bilgileri ve haberlerini inceleyin
3. **Analiz**: AI destekli sentiment analizi ve risk değerlendirmesi alın
4. **Karşılaştırma**: Birden fazla crypto'yu karşılaştırın (yakında)

## 🔒 Güvenlik

- Rate limiting ile API kötüye kullanımını önleme
- CORS yapılandırması
- Input validasyonu
- Error handling

## 🚧 Geliştirme Durumu

### ✅ Tamamlanan Özellikler
- Backend API yapısı (Express.js)
- Binance API entegrasyonu (canlı veriler)
- CoinGecko API entegrasyonu (fallback)
- Haber veri entegrasyonu (NewsAPI)
- Frontend React uygulaması
- Otomatik veri yenileme (2 saniyede bir)
- Sade ve modern responsive tasarım
- Gerçek zamanlı arama fonksiyonalitesi
- Canlı fiyat göstergeleri

### 🔄 Devam Eden Özellikler
- Crypto karşılaştırma sistemi
- Gelişmiş analiz dashboard'u
- Kullanıcı hesapları
- Favoriler sistemi

## 🤝 Katkıda Bulunma

1. Fork yapın
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Değişikliklerinizi commit edin (`git commit -m 'Add amazing feature'`)
4. Branch'inizi push edin (`git push origin feature/amazing-feature`)
5. Pull Request oluşturun

## 📄 Lisans

Bu proje MIT lisansı altında lisanslanmıştır.

## ⚠️ Uyarı

Bu uygulama yalnızca bilgilendirme amaçlıdır ve yatırım tavsiyesi niteliği taşımaz. Crypto yatırımları yüksek risk içerir. Yatırım kararları almadan önce profesyonel finansal danışmanlık alın.

## 📞 İletişim

Sorularınız için issue açabilir veya pull request gönderebilirsiniz.

---

**News Forecast** ile crypto piyasalarında daha bilinçli kararlar alın! 🚀
