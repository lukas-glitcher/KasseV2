// Zentraler State-Manager
const state = {
  activeGroupId: null,
  groups: [],
  products: [],
  cart: [],
  settings: {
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

// API-Funktionen
const api = {
  async getSettings() {
    const response = await fetch('/api/settings');
    if (!response.ok) throw new Error('Fehler beim Laden der Einstellungen');
    return await response.json();
  },

  async updateSettings(data) {
    const response = await fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error('Fehler beim Speichern der Einstellungen');
    return await response.json();
  },

  async getGroups() {
    const response = await fetch('/api/groups');
    if (!response.ok) throw new Error('Fehler beim Laden der Gruppen');
    return await response.json();
  },

  async createGroup(name) {
    const response = await fetch('/api/groups', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name })
    });
    if (!response.ok) throw new Error('Fehler beim Erstellen der Gruppe');
    return await response.json();
  },

  async deleteGroup(id) {
    const response = await fetch(`/api/groups/${id}`, { method: 'DELETE' });
    if (!response.ok) throw new Error('Fehler beim Löschen der Gruppe');
    return await response.json();
  },

  async getProducts(groupId = null) {
    const url = groupId ? `/api/products?groupId=${groupId}` : '/api/products';
    const response = await fetch(url);
    if (!response.ok) throw new Error('Fehler beim Laden der Produkte');
    return await response.json();
  },

  async createProduct(data) {
    const response = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Unbekannter Fehler' }));
      throw new Error(errorData.error || 'Fehler beim Erstellen des Produkts');
    }
    return await response.json();
  },

  async updateProduct(id, data) {
    const response = await fetch(`/api/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Unbekannter Fehler' }));
      throw new Error(errorData.error || 'Fehler beim Aktualisieren des Produkts');
    }
    return await response.json();
  },

  async deleteProduct(id) {
    const response = await fetch(`/api/products/${id}`, { method: 'DELETE' });
    if (!response.ok) throw new Error('Fehler beim Löschen des Produkts');
    return await response.json();
  },

  async uploadProductImage(file) {
    const formData = new FormData();
    formData.append('image', file);
    const response = await fetch('/api/upload/product', {
      method: 'POST',
      body: formData
    });
    if (!response.ok) throw new Error('Fehler beim Hochladen des Bildes');
    const data = await response.json();
    return data.imagePath;
  },

  async uploadTwintQr(file) {
    const formData = new FormData();
    formData.append('image', file);
    const response = await fetch('/api/upload/twint', {
      method: 'POST',
      body: formData
    });
    if (!response.ok) throw new Error('Fehler beim Hochladen des Twint-QR');
    return await response.json();
  },

  async uploadLogo(file) {
    const formData = new FormData();
    formData.append('image', file);
    
    try {
      const response = await fetch('/api/upload/logo', {
        method: 'POST',
        body: formData
      });
      
      const contentType = response.headers.get('content-type');
      let errorData;
      
      if (!response.ok) {
        if (contentType && contentType.includes('application/json')) {
          errorData = await response.json();
        } else {
          const text = await response.text();
          console.error('Server-Antwort (nicht JSON):', text);
          errorData = { error: text || 'Unbekannter Fehler' };
        }
        throw new Error(errorData.error || `Fehler ${response.status}: ${response.statusText}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Upload-Fehler:', error);
      throw error;
    }
  },

  async checkout(cart, paymentMethod, cashReceived = null) {
    const response = await fetch('/api/sales/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cart, paymentMethod, cashReceived })
    });
    if (!response.ok) throw new Error('Fehler beim Abschluss des Verkaufs');
    return await response.json();
  },

  async getStats(filter = {}) {
    const params = new URLSearchParams(filter);
    const response = await fetch(`/api/stats?${params}`);
    if (!response.ok) throw new Error('Fehler beim Laden der Statistik');
    return await response.json();
  },

  async deleteStats() {
    const response = await fetch('/api/stats?confirm=true', { method: 'DELETE' });
    if (!response.ok) throw new Error('Fehler beim Löschen der Statistik');
    return await response.json();
  },

  async exportStatsAsCSV(filter = {}) {
    const params = new URLSearchParams(filter);
    const response = await fetch(`/api/stats/export?${params}`);
    if (!response.ok) throw new Error('Fehler beim Exportieren der Statistik');
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `statistik_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  }
};

// State-Updates
function updateState(updates) {
  Object.assign(state, updates);
  render();
}

function render() {
  // Titel aktualisieren
  document.getElementById('app-title').textContent = state.settings.title || 'Kasse';
  
  // Logo aktualisieren
  const logoElement = document.getElementById('app-logo');
  if (logoElement) {
    if (state.settings.logoPath) {
      logoElement.src = state.settings.logoPath;
      logoElement.style.display = 'block';
    } else {
      logoElement.style.display = 'none';
    }
  }
}

// Event-Handling
document.addEventListener('DOMContentLoaded', async () => {
  try {
    // Settings laden
    state.settings = await api.getSettings();
    render();
    
    // Logo beim ersten Laden anzeigen
    const logoElement = document.getElementById('app-logo');
    if (logoElement && state.settings.logoPath) {
      logoElement.src = state.settings.logoPath;
      logoElement.style.display = 'block';
    }

    // Gruppen laden
    state.groups = await api.getGroups();
    
    // Initialisierung der Web Components
    const groupSelector = document.getElementById('group-selector');
    const productGrid = document.getElementById('product-grid');
    const shoppingCart = document.getElementById('shopping-cart');
    const paymentDialog = document.getElementById('payment-dialog');
    const settingsModal = document.getElementById('settings-modal');

    // Gruppen im Selector anzeigen
    groupSelector.updateGroups(state.groups);
    
    // Event-Listener für Einstellungs-Button
    document.getElementById('settings-btn').addEventListener('click', () => {
      settingsModal.open();
    });

    // Settings-Modal: Daten neu laden nach Änderungen
    settingsModal.addEventListener('settings-updated', async (e) => {
      state.settings = await api.getSettings();
      state.groups = await api.getGroups();
      groupSelector.updateGroups(state.groups);
      
      // Wenn ein Produkt erstellt wurde, zur entsprechenden Gruppe wechseln
      if (e.detail && e.detail.groupId) {
        state.activeGroupId = e.detail.groupId;
        groupSelector.setActiveGroup(e.detail.groupId);
      } else if (state.activeGroupId) {
        groupSelector.setActiveGroup(state.activeGroupId);
      }
      
      render();
      await loadProducts();
    });

    // Gruppen-Wechsel
    groupSelector.addEventListener('group-selected', (e) => {
      state.activeGroupId = e.detail.groupId;
      groupSelector.setActiveGroup(e.detail.groupId);
      loadProducts();
    });

    // Produkt hinzufügen (vom Plus-Icon)
    groupSelector.addEventListener('add-product-requested', (e) => {
      const { groupId } = e.detail;
      const productFormModal = document.getElementById('product-form-modal');
      if (productFormModal) {
        productFormModal.open('create', null, groupId);
      }
    });

    // Produktformular: Nach Speichern Daten aktualisieren
    const productFormModal = document.getElementById('product-form-modal');
    if (productFormModal) {
      productFormModal.addEventListener('product-saved', async (e) => {
        const { groupId } = e.detail;
        // Settings Modal aktualisieren falls offen
        const settingsModal = document.getElementById('settings-modal');
        if (settingsModal && settingsModal.isOpen) {
          await settingsModal.loadData();
          settingsModal.render();
        }
        // Event auslösen für app.js
        state.settings = await api.getSettings();
        state.groups = await api.getGroups();
        groupSelector.updateGroups(state.groups);
        render();
        await loadProducts();
      });
    }

    // Produkt zum Warenkorb hinzufügen
    productGrid.addEventListener('product-clicked', (e) => {
      addToCart(e.detail.product);
    });

    // Preis-Dialog für variable Preise
    const priceInputDialog = document.getElementById('price-input-dialog');
    if (priceInputDialog) {
      priceInputDialog.addEventListener('price-confirmed', (e) => {
        const { product, price } = e.detail;
        addToCartWithPrice(product, price);
      });
    }

    // Zahlungs-Buttons
    shoppingCart.addEventListener('payment-requested', async (e) => {
      const { method } = e.detail;
      const total = calculateTotal();
      paymentDialog.open(method, total, state.cart);
    });

    // Zahlung bestätigt
    paymentDialog.addEventListener('payment-confirmed', async (e) => {
      const { method, cashReceived } = e.detail;
      try {
        await api.checkout(state.cart, method, cashReceived);
        state.cart = [];
        shoppingCart.updateCart(state.cart);
        paymentDialog.close();
      } catch (error) {
        alert('Fehler: ' + error.message);
      }
    });

    // Storno
    shoppingCart.addEventListener('cart-cleared', () => {
      state.cart = [];
    });

    // Mengen-Änderungen
    shoppingCart.addEventListener('quantity-increased', (e) => {
      const { itemId } = e.detail;
      const item = state.cart.find(item => item.id === itemId);
      if (item) {
        item.qty += 1;
        shoppingCart.updateCart(state.cart);
      }
    });

    shoppingCart.addEventListener('quantity-decreased', (e) => {
      const { itemId } = e.detail;
      const item = state.cart.find(item => item.id === itemId);
      if (item) {
        item.qty -= 1;
        if (item.qty <= 0) {
          state.cart = state.cart.filter(i => i.id !== itemId);
        }
        shoppingCart.updateCart(state.cart);
      }
    });

    // Globale virtuelle Tastatur: Wird nur über Tastatur-Button gesteuert (nicht automatisch)
    const globalKeyboard = document.getElementById('global-keyboard');
    if (globalKeyboard) {
      // Tastatur schließen Button
      globalKeyboard.addEventListener('keyboard-hidden', () => {
        // Wenn Tastatur geschlossen wird, Focus vom Input entfernen
        if (globalKeyboard.currentInput) {
          globalKeyboard.currentInput.blur();
        }
      });
    }

    // Initial: Produkte laden (ALLE anzeigen)
    state.activeGroupId = null;
    groupSelector.setActiveGroup(null);
    await loadProducts();

  } catch (error) {
    console.error('Fehler bei der Initialisierung:', error);
    alert('Fehler beim Laden der Anwendung: ' + error.message);
  }
});

async function loadProducts() {
  try {
    state.products = await api.getProducts(state.activeGroupId);
    const productGrid = document.getElementById('product-grid');
    if (productGrid) {
      productGrid.updateProducts(state.products, state.settings);
    }
  } catch (error) {
    console.error('Fehler beim Laden der Produkte:', error);
  }
}

function addToCart(product) {
  // Prüfen ob Produkt variablen Preis hat
  const isVariablePrice = product.variablePrice === true || product.variablePrice === 1;
  
  if (isVariablePrice) {
    // Preis-Dialog öffnen
    const priceInputDialog = document.getElementById('price-input-dialog');
    if (priceInputDialog) {
      priceInputDialog.open(product);
    }
  } else {
    // Normal zum Warenkorb hinzufügen
    addToCartWithPrice(product, product.price);
  }
}

function addToCartWithPrice(product, price) {
  const existingItem = state.cart.find(item => item.id === product.id && item.price === price);
  if (existingItem) {
    existingItem.qty += 1;
  } else {
    state.cart.push({
      id: product.id,
      name: product.name,
      price: price,
      qty: 1
    });
  }
  const shoppingCart = document.getElementById('shopping-cart');
  shoppingCart.updateCart(state.cart);
}

function calculateTotal() {
  return state.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
}

// Export für Web Components
window.appState = state;
window.api = api;

