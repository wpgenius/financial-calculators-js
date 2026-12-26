// The v1.3 calculators: FD, RD, CAGR, step-up SIP, PPF and retirement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fd, rd, cagr, stepUpSip, ppf, retirement, sip, lumpsum, calculate } from '../src/index.js';

const near = ( actual, expected, tolerance = 0.01 ) =>
	assert.ok( Math.abs( actual - expected ) <= tolerance, `${ actual } ≈ ${ expected } (±${ tolerance })` );
const relative = ( a, b ) => Math.abs( a - b ) / Math.max( 1, Math.abs( b ) );

// Mulberry32, seeded: the same inputs on every run.
let seed = 20261226;
const random = () => {
	seed = ( seed + 0x6d2b79f5 ) | 0;
	let t = Math.imul( seed ^ ( seed >>> 15 ), 1 | seed );
	t = ( t + Math.imul( t ^ ( t >>> 7 ), 61 | t ) ) ^ t;
	return ( ( t ^ ( t >>> 14 ) ) >>> 0 ) / 4294967296;
};
const between = ( min, max ) => min + random() * ( max - min );
const rate = () => ( random() < 0.1 ? 0 : between( 0, 20 ) );
const years = () => Math.round( between( 1, 480 ) ) / 12;
const times = ( count, run ) => {
	for ( let n = 0; n < count; n++ ) {
		run();
	}
};

test( 'fd: compounds quarterly by default, paid at maturity (#45)', () => {
	// =FV(7%/4, 20, 0, -100000)
	const r = fd( { amount: 100000, annualRate: 7, years: 5 } );
	near( r.total, 141477.82 );
	near( r.returns, 41477.82 );
	assert.equal( r.payoutAmount, 0 );
	assert.deepEqual( r.series[ 0 ], { year: 0, month: 0, invested: 100000, interest: 0, total: 100000 } );
	near( fd( { amount: 100000, annualRate: 7, years: 5, compoundingPerYear: 12 } ).total, 141762.53 );
} );

test( 'fd: payouts leave the deposit as it is (#45)', () => {
	const inputs = { amount: 100000, annualRate: 7, years: 1.5 };
	const quarterly = fd( { ...inputs, payout: 'quarterly' } );
	near( quarterly.payoutAmount, 1750 );
	near( quarterly.returns, 10500 );
	// The discounted monthly rate: three payouts, reinvested, make one quarterly payout.
	const monthly = fd( { ...inputs, payout: 'monthly' } );
	near( monthly.payoutAmount, 579.96 );
	near( monthly.returns, monthly.payoutAmount * 18, 1e-6 );
	// A last part period pays what it earned: one year's payout and six months' interest.
	const yearly = fd( { ...inputs, payout: 'yearly' } );
	near( yearly.returns, 100000 * ( 1.0175 ** 4 - 1 ) + 100000 * ( 1.0175 ** 2 - 1 ), 1e-6 );
	assert.throws( () => fd( { ...inputs, payout: 'weekly' } ), /payout must be one of maturity, monthly, quarterly, yearly/ );
	assert.throws( () => fd( { ...inputs, payout: 'toString' } ), RangeError );
	assert.throws( () => fd( { ...inputs, compoundingPerYear: 2.5 } ), RangeError );
} );

test( 'rd: matches the formula Indian banks use (#46)', () => {
	for ( const [ amount, percent, quarters ] of [ [ 5000, 7, 4 ], [ 1000, 6.5, 20 ], [ 25000, 7.25, 40 ] ] ) {
		const i = percent / 400;
		const bank = amount * ( ( 1 + i ) ** quarters - 1 ) / ( 1 - ( 1 + i ) ** ( -1 / 3 ) );
		near( rd( { monthlyAmount: amount, annualRate: percent, years: quarters / 4 } ).total, bank, 1e-4 );
	}
	near( rd( { monthlyAmount: 5000, annualRate: 7, years: 1 } ).total, 62310.66 );
	assert.equal( rd( { monthlyAmount: 1000, annualRate: 0, years: 2 } ).total, 24000 );
	// Monthly compounding is a SIP.
	near( rd( { monthlyAmount: 1000, annualRate: 8, years: 3, compoundingPerYear: 12 } ).total, sip( { monthlyAmount: 1000, annualRate: 8, years: 3 } ).total, 1e-6 );
} );

test( 'cagr: growth, loss, total loss and part years (#47)', () => {
	// =RRI(5, 100000, 200000)
	const r = cagr( { startValue: 100000, endValue: 200000, years: 5 } );
	near( r.cagr, 14.869835, 1e-6 );
	assert.equal( r.gain, 100000 );
	assert.equal( r.totalReturn, 100 );
	assert.equal( r.series.at( -1 ).value, 200000 );
	near( cagr( { startValue: 100, endValue: 50, years: 2 } ).cagr, -29.289322, 1e-6 );
	near( cagr( { startValue: 100, endValue: 110, years: 0.5 } ).cagr, 21, 1e-9 );
	assert.equal( cagr( { startValue: 5, endValue: 0, years: 2 } ).cagr, -100 );
	assert.equal( cagr( { startValue: 5, endValue: 5, years: 2 } ).cagr, 0 );
	assert.throws( () => cagr( { startValue: 0, endValue: 5, years: 2 } ), /startValue must be more than 0/ );
} );

test( 'cagr: reverses lumpsum', () => {
	times( 200, () => {
		const inputs = { amount: between( 1, 1e8 ), annualRate: rate(), years: years() };
		near( cagr( { startValue: inputs.amount, endValue: lumpsum( inputs ).total, years: inputs.years } ).cagr, inputs.annualRate, 1e-9 );
	} );
} );

test( 'stepUpSip: rises once a year, by a rate or an amount (#48)', () => {
	const flat = { monthlyAmount: 10000, annualRate: 12, years: 10 };
	near( stepUpSip( flat ).total, sip( flat ).total, 1e-6 );
	const r = stepUpSip( { ...flat, years: 2.5, stepUpRate: 10 } );
	near( r.invested, 12 * 10000 + 12 * 11000 + 6 * 12100, 1e-6 );
	near( r.finalMonthlyAmount, 12100, 1e-9 );
	const fixed = stepUpSip( { ...flat, years: 3, stepUpAmount: 1000 } );
	assert.equal( fixed.invested, 12 * ( 10000 + 11000 + 12000 ) );
	assert.equal( fixed.finalMonthlyAmount, 12000 );
	assert.throws( () => stepUpSip( { ...flat, stepUpRate: 10, stepUpAmount: 500 } ), /not both/ );
} );

test( 'stepUpSip: equals one SIP per year, each growing until the end', () => {
	times( 100, () => {
		const monthlyAmount = between( 100, 1e5 );
		const annualRate = rate();
		const stepUpRate = between( 0, 25 );
		const n = Math.ceil( between( 0, 30 ) );
		let expected = 0;
		for ( let y = 0; y < n; y++ ) {
			const year = sip( { monthlyAmount: monthlyAmount * ( 1 + stepUpRate / 100 ) ** y, annualRate, years: 1 } );
			expected += year.total * ( 1 + annualRate / 1200 ) ** ( 12 * ( n - y - 1 ) );
		}
		assert.ok( relative( stepUpSip( { monthlyAmount, annualRate, years: n, stepUpRate } ).total, expected ) < 1e-9 );
	} );
} );

test( 'ppf: the published maturity value, extensions and limits (#49)', () => {
	// =FV(7.1%, 15, -150000, 0, 1)
	const r = ppf( { yearlyAmount: 150000, annualRate: 7.1 } );
	near( r.total, 4068209.22 );
	assert.equal( r.invested, 2250000 );
	assert.equal( r.months, 180 );
	assert.equal( r.schedule.length, 15 );
	near( r.schedule[ 0 ].interest, 10650, 1e-6 );
	assert.equal( r.schedule.at( -1 ).balance, r.total );
	assert.equal( r.series.length, 16 );
	near( ppf( { yearlyAmount: 150000, annualRate: 7.1, years: 20 } ).total, 6658288.17 );
	for ( const term of [ 10, 16, 15.5, 1005 ] ) {
		assert.throws( () => ppf( { yearlyAmount: 1, annualRate: 7.1, years: term } ), RangeError );
	}
	assert.equal( ppf( { yearlyAmount: 150000, annualRate: 7.1, maxYearlyAmount: 150000 } ).invested, 2250000 );
	assert.throws( () => ppf( { yearlyAmount: 150001, annualRate: 7.1, maxYearlyAmount: 150000 } ), /yearlyAmount must be at most 150000/ );
} );

const plan = {
	currentAge: 30, retirementAge: 60, lifeExpectancy: 85, monthlyExpenses: 50000, currentSavings: 500000,
	inflationRate: 6, annualRate: 12, retirementRate: 7, startYear: 2026,
};

test( 'retirement: the corpus, the monthly investment and the series (#50)', () => {
	const r = retirement( plan );
	near( r.expensesAtRetirement, 50000 * 1.06 ** 30, 1e-6 );
	assert.equal( r.months, 360 );
	assert.equal( r.retirementMonths, 300 );
	assert.equal( r.retirementYear, 2056 );
	assert.equal( r.series.length, 56 );
	assert.deepEqual( r.series[ 0 ], { year: 0, month: 0, calendarYear: 2026, age: 30, balance: 500000 } );
	assert.equal( r.series[ 30 ].age, 60 );
	near( r.series[ 30 ].balance, r.corpus, 1e-6 );
	assert.equal( r.series.at( -1 ).age, 85 );
	assert.equal( r.series.at( -1 ).balance, 0 );
	assert.equal( 'retirementYear' in retirement( { ...plan, startYear: undefined } ), false );
} );

test( 'retirement: no inflation and no returns is plain division', () => {
	const r = retirement( { currentAge: 50, retirementAge: 60, lifeExpectancy: 70, monthlyExpenses: 1000, inflationRate: 0, annualRate: 0, retirementRate: 0 } );
	assert.equal( r.corpus, 120000 );
	assert.equal( r.monthlyInvestment, 1000 );
} );

test( 'retirement: expenses rise once a year, not every month', () => {
	const r = retirement( { ...plan, lifeExpectancy: 62, retirementRate: 0 } );
	near( r.corpus, 12 * r.expensesAtRetirement * ( 1 + 1.06 ), 1e-4 );
} );

test( 'retirement: savings that already cover it need nothing more, and the rest keeps growing', () => {
	const r = retirement( { ...plan, currentSavings: 1e8 } );
	assert.equal( r.monthlyInvestment, 0 );
	near( r.series[ 30 ].balance, r.savingsFutureValue, 1e-3 );
	assert.ok( r.series.at( -1 ).balance > 0 );
} );

test( 'retirement: a part year still gives a point at retirement', () => {
	const r = retirement( { ...plan, currentAge: 58.5, lifeExpectancy: 62 } );
	assert.deepEqual( r.series.map( ( p ) => p.month ), [ 0, 12, 18, 30, 42 ] );
	assert.deepEqual( r.series.map( ( p ) => p.age ), [ 58.5, 59.5, 60, 61, 62 ] );
} );

test( 'retirement: ages out of order throw', () => {
	assert.throws( () => retirement( { ...plan, currentAge: 60 } ), /retirementAge must be more than currentAge/ );
	assert.throws( () => retirement( { ...plan, lifeExpectancy: 60 } ), /lifeExpectancy must be more than retirementAge/ );
	assert.throws( () => retirement( { ...plan, retirementRate: undefined } ), /retirementRate must be a finite number/ );
} );

test( 'retirement: living the plan month by month ends at zero', () => {
	times( 200, () => {
		const currentAge = Math.round( between( 18, 60 ) );
		const retirementAge = currentAge + Math.ceil( between( 0, 30 ) );
		const inputs = {
			currentAge, retirementAge, lifeExpectancy: retirementAge + Math.ceil( between( 0, 35 ) ),
			monthlyExpenses: between( 100, 1e6 ), inflationRate: between( 0, 12 ), annualRate: rate(), retirementRate: between( 0, 12 ),
		};
		const r = retirement( inputs );
		let balance = 0;
		for ( let m = 0; m < r.months; m++ ) {
			balance = ( balance + r.monthlyInvestment ) * ( 1 + inputs.annualRate / 1200 );
		}
		assert.ok( relative( balance, r.corpus ) < 1e-9, JSON.stringify( inputs ) );
		let spending = r.expensesAtRetirement;
		for ( let m = 0; m < r.retirementMonths; m++ ) {
			spending *= m && m % 12 === 0 ? 1 + inputs.inflationRate / 100 : 1;
			balance = ( balance - spending ) * ( 1 + inputs.retirementRate / 1200 );
		}
		assert.ok( Math.abs( balance ) < r.corpus * 1e-6, JSON.stringify( inputs ) );
	} );
} );

test( 'fd, rd, stepUpSip and ppf: invested + returns = total, and the series ends at the total', () => {
	times( 200, () => {
		const annualRate = rate();
		const amount = between( 0, 1e6 );
		const payout = [ 'maturity', 'monthly', 'quarterly', 'yearly' ][ Math.floor( random() * 4 ) ];
		for ( const r of [
			fd( { amount, annualRate, years: years(), payout } ),
			rd( { monthlyAmount: amount, annualRate, years: years() } ),
			stepUpSip( { monthlyAmount: amount, annualRate, years: years(), stepUpRate: rate() } ),
			ppf( { yearlyAmount: amount, annualRate, years: 15 + 5 * Math.floor( random() * 6 ) } ),
		] ) {
			assert.ok( relative( r.invested + r.returns, r.total ) < 1e-12 );
			assert.ok( relative( r.series.at( -1 ).total, r.total ) < 1e-12 );
			assert.ok( relative( r.series.at( -1 ).invested, r.invested ) < 1e-12 );
			assert.ok( r.returns >= -1e-6 );
		}
	} );
} );

test( 'the new calculators run by name, take startYear and refuse results too large', () => {
	assert.equal( calculate( 'stepUpSip', { monthlyAmount: 1, annualRate: 0, years: 1 } ).total, 12 );
	assert.equal( calculate( 'fd', { amount: 1, annualRate: 1, years: 1, startYear: 2026 } ).series[ 1 ].calendarYear, 2027 );
	assert.throws( () => stepUpSip( { monthlyAmount: 1, annualRate: 12, years: 1000, stepUpRate: 200 } ), /too large/ );
	assert.throws( () => retirement( { ...plan, lifeExpectancy: 1000, inflationRate: 500 } ), /too large/ );
} );
