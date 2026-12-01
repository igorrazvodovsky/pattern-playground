// Universal commenting system exports

// Core universal system
export * from './core/index';

// React hook for any pointer
export { useCommenting } from './hooks/use-commenting';

// Quote service (still needed for quote creation)
export { getQuoteService, type QuoteObject } from './quote-service';

// The fixture world's comments, for demos
export { clearWorldComments, importWorldComments } from './world-comments';
