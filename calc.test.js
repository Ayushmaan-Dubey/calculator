const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const Calculator = require('./calc.js');

function run(keys, state = Calculator.initialState()) {
  return keys.split(' ').reduce(Calculator.press, state);
}

function shows(keys, expected) {
  assert.equal(run(keys).display, expected, `keys: ${keys}`);
}

test('starts at 0', () => {
  assert.equal(Calculator.initialState().display, '0');
});

test('typed digits build a number without leading zeros', () => {
  shows('1 2 3 4 5 6 7 8 9 0', '1234567890');
  shows('0 0 7', '7');
});

test('each operator computes its result', () => {
  shows('8 + 2 =', '10');
  shows('2 - 8 =', '-6');
  shows('8 * 2 =', '16');
  shows('8 / 2 =', '4');
});

test('operations run left to right', () => {
  shows('2 + 3 * 4 =', '20');
});

test('an operator shows the running result', () => {
  shows('2 + 3 *', '5');
});

test('a second operator in a row replaces the first', () => {
  shows('6 + * 2 =', '12');
  shows('6 + 1 - * 2 =', '14');
});

test('= with no pending operation leaves the value as it is', () => {
  shows('=', '0');
  shows('4 2 =', '42');
  shows('2 + 3 = =', '5');
});

test('= straight after an operator drops that operator', () => {
  shows('2 + =', '2');
  shows('2 + = 3 =', '3');
});

test('a digit after = starts a new number', () => {
  shows('2 + 3 = 7', '7');
  shows('2 + 3 = 7 + 1 =', '8');
  shows('4 = 2', '2');
});

test('an operator after = continues from the result', () => {
  shows('2 + 3 = * 4 =', '20');
});

test('only one decimal point is kept per number', () => {
  shows('1 . 2 . 3', '1.23');
  shows('1 . 5 + 2 . 5 =', '4');
});

test('a decimal point that starts a number gets a leading zero', () => {
  shows('. 5', '0.5');
  shows('2 + . 5 =', '2.5');
  shows('2 + 3 = . 5', '0.5');
});

test('floating point noise is hidden', () => {
  shows('0 . 1 + 0 . 2 =', '0.3');
  shows('1 . 1 * 1 . 1 =', '1.21');
  shows('0 . 1 + 0 . 2 - 0 . 3 =', '0');
  shows('1 0 0 0 0 0 0 . 1 - 1 0 0 0 0 0 0 =', '0.1');
});

test('dividing then multiplying back returns the original number', () => {
  shows('1 / 3 =', '0.333333333333333');
  shows('1 / 3 * 3 =', '1');
});

test('large whole numbers keep every digit', () => {
  shows('1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 5 + 1 =', '1234567890123456');
});

test('zero never shows a minus sign', () => {
  shows('0 - 5 * 0 =', '0');
});

test('divide by zero shows Error', () => {
  shows('5 / 0 =', 'Error');
  shows('0 / 0 =', 'Error');
  shows('5 / 0 +', 'Error');
});

test('a result too large to represent shows Error', () => {
  const huge = Array(200).fill('9').join(' ');
  shows(`${huge} * ${huge} =`, 'Error');
});

test('after Error only a digit or C does anything', () => {
  const error = run('5 / 0 =');
  for (const key of ['+', '-', '*', '/', '=', '.']) {
    assert.deepEqual(Calculator.press(error, key), error, `key: ${key}`);
  }
  assert.deepEqual(Calculator.press(error, 'C'), Calculator.initialState());
  assert.equal(run('7 + 1 =', error).display, '8');
});

test('C clears the number and the pending operation', () => {
  shows('5 + 3 C', '0');
  shows('5 + 3 C 4 =', '4');
});

test('unknown keys return the state unchanged', () => {
  const state = run('5 + 3');
  for (const key of ['a', '', '12', 'c', 'Enter', '×', ' ', undefined]) {
    assert.equal(Calculator.press(state, key), state, `key: ${key}`);
  }
});

test('press does not change the old state', () => {
  for (const keys of ['5', '5 + 3', '5 + 3 =', '5 / 0 =']) {
    const state = run(keys);
    const before = structuredClone(state);
    for (const key of '0123456789.+-*/=C') Calculator.press(state, key);
    assert.deepEqual(state, before, `keys: ${keys}`);
  }
});

test('a classic script gets a global Calculator', () => {
  const source = fs.readFileSync(path.join(__dirname, 'calc.js'), 'utf8');
  const page = vm.createContext({});
  vm.runInContext(source, page);
  assert.equal(page.Calculator.press(page.Calculator.initialState(), '7').display, '7');
});
