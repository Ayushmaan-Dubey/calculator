# Basic calculator

A web calculator. Plain HTML, CSS and JavaScript. No dependencies, no build step.
It must work when `index.html` is opened directly from disk, so use classic
`<script>` tags, not ES modules.

Features: digits, decimal point, + - × ÷, equals, clear. Keyboard works too.

## File owners

| Task | Owner   | Files                                |
|------|---------|--------------------------------------|
| A    | engine  | `calc.js`, `calc.test.js`            |
| B    | screen  | `index.html`, `style.css`, `ui.js`   |

Do not edit files you do not own, including this one.

## Interface between the two

`index.html` loads `calc.js` first, then `ui.js`.

`calc.js` defines a global `Calculator` and also sets
`module.exports = Calculator` when `module` exists (for Node tests).
It never touches the DOM.

    Calculator.initialState()      -> state
    Calculator.press(state, key)   -> new state (does not change the old one)
    state.display                  -> string to show on screen

`key` is one of: `0`-`9`, `.`, `+`, `-`, `*`, `/`, `=`, `C`.
Unknown keys return the state unchanged.

## Behaviour

- Starts at `0`. Operations run left to right: `2 + 3 * 4 =` shows `20`.
- A second operator in a row replaces the first.
- `=` with no pending operation leaves the value as it is.
- A digit after `=` starts a new number. An operator after `=` continues from the result.
- Only one decimal point per number.
- Hide floating point noise: `0.1 + 0.2 =` shows `0.3`.
- Divide by zero shows `Error`. After `Error`, a digit or `C` starts fresh and other keys do nothing.

`ui.js` only turns clicks and key presses into `press` calls and shows
`state.display`. On screen the buttons read × and ÷ but send `*` and `/`.
Keyboard: Enter means `=`, Escape means `C`.

## Checks

`node --test` passes.
