const path = require('path');

const config = {
  // Pfade
  uploadsDir: path.join(__dirname, '..', 'uploads'),
  productsUploadDir: path.join(__dirname, '..', 'uploads', 'products'),
  twintUploadDir: path.join(__dirname, '..', 'uploads', 'twint'),
  logoUploadDir: path.join(__dirname, '..', 'uploads', 'logo'),
  dataDir: path.join(__dirname, '..', 'data'),
  dbPath: path.join(__dirname, '..', 'data', 'app.sqlite'),
  
  // Server
  port: process.env.PORT || 3000,
  
  // Default-Einstellungen
  defaults: {
    title: 'Kasse',
    columns: 4,
    tileWidth: 150,
    tileHeight: 150,
    numpadButtonWidth: 42,
    numpadButtonHeight: 42,
    twintQrPath: null,
    logoPath: null
  }
};

module.exports = config;

