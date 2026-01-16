class PriceInputDialog extends HTMLElement {
  constructor() {
    super();
    this.isOpen = false;
    this.product = null;
    this.price = 0;
  }

  connectedCallback() {
    this.render();
  }

  open(product) {
    this.product = product;
    this.price = 0;
    this.isOpen = true;
    this.render();
  }

  close() {
    this.isOpen = false;
    this.product = null;
    this.price = 0;
    this.render();
  }

  handleNumberInput(num) {
    const priceStr = this.price.toString();
    // Wenn Dezimalpunkt vorhanden, als String behandeln
    if (priceStr.includes('.')) {
      this.price = parseFloat(priceStr + num);
    } else {
      this.price = parseFloat((priceStr + num).replace(/^0+/, '') || '0');
    }
    this.render();
  }

  handleBackspace() {
    const str = this.price.toString();
    this.price = parseFloat(str.slice(0, -1) || '0');
    this.render();
  }

  handleClear() {
    this.price = 0;
    this.render();
  }

  confirm() {
    if (!this.price || this.price <= 0) {
      alert('Bitte geben Sie einen gültigen Preis ein');
      return;
    }

    this.dispatchEvent(new CustomEvent('price-confirmed', {
      detail: {
        product: this.product,
        price: this.price
      }
    }));
    
    this.close();
  }

  render() {
    const settings = window.appState?.settings || {};
    const numpadWidth = settings.numpadButtonWidth || 42;
    const numpadHeight = settings.numpadButtonHeight || 42;

    this.innerHTML = `
      <div class="modal-overlay ${this.isOpen ? 'open' : ''}" id="price-input-overlay">
        <div class="modal-content payment-modal">
          <h2>Preis eingeben</h2>
          <div class="cash-payment-container">
            <div class="payment-info-left">
              <div class="payment-row-large">
                <span class="payment-label">Produkt:</span>
                <strong class="payment-amount" style="font-size: 1.2rem;">${this.escapeHtml(this.product?.name || '')}</strong>
              </div>
              <div class="payment-row-large highlight">
                <span class="payment-label">Preis:</span>
                <strong class="payment-amount">CHF ${this.price.toFixed(2)}</strong>
              </div>
            </div>
            
            <div class="number-pad-center" style="--numpad-btn-width: ${numpadWidth}px; --numpad-btn-height: ${numpadHeight}px;">
              <div class="number-row">
                <button class="number-btn" data-num="1">1</button>
                <button class="number-btn" data-num="2">2</button>
                <button class="number-btn" data-num="3">3</button>
              </div>
              <div class="number-row">
                <button class="number-btn" data-num="4">4</button>
                <button class="number-btn" data-num="5">5</button>
                <button class="number-btn" data-num="6">6</button>
              </div>
              <div class="number-row">
                <button class="number-btn" data-num="7">7</button>
                <button class="number-btn" data-num="8">8</button>
                <button class="number-btn" data-num="9">9</button>
              </div>
              <div class="number-row">
                <button class="number-btn" data-num="0">0</button>
                <button class="number-btn" data-action="backspace">⌫</button>
                <button class="number-btn" data-action="clear">C</button>
              </div>
            </div>
          </div>
          
          <div class="payment-actions">
            <button class="btn-outline cancel-btn">Abbrechen</button>
            <button class="btn-primary confirm-btn">Hinzufügen</button>
          </div>
        </div>
      </div>
    `;

    // Event-Listener
    const overlay = this.querySelector('#price-input-overlay');
    if (overlay) {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          this.close();
        }
      });
    }

    const cancelBtn = this.querySelector('.cancel-btn');
    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => this.close());
    }

    const confirmBtn = this.querySelector('.confirm-btn');
    if (confirmBtn) {
      confirmBtn.addEventListener('click', () => this.confirm());
    }

    // Nummernblock
    this.querySelectorAll('.number-btn[data-num]').forEach(btn => {
      btn.addEventListener('click', () => {
        const num = btn.dataset.num;
        if (num === '.') {
          // Dezimalpunkt hinzufügen
          const priceStr = this.price.toString();
          if (!priceStr.includes('.')) {
            this.price = parseFloat(priceStr + '.0');
            this.render();
          }
        } else {
          this.handleNumberInput(num);
        }
      });
    });

    const backspaceBtn = this.querySelector('[data-action="backspace"]');
    if (backspaceBtn) {
      backspaceBtn.addEventListener('click', () => this.handleBackspace());
    }

    const clearBtn = this.querySelector('[data-action="clear"]');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => this.handleClear());
    }
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

customElements.define('price-input-dialog', PriceInputDialog);

