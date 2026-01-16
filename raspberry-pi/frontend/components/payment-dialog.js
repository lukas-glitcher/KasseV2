class PaymentDialog extends HTMLElement {
  constructor() {
    super();
    this.isOpen = false;
    this.mode = null;
    this.total = 0;
    this.cart = [];
    this.cashReceived = 0;
  }

  connectedCallback() {
    this.render();
  }

  open(mode, total, cart) {
    this.mode = mode;
    this.total = total;
    this.cart = cart;
    this.cashReceived = 0;
    this.isOpen = true;
    this.render();
  }

  close() {
    this.isOpen = false;
    this.mode = null;
    this.render();
  }

  calculateChange() {
    if (this.mode === 'cash' && this.cashReceived >= this.total) {
      return this.cashReceived - this.total;
    }
    return 0;
  }

  handleNumberInput(num) {
    if (this.mode === 'cash') {
      this.cashReceived = parseFloat((this.cashReceived.toString() + num).replace(/^0+/, '') || '0');
      this.render();
    }
  }

  handleBackspace() {
    if (this.mode === 'cash') {
      const str = this.cashReceived.toString();
      this.cashReceived = parseFloat(str.slice(0, -1) || '0');
      this.render();
    }
  }

  handleClear() {
    if (this.mode === 'cash') {
      this.cashReceived = 0;
      this.render();
    }
  }

  confirm() {
    if (this.mode === 'cash' && this.cashReceived < this.total) {
      alert('Erhaltener Betrag muss mindestens dem Total entsprechen');
      return;
    }

    this.dispatchEvent(new CustomEvent('payment-confirmed', {
      detail: {
        method: this.mode,
        cashReceived: this.mode === 'cash' ? this.cashReceived : null
      }
    }));
  }

  render() {
    const change = this.calculateChange();
    const twintQrPath = window.appState?.settings?.twintQrPath;
    const settings = window.appState?.settings || {};
    const numpadWidth = settings.numpadButtonWidth || 42;
    const numpadHeight = settings.numpadButtonHeight || 42;

    this.innerHTML = `
      <div class="modal-overlay ${this.isOpen ? 'open' : ''}" id="payment-overlay">
        <div class="modal-content payment-modal">
          ${this.mode === 'cash' ? `
            <h2>Barzahlung</h2>
            <div class="cash-payment-container">
              <div class="payment-info-left">
                <div class="payment-row-large">
                  <span class="payment-label">Total:</span>
                  <strong class="payment-amount">CHF ${this.total.toFixed(2)}</strong>
                </div>
                <div class="payment-row-large">
                  <span class="payment-label">Erhalten:</span>
                  <strong class="payment-amount">CHF ${this.cashReceived.toFixed(2)}</strong>
                </div>
                <div class="payment-row-large highlight change-row">
                  <span class="payment-label">Rückgeld:</span>
                  <strong class="payment-amount change-amount">CHF ${change.toFixed(2)}</strong>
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
          ` : this.mode === 'twint' ? `
            <h2>Twint-Zahlung</h2>
            <div class="payment-info">
              <div class="payment-row highlight">
                <span>Zu bezahlen:</span>
                <strong>CHF ${this.total.toFixed(2)}</strong>
              </div>
            </div>
            ${twintQrPath ? `
              <div class="twint-qr-container">
                <img src="${this.escapeHtml(twintQrPath)}" alt="Twint QR Code" class="twint-qr">
              </div>
            ` : `
              <div class="twint-error">
                Kein Twint-QR-Code hinterlegt. Bitte in den Einstellungen hochladen.
              </div>
            `}
          ` : this.mode === 'helper' ? `
            <h2>Helfende</h2>
            <div class="payment-info">
              <div class="payment-row highlight">
                <span>Betrag:</span>
                <strong>CHF ${this.total.toFixed(2)}</strong>
              </div>
            </div>
            <div class="helper-note">
              Diese Zahlung wird als "Helfende" erfasst.
            </div>
          ` : ''}
          
          <div class="payment-actions">
            <button class="btn-outline cancel-btn">Abbrechen</button>
            <button class="btn-primary confirm-btn">Bestätigen</button>
          </div>
        </div>
      </div>
    `;

    // Event-Listener
    const overlay = this.querySelector('#payment-overlay');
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
        this.handleNumberInput(btn.dataset.num);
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

customElements.define('payment-dialog', PaymentDialog);

