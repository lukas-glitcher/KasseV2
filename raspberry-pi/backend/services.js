const db = require('./db');
const config = require('./config');

// ==================== SETTINGS ====================

async function getSettings() {
  const rows = await db.query('SELECT key, value FROM settings');
  const settings = { ...config.defaults };
  
  rows.forEach(row => {
    // JSON-Parsing für komplexe Werte
    try {
      settings[row.key] = JSON.parse(row.value);
    } catch (e) {
      settings[row.key] = row.value;
    }
  });
  
  return settings;
}

async function updateSettings(data) {
  for (const [key, value] of Object.entries(data)) {
    const valueStr = typeof value === 'object' ? JSON.stringify(value) : String(value);
    await db.run(
      'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
      [key, valueStr]
    );
  }
  return await getSettings();
}

// ==================== PRODUCTS ====================

async function getGroups() {
  return await db.query('SELECT * FROM groups ORDER BY name');
}

async function createGroup(name) {
  if (!name || name.trim() === '') {
    throw new Error('Gruppenname darf nicht leer sein');
  }
  const result = await db.run('INSERT INTO groups (name) VALUES (?)', [name.trim()]);
  return { id: result.lastID, name: name.trim() };
}

async function deleteGroup(id) {
  // Prüfen ob Produkte in dieser Gruppe existieren
  const products = await db.query('SELECT id FROM products WHERE groupId = ?', [id]);
  if (products.length > 0) {
    throw new Error('Gruppe kann nicht gelöscht werden, da noch Produkte vorhanden sind');
  }
  await db.run('DELETE FROM groups WHERE id = ?', [id]);
  return { success: true };
}

async function getProducts(groupId = null) {
  if (groupId) {
    return await db.query('SELECT * FROM products WHERE groupId = ? ORDER BY name', [groupId]);
  }
  return await db.query('SELECT * FROM products ORDER BY name');
}

async function createProduct(data) {
  const { groupId, name, price, imagePath, variablePrice } = data;
  
  if (!groupId || !name || name.trim() === '') {
    throw new Error('Gruppe und Name sind erforderlich');
  }
  
  // Preis-Validierung nur wenn nicht variabel
  const isVariable = variablePrice === true || variablePrice === 1;
  if (!isVariable && (!price || isNaN(price) || price <= 0)) {
    throw new Error('Ungültiger Preis');
  }
  
  const result = await db.run(
    'INSERT INTO products (groupId, name, price, imagePath, variablePrice) VALUES (?, ?, ?, ?, ?)',
    [groupId, name.trim(), isVariable ? 0 : parseFloat(price), imagePath || null, isVariable ? 1 : 0]
  );
  
  return { id: result.lastID, ...data, variablePrice: isVariable };
}

async function updateProduct(id, data) {
  const { groupId, name, price, imagePath, variablePrice } = data;
  
  if (!name || name.trim() === '') {
    throw new Error('Name ist erforderlich');
  }
  
  // Preis-Validierung nur wenn nicht variabel
  const isVariable = variablePrice === true || variablePrice === 1;
  if (!isVariable && (!price || isNaN(price) || price <= 0)) {
    throw new Error('Ungültiger Preis');
  }
  
  await db.run(
    'UPDATE products SET groupId = ?, name = ?, price = ?, imagePath = ?, variablePrice = ? WHERE id = ?',
    [groupId, name.trim(), isVariable ? 0 : parseFloat(price), imagePath || null, isVariable ? 1 : 0, id]
  );
  
  return { id, ...data, variablePrice: isVariable };
}

async function deleteProduct(id) {
  await db.run('DELETE FROM products WHERE id = ?', [id]);
  return { success: true };
}

// ==================== SALES ====================

async function checkout(cart, paymentMethod, cashReceived = null) {
  if (!cart || cart.length === 0) {
    throw new Error('Warenkorb ist leer');
  }
  
  if (!['cash', 'twint', 'helper'].includes(paymentMethod)) {
    throw new Error('Ungültige Zahlungsmethode');
  }
  
  // Total berechnen
  const total = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  
  // Rückgeld berechnen (nur bei Barzahlung)
  let change = null;
  if (paymentMethod === 'cash') {
    if (!cashReceived || cashReceived < total) {
      throw new Error('Erhaltener Betrag muss mindestens dem Total entsprechen');
    }
    change = cashReceived - total;
  }
  
  // Transaktion: Sale + Sale Items
  return await db.transaction(async (dbInstance) => {
    // Sale speichern
    const saleResult = await db.run(
      'INSERT INTO sales (paymentMethod, total, cashReceived, change) VALUES (?, ?, ?, ?)',
      [paymentMethod, total, cashReceived, change]
    );
    
    const saleId = saleResult.lastID;
    
    // Sale Items speichern (mit Snapshots)
    for (const item of cart) {
      await db.run(
        'INSERT INTO sale_items (saleId, productId, nameSnapshot, priceSnapshot, qty, lineTotal) VALUES (?, ?, ?, ?, ?, ?)',
        [
          saleId,
          item.id || null,
          item.name,
          item.price,
          item.qty,
          item.price * item.qty
        ]
      );
    }
    
    return {
      saleId,
      total,
      paymentMethod,
      cashReceived,
      change
    };
  });
}

