// Types for financial-calculators. Keep in step with src/ (test/types.ts checks them).

/** A numeric input: a number, or a string holding one. */
export type NumericInput = number | string;

/** Number grouping: Indian (12,34,567) or international (1,234,567). */
export type NumberSystem = 'indian' | 'international';

/** Every series point has the year (fractions for a last partial year) and the month. */
export interface SeriesPoint {
	year: number;
	month: number;
	/** The whole calendar year the point falls in (startYear + whole years), when the calculator got a startYear. */
	calendarYear?: number;
}

/** Optional input on every calculator: the calendar year of the start (such as 2026). */
export interface StartYearInput {
	startYear?: NumericInput;
}

export interface SipInputs extends StartYearInput {
	/** Amount invested at the start of every month. */
	monthlyAmount: NumericInput;
	/** Expected return, % a year (12 for 12%). */
	annualRate: NumericInput;
	/** Duration in years, one month to 1,000; fractions are rounded to whole months. */
	years: NumericInput;
}

export interface GrowthPoint extends SeriesPoint {
	invested: number;
	total: number;
}

export interface SipResult {
	invested: number;
	returns: number;
	total: number;
	months: number;
	series: GrowthPoint[];
}

export interface LumpsumInputs extends StartYearInput {
	/** Amount invested once, at the start. */
	amount: NumericInput;
	annualRate: NumericInput;
	years: NumericInput;
	/** A whole number: 1 yearly (default), 4 quarterly, 12 monthly. */
	compoundingPerYear?: NumericInput;
}

export type LumpsumResult = SipResult;

export interface SwpInputs extends StartYearInput {
	/** Amount invested at the start. */
	investment: NumericInput;
	/** Amount withdrawn at the start of every month. */
	monthlyWithdrawal: NumericInput;
	annualRate: NumericInput;
	years: NumericInput;
}

export interface SwpPoint extends SeriesPoint {
	balance: number;
	/** Total withdrawn so far. */
	withdrawn: number;
}

export interface SwpResult {
	investment: number;
	totalWithdrawn: number;
	/** Never below 0. */
	finalBalance: number;
	/** finalBalance + totalWithdrawn − investment. */
	returns: number;
	/** The month (1-based) the money ran out, or null. */
	depletedMonth: number | null;
	months: number;
	series: SwpPoint[];
}

export interface GoalInputs extends StartYearInput {
	/** What the goal costs today. */
	presentCost: NumericInput;
	/** Savings already put aside for it (default 0). */
	currentSavings?: NumericInput;
	/** Inflation, % a year. */
	inflationRate: NumericInput;
	/** Expected return, % a year. */
	annualRate: NumericInput;
	/** Years until the goal. */
	years: NumericInput;
}

export interface GoalPoint extends SeriesPoint {
	goalCost: number;
	savings: number;
	investments: number;
	total: number;
}

export interface GoalResult {
	presentCost: number;
	futureCost: number;
	savingsFutureValue: number;
	shortfall: number;
	/** 0 when the savings already cover the goal. */
	monthlyInvestment: number;
	totalInvested: number;
	months: number;
	/** The calendar year the goal falls in (startYear + whole years), when a startYear was given. */
	targetYear?: number;
	series: GoalPoint[];
}

export interface EmiInputs extends StartYearInput {
	/** Loan amount. */
	principal: NumericInput;
	/** Interest, % a year. */
	annualRate: NumericInput;
	/** Tenure in years. */
	years: NumericInput;
}

export interface EmiScheduleRow {
	/** Loan year, from 1. */
	year: number;
	principalPaid: number;
	interestPaid: number;
	/** Balance left at the end of that year. */
	balance: number;
}

export interface EmiPoint extends SeriesPoint {
	balance: number;
	/** Cumulative. */
	principalPaid: number;
	/** Cumulative. */
	interestPaid: number;
}

export interface EmiResult {
	emi: number;
	principal: number;
	totalInterest: number;
	totalPayment: number;
	months: number;
	schedule: EmiScheduleRow[];
	series: EmiPoint[];
}

