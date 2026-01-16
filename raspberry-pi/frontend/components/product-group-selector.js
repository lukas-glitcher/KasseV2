class ProductGroupSelector extends HTMLElement {
  constructor() {
    super();
    this.groups = [];
    this.activeGroupId = null;
  }

  connectedCallback() {
    this.render();
  }

  updateGroups(groups) {
    this.groups = groups;
    this.render();
  }

  setActiveGroup(groupId) {
    this.activeGroupId = groupId;
    this.render();
  }

  render() {
    // "ALLE" Gruppe am Anfang hinzufügen
    const allGroups = [
      { id: null, name: 'ALLE' },
      ...this.groups
    ];

    // Prüfen ob eine echte Kategorie (nicht "ALLE") ausgewählt ist
    const showIcons = this.activeGroupId !== null;

    this.innerHTML = `
      <div class="group-selector-container">
        <div class="group-selector">
          ${allGroups.map(group => {
            const isActive = group.id === null 
              ? this.activeGroupId === null 
              : this.activeGroupId === group.id;
            return `
            <button 
              class="group-btn ${isActive ? 'active' : ''}"
              data-group-id="${group.id === null ? 'all' : group.id}"
            >
              ${this.escapeHtml(group.name)}
            </button>
          `;
          }).join('')}
        </div>
        ${showIcons ? `
          <div class="group-actions">
            <button class="group-action-btn group-add-btn" 
                    data-group-id="${this.activeGroupId}" 
                    title="Produkt hinzufügen">
              ➕
            </button>
          </div>
        ` : ''}
      </div>
    `;

    // Event-Listener für Buttons
    this.querySelectorAll('.group-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const groupIdStr = btn.dataset.groupId;
        const groupId = groupIdStr === 'all' ? null : parseInt(groupIdStr);
        this.activeGroupId = groupId;
        this.render();
        this.dispatchEvent(new CustomEvent('group-selected', {
          detail: { groupId }
        }));
      });
    });

    // Event-Listener für Plus-Icon (Produkt hinzufügen)
    this.querySelectorAll('.group-add-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const groupId = parseInt(btn.dataset.groupId);
        this.dispatchEvent(new CustomEvent('add-product-requested', {
          detail: { groupId }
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

customElements.define('product-group-selector', ProductGroupSelector);

