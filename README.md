# financial-calculators

[![npm](https://img.shields.io/npm/v/@wpgenius/financial-calculators)](https://www.npmjs.com/package/@wpgenius/financial-calculators)
[![Latest release](https://img.shields.io/github/v/release/wpgenius/financial-calculators-js)](https://github.com/wpgenius/financial-calculators-js/releases/latest)
[![CI](https://github.com/wpgenius/financial-calculators-js/actions/workflows/ci.yml/badge.svg)](https://github.com/wpgenius/financial-calculators-js/actions/workflows/ci.yml)
[![Licence: MIT](https://img.shields.io/github/license/wpgenius/financial-calculators-js)](LICENSE)
[![npm downloads](https://img.shields.io/npm/dm/@wpgenius/financial-calculators)](https://www.npmjs.com/package/@wpgenius/financial-calculators)
[![jsDelivr hits](https://img.shields.io/jsdelivr/npm/hm/@wpgenius/financial-calculators)](https://www.jsdelivr.com/package/npm/@wpgenius/financial-calculators)
[![Bundle size](https://img.shields.io/bundlephobia/minzip/@wpgenius/financial-calculators)](https://bundlephobia.com/package/@wpgenius/financial-calculators)
[![Zero dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)](package.json)

Financial calculators in plain JavaScript, with **no dependencies**: SIP,
step-up SIP, lump sum, SWP, goal, loan EMI, FD, RD, PPF, CAGR and retirement
formulas with yearly series ready for charts, Indian and international number
formatting, and amounts in words.

**[Live demos](https://wpgenius.github.io/financial-calculators-js/)** · **[Documentation](https://wpgenius.github.io/financial-calculators-js/docs.html)** · **[Releases](https://github.com/wpgenius/financial-calculators-js/releases)**

## Features

- **Eleven calculators:** SIP, step-up SIP, lump sum, SWP, time-based goal, loan EMI with a yearly schedule, fixed deposit (FD), recurring deposit (RD), PPF, CAGR and retirement.
- **Chart-ready:** every result has a `series` with one point per year.
- **Honest edge cases:** SWP stops at zero and reports the month the money runs out; a goal already covered by savings needs 0 a month; 0% rates work.
- **Indian and international formatting:** 12,34,567 or 1,234,567; 15L and 2.5Cr or 1.5M for chart axes; any currency symbol, before or after.
- **Amounts in words** in lakh/crore or million/billion, with no size limit.
- **Small and typed:** about 6 KB minified and gzipped, TypeScript types included, unit-tested against reference values. Works in browsers and Node.js 20+.

## Install

From npm:

```bash
npm install @wpgenius/financial-calculators
```

```js
import { sip, formatCurrency, amountInWords } from '@wpgenius/financial-calculators';
// or, in CommonJS:
const { sip, formatCurrency, amountInWords } = require( '@wpgenius/financial-calculators' );
```

TypeScript types are included for both.

Or from the jsDelivr CDN, which defines the global `FinancialCalculators`:

```html
<script src="https://cdn.jsdelivr.net/npm/@wpgenius/financial-calculators@1/dist/financial-calculators.min.js"></script>
```

`@1` follows the latest 1.x release; pin an exact version (such as `@1.0.0`) in
production. Or download `financial-calculators.min.js`, the readable
`financial-calculators.js` or the ES module `financial-calculators.esm.js` from
the [latest release](https://github.com/wpgenius/financial-calculators-js/releases/latest).

### Supported environments

- **Browsers:** any browser with ES2020 and `BigInt`: Chrome and Edge 80+,
  Firefox 74+, Safari 14+. No polyfills needed.
- **Node.js:** 20 and later, with `import` or `require`.
- **Bundlers:** webpack, Vite, Rollup and esbuild pick the ES module; the
  package has no side effects, so unused functions are tree-shaken.
- **No dependencies**, and no `Intl` locale data required: when the runtime
  lacks `en-IN`, the grouping is done by hand with the same result.

## Quick start

```html
<script src="https://cdn.jsdelivr.net/npm/@wpgenius/financial-calculators@1/dist/financial-calculators.min.js"></script>
<script>
  const { sip, emi, formatCurrency, formatCompact, amountInWords } = FinancialCalculators;

  const plan = sip( { monthlyAmount: 25000, annualRate: 12, years: 10 } );
  formatCurrency( plan.total );   // "₹58,08,477"
  amountInWords( plan.total );    // "Fifty Eight Lakh Eight Thousand Four Hundred and Seventy Seven"
  plan.series.map( ( p ) => formatCompact( p.total ) ); // [ "0", "3.2L", … "58.1L" ] for a chart

  const loan = emi( { principal: 3000000, annualRate: 8.5, years: 20 } );
  formatCurrency( loan.emi );     // "₹26,035"
  loan.schedule[ 0 ];             // { year: 1, principalPaid, interestPaid, balance }
</script>
```

## API

| Function | Returns |
|---|---|
| `sip( { monthlyAmount, annualRate, years } )` | `{ invested, returns, total, months, series }` |
| `lumpsum( { amount, annualRate, years, compoundingPerYear } )` | `{ invested, returns, total, months, series }` |
| `swp( { investment, monthlyWithdrawal, annualRate, years } )` | `{ investment, totalWithdrawn, finalBalance, returns, depletedMonth, months, series }` |
| `goal( { presentCost, currentSavings, inflationRate, annualRate, years } )` | `{ futureCost, savingsFutureValue, shortfall, monthlyInvestment, totalInvested, months, series, … }` |
| `emi( { principal, annualRate, years } )` | `{ emi, principal, totalInterest, totalPayment, months, schedule, series }` |
| `fd( { amount, annualRate, years, compoundingPerYear, payout } )` | `{ invested, returns, total, payoutAmount, months, series }` |
| `rd( { monthlyAmount, annualRate, years, compoundingPerYear } )` | `{ invested, returns, total, months, series }` |
| `cagr( { startValue, endValue, years } )` | `{ cagr, startValue, endValue, gain, totalReturn, months, series }` |
| `stepUpSip( { monthlyAmount, annualRate, years, stepUpRate } )` | `{ invested, returns, total, finalMonthlyAmount, months, series }` |
| `ppf( { yearlyAmount, annualRate, years, maxYearlyAmount } )` | `{ invested, returns, total, months, schedule, series }` |
| `retirement( { currentAge, retirementAge, lifeExpectancy, monthlyExpenses, … } )` | `{ corpus, monthlyInvestment, expensesAtRetirement, shortfall, months, retirementMonths, series, … }` |
| `calculate( type, inputs )`, `types()`, `register( type, fn )` | Run a calculator by name, list them, add one |
| `formatNumber( value, { system, decimals } )` | `"58,08,477"` or `"5,808,477"` |
| `formatCurrency( value, { symbol, position, system, decimals } )` | `"₹58,08,477"`, `"1,500 €"` |
| `formatCompact( value, { system, decimals } )` | `"15L"`, `"2.5Cr"`, `"1.5M"` |
| `amountInWords( value, { system, words } )` | `"Fifty Eight Lakh …"`, or in your own words |
| `groupDigits( digits, system )`, `VERSION` | Hand-made grouping; the library version |

The details follow; the [documentation](https://wpgenius.github.io/financial-calculators-js/docs.html) has the same with more examples.

### Calculators

Every calculator takes one object of inputs and returns plain numbers
(unrounded: round when you display them). Rates are % a year (`12` for 12%).
`years` may have fractions; it is rounded to whole months, from one month up
to 1,000 years. Inputs may be numbers or decimal strings (`"12.5"`, `"1e5"`;
not `"0x10"` or `"25,000"`); a missing,
non-numeric or negative input throws a `TypeError` or `RangeError`, and so
does a result too large to be a finite number (instead of returning
`Infinity` or `NaN`).

Each result has `months` and a `series`: one point at month 0, 12, 24... and a
last point at the final month, each with `year` and `month` plus the values
listed below.

Every calculator also takes an optional `startYear` (such as `2026`): each
series point then gets `calendarYear`, the whole calendar year it falls in
(`startYear` plus whole years, so 2.5 years from 2026 is 2028), handy for chart
labels, and `goal()` also returns `targetYear` the same way.

#### `sip( { monthlyAmount, annualRate, years } )`

Same amount invested at the start of every month, compounded monthly.

Returns `{ invested, returns, total, months, series }`, series points
`{ year, month, invested, total }`.

```js
sip( { monthlyAmount: 25000, annualRate: 12, years: 10 } ).total; // 5808477.3…
```

#### `lumpsum( { amount, annualRate, years, compoundingPerYear = 1 } )`

One-time investment. `compoundingPerYear` is a whole number: 1 yearly, 4
quarterly, 12 monthly.

Returns `{ invested, returns, total, months, series }`, series points
`{ year, month, invested, total }`.

#### `swp( { investment, monthlyWithdrawal, annualRate, years } )`

Fixed withdrawal at the start of every month; the rest grows monthly. The
balance never goes below zero.

Returns `{ investment, totalWithdrawn, finalBalance, returns, depletedMonth,
months, series }`. `returns` = finalBalance + totalWithdrawn − investment.
`depletedMonth` is the month (1-based) the money ran out, or `null`. Series
points `{ year, month, balance, withdrawn }` (withdrawn is cumulative).

#### `goal( { presentCost, currentSavings = 0, inflationRate, annualRate, years } )`

What a goal costs after inflation, and the monthly investment needed on top of
the savings already put aside (which keep growing). When the savings cover the
goal, the monthly investment is 0.

Returns `{ presentCost, futureCost, savingsFutureValue, shortfall,
monthlyInvestment, totalInvested, months, series }`, series points
`{ year, month, goalCost, savings, investments, total }`.

#### `emi( { principal, annualRate, years } )`

Loan instalment, interest reducing monthly.

Returns `{ emi, principal, totalInterest, totalPayment, months, schedule,
series }`. `schedule` has one row per loan year (the last may be shorter):
`{ year, principalPaid, interestPaid, balance }`. Series points
`{ year, month, balance, principalPaid, interestPaid }` (cumulative).

#### `fd( { amount, annualRate, years, compoundingPerYear = 4, payout = 'maturity' } )`

Fixed deposit. `payout` is `'maturity'`, or `'monthly'`, `'quarterly'` or
`'yearly'` to pay the interest out while the deposit stays the same. A payout is
what the deposit earns in that period at the same effective rate, so a monthly
payout is slightly less than a third of a quarterly one, as at a bank.

Returns `{ invested, returns, total, payoutAmount, months, series }`: `returns`
is all the interest, paid out or not, and `payoutAmount` is one full period's
payout (0 at maturity). Series points `{ year, month, invested, interest, total }`.

```js
fd( { amount: 100000, annualRate: 7, years: 5 } ).total;                             // 141477.81…
fd( { amount: 100000, annualRate: 7, years: 5, payout: 'quarterly' } ).payoutAmount; // 1750
```

#### `rd( { monthlyAmount, annualRate, years, compoundingPerYear = 4 } )`

Recurring deposit at the start of every month, compounded quarterly by default:
the same result as the formula Indian banks use. Returns and series as `sip()`.

#### `cagr( { startValue, endValue, years } )`

Compound annual growth rate, negative for a loss. `startValue` must be more
than 0.

Returns `{ cagr, startValue, endValue, gain, totalReturn, months, series }`;
`cagr` and `totalReturn` are percentages (`12` for 12%). Series points
`{ year, month, value }` grow at the steady rate.

#### `stepUpSip( { monthlyAmount, annualRate, years, stepUpRate = 0, stepUpAmount = 0 } )`

A SIP whose monthly amount rises once a year, by `stepUpRate` % or by a fixed
`stepUpAmount` (one of the two). Returns the same as `sip()`, plus
`finalMonthlyAmount`: the monthly amount in the last year.

#### `ppf( { yearlyAmount, annualRate, years = 15, maxYearlyAmount } )`

Public Provident Fund: one deposit at the start of every year, interest
credited yearly. `years` is 15, or 15 plus extensions of 5 (20, 25…). The rate
and the optional limit `maxYearlyAmount` (a larger deposit throws) are inputs,
because the government changes them.

Returns `{ invested, returns, total, months, schedule, series }`; `schedule` has
one row per year: `{ year, deposit, interest, balance }`.

#### `retirement( { currentAge, retirementAge, lifeExpectancy, monthlyExpenses, currentSavings = 0, inflationRate, annualRate, retirementRate } )`

The savings needed at retirement to pay the monthly expenses (at today's prices)
until `lifeExpectancy`, and the monthly investment to get there. Expenses rise
once a year after retirement; the savings earn `annualRate` before it and
`retirementRate` after it.

Returns `{ expensesAtRetirement, corpus, savingsFutureValue, shortfall,
monthlyInvestment, totalInvested, months, retirementMonths, series }`: `corpus`
is the savings needed, `months` runs until retirement and `retirementMonths`
after it. With `startYear` it also returns `retirementYear`. Series points
`{ year, month, age, balance }` cover both, with a point at retirement.

#### By name

```js
types();                          // [ 'sip', 'lumpsum', 'swp', 'goal', 'emi', 'fd', … ]
calculate( 'emi', { principal: 100000, annualRate: 7, years: 1 } ).emi; // 8652.67…
register( 'myCalc', ( inputs ) => ( { … } ) ); // add or replace a calculator
```

### Formatting

`system` is `'indian'` (default) or `'international'`.

| Function | Example |
|---|---|
| `formatNumber( value, { system, decimals = 0 } )` | `formatNumber( 5808477 )` → `"58,08,477"` |
| `formatCurrency( value, { symbol = '₹', position = 'before', system, decimals = 0 } )` | `formatCurrency( -1500 )` → `"-₹1,500"`; `position: 'after'` → `"1,500 €"` |
| `formatCompact( value, { system, decimals = 1 } )` | `formatCompact( 1500000 )` → `"15L"`; international → `"1.5M"` |
| `amountInWords( value, { system, words } )` | `amountInWords( 1e12 )` → `"One Lakh Crore"` |
| `groupDigits( digits, system )` | `groupDigits( '1234567' )` → `"12,34,567"` |

`formatNumber` uses `Intl.NumberFormat` when the runtime has the `en-IN`
locale, and the same grouping and rounding (halves away from zero) by hand
otherwise. `formatCompact` shows only the decimals it needs (`"1.5L"`, not
`"1.50L"`). `amountInWords` rounds to a
whole number and also takes a `BigInt` or a string of digits for amounts
beyond 2^53. Pass `words` to translate it: any of `ones` (20 strings), `tens` (10),
`belowHundred` (100 strings for 0–99, used instead of `ones` and `tens`, for
languages such as Hindi whose numbers up to 99 aren't "tens + ones"), `hundred`, `and` (`''` to leave it out), `zero`, `minus`, `indian`
(`{ thousand, lakh, crore }`) and `international` (12 strings); missing keys
stay English.

```js
const hindi = {
  belowHundred: [ '', 'एक', 'दो', /* … */ 'इक्कीस', /* … */ 'निन्यानवे' ], // 100 words
  hundred: 'सौ', and: '', indian: { thousand: 'हज़ार', lakh: 'लाख', crore: 'करोड़' },
};
amountInWords( 2150000, { words: hindi } ); // "इक्कीस लाख पचास हज़ार"
```

`VERSION` is the library version.

## Contributing

Bug reports, ideas and pull requests are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md) and the [code of conduct](CODE_OF_CONDUCT.md). Report security problems privately as described in [SECURITY.md](SECURITY.md); questions go to [Discussions](https://github.com/wpgenius/financial-calculators-js/discussions).

Needs Node 20 or later.

```bash
npm ci
```

| Command | What it does |
|---|---|
| `npm test` | Unit tests (`node --test`), including reference values from the original calculators |
| `npm run lint` | ESLint |
| `npm run build` | Builds the three files into `dist/` |
| `npm run test:dist` | Checks the build files and the browser global |
| `npm run test:types` | Checks the TypeScript types (`types/`) against `test/types.ts` |
| `npm run size` | Checks the minified file against its size budget |
| `npm run site` | Assembles the website (`site/` + `dist/`) into `_site/` |
| `npm run test:e2e` | Browser tests with Playwright (run `npx playwright install chromium` once, and `build` + `site` first) |

Add a calculator: one file in `src/calculators/`, one line in
`src/calculators/index.js`, tests in `test/`, types in `types/`, and docs.

## How changes ship

```
issue  →  branch  →  pull request (Closes #N)  →  squash merge to main  →  automatic release
```

- `main` is protected: changes go through pull requests, merged with squash.
- Every PR closes an issue (the *Linked issue* check), and CI must pass.
- A merge that changes `src/` makes a release: the version in `package.json`
  goes up (a patch, or minor/major with the `release:minor` / `release:major`
  label), `dist/` is rebuilt and `CHANGELOG.md` gets a section listing the
  issues closed. A "Release vX.Y.Z" commit and its tag are pushed to `main`,
  the GitHub release gets the three build files, and the package is published
  to npm as [`@wpgenius/financial-calculators`](https://www.npmjs.com/package/@wpgenius/financial-calculators)
  with trusted publishing. Docs, tests, CI and config changes make no release.
- Pull requests never edit `dist/` or `CHANGELOG.md`; the release writes them.

## License

MIT. See [LICENSE](LICENSE).