export interface FdInputs extends StartYearInput {
	/** Amount deposited. */
	amount: NumericInput;
	/** Interest, % a year. */
	annualRate: NumericInput;
	/** Term in years. */
	years: NumericInput;
	/** A whole number: 1 yearly, 4 quarterly (default), 12 monthly. */
	compoundingPerYear?: NumericInput;
	/** When the interest is paid. Default 'maturity'. */
	payout?: 'maturity' | 'monthly' | 'quarterly' | 'yearly';
}

export interface FdPoint extends GrowthPoint {
	/** Interest so far, paid out or not. */
	interest: number;
}

export interface FdResult {
	invested: number;
	/** All the interest, paid out or not. */
	returns: number;
	/** invested + returns. */
	total: number;
	/** One full period's payout; 0 when paid at maturity. */
	payoutAmount: number;
	months: number;
	series: FdPoint[];
}

export interface RdInputs extends StartYearInput {
	/** Amount deposited at the start of every month. */
	monthlyAmount: NumericInput;
	/** Interest, % a year. */
	annualRate: NumericInput;
	/** Term in years. */
	years: NumericInput;
	/** A whole number: 1 yearly, 4 quarterly (default), 12 monthly. */
	compoundingPerYear?: NumericInput;
}

export type RdResult = SipResult;

export interface CagrInputs extends StartYearInput {
	/** More than 0. */
	startValue: NumericInput;
	endValue: NumericInput;
	years: NumericInput;
}

export interface CagrPoint extends SeriesPoint {
	/** The value growing at the steady rate. */
	value: number;
}

export interface CagrResult {
	/** % a year; negative for a loss. */
	cagr: number;
	startValue: number;
	endValue: number;
	/** endValue − startValue. */
	gain: number;
	/** The gain as a % of startValue. */
	totalReturn: number;
	months: number;
	series: CagrPoint[];
}

export interface StepUpSipInputs extends SipInputs {
	/** Yearly rise of the monthly amount, %. Use this or stepUpAmount. */
	stepUpRate?: NumericInput;
	/** Yearly rise of the monthly amount, as an amount. */
	stepUpAmount?: NumericInput;
}

export interface StepUpSipResult extends SipResult {
	/** The monthly amount in the last year. */
	finalMonthlyAmount: number;
}

export interface PpfInputs extends StartYearInput {
	/** Amount deposited at the start of every year. */
	yearlyAmount: NumericInput;
	/** Interest, % a year. */
	annualRate: NumericInput;
	/** 15 (default), or 15 plus extensions of 5: 20, 25… */
	years?: NumericInput;
	/** Deposit limit; a larger yearlyAmount throws. */
	maxYearlyAmount?: NumericInput;
}

export interface PpfScheduleRow {
	/** From 1. */
	year: number;
	deposit: number;
	interest: number;
	/** Balance at the end of that year. */
	balance: number;
}

export interface PpfResult extends SipResult {
	schedule: PpfScheduleRow[];
}

export interface RetirementInputs extends StartYearInput {
	currentAge: NumericInput;
	/** More than currentAge. */
	retirementAge: NumericInput;
	/** The age the savings must last to; more than retirementAge. */
	lifeExpectancy: NumericInput;
	/** At today's prices. */
	monthlyExpenses: NumericInput;
	/** Savings already put aside for it (default 0). */
	currentSavings?: NumericInput;
	/** Inflation, % a year. */
	inflationRate: NumericInput;
	/** Expected return before retirement, % a year. */
	annualRate: NumericInput;
	/** Expected return after retirement, % a year. */
	retirementRate: NumericInput;
}

export interface RetirementPoint extends SeriesPoint {
	age: number;
	/** Savings at that age: growing until retirement, then spent. */
	balance: number;
}

export interface RetirementResult {
	/** Monthly expenses in the first year of retirement. */
	expensesAtRetirement: number;
	/** Savings needed on the day of retirement. */
	corpus: number;
	savingsFutureValue: number;
	shortfall: number;
	/** 0 when the savings already cover the corpus. */
	monthlyInvestment: number;
	totalInvested: number;
	/** Months until retirement. */
	months: number;
	/** Months from retirement to lifeExpectancy. */
	retirementMonths: number;
	/** The calendar year of retirement, when a startYear was given. */
	retirementYear?: number;
	series: RetirementPoint[];
}

