const express = require('express');
const app = express();
const PORT = process.env.PORT || 5000;

console.log('Starting simple server...');

app.get('/', (req, res) => {
  console.log('Root endpoint called');
  res.json({ message: 'Simple server working!' });
});

app.get('/test', (req, res) => {
  console.log('Test endpoint called');
  res.json({ 
    message: 'Test successful!',
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, () => {
  console.log(`✅ Simple server ${PORT} portunda çalışıyor`);
});

console.log('Server setup complete');
