(function () {
  'use strict';

  var display = document.getElementById('display');
  var keys = document.getElementById('keys');
  var state = Calculator.initialState();

  function render() {
    display.textContent = state.display;
    display.style.setProperty('--length', Math.max(state.display.length, 1));
  }

  function press(key) {
    state = Calculator.press(state, key);
    render();
  }

  // Returns the Calculator key for a keyboard event, or null if it has none.
  function keyFromEvent(event) {
    if (event.ctrlKey || event.metaKey || event.altKey) return null;
    if (event.key === 'Enter') return '=';
    if (event.key === 'Escape') return 'C';
    return /^[0-9.+\-*\/=]$/.test(event.key) ? event.key : null;
  }

  keys.addEventListener('click', function (event) {
    var button = event.target.closest('button[data-key]');
    if (button) press(button.dataset.key);
  });

  document.addEventListener('keydown', function (event) {
    var key = keyFromEvent(event);
    if (key === null) return;
    // Stops Enter from also clicking the focused button, and "/" from
    // opening quick find in Firefox.
    event.preventDefault();
    press(key);
  });

  render();
})();
