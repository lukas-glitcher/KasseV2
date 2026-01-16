class ShoppingCart extends HTMLElement {
  constructor() {
    super();
    this.cart = [];
  }

  connectedCallback() {
    this.render();
  }

  updateCart(cart) {
    this.cart = cart || [];
    this.render();
  }

  calculateTotal() {
    return this.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  }

  render() {
    const total = this.calculateTotal();

    this.innerHTML = `
      <div class="cart-header">
        <h2>Warenkorb</h2>
        <button class="storno-btn">Storno</button>
      </div>
      
      <div class="cart-items">
        ${this.cart.length === 0 ? `
          <div class="cart-empty">Warenkorb ist leer</div>
        ` : `
          ${this.cart.map(item => `
            <div class="cart-item">
              <div class="cart-item-info">
                <div class="cart-item-name">${this.escapeHtml(item.name)}</div>
                <div class="cart-item-details">
                  ${item.qty}x CHF ${item.price.toFixed(2)}
                </div>
              </div>
              <div class="cart-item-controls">
                <button class="cart-qty-btn cart-qty-minus" data-item-id="${item.id}">−</button>
                <div class="cart-item-total">
                  CHF ${(item.price * item.qty).toFixed(2)}
                </div>
                <button class="cart-qty-btn cart-qty-plus" data-item-id="${item.id}">+</button>
              </div>
            </div>
          `).join('')}
        `}
      </div>

      <div class="cart-footer">
        <div class="cart-total">
          <strong>Total: CHF ${total.toFixed(2)}</strong>
        </div>
        
        ${this.cart.length > 0 ? `
          <div class="payment-buttons">
            <button class="payment-btn" data-method="cash">Bar</button>
            <button class="payment-btn" data-method="twint">Twint</button>
            <button class="payment-btn" data-method="helper">Helfende</button>
          </div>
        ` : ''}
      </div>
    `;

    // Event-Listener
    const stornoBtn = this.querySelector('.storno-btn');
    if (stornoBtn) {
      stornoBtn.addEventListener('click', () => {
        this.cart = [];
        this.render();
        this.dispatchEvent(new CustomEvent('cart-cleared'));
      });
    }

    this.querySelectorAll('.payment-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const method = btn.dataset.method;
        this.dispatchEvent(new CustomEvent('payment-requested', {
          detail: { method }
        }));
      });
    });

    // Event-Listener für Mengen-Buttons
    this.querySelectorAll('.cart-qty-plus').forEach(btn => {
      btn.addEventListener('click', () => {
        const itemId = parseInt(btn.dataset.itemId);
        this.dispatchEvent(new CustomEvent('quantity-increased', {
          detail: { itemId }
        }));
      });
    });

    this.querySelectorAll('.cart-qty-minus').forEach(btn => {
      btn.addEventListener('click', () => {
        const itemId = parseInt(btn.dataset.itemId);
        this.dispatchEvent(new CustomEvent('quantity-decreased', {
          detail: { itemId }
        }));
      });
    });
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

customElements.define('shopping-cart', ShoppingCart);

