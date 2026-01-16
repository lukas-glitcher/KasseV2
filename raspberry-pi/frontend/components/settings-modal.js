class SettingsModal extends HTMLElement {
  constructor() {
    super();
    this.isOpen = false;
    this.activeTab = 'general';
    this.settings = {};
    this.groups = [];
    this.products = [];
    this.stats = [];
    this.filteredGroupId = null; // Für gefilterte Produktanzeige
  }

  connectedCallback() {
    this.render();
  }

  async open(groupId = null) {
    this.isOpen = true;
    this.filteredGroupId = groupId; // Gruppe für Filter setzen
    await this.loadData();
    if (groupId) {
      this.activeTab = 'products'; // Automatisch zu Produkte-Tab wechseln
    }
    this.render();
  }

  close() {
    this.isOpen = false;
    this.render();
  }

  setTab(tab) {
    this.activeTab = tab;
    this.render();
  }

  async loadData() {
    try {
      this.settings = await window.api.getSettings();
      this.groups = await window.api.getGroups();
      this.products = await window.api.getProducts();
      
      if (this.activeTab === 'stats') {
        this.stats = await window.api.getStats();
      }
    } catch (error) {
      console.error('Fehler beim Laden der Daten:', error);
      alert('Fehler beim Laden: ' + error.message);
    }
  }

  async saveSettings() {
    try {
      const title = this.querySelector('#setting-title').value;
      const columns = parseInt(this.querySelector('#setting-columns').value);
      const tileWidth = parseInt(this.querySelector('#setting-tile-width').value);
      const tileHeight = parseInt(this.querySelector('#setting-tile-height').value);
      const numpadButtonWidth = parseInt(this.querySelector('#setting-numpad-width').value);
      const numpadButtonHeight = parseInt(this.querySelector('#setting-numpad-height').value);

      await window.api.updateSettings({
        title,
        columns,
        tileWidth,
        tileHeight,
        numpadButtonWidth,
        numpadButtonHeight
      });

      window.appState.settings = await window.api.getSettings();
      document.getElementById('app-title').textContent = title;
      
      // Logo aktualisieren
      const logoElement = document.getElementById('app-logo');
      if (logoElement && window.appState.settings.logoPath) {
        logoElement.src = window.appState.settings.logoPath;
        logoElement.style.display = 'block';
      } else if (logoElement) {
        logoElement.style.display = 'none';
      }
      
      // Produkt-Grid aktualisieren
      const productGrid = document.getElementById('product-grid');
      if (productGrid) {
        productGrid.updateProducts(window.appState.products, window.appState.settings);
      }

      // Payment-Dialog aktualisieren, falls offen
      const paymentDialog = document.getElementById('payment-dialog');
      if (paymentDialog && paymentDialog.isOpen) {
        paymentDialog.render();
      }

      // Event auslösen für app.js
      this.dispatchEvent(new CustomEvent('settings-updated'));
      
      alert('Einstellungen gespeichert');
    } catch (error) {
      alert('Fehler beim Speichern: ' + error.message);
    }
  }

  async handleTwintUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    try {
      await window.api.uploadTwintQr(file);
      this.settings = await window.api.getSettings();
      alert('Twint-QR-Code hochgeladen');
      this.render();
    } catch (error) {
      alert('Fehler beim Hochladen: ' + error.message);
    }
  }

  async handleLogoUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    try {
      console.log('Starte Logo-Upload für Datei:', file.name, file.type, file.size);
      const result = await window.api.uploadLogo(file);
      console.log('Logo-Upload erfolgreich:', result);
      this.settings = await window.api.getSettings();
      window.appState.settings = this.settings;
      // Logo im Header aktualisieren
      const logoElement = document.getElementById('app-logo');
      if (logoElement) {
        logoElement.src = this.settings.logoPath;
        logoElement.style.display = 'block';
      }
      alert('Logo hochgeladen');
      this.render();
    } catch (error) {
      console.error('Logo-Upload-Fehler:', error);
      alert('Fehler beim Hochladen: ' + error.message);
    }
  }

  async createGroup() {
    const name = prompt('Gruppenname:');
    if (!name || name.trim() === '') return;

    try {
      await window.api.createGroup(name);
      await this.loadData();
      this.render();
      // Event auslösen für app.js
      this.dispatchEvent(new CustomEvent('settings-updated'));
    } catch (error) {
      alert('Fehler: ' + error.message);
    }
  }

  async deleteGroup(id) {
    if (!confirm('Gruppe wirklich löschen?')) return;

    try {
      await window.api.deleteGroup(id);
      await this.loadData();
      this.render();
      // Event auslösen für app.js
      this.dispatchEvent(new CustomEvent('settings-updated'));
    } catch (error) {
      alert('Fehler: ' + error.message);
    }
  }

  openProductForm(groupId = null) {
    const productFormModal = document.getElementById('product-form-modal');
    if (productFormModal) {
      productFormModal.open('create', null, groupId);
    }
  }

  openProductFormForEdit(product) {
    const productFormModal = document.getElementById('product-form-modal');
    if (productFormModal) {
      productFormModal.open('edit', product, product.groupId);
    }
  }

  async uploadProductImage() {
    return new Promise((resolve) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/png,image/jpeg';
      input.onchange = async (e) => {
        const file = e.target.files[0];
        if (!file) {
          resolve(null);
          return;
        }
        try {
          const imagePath = await window.api.uploadProductImage(file);
          resolve(imagePath);
        } catch (error) {
          alert('Fehler beim Hochladen: ' + error.message);
          resolve(null);
        }
      };
      input.click();
    });
  }

  async deleteProduct(id) {
    const product = this.products.find(p => p.id === id);
    const productName = product ? product.name : 'dieses Produkt';
    
    if (!confirm(`Möchten Sie "${productName}" wirklich löschen?\n\nDiese Aktion kann nicht rückgängig gemacht werden.`)) {
      return;
    }

    try {
      await window.api.deleteProduct(id);
      await this.loadData();
      this.render();
      // Event auslösen für app.js
      this.dispatchEvent(new CustomEvent('settings-updated'));
    } catch (error) {
      alert('Fehler: ' + error.message);
    }
  }

  async exportStats() {
    try {
      await window.api.exportStatsAsCSV();
      alert('Statistik wurde als CSV exportiert');
    } catch (error) {
      alert('Fehler beim Exportieren: ' + error.message);
    }
  }

  async deleteStats() {
    if (!confirm('Statistik wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden!')) {
      return;
    }

    if (!confirm('Wirklich sicher? Alle Verkaufsdaten werden gelöscht!')) {
      return;
    }

    try {
      await window.api.deleteStats();
      this.stats = [];
      alert('Statistik gelöscht');
      this.render();
    } catch (error) {
      alert('Fehler: ' + error.message);
    }
  }

  render() {
    this.innerHTML = `
      <div class="modal-overlay ${this.isOpen ? 'open' : ''}" id="settings-overlay">
        <div class="modal-content settings-modal">
          <div class="settings-header">
            <h2>Einstellungen</h2>
            <button class="close-btn" id="settings-close">✕</button>
          </div>

          <div class="settings-tabs">
            <button class="tab-btn ${this.activeTab === 'general' ? 'active' : ''}" 
                    data-tab="general">Allgemein</button>
            <button class="tab-btn ${this.activeTab === 'products' ? 'active' : ''}" 
                    data-tab="products">Produkte</button>
            <button class="tab-btn ${this.activeTab === 'stats' ? 'active' : ''}" 
                    data-tab="stats">Statistik</button>
          </div>

          <div class="settings-content">
            ${this.activeTab === 'general' ? this.renderGeneralTab() : ''}
            ${this.activeTab === 'products' ? this.renderProductsTab() : ''}
            ${this.activeTab === 'stats' ? this.renderStatsTab() : ''}
          </div>
        </div>
      </div>
    `;

    // Event-Listener
    const overlay = this.querySelector('#settings-overlay');
    if (overlay) {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          this.close();
        }
      });
    }

    const closeBtn = this.querySelector('#settings-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => this.close());
    }

    this.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.setTab(btn.dataset.tab);
        if (btn.dataset.tab === 'stats') {
          this.loadData();
        }
      });
    });

    const saveBtn = this.querySelector('#save-settings');
    if (saveBtn) {
      saveBtn.addEventListener('click', () => this.saveSettings());
    }

    const twintUpload = this.querySelector('#twint-upload');
    if (twintUpload) {
      twintUpload.addEventListener('change', (e) => this.handleTwintUpload(e));
    }

    const logoUpload = this.querySelector('#logo-upload');
    if (logoUpload) {
      logoUpload.addEventListener('change', (e) => this.handleLogoUpload(e));
    }

    const createGroupBtn = this.querySelector('#create-group');
    if (createGroupBtn) {
      createGroupBtn.addEventListener('click', () => this.createGroup());
    }


    const exportStatsBtn = this.querySelector('#export-stats');
    if (exportStatsBtn) {
      exportStatsBtn.addEventListener('click', () => this.exportStats());
    }

    const deleteStatsBtn = this.querySelector('#delete-stats');
    if (deleteStatsBtn) {
      deleteStatsBtn.addEventListener('click', () => this.deleteStats());
    }

    // Event-Listener für Produkt bearbeiten
    this.querySelectorAll('.edit-product-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const productId = parseInt(btn.dataset.productId);
        const product = this.products.find(p => p.id === productId);
        if (product) {
          this.openProductFormForEdit(product);
        }
      });
    });

    // Event-Listener für Produkt löschen
    this.querySelectorAll('.delete-product-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const productId = parseInt(btn.dataset.productId);
        this.deleteProduct(productId);
      });
    });
  }

  renderGeneralTab() {
    return `
      <div class="settings-section">
        <h3>Allgemeine Einstellungen</h3>
        
        <div class="setting-field">
          <label for="setting-title">Kassentitel:</label>
          <input type="text" id="setting-title" value="${this.escapeHtml(this.settings.title || 'Kasse')}">
        </div>

        <div class="setting-field">
          <label for="setting-columns">Spaltenanzahl:</label>
          <input type="number" id="setting-columns" min="1" max="10" 
                 value="${this.settings.columns || 4}">
        </div>

        <div class="setting-field">
          <label for="setting-tile-width">Kachelbreite (px):</label>
          <input type="number" id="setting-tile-width" min="50" max="500" 
                 value="${this.settings.tileWidth || 150}">
        </div>

        <div class="setting-field">
          <label for="setting-tile-height">Kachelhöhe (px):</label>
          <input type="number" id="setting-tile-height" min="50" max="500" 
                 value="${this.settings.tileHeight || 150}">
        </div>

        <div class="setting-field">
          <label for="setting-numpad-width">Nummernblock Kachelbreite (px):</label>
          <input type="number" id="setting-numpad-width" min="30" max="200" 
                 value="${this.settings.numpadButtonWidth || 42}">
        </div>

        <div class="setting-field">
          <label for="setting-numpad-height">Nummernblock Kachelhöhe (px):</label>
          <input type="number" id="setting-numpad-height" min="30" max="200" 
                 value="${this.settings.numpadButtonHeight || 42}">
        </div>

        <div class="setting-field">
          <label>Twint-QR-Code:</label>
          <input type="file" id="twint-upload" accept="image/png,image/jpeg">
          ${this.settings.twintQrPath ? `
            <div class="twint-preview">
              <img src="${this.escapeHtml(this.settings.twintQrPath)}" alt="Twint QR" style="max-width: 200px;">
            </div>
          ` : ''}
        </div>

        <div class="setting-field">
          <label>Logo:</label>
          <input type="file" id="logo-upload" accept="image/png,image/jpeg">
          ${this.settings.logoPath ? `
            <div class="twint-preview">
              <img src="${this.escapeHtml(this.settings.logoPath)}" alt="Logo" style="max-width: 200px;">
            </div>
          ` : ''}
        </div>

        <button class="btn-primary" id="save-settings">Speichern</button>
      </div>
    `;
  }

  renderProductsTab() {
    return `
      <div class="settings-section">
        <h3>Produktgruppen</h3>
        <button class="btn-primary" id="create-group">Gruppe hinzufügen</button>
        
        <div class="groups-list">
          ${this.groups.map(group => `
            <div class="group-item">
              <span>${this.escapeHtml(group.name)}</span>
              <button class="btn-danger" onclick="this.getRootNode().host.deleteGroup(${group.id})">
                Löschen
              </button>
            </div>
          `).join('')}
        </div>

        <h3>Produkte</h3>
        ${this.filteredGroupId ? `
          <p style="margin-bottom: 1rem; color: var(--text-light);">
            Produkte der Gruppe: <strong>${this.groups.find(g => g.id === this.filteredGroupId)?.name || 'Unbekannt'}</strong>
          </p>
        ` : ''}
        
        <div class="products-list">
          ${this.products.filter(p => !this.filteredGroupId || p.groupId === this.filteredGroupId).map(product => {
            const group = this.groups.find(g => g.id === product.groupId);
            return `
              <div class="product-item">
                <div class="product-item-image">
                  ${product.imagePath ? `
                    <img src="${this.escapeHtml(product.imagePath)}" 
                         alt="${this.escapeHtml(product.name)}" 
                         class="product-item-img"
                         onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                    <div class="product-item-placeholder" style="display: none;">
                      <span>📦</span>
                    </div>
                  ` : `
                    <div class="product-item-placeholder">
                      <span>📦</span>
                    </div>
                  `}
                </div>
                <div class="product-item-info">
                  <strong>${this.escapeHtml(product.name)}</strong>
                  <span>Gruppe: ${group ? this.escapeHtml(group.name) : 'Unbekannt'}</span>
                  <span>Preis: ${(product.variablePrice === true || product.variablePrice === 1) ? 'Variabel' : 'CHF ' + (product.price ? product.price.toFixed(2) : '0.00')}</span>
                </div>
                <div style="display: flex; gap: 0.5rem;">
                  <button class="btn-secondary edit-product-btn" data-product-id="${product.id}">
                    Bearbeiten
                  </button>
                  <button class="btn-danger delete-product-btn" data-product-id="${product.id}">
                    Löschen
                  </button>
                </div>
              </div>
            `;
          }).join('')}
          ${this.products.filter(p => !this.filteredGroupId || p.groupId === this.filteredGroupId).length === 0 ? `
            <p style="text-align: center; color: var(--text-light); padding: 2rem;">
              ${this.filteredGroupId ? 'Keine Produkte in dieser Gruppe' : 'Keine Produkte vorhanden'}
            </p>
          ` : ''}
        </div>
      </div>
    `;
  }

  renderStatsTab() {
    const totalSales = this.stats.length;
    const totalAmount = this.stats.reduce((sum, sale) => sum + sale.total, 0);
    const cashSales = this.stats.filter(s => s.paymentMethod === 'cash').length;
    const twintSales = this.stats.filter(s => s.paymentMethod === 'twint').length;
    const helperSales = this.stats.filter(s => s.paymentMethod === 'helper').length;

    // Bar-Verkäufe filtern und berechnen
    const cashOnlyStats = this.stats.filter(s => s.paymentMethod === 'cash');
    const cashOnlyCount = cashOnlyStats.length;
    const cashOnlyAmount = cashOnlyStats.reduce((sum, sale) => sum + sale.total, 0);

    return `
      <div class="settings-section">
        <h3>Statistik</h3>
        
        <div class="stats-summary">
          <div class="stat-item">
            <strong>Gesamt Verkäufe:</strong> ${totalSales}
          </div>
          <div class="stat-item">
            <strong>Gesamtumsatz:</strong> CHF ${totalAmount.toFixed(2)}
          </div>
          <div class="stat-item">
            <strong>Bar:</strong> ${cashSales} | <strong>Twint:</strong> ${twintSales} | <strong>Helfende:</strong> ${helperSales}
          </div>
        </div>

        <div class="stats-list">
          <h4>Verkäufe:</h4>
          ${this.stats.length === 0 ? '<p>Keine Verkäufe vorhanden</p>' : `
            <div class="stats-table">
              ${this.stats.slice(0, 50).map(sale => `
                <div class="stat-row">
                  <div>${new Date(sale.timestamp).toLocaleString('de-CH')}</div>
                  <div>${sale.paymentMethod}</div>
                  <div>CHF ${sale.total.toFixed(2)}</div>
                </div>
              `).join('')}
            </div>
          `}
        </div>

        <div style="margin-top: 30px; padding-top: 30px; border-top: 2px solid var(--border-color, #ddd);">
          <h3>Statistik Bar-Verkäufe</h3>
          
          <div class="stats-summary">
            <div class="stat-item">
              <strong>Anzahl Bar-Verkäufe:</strong> ${cashOnlyCount}
            </div>
            <div class="stat-item">
              <strong>Bar-Umsatz:</strong> CHF ${cashOnlyAmount.toFixed(2)}
            </div>
          </div>

          <div class="stats-list">
            <h4>Bar-Verkäufe:</h4>
            ${cashOnlyCount === 0 ? '<p>Keine Bar-Verkäufe vorhanden</p>' : `
              <div class="stats-table">
                ${cashOnlyStats.slice(0, 50).map(sale => `
                  <div class="stat-row">
                    <div>${new Date(sale.timestamp).toLocaleString('de-CH')}</div>
                    <div>Bar</div>
                    <div>CHF ${sale.total.toFixed(2)}</div>
                  </div>
                `).join('')}
              </div>
            `}
          </div>
        </div>

        <div style="display: flex; gap: 10px; margin-top: 20px;">
          <button class="btn-primary" id="export-stats">Statistik als CSV exportieren</button>
          <button class="btn-danger" id="delete-stats">Statistik löschen</button>
        </div>
      </div>
    `;
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

customElements.define('settings-modal', SettingsModal);

