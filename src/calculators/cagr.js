import { finiteResult, readInputs, readNumber, readStartYear, toMonths, yearlySeries } from '../utils.js';

/**
 * CAGR (compound annual growth rate): the steady yearly rate that turns the
 * start value into the end value. Negative for a loss; −100 when nothing is left.
 *
 * @param {Object} inputs
 * @param {number} inputs.startValue  Value at the start; more than 0.
 * @param {number} inputs.endValue    Value at the end.
 * @param {number} inputs.years       Duration in years (fractions allowed).
 * @param {number} [inputs.startYear] Optional calendar year of the start; series points get calendarYear.
 * @return {{cagr: number, startValue: number, endValue: number, gain: number,
 *          totalReturn: number, months: number,
 *          series: Array<{year: number, month: number, value: number}>}}
 *          cagr and totalReturn are percentages (12 for 12%); the series is the
 *          value growing at the steady rate, not the real path.
 */
export function cagr( inputs ) {
	const { startValue, endValue, years, startYear } = readInputs( inputs );
	const start = readNumber( 'startValue', startValue );
	const end = readNumber( 'endValue', endValue );
	const months = toMonths( years );
	const firstYear = readStartYear( startYear );
	if ( start === 0 ) {
		throw new RangeError( 'startValue must be more than 0: growth from nothing has no rate.' );
	}

	const ratio = end / start;
	return finiteResult( {
		cagr: Math.expm1( Math.log( ratio ) * 12 / months ) * 100,
		startValue: start,
		endValue: end,
		gain: end - start,
		totalReturn: ( ( end - start ) / start ) * 100,
		months,
		series: yearlySeries( months, ( month ) => ( {
			value: month === months ? end : start * Math.pow( ratio, month / months ),
		} ), firstYear ),
	} );
}
