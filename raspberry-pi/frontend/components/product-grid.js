class ProductGrid extends HTMLElement {
  constructor() {
    super();
    this.products = [];
    this.settings = {
      columns: 4,
      tileWidth: 150,
      tileHeight: 150
    };
  }

  connectedCallback() {
    this.render();
  }

  updateProducts(products, settings) {
    this.products = products || [];
    if (settings) {
      this.settings = {
        columns: settings.columns || 4,
        tileWidth: settings.tileWidth || 150,
        tileHeight: settings.tileHeight || 150
      };
    }
    this.render();
  }

  render() {
    const gridStyle = `
      grid-template-columns: repeat(${this.settings.columns}, 1fr);
    `;

    this.innerHTML = `
      <div class="product-grid" style="${gridStyle}">
        ${this.products.map(product => `
          <div class="product-tile" 
               style="width: ${this.settings.tileWidth}px; height: ${this.settings.tileHeight}px;"
               data-product-id="${product.id}">
            ${product.imagePath ? `
              <img src="${this.escapeHtml(product.imagePath)}" 
                   alt="${this.escapeHtml(product.name)}" 
                   class="product-image"
                   onerror="this.style.display='none'">
            ` : `
              <div class="product-placeholder">📦</div>
            `}
            <div class="product-name">${this.escapeHtml(product.name)}</div>
            <div class="product-price">${(product.variablePrice === true || product.variablePrice === 1) ? 'Variabel' : 'CHF ' + (product.price ? product.price.toFixed(2) : '0.00')}</div>
          </div>
        `).join('')}
      </div>
    `;

    // Event-Listener für Produkt-Klicks
    this.querySelectorAll('.product-tile').forEach(tile => {
      tile.addEventListener('click', () => {
        const productId = parseInt(tile.dataset.productId);
        const product = this.products.find(p => p.id === productId);
        if (product) {
          this.dispatchEvent(new CustomEvent('product-clicked', {
            detail: { product }
          }));
        }
      });
    });
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

customElements.define('product-grid', ProductGrid);

