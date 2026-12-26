import { finiteResult, growth, readInputs, readInteger, readNumber, readStartYear, toMonths, yearlySeries } from '../utils.js';

// Months between interest payouts; 0 keeps the interest in the deposit.
const PAYOUTS = { maturity: 0, monthly: 1, quarterly: 3, yearly: 12 };

/**
 * Fixed deposit: one amount for a fixed term. The interest is compounded and
 * paid at maturity, or paid out regularly while the deposit stays the same.
 *
 * A payout is the interest the deposit earns in that period at the same
 * effective rate, so a monthly payout is slightly less than a third of a
 * quarterly one (banks call it the discounted rate).
 *
 * @param {Object} inputs
 * @param {number} inputs.amount                 Amount deposited.
 * @param {number} inputs.annualRate             Interest, % a year.
 * @param {number} inputs.years                  Term in years (fractions allowed).
 * @param {number} [inputs.compoundingPerYear=4] 1 yearly, 4 quarterly, 12 monthly.
 * @param {string} [inputs.payout='maturity']    'maturity', 'monthly', 'quarterly' or 'yearly'.
 * @param {number} [inputs.startYear]            Optional calendar year of the start; series points get calendarYear.
 * @return {{invested: number, returns: number, total: number, payoutAmount: number,
 *          months: number, series: Array<{year: number, month: number, invested: number,
 *          interest: number, total: number}>}}
 *          returns = all the interest, paid out or not; total = invested + returns.
 *          payoutAmount is one full period's payout, 0 when paid at maturity.
 */
export function fd( inputs ) {
	const { amount, annualRate, years, compoundingPerYear = 4, payout = 'maturity', startYear } = readInputs( inputs );
	const invested = readNumber( 'amount', amount );
	const rate = readNumber( 'annualRate', annualRate ) / 100;
	const months = toMonths( years );
	const k = readInteger( 'compoundingPerYear', compoundingPerYear, 1 );
	const firstYear = readStartYear( startYear );
	if ( ! Object.prototype.hasOwnProperty.call( PAYOUTS, payout ) ) {
		throw new RangeError( `payout must be one of ${ Object.keys( PAYOUTS ).join( ', ' ) }, got "${ String( payout ) }".` );
	}
	const period = PAYOUTS[ payout ];

	const earned = ( month ) => invested * growth( rate / k, ( k * month ) / 12 );
	const payoutAmount = period ? earned( period ) : 0;
	// With payouts: every full period's payout, plus what the current one earned so far.
	const interestAt = ( month ) => ( period
		? Math.floor( month / period ) * payoutAmount + earned( month % period )
		: earned( month ) );
	const returns = interestAt( months );

	return finiteResult( {
		invested,
		returns,
		total: invested + returns,
		payoutAmount,
		months,
		series: yearlySeries( months, ( month ) => {
			const interest = interestAt( month );
			return { invested, interest, total: invested + interest };
		}, firstYear ),
	} );
}
