import { finiteResult, readInputs, readNumber, readStartYear, toMonths, yearlySeries } from '../utils.js';

/**
 * Step-up SIP: a SIP whose monthly amount rises once a year, by a percentage
 * (stepUpRate) or by a fixed amount (stepUpAmount). Compounded monthly, like sip().
 *
 * @param {Object} inputs
 * @param {number} inputs.monthlyAmount    Amount invested each month in the first year.
 * @param {number} inputs.annualRate       Expected return, % a year.
 * @param {number} inputs.years            Duration in years (fractions allowed).
 * @param {number} [inputs.stepUpRate=0]   Yearly rise, % (10 for 10%).
 * @param {number} [inputs.stepUpAmount=0] Yearly rise as an amount; use one of the two.
 * @param {number} [inputs.startYear]      Optional calendar year of the start; series points get calendarYear.
 * @return {{invested: number, returns: number, total: number, finalMonthlyAmount: number,
 *          months: number, series: Array<{year: number, month: number, invested: number, total: number}>}}
 *          finalMonthlyAmount is what is invested each month in the last year.
 */
export function stepUpSip( inputs ) {
	const { monthlyAmount, annualRate, years, stepUpRate = 0, stepUpAmount = 0, startYear } = readInputs( inputs );
	const amount = readNumber( 'monthlyAmount', monthlyAmount );
	const i = readNumber( 'annualRate', annualRate ) / 100 / 12;
	const months = toMonths( years );
	const rise = readNumber( 'stepUpRate', stepUpRate ) / 100;
	const add = readNumber( 'stepUpAmount', stepUpAmount );
	const firstYear = readStartYear( startYear );
	if ( rise > 0 && add > 0 ) {
		throw new RangeError( 'Use stepUpRate or stepUpAmount, not both.' );
	}

	// The amount invested in a given month, counted from 0.
	const amountAt = ( month ) => {
		const steps = Math.floor( month / 12 );
		return amount * Math.pow( 1 + rise, steps ) + add * steps;
	};
	const invested = [ 0 ];
	const totals = [ 0 ];
	for ( let month = 0; month < months; month++ ) {
		const instalment = amountAt( month );
		invested.push( invested[ month ] + instalment );
		totals.push( ( totals[ month ] + instalment ) * ( 1 + i ) );
	}

	return finiteResult( {
		invested: invested[ months ],
		returns: totals[ months ] - invested[ months ],
		total: totals[ months ],
		finalMonthlyAmount: amountAt( months - 1 ),
		months,
		series: yearlySeries( months, ( month ) => ( {
			invested: invested[ month ],
			total: totals[ month ],
		} ), firstYear ),
	} );
}