export interface CalculatorMap {
	sip: { inputs: SipInputs; result: SipResult };
	lumpsum: { inputs: LumpsumInputs; result: LumpsumResult };
	swp: { inputs: SwpInputs; result: SwpResult };
	goal: { inputs: GoalInputs; result: GoalResult };
	emi: { inputs: EmiInputs; result: EmiResult };
	fd: { inputs: FdInputs; result: FdResult };
	rd: { inputs: RdInputs; result: RdResult };
	cagr: { inputs: CagrInputs; result: CagrResult };
	stepUpSip: { inputs: StepUpSipInputs; result: StepUpSipResult };
	ppf: { inputs: PpfInputs; result: PpfResult };
	retirement: { inputs: RetirementInputs; result: RetirementResult };
}

export type CalculatorType = keyof CalculatorMap;

export function sip( inputs: SipInputs ): SipResult;
export function lumpsum( inputs: LumpsumInputs ): LumpsumResult;
export function swp( inputs: SwpInputs ): SwpResult;
export function goal( inputs: GoalInputs ): GoalResult;
export function emi( inputs: EmiInputs ): EmiResult;
export function fd( inputs: FdInputs ): FdResult;
export function rd( inputs: RdInputs ): RdResult;
export function cagr( inputs: CagrInputs ): CagrResult;
export function stepUpSip( inputs: StepUpSipInputs ): StepUpSipResult;
export function ppf( inputs: PpfInputs ): PpfResult;
export function retirement( inputs: RetirementInputs ): RetirementResult;

/** Runs a calculator by type. Throws on an unknown type. */
export function calculate<T extends CalculatorType>( type: T, inputs: CalculatorMap[ T ][ 'inputs' ] ): CalculatorMap[ T ][ 'result' ];
export function calculate( type: string, inputs: Record<string, unknown> ): unknown;

/** The calculator types available. */
export function types(): string[];

/** Adds or replaces a calculator. */
export function register( type: string, fn: ( inputs: any ) => unknown ): void;

export interface NumberOptions {
	system?: NumberSystem;
	/** Digits after the decimal point, 0 to 20. Default 0. */
	decimals?: number;
}

export interface CurrencyOptions extends NumberOptions {
	/** Default '₹'. */
	symbol?: string;
	/** 'before' (₹100, default) or 'after' (100 €). */
	position?: 'before' | 'after';
}

export interface CompactOptions {
	system?: NumberSystem;
	/** Most digits after the decimal point. Default 1. */
	decimals?: number;
}

/** formatNumber( 5808477 ) → "58,08,477". */
export function formatNumber( value: number, options?: NumberOptions ): string;
/** formatCurrency( -1500 ) → "-₹1,500". */
export function formatCurrency( value: number, options?: CurrencyOptions ): string;
/** formatCompact( 1500000 ) → "15L"; international → "1.5M". */
export function formatCompact( value: number, options?: CompactOptions ): string;
/** groupDigits( '1234567' ) → "12,34,567". */
export function groupDigits( digits: string, system?: NumberSystem ): string;
/** Your own words for amountInWords (for translations). Missing keys fall back to English. */
export interface WordsOptions {
	/** 20 strings for 0–19 (index 0 is unused, usually ''). */
	ones?: string[];
	/** 10 strings: '', '', twenty … ninety. */
	tens?: string[];
	/**
	 * 100 strings for 0–99, used instead of ones and tens: for languages whose
	 * numbers up to 99 aren't "tens + ones" (Hindi: 21 is "इक्कीस"). Index 0 is unused.
	 */
	belowHundred?: string[];
	hundred?: string;
	/** Between hundreds and the rest ("and"); '' leaves it out. */
	and?: string;
	zero?: string;
	minus?: string;
	indian?: { thousand?: string; lakh?: string; crore?: string };
	/** 12 strings: '', thousand, million … decillion. */
	international?: string[];
}

export interface AmountInWordsOptions {
	system?: NumberSystem;
	words?: WordsOptions;
}

/** amountInWords( 2808477 ) → "Twenty Eight Lakh Eight Thousand Four Hundred and Seventy Seven". */
export function amountInWords( value: number | bigint | string, options?: AmountInWordsOptions ): string;

/** Library version, e.g. "1.0.0". */
export const VERSION: string;

/** The browser builds define this global. */
declare global {
	interface Window {
		FinancialCalculators: typeof import( './financial-calculators.cjs' );
	}
}
