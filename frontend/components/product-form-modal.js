class ProductFormModal extends HTMLElement {
  constructor() {
    super();
    this.isOpen = false;
    this.mode = 'create'; // 'create' oder 'edit'
    this.product = null;
    this.groupId = null;
    this.groups = [];
    this.imageFile = null;
    this.imagePreview = null;
    this.formData = { name: '', price: '', groupId: null, variablePrice: false }; // Zwischenspeicher für Formularwerte
    this.keyboardVisible = false;
  }

  connectedCallback() {
    this.render();
  }

  async open(mode = 'create', product = null, groupId = null) {
    this.mode = mode;
    this.product = product;
    this.groupId = groupId;
    this.imageFile = null;
    // Beim Bearbeiten: vorhandenes Bild anzeigen (falls vorhanden)
    if (mode === 'edit' && product && product.imagePath) {
      this.imagePreview = product.imagePath;
    } else {
      this.imagePreview = null;
    }
    
    // Formularwerte zurücksetzen oder aus Produkt laden
    if (product) {
      this.formData = {
        name: product.name || '',
        price: product.price ? product.price.toFixed(2) : '',
        groupId: product.groupId || null,
        variablePrice: product.variablePrice === true || product.variablePrice === 1
      };
    } else {
      this.formData = { name: '', price: '', groupId: null, variablePrice: false };
    }
    
    // Gruppen laden
    try {
      this.groups = await window.api.getGroups();
    } catch (error) {
      console.error('Fehler beim Laden der Gruppen:', error);
      this.groups = [];
    }
    
    this.isOpen = true;
    this.render();
    
    // Fokus auf erstes Eingabefeld
    const nameInput = this.querySelector('#product-form-name');
    if (nameInput) {
      setTimeout(() => nameInput.focus(), 100);
    }
  }

  close() {
    this.isOpen = false;
    this.product = null;
    this.groupId = null;
    this.imageFile = null;
    this.imagePreview = null;
    this.formData = { name: '', price: '', groupId: null, variablePrice: false };
    this.render();
  }

  saveFormData() {
    // Aktuelle Werte aus den Eingabefeldern speichern
    const nameInput = this.querySelector('#product-form-name');
    const priceInput = this.querySelector('#product-form-price');
    const groupSelect = this.querySelector('#product-form-group');
    const variablePriceCheckbox = this.querySelector('#product-form-variable-price');
    
    if (nameInput) {
      this.formData.name = nameInput.value;
    }
    if (priceInput) {
      this.formData.price = priceInput.value;
    }
    if (groupSelect) {
      this.formData.groupId = groupSelect.value ? parseInt(groupSelect.value) : null;
    }
    if (variablePriceCheckbox) {
      this.formData.variablePrice = variablePriceCheckbox.checked;
    }
  }

  async handleImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    // Aktuelle Formularwerte speichern, bevor render() aufgerufen wird
    this.saveFormData();

    // Vorschau erstellen
    const reader = new FileReader();
    reader.onload = (e) => {
      this.imagePreview = e.target.result;
      this.render();
    };
    reader.readAsDataURL(file);
    this.imageFile = file;
  }

  removeImage() {
    // Aktuelle Formularwerte speichern, bevor render() aufgerufen wird
    this.saveFormData();
    
    this.imageFile = null;
    this.imagePreview = null;
    const fileInput = this.querySelector('#product-form-image');
    if (fileInput) {
      fileInput.value = '';
    }
    this.render();
  }

  async save() {
    // Validierung
    const nameInput = this.querySelector('#product-form-name');
    const priceInput = this.querySelector('#product-form-price');
    const groupSelect = this.querySelector('#product-form-group');
    const variablePriceCheckbox = this.querySelector('#product-form-variable-price');

    const name = nameInput?.value.trim();
    const price = priceInput?.value ? parseFloat(priceInput.value) : null;
    const selectedGroupId = this.groupId || parseInt(groupSelect?.value);
    const variablePrice = variablePriceCheckbox?.checked || false;

    if (!name) {
      alert('Bitte geben Sie einen Produktnamen ein');
      return;
    }

    // Preis-Validierung nur wenn nicht variabel
    if (!variablePrice && (!price || isNaN(price) || price <= 0)) {
      alert('Bitte geben Sie einen gültigen Preis ein');
      return;
    }

    if (!selectedGroupId) {
      alert('Bitte wählen Sie eine Gruppe aus');
      return;
    }

    try {
      let imagePath = null;

      // Bild hochladen falls vorhanden
      if (this.imageFile) {
        imagePath = await window.api.uploadProductImage(this.imageFile);
      } else if (this.mode === 'edit' && this.product && !this.imagePreview) {
        // Bild wurde entfernt
        imagePath = null;
      } else if (this.mode === 'edit' && this.product && this.imagePreview === this.product.imagePath) {
        // Altes Bild beibehalten
        imagePath = this.product.imagePath;
      }

      if (this.mode === 'create') {
        await window.api.createProduct({
          groupId: selectedGroupId,
          name,
          price,
          imagePath,
          variablePrice
        });
      } else {
        await window.api.updateProduct(this.product.id, {
          groupId: selectedGroupId,
          name,
          price,
          imagePath,
          variablePrice
        });
      }

      this.close();
      // Event auslösen
      this.dispatchEvent(new CustomEvent('product-saved', {
        detail: { groupId: selectedGroupId }
      }));
    } catch (error) {
      alert('Fehler: ' + error.message);
    }
  }

  render() {
    this.innerHTML = `
      <div class="modal-overlay ${this.isOpen ? 'open' : ''}" id="product-form-overlay">
        <div class="modal-content product-form-modal">
          <div class="product-form-header">
            <h2>${this.mode === 'create' ? 'Produkt hinzufügen' : 'Produkt bearbeiten'}</h2>
            <button class="close-btn" id="product-form-close">✕</button>
          </div>

          <div class="product-form-content">
            <div class="product-form-image-section">
              <label class="product-form-image-label">Produktbild:</label>
              <div class="product-form-image-container">
                ${this.imagePreview ? `
                  <div class="product-form-image-preview">
                    <img src="${this.escapeHtml(this.imagePreview)}" alt="Vorschau">
                    <button type="button" class="product-form-remove-image" id="remove-image-btn">✕</button>
                  </div>
                ` : `
                  <div class="product-form-image-placeholder">
                    <span>📦</span>
                    <span>Kein Bild</span>
                  </div>
                `}
              </div>
              <input type="file" id="product-form-image" accept="image/png,image/jpeg" style="margin-top: 0.5rem;">
            </div>

            <div class="product-form-fields">
              <div class="product-form-field">
                <label for="product-form-name">Produktname:</label>
                <div class="input-with-keyboard-toggle">
                  <input type="text" id="product-form-name" 
                         value="${this.escapeHtml(this.formData.name || (this.product ? this.product.name : ''))}" 
                         placeholder="z.B. Cola">
                  <button type="button" class="keyboard-toggle-btn" data-input="product-form-name" aria-label="Tastatur ein/ausblenden">⌨️</button>
                </div>
              </div>

              <div class="product-form-field">
                <label for="product-form-variable-price">
                  <input type="checkbox" id="product-form-variable-price" 
                         ${this.formData.variablePrice || (this.product && (this.product.variablePrice === true || this.product.variablePrice === 1)) ? 'checked' : ''}>
                  Variabler Preis
                </label>
              </div>

              <div class="product-form-field" id="price-field-container">
                <label for="product-form-price">Preis (CHF):</label>
                <div class="input-with-keyboard-toggle">
                  <input type="number" id="product-form-price" 
                         step="0.01" 
                         min="0.01"
                         value="${this.formData.price || (this.product && this.product.price ? this.product.price.toFixed(2) : '')}" 
                         placeholder="z.B. 5.50"
                         ${this.formData.variablePrice || (this.product && (this.product.variablePrice === true || this.product.variablePrice === 1)) ? 'disabled' : ''}>
                  <button type="button" class="keyboard-toggle-btn" data-input="product-form-price" aria-label="Tastatur ein/ausblenden">⌨️</button>
                </div>
              </div>

              ${!this.groupId ? `
                <div class="product-form-field">
                  <label for="product-form-group">Gruppe:</label>
                  <select id="product-form-group">
                    <option value="">Bitte wählen...</option>
                    ${this.groups.map(group => `
                      <option value="${group.id}" ${(this.formData.groupId === group.id || (this.product && this.product.groupId === group.id)) ? 'selected' : ''}>
                        ${this.escapeHtml(group.name)}
                      </option>
                    `).join('')}
                  </select>
                </div>
              ` : ''}
            </div>
          </div>

          <div class="product-form-actions">
            <button class="btn-outline" id="product-form-cancel">Abbrechen</button>
            <button class="btn-primary" id="product-form-save">Speichern</button>
          </div>
        </div>
        <virtual-keyboard id="product-form-keyboard"></virtual-keyboard>
      </div>
    `;

    // Event-Listener
    const overlay = this.querySelector('#product-form-overlay');
    if (overlay) {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          this.close();
        }
      });
    }

    const closeBtn = this.querySelector('#product-form-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => this.close());
    }

    const cancelBtn = this.querySelector('#product-form-cancel');
    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => this.close());
    }

    const saveBtn = this.querySelector('#product-form-save');
    if (saveBtn) {
      saveBtn.addEventListener('click', () => this.save());
    }

    const imageInput = this.querySelector('#product-form-image');
    if (imageInput) {
      imageInput.addEventListener('change', (e) => this.handleImageUpload(e));
    }

    const removeImageBtn = this.querySelector('#remove-image-btn');
    if (removeImageBtn) {
      removeImageBtn.addEventListener('click', () => this.removeImage());
    }

    // Variable Price Checkbox Event-Listener
    const variablePriceCheckbox = this.querySelector('#product-form-variable-price');
    if (variablePriceCheckbox) {
      variablePriceCheckbox.addEventListener('change', (e) => {
        this.saveFormData();
        const priceInput = this.querySelector('#product-form-price');
        if (priceInput) {
          priceInput.disabled = e.target.checked;
          if (e.target.checked) {
            priceInput.value = '';
          }
        }
      });
    }

    // Enter-Taste zum Speichern
    const nameInput = this.querySelector('#product-form-name');
    const priceInput = this.querySelector('#product-form-price');
    if (nameInput) {
      nameInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          priceInput?.focus();
        }
      });
    }
    if (priceInput) {
      priceInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          this.save();
        }
      });
    }

    // Tastatur-Toggle-Buttons
    const keyboard = this.querySelector('#product-form-keyboard');
    this.querySelectorAll('.keyboard-toggle-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const inputId = btn.dataset.input;
        const input = this.querySelector(`#${inputId}`);
        if (keyboard && input) {
          keyboard.toggle(input);
          // Button-Status aktualisieren
          this.updateKeyboardToggleButtons();
        }
      });
    });

    // Tastatur wird nur über Tastatur-Button gesteuert (nicht automatisch bei Fokus)

    // Tastatur-Status verfolgen
    if (keyboard) {
      keyboard.addEventListener('keyboard-hidden', () => {
        this.keyboardVisible = false;
        this.updateKeyboardToggleButtons();
      });
      keyboard.addEventListener('keyboard-shown', () => {
        this.keyboardVisible = true;
        this.updateKeyboardToggleButtons();
      });
    }
  }

  updateKeyboardToggleButtons() {
    const keyboard = this.querySelector('#product-form-keyboard');
    if (!keyboard) return;
    
    const isVisible = keyboard.isVisible;
    this.querySelectorAll('.keyboard-toggle-btn').forEach(btn => {
      if (isVisible) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

customElements.define('product-form-modal', ProductFormModal);

