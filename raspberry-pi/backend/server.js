const express = require('express');
const path = require('path');
const cors = require('cors');
const multer = require('multer');
const fs = require('fs');
const db = require('./db');
const services = require('./services');
const config = require('./config');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Upload-Verzeichnisse erstellen falls nicht vorhanden
if (!fs.existsSync(config.productsUploadDir)) {
  fs.mkdirSync(config.productsUploadDir, { recursive: true });
}
if (!fs.existsSync(config.twintUploadDir)) {
  fs.mkdirSync(config.twintUploadDir, { recursive: true });
}
if (!fs.existsSync(config.logoUploadDir)) {
  fs.mkdirSync(config.logoUploadDir, { recursive: true });
}

// Multer Konfiguration für Produktbilder
const productStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, config.productsUploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'product-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const productUpload = multer({
  storage: productStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Nur PNG/JPEG Dateien erlaubt'));
    }
  }
});

// Multer Konfiguration für Twint-QR
const twintStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, config.twintUploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, 'twint-qr' + path.extname(file.originalname));
  }
});

const twintUpload = multer({
  storage: twintStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Nur PNG/JPEG Dateien erlaubt'));
    }
  }
});

// Multer Konfiguration für Logo
const logoStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, config.logoUploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, 'logo' + path.extname(file.originalname));
  }
});

const logoUpload = multer({
  storage: logoStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Nur PNG/JPEG Dateien erlaubt'));
    }
  }
});

// ==================== API ROUTES ====================

// Settings
app.get('/api/settings', async (req, res) => {
  try {
    const settings = await services.getSettings();
    res.json(settings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/settings', async (req, res) => {
  try {
    const settings = await services.updateSettings(req.body);
    res.json(settings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Groups
app.get('/api/groups', async (req, res) => {
  try {
    const groups = await services.getGroups();
    res.json(groups);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/groups', async (req, res) => {
  try {
    const { name } = req.body;
    const group = await services.createGroup(name);
    res.status(201).json(group);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.delete('/api/groups/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await services.deleteGroup(id);
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Products
app.get('/api/products', async (req, res) => {
  try {
    const groupId = req.query.groupId ? parseInt(req.query.groupId) : null;
    const products = await services.getProducts(groupId);
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/products', async (req, res) => {
  try {
    const product = await services.createProduct(req.body);
    res.status(201).json(product);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.put('/api/products/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const product = await services.updateProduct(id, req.body);
    res.json(product);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.delete('/api/products/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await services.deleteProduct(id);
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Uploads
app.post('/api/upload/product', productUpload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Keine Datei hochgeladen' });
    }
    const imagePath = `/uploads/products/${req.file.filename}`;
    res.json({ imagePath });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/upload/twint', twintUpload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Keine Datei hochgeladen' });
    }
    const imagePath = `/uploads/twint/${req.file.filename}`;
    // Twint-QR-Pfad in Settings speichern
    await services.updateSettings({ twintQrPath: imagePath });
    res.json({ imagePath });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/upload/logo', logoUpload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Keine Datei hochgeladen' });
    }
    const imagePath = `/uploads/logo/${req.file.filename}`;
    // Logo-Pfad in Settings speichern
    await services.updateSettings({ logoPath: imagePath });
    res.json({ imagePath });
  } catch (error) {
    console.error('Logo-Upload-Fehler:', error);
    res.status(400).json({ error: error.message || 'Fehler beim Hochladen des Logos' });
  }
});

// Statische Dateien für Uploads
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// Sales
app.post('/api/sales/checkout', async (req, res) => {
  try {
    const { cart, paymentMethod, cashReceived } = req.body;
    const result = await services.checkout(cart, paymentMethod, cashReceived);
    res.status(201).json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Stats
app.get('/api/stats', async (req, res) => {
  try {
    const filter = {};
    if (req.query.startDate) filter.startDate = req.query.startDate;
    if (req.query.endDate) filter.endDate = req.query.endDate;
    if (req.query.paymentMethod) filter.paymentMethod = req.query.paymentMethod;
    
    const stats = await services.getStats(filter);
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/stats', async (req, res) => {
  try {
    const confirm = req.query.confirm === 'true';
    await services.deleteStats(confirm);
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/stats/export', async (req, res) => {
  try {
    const filter = {};
    if (req.query.startDate) filter.startDate = req.query.startDate;
    if (req.query.endDate) filter.endDate = req.query.endDate;
    if (req.query.paymentMethod) filter.paymentMethod = req.query.paymentMethod;
    
    const csv = await services.exportStatsAsCSV(filter);
    
    const filename = `statistik_${new Date().toISOString().split('T')[0]}.csv`;
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send('\ufeff' + csv); // BOM für Excel-Kompatibilität
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Statische Dateien (Frontend) - NACH allen API-Routen
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// Fehlerbehandlung (muss als letzte Middleware kommen)
app.use((error, req, res, next) => {
  console.error('Server-Fehler:', error);
  console.error('Fehler-Stack:', error.stack);
  
  // Wenn Response bereits gesendet wurde, weiterleiten
  if (res.headersSent) {
    return next(error);
  }
  
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'Datei zu groß (max. 5MB)' });
    }
    if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({ error: 'Unerwartetes Dateifeld' });
    }
    return res.status(400).json({ error: 'Upload-Fehler: ' + error.message });
  }
  
  if (error.message) {
    return res.status(400).json({ error: error.message });
  }
  
  res.status(500).json({ error: 'Interner Serverfehler' });
});

// Server starten
async function start() {
  try {
    await db.init();
    app.listen(config.port, () => {
      console.log(`Server läuft auf http://localhost:${config.port}`);
    });
  } catch (error) {
    console.error('Fehler beim Starten des Servers:', error);
    process.exit(1);
  }
}

// Graceful Shutdown
process.on('SIGINT', async () => {
  console.log('\nServer wird beendet...');
  await db.close();
  process.exit(0);
});

start();

