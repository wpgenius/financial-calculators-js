import { sip } from './sip.js';
import { lumpsum } from './lumpsum.js';
import { swp } from './swp.js';
import { goal } from './goal.js';
import { emi } from './emi.js';
import { fd } from './fd.js';
import { rd } from './rd.js';
import { cagr } from './cagr.js';
import { stepUpSip } from './step-up-sip.js';
import { ppf } from './ppf.js';
import { retirement } from './retirement.js';

/**
 * Every calculator, by type. A new calculator is a file in this folder and
 * its name here.
 */
// A Map, so any name works as a type: on a plain object "__proto__" would
// replace the prototype instead of adding a calculator.
const registry = new Map( Object.entries( { sip, lumpsum, swp, goal, emi, fd, rd, cagr, stepUpSip, ppf, retirement } ) );

/**
 * The calculator types available.
 *
 * @return {string[]} Types, e.g. [ 'sip', 'lumpsum', 'swp', … ].
 */
export function types() {
	return [ ...registry.keys() ];
}

/**
 * Runs a calculator by type.
 *
 * @param {string} type   Calculator type (see types()).
 * @param {Object} inputs That calculator's inputs.
 * @return {Object} That calculator's result.
 * @throws {Error} When the type is unknown.
 */
export function calculate( type, inputs ) {
	if ( typeof type !== 'string' || ! registry.has( type ) ) {
		throw new Error( `Unknown calculator "${ String( type ) }". Available: ${ types().join( ', ' ) }.` );
	}
	return registry.get( type )( inputs );
}

/**
 * Adds or replaces a calculator, e.g. to try a new one before it is part of
 * the library.
 *
 * @param {string}                   type Calculator type.
 * @param {function(Object): Object} fn   Takes the inputs, returns the result.
 */
export function register( type, fn ) {
	if ( typeof type !== 'string' || type === '' || typeof fn !== 'function' ) {
		throw new TypeError( 'register( type, fn ) needs a type name and a function.' );
	}
	registry.set( type, fn );
}

export { sip, lumpsum, swp, goal, emi, fd, rd, cagr, stepUpSip, ppf, retirement };
