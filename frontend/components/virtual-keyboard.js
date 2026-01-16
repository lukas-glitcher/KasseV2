class VirtualKeyboard extends HTMLElement {
  constructor() {
    super();
    this.isVisible = false;
    this.currentInput = null;
    this.keyboardType = 'text'; // 'text' oder 'number'
    this.capsLock = false;
  }

  connectedCallback() {
    this.render();
    this.attachEventListeners();
  }

  show(inputElement) {
    if (!inputElement) return;
    
    this.currentInput = inputElement;
    // Bestimme Tastaturtyp basierend auf Input-Typ
    if (inputElement.type === 'number') {
      this.keyboardType = 'number';
    } else {
      this.keyboardType = 'text';
    }
    
    this.isVisible = true;
    this.dispatchEvent(new CustomEvent('keyboard-shown'));
    this.render();
    this.attachEventListeners();
  }

  hide() {
    this.isVisible = false;
    this.currentInput = null;
    this.dispatchEvent(new CustomEvent('keyboard-hidden'));
    this.render();
  }

  toggle(inputElement) {
    if (this.isVisible && this.currentInput === inputElement) {
      this.hide();
    } else {
      this.show(inputElement);
    }
  }

  handleKeyPress(key) {
    if (!this.currentInput) return;

    const input = this.currentInput;
    const start = input.selectionStart || 0;
    const end = input.selectionEnd || 0;
    const value = input.value;

    if (key === 'Backspace') {
      if (start === end && start > 0) {
        input.value = value.slice(0, start - 1) + value.slice(start);
        input.setSelectionRange(start - 1, start - 1);
      } else if (start !== end) {
        input.value = value.slice(0, start) + value.slice(end);
        input.setSelectionRange(start, start);
      }
    } else if (key === 'Space') {
      input.value = value.slice(0, start) + ' ' + value.slice(end);
      input.setSelectionRange(start + 1, start + 1);
    } else if (key === 'Enter') {
      input.value = value.slice(0, start) + '\n' + value.slice(end);
      input.setSelectionRange(start + 1, start + 1);
    } else {
      input.value = value.slice(0, start) + key + value.slice(end);
      input.setSelectionRange(start + 1, start + 1);
    }

    // Event auslösen, damit andere Listener reagieren können
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    
    input.focus();
  }

  attachEventListeners() {
    // Tastatur-Buttons
    this.querySelectorAll('.keyboard-key').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const key = btn.dataset.key;
        if (key) {
          this.handleKeyPress(key);
        }
      });
    });

    // Caps Lock Toggle
    const capsBtn = this.querySelector('.keyboard-caps');
    if (capsBtn) {
      capsBtn.addEventListener('click', () => {
        this.capsLock = !this.capsLock;
        this.render();
        this.attachEventListeners();
      });
    }

    // Tastatur schließen Button
    const closeBtn = this.querySelector('.keyboard-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        this.hide();
      });
    }
  }

  getTextKeys() {
    const keys = this.capsLock ? 
      ['Q', 'W', 'E', 'R', 'T', 'Z', 'U', 'I', 'O', 'P', 'Ü',
       'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'Ö', 'Ä',
       'Y', 'X', 'C', 'V', 'B', 'N', 'M'] :
      ['q', 'w', 'e', 'r', 't', 'z', 'u', 'i', 'o', 'p', 'ü',
       'a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'ö', 'ä',
       'y', 'x', 'c', 'v', 'b', 'n', 'm'];
    
    return keys;
  }

  getNumberKeys() {
    return ['7', '8', '9', '4', '5', '6', '1', '2', '3', '0', '.', ','];
  }

  render() {
    if (!this.isVisible) {
      this.innerHTML = '';
      return;
    }

    const isNumberKeyboard = this.keyboardType === 'number';
    
    this.innerHTML = `
      <div class="virtual-keyboard-container">
        <div class="keyboard-header">
          <button class="keyboard-close" aria-label="Tastatur schließen">⌨️</button>
          <span class="keyboard-title">${isNumberKeyboard ? 'Zahlen' : 'Tastatur'}</span>
        </div>
        <div class="keyboard-keys">
          ${isNumberKeyboard ? this.renderNumberKeyboard() : this.renderTextKeyboard()}
        </div>
      </div>
    `;
  }

  renderTextKeyboard() {
    const keys = this.getTextKeys();
    const rows = [
      keys.slice(0, 11),
      keys.slice(11, 22),
      keys.slice(22, 29)
    ];

    return `
      ${rows.map((row, rowIndex) => `
        <div class="keyboard-row">
          ${row.map(key => `
            <button class="keyboard-key" data-key="${key}">${key}</button>
          `).join('')}
        </div>
      `).join('')}
      <div class="keyboard-row keyboard-row-special">
        <button class="keyboard-key keyboard-key-wide keyboard-caps" data-action="caps">
          ${this.capsLock ? '⇪' : '⇧'}
        </button>
        <button class="keyboard-key" data-key="Space">Leertaste</button>
        <button class="keyboard-key" data-key="Backspace">⌫</button>
      </div>
    `;
  }

  renderNumberKeyboard() {
    const keys = this.getNumberKeys();
    
    return `
      <div class="keyboard-row">
        ${keys.slice(0, 3).map(key => `
          <button class="keyboard-key" data-key="${key}">${key}</button>
        `).join('')}
      </div>
      <div class="keyboard-row">
        ${keys.slice(3, 6).map(key => `
          <button class="keyboard-key" data-key="${key}">${key}</button>
        `).join('')}
      </div>
      <div class="keyboard-row">
        ${keys.slice(6, 9).map(key => `
          <button class="keyboard-key" data-key="${key}">${key}</button>
        `).join('')}
      </div>
      <div class="keyboard-row">
        ${keys.slice(9, 12).map(key => `
          <button class="keyboard-key" data-key="${key}">${key}</button>
        `).join('')}
      </div>
      <div class="keyboard-row keyboard-row-special">
        <button class="keyboard-key keyboard-key-wide" data-key="Backspace">⌫ Löschen</button>
      </div>
    `;
  }
}

customElements.define('virtual-keyboard', VirtualKeyboard);

