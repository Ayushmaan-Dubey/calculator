// Calculator engine. No DOM access. Loaded as a classic script in the browser
// and with require() in Node.
var Calculator = (function () {
  // JavaScript numbers are reliable to 15 significant digits.
  const DIGITS = 15;

  function initialState() {
    return {
      display: '0',
      value: 0, // the number on screen, unrounded
      left: null, // left operand of the pending operation
      op: null, // pending operator
      typing: false, // true while the user is entering a number
    };
  }

  function press(state, key) {
    if (/^[0-9]$/.test(key)) return pressDigit(state, key);
    if (key === 'C') return initialState();
    if (state.display === 'Error') return state;
    if (key === '.') return pressPoint(state);
    if (key === '=') return { ...evaluate(state), left: null, op: null };
    if (/^[-+*/]$/.test(key)) return pressOperator(state, key);
    return state;
  }

  function pressDigit(state, digit) {
    if (state.display === 'Error') return type(initialState(), digit);
    const append = state.typing && state.display !== '0';
    return type(state, append ? state.display + digit : digit);
  }

  function pressPoint(state) {
    if (!state.typing) return type(state, '0.');
    if (state.display.includes('.')) return state;
    return type(state, state.display + '.');
  }

  function pressOperator(state, op) {
    const next = evaluate(state);
    if (next.display === 'Error') return next;
    return { ...next, left: next.value, op };
  }

  function type(state, text) {
    return { ...state, display: text, value: Number(text), typing: true };
  }

  // Finishes the current number and applies the pending operation, if there is
  // one and its right operand has been typed.
  function evaluate(state) {
    if (!state.typing || state.op === null) return { ...state, typing: false };
    const value = compute(state.left, state.op, state.value);
    if (!Number.isFinite(value)) return { ...initialState(), display: 'Error' };
    return { ...state, value, display: format(value), typing: false };
  }

  function compute(a, op, b) {
    if (op === '*') return a * b;
    if (op === '/') return a / b;
    return roundSum(op === '+' ? a + b : a - b, Math.max(Math.abs(a), Math.abs(b)));
  }

  // The noise in a sum is relative to its larger operand, not to the result:
  // 1000000.1 - 1000000 is only accurate to about 9 decimals.
  function roundSum(sum, largest) {
    if (largest === 0 || !Number.isFinite(sum)) return sum;
    const decimals = DIGITS - 1 - Math.floor(Math.log10(largest));
    return Number(sum.toFixed(Math.min(100, Math.max(0, decimals))));
  }

  function format(value) {
    if (Number.isInteger(value)) return String(value);
    return String(Number(value.toPrecision(DIGITS)));
  }

  return { initialState, press };
})();

if (typeof module !== 'undefined') module.exports = Calculator;
