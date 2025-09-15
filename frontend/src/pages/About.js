import React from 'react';
import { Link } from 'react-router-dom';

const About = () => {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-4xl mx-auto p-4">
        <div className="py-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Hakkında</h1>
          
          <div className="space-y-6 text-gray-700">
            <p>
              <strong>News Forecast</strong>, crypto piyasalarındaki haberleri analiz ederek 
              yatırım kararlarınızı desteklemeye yönelik basit bir araçtır.
            </p>
            
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-3">Özellikler</h2>
              <ul className="list-disc list-inside space-y-1">
                <li>Gerçek zamanlı crypto fiyat verileri (CoinGecko API)</li>
                <li>Crypto ile ilgili güncel haberler (NewsAPI)</li>
                <li>Basit ve kullanışlı arayüz</li>
                <li>Haber-fiyat korelasyonu analizi</li>
              </ul>
            </div>
            
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-3">Kullanım</h2>
              <ol className="list-decimal list-inside space-y-1">
                <li>Ana sayfada crypto arayın veya listeden seçin</li>
                <li>Crypto detay sayfasında fiyat bilgilerini ve haberleri görün</li>
                <li>Haberleri okuyarak piyasa hakkında bilgi edinin</li>
              </ol>
            </div>
            
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-sm text-yellow-800">
                <strong>Uyarı:</strong> Bu platform yalnızca bilgilendirme amaçlıdır. 
                Yatırım tavsiyesi niteliği taşımaz. Crypto yatırımları yüksek risk içerir.
              </p>
            </div>
            
            <div className="pt-4">
              <Link to="/" className="text-blue-600 hover:text-blue-800 font-medium">
                ← Ana Sayfaya Dön
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;