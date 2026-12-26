import { annuityDueValue, finiteResult, readInputs, readNumber, readStartYear, toMonths, yearlySeries } from '../utils.js';

/**
 * Retirement: the savings needed on the day of retirement to pay the monthly
 * expenses until lifeExpectancy, and the monthly investment (start of month)
 * needed to reach them on top of the savings already put aside.
 *
 * Expenses grow with inflation until retirement. After it they are withdrawn
 * at the start of every month and rise once a year, while the rest earns
 * retirementRate, compounded monthly.
 *
 * @param {Object} inputs
 * @param {number} inputs.currentAge         Age today, in years.
 * @param {number} inputs.retirementAge      Age at retirement; more than currentAge.
 * @param {number} inputs.lifeExpectancy     Age the savings must last to; more than retirementAge.
 * @param {number} inputs.monthlyExpenses    Monthly expenses at today's prices.
 * @param {number} [inputs.currentSavings=0] Savings already put aside for it.
 * @param {number} inputs.inflationRate      Inflation, % a year.
 * @param {number} inputs.annualRate         Expected return before retirement, % a year.
 * @param {number} inputs.retirementRate     Expected return after retirement, % a year.
 * @param {number} [inputs.startYear]        Optional calendar year of today; series points get calendarYear.
 * @return {{expensesAtRetirement: number, corpus: number, savingsFutureValue: number,
 *          shortfall: number, monthlyInvestment: number, totalInvested: number,
 *          months: number, retirementMonths: number, retirementYear?: number (with startYear),
 *          series: Array<{year: number, month: number, age: number, balance: number}>}}
 *          corpus = savings needed at retirement; months = until retirement;
 *          retirementMonths = after it. The series covers both, with a point at retirement.
 */
export function retirement( inputs ) {
	const {
		currentAge, retirementAge, lifeExpectancy, monthlyExpenses, currentSavings = 0,
		inflationRate, annualRate, retirementRate, startYear,
	} = readInputs( inputs );
	const age = readNumber( 'currentAge', currentAge );
	const retireAt = readNumber( 'retirementAge', retirementAge );
	const lastAge = readNumber( 'lifeExpectancy', lifeExpectancy );
	if ( retireAt <= age ) {
		throw new RangeError( `retirementAge must be more than currentAge (${ age }), got ${ retireAt }.` );
	}
	if ( lastAge <= retireAt ) {
		throw new RangeError( `lifeExpectancy must be more than retirementAge (${ retireAt }), got ${ lastAge }.` );
	}
	const expenses = readNumber( 'monthlyExpenses', monthlyExpenses );
	const savings = readNumber( 'currentSavings', currentSavings );
	const inflation = readNumber( 'inflationRate', inflationRate ) / 100;
	const rate = readNumber( 'annualRate', annualRate ) / 100;
	const afterRate = readNumber( 'retirementRate', retirementRate ) / 100 / 12;
	const months = toMonths( retireAt - age );
	const retirementMonths = toMonths( lastAge - retireAt );
	const firstYear = readStartYear( startYear );

	const expensesAtRetirement = expenses * Math.pow( 1 + inflation, months / 12 );

	// Backwards from the end: what is needed at the start of a month is that
	// month's expenses plus next month's need, less a month's growth.
	const needed = new Array( retirementMonths + 1 ).fill( 0 );
	for ( let month = retirementMonths - 1; month >= 0; month-- ) {
		const spent = expensesAtRetirement * Math.pow( 1 + inflation, Math.floor( month / 12 ) );
		needed[ month ] = spent + needed[ month + 1 ] / ( 1 + afterRate );
	}
	const corpus = needed[ 0 ];

	const savingsAt = ( month ) => savings * Math.pow( 1 + rate, month / 12 );
	const savingsFutureValue = savingsAt( months );
	const shortfall = Math.max( 0, corpus - savingsFutureValue );
	const monthlyInvestment = shortfall / annuityDueValue( 1, rate / 12, months );
	// Savings beyond the corpus are never spent; they keep growing.
	const surplus = Math.max( 0, savingsFutureValue - corpus );

	const point = ( month ) => ( {
		age: age + month / 12,
		balance: month < months
			? savingsAt( month ) + annuityDueValue( monthlyInvestment, rate / 12, month )
			: needed[ month - months ] + surplus * Math.pow( 1 + afterRate, month - months ),
	} );

	return finiteResult( {
		expensesAtRetirement,
		corpus,
		savingsFutureValue,
		shortfall,
		monthlyInvestment,
		totalInvested: monthlyInvestment * months,
		months,
		retirementMonths,
		...( firstYear === undefined ? {} : { retirementYear: firstYear + Math.floor( months / 12 ) } ),
		series: [
			...yearlySeries( months, point, firstYear ),
			...yearlySeries( months + retirementMonths, point, firstYear, months ).slice( 1 ),
		],
	} );
}
