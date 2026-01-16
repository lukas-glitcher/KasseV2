const sqlite3 = require('sqlite3').verbose();
const config = require('./config');
const fs = require('fs');

let db = null;

// Datenbank initialisieren
function init() {
  return new Promise((resolve, reject) => {
    // Sicherstellen, dass data-Verzeichnis existiert
    if (!fs.existsSync(config.dataDir)) {
      fs.mkdirSync(config.dataDir, { recursive: true });
    }

    db = new sqlite3.Database(config.dbPath, (err) => {
      if (err) {
        console.error('Fehler beim Öffnen der Datenbank:', err);
        reject(err);
        return;
      }
      console.log('Datenbank verbunden:', config.dbPath);
      createTables().then(resolve).catch(reject);
    });
  });
}

// Tabellen erstellen
function createTables() {
  return new Promise((resolve, reject) => {
    const queries = [
      // Settings Tabelle
      `CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT
      )`,
      
      // Groups Tabelle
      `CREATE TABLE IF NOT EXISTS groups (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL
      )`,
      
      // Products Tabelle
      `CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        groupId INTEGER NOT NULL,
        name TEXT NOT NULL,
        price REAL NOT NULL,
        imagePath TEXT,
        FOREIGN KEY (groupId) REFERENCES groups(id)
      )`,
      
      // Sales Tabelle
      `CREATE TABLE IF NOT EXISTS sales (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        paymentMethod TEXT NOT NULL,
        total REAL NOT NULL,
        cashReceived REAL,
        change REAL
      )`,
      
      // Sale Items Tabelle
      `CREATE TABLE IF NOT EXISTS sale_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        saleId INTEGER NOT NULL,
        productId INTEGER,
        nameSnapshot TEXT NOT NULL,
        priceSnapshot REAL NOT NULL,
        qty INTEGER NOT NULL,
        lineTotal REAL NOT NULL,
        FOREIGN KEY (saleId) REFERENCES sales(id)
      )`
    ];

    let completed = 0;
    queries.forEach((query) => {
      db.run(query, (err) => {
        if (err) {
          console.error('Fehler beim Erstellen der Tabelle:', err);
          reject(err);
          return;
        }
        completed++;
        if (completed === queries.length) {
          console.log('Alle Tabellen erstellt');
          migrateDatabase().then(resolve).catch(reject);
        }
      });
    });
  });
}

// Datenbank-Migrationen
async function migrateDatabase() {
  return new Promise((resolve, reject) => {
    // Prüfen ob variablePrice Spalte existiert
    db.all("PRAGMA table_info(products)", (err, columns) => {
      if (err) {
        console.error('Fehler beim Prüfen der Tabellenstruktur:', err);
        reject(err);
        return;
      }
      
      const hasVariablePrice = columns.some(col => col.name === 'variablePrice');
      
      if (!hasVariablePrice) {
        // Spalte hinzufügen
        db.run("ALTER TABLE products ADD COLUMN variablePrice INTEGER DEFAULT 0", (err) => {
          if (err) {
            console.error('Fehler beim Hinzufügen der variablePrice Spalte:', err);
            reject(err);
          } else {
            console.log('Migration: variablePrice Spalte hinzugefügt');
            resolve();
          }
        });
      } else {
        resolve();
      }
    });
  });
}

// Query-Funktion (SELECT)
function query(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) {
        reject(err);
      } else {
        resolve(rows);
      }
    });
  });
}

// Run-Funktion (INSERT/UPDATE/DELETE)
function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) {
        reject(err);
      } else {
        resolve({ lastID: this.lastID, changes: this.changes });
      }
    });
  });
}

// Transaktion
function transaction(callback) {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run('BEGIN TRANSACTION', (err) => {
        if (err) {
          reject(err);
          return;
        }
        
        // Callback ausführen (sollte Promise zurückgeben)
        Promise.resolve(callback(db))
          .then((result) => {
            db.run('COMMIT', (err) => {
              if (err) {
                db.run('ROLLBACK', () => {
                  reject(err);
                });
              } else {
                resolve(result);
              }
            });
          })
          .catch((err) => {
            db.run('ROLLBACK', () => {
              reject(err);
            });
          });
      });
    });
  });
}

// Datenbank schließen
function close() {
  return new Promise((resolve, reject) => {
    if (db) {
      db.close((err) => {
        if (err) {
          reject(err);
        } else {
          console.log('Datenbank geschlossen');
          resolve();
        }
      });
    } else {
      resolve();
    }
  });
}

module.exports = {
  init,
  query,
  run,
  transaction,
  close
};