// ==================== STATS ====================

async function getStats(filter = {}) {
  let query = `
    SELECT 
      s.id,
      s.timestamp,
      s.paymentMethod,
      s.total,
      s.cashReceived,
      s.change,
      GROUP_CONCAT(
        si.nameSnapshot || ' (' || si.qty || 'x ' || si.priceSnapshot || ' = ' || si.lineTotal || ')'
        , ', '
      ) as items
    FROM sales s
    LEFT JOIN sale_items si ON s.id = si.saleId
  `;
  
  const params = [];
  const conditions = [];
  
  if (filter.startDate) {
    conditions.push('s.timestamp >= ?');
    params.push(filter.startDate);
  }
  
  if (filter.endDate) {
    conditions.push('s.timestamp <= ?');
    params.push(filter.endDate);
  }
  
  if (filter.paymentMethod) {
    conditions.push('s.paymentMethod = ?');
    params.push(filter.paymentMethod);
  }
  
  if (conditions.length > 0) {
    query += ' WHERE ' + conditions.join(' AND ');
  }
  
  query += ' GROUP BY s.id ORDER BY s.timestamp DESC';
  
  const sales = await db.query(query, params);
  
  // Items für jeden Sale separat abrufen
  for (const sale of sales) {
    sale.items = await db.query(
      'SELECT * FROM sale_items WHERE saleId = ?',
      [sale.id]
    );
  }
  
  return sales;
}

async function deleteStats(confirm) {
  if (confirm !== true) {
    throw new Error('Bestätigung erforderlich');
  }
  
  return await db.transaction(async () => {
    await db.run('DELETE FROM sale_items');
    await db.run('DELETE FROM sales');
    return { success: true };
  });
}

async function exportStatsAsCSV(filter = {}) {
  const sales = await getStats(filter);
  
  // CSV Header - eine Zeile pro Produkt
  let csv = 'Datum/Zeit,Verkauf-ID,Zahlungsart,Produktname,Menge,Einzelpreis (CHF),Zeilensumme (CHF),Gesamtbetrag (CHF),Bar erhalten (CHF),Wechselgeld (CHF)\n';
  
  // CSV Daten - eine Zeile pro Produkt
  sales.forEach(sale => {
    const date = new Date(sale.timestamp).toLocaleString('de-CH');
    const cashReceived = sale.cashReceived ? sale.cashReceived.toFixed(2) : '';
    const change = sale.change ? sale.change.toFixed(2) : '';
    const totalAmount = sale.total.toFixed(2);
    
    // Für jeden Artikel im Verkauf eine eigene Zeile erstellen
    if (sale.items && sale.items.length > 0) {
      sale.items.forEach((item, index) => {
        // Gesamtbetrag nur in der ersten Zeile jedes Verkaufs anzeigen
        const displayTotal = index === 0 ? totalAmount : '';
        const displayCashReceived = index === 0 ? cashReceived : '';
        const displayChange = index === 0 ? change : '';
        
        csv += `"${date}",${sale.id},"${sale.paymentMethod}","${item.nameSnapshot}",${item.qty},${item.priceSnapshot.toFixed(2)},${item.lineTotal.toFixed(2)},${displayTotal},${displayCashReceived},${displayChange}\n`;
      });
    } else {
      // Fallback: Wenn keine Items vorhanden sind, trotzdem eine Zeile für den Verkauf
      csv += `"${date}",${sale.id},"${sale.paymentMethod}","",0,0.00,0.00,${totalAmount},${cashReceived},${change}\n`;
    }
  });
  
  // Zusammenfassung hinzufügen
  const totalSales = sales.length;
  const totalAmount = sales.reduce((sum, sale) => sum + sale.total, 0);
  const cashSales = sales.filter(s => s.paymentMethod === 'cash').length;
  const twintSales = sales.filter(s => s.paymentMethod === 'twint').length;
  const helperSales = sales.filter(s => s.paymentMethod === 'helper').length;
  
  csv += '\n';
  csv += 'Zusammenfassung\n';
  csv += `Gesamt Verkäufe,${totalSales}\n`;
  csv += `Gesamtumsatz (CHF),${totalAmount.toFixed(2)}\n`;
  csv += `Bar Verkäufe,${cashSales}\n`;
  csv += `Twint Verkäufe,${twintSales}\n`;
  csv += `Helfende Verkäufe,${helperSales}\n`;
  
  return csv;
}

module.exports = {
  // Settings
  getSettings,
  updateSettings,
  
  // Products
  getGroups,
  createGroup,
  deleteGroup,
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  
  // Sales
  checkout,
  
  // Stats
  getStats,
  deleteStats,
  exportStatsAsCSV
};

