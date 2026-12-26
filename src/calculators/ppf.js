import { finiteResult, readInputs, readInteger, readNumber, readStartYear, yearlySeries, MAX_YEARS } from '../utils.js';

const TERM = 15;
const EXTENSION = 5;

/**
 * PPF (Public Provident Fund): one deposit at the start of every year, with
 * interest credited yearly, for 15 years plus extensions of 5 years with
 * deposits. The rate and the deposit limit are inputs, because the
 * government changes them.
 *
 * @param {Object} inputs
 * @param {number} inputs.yearlyAmount      Amount deposited each year.
 * @param {number} inputs.annualRate        Interest, % a year.
 * @param {number} [inputs.years=15]        15, 20, 25…
 * @param {number} [inputs.maxYearlyAmount] Optional deposit limit; a larger yearlyAmount throws.
 * @param {number} [inputs.startYear]       Optional calendar year of the start; series points get calendarYear.
 * @return {{invested: number, returns: number, total: number, months: number,
 *          schedule: Array<{year: number, deposit: number, interest: number, balance: number}>,
 *          series: Array<{year: number, month: number, invested: number, total: number}>}}
 */
export function ppf( inputs ) {
	const { yearlyAmount, annualRate, years = TERM, maxYearlyAmount, startYear } = readInputs( inputs );
	const deposit = readNumber( 'yearlyAmount', yearlyAmount );
	const rate = readNumber( 'annualRate', annualRate ) / 100;
	const term = readInteger( 'years', years, TERM );
	const firstYear = readStartYear( startYear );
	if ( term > MAX_YEARS || ( term - TERM ) % EXTENSION !== 0 ) {
		throw new RangeError( `years must be ${ TERM } plus extensions of ${ EXTENSION } (15, 20, 25…), at most ${ MAX_YEARS }, got ${ term }.` );
	}
	if ( maxYearlyAmount !== undefined && deposit > readNumber( 'maxYearlyAmount', maxYearlyAmount ) ) {
		throw new RangeError( `yearlyAmount must be at most ${ maxYearlyAmount }, got ${ deposit }.` );
	}

	const balances = [ 0 ];
	const schedule = [];
	for ( let year = 1; year <= term; year++ ) {
		const interest = ( balances[ year - 1 ] + deposit ) * rate;
		const balance = balances[ year - 1 ] + deposit + interest;
		balances.push( balance );
		schedule.push( { year, deposit, interest, balance } );
	}

	const invested = deposit * term;
	const total = balances[ term ];
	return finiteResult( {
		invested,
		returns: total - invested,
		total,
		months: term * 12,
		schedule,
		series: yearlySeries( term * 12, ( month ) => ( {
			invested: deposit * ( month / 12 ),
			total: balances[ month / 12 ],
		} ), firstYear ),
	} );
}
