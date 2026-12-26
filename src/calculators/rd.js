import { annuityDueValue, finiteResult, growth, readInputs, readInteger, readNumber, readStartYear, toMonths, yearlySeries } from '../utils.js';

/**
 * Recurring deposit: the same amount deposited at the start of every month,
 * with interest compounded quarterly by default. The same as the formula
 * Indian banks use: R × ((1 + i)^n − 1) / (1 − (1 + i)^(−1/3)), with i the
 * quarterly rate and n the number of quarters.
 *
 * @param {Object} inputs
 * @param {number} inputs.monthlyAmount          Amount deposited each month.
 * @param {number} inputs.annualRate             Interest, % a year.
 * @param {number} inputs.years                  Term in years (fractions allowed).
 * @param {number} [inputs.compoundingPerYear=4] 1 yearly, 4 quarterly, 12 monthly.
 * @param {number} [inputs.startYear]            Optional calendar year of the start; series points get calendarYear.
 * @return {{invested: number, returns: number, total: number, months: number,
 *          series: Array<{year: number, month: number, invested: number, total: number}>}}
 */
export function rd( inputs ) {
	const { monthlyAmount, annualRate, years, compoundingPerYear = 4, startYear } = readInputs( inputs );
	const amount = readNumber( 'monthlyAmount', monthlyAmount );
	const rate = readNumber( 'annualRate', annualRate ) / 100;
	const months = toMonths( years );
	const k = readInteger( 'compoundingPerYear', compoundingPerYear, 1 );
	const firstYear = readStartYear( startYear );

	// The monthly rate that compounds to the same amount.
	const i = growth( rate / k, k / 12 );
	const total = annuityDueValue( amount, i, months );
	const invested = amount * months;

	return finiteResult( {
		invested,
		returns: total - invested,
		total,
		months,
		series: yearlySeries( months, ( month ) => ( {
			invested: amount * month,
			total: annuityDueValue( amount, i, month ),
		} ), firstYear ),
	} );
}
