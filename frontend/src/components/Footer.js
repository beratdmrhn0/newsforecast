import React from 'react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-white border-t border-gray-200 mt-8">
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="text-center">
          <p className="text-sm text-gray-600">
            © {currentYear} News Forecast. Crypto haber analizi.
          </p>
          <p className="text-xs text-gray-500 mt-2">
            Bu platform yalnızca bilgilendirme amaçlıdır. Yatırım tavsiyesi değildir.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;