/**
 * Review submissions: switch-on config.
 *
 * To open reviews, paste a Web3Forms access key below (free, no account/password; you verify an
 * email to get the key; see /workspace/86list-research/contribution-patterns.md section 5 and the README).
 * The key is NOT a secret (Web3Forms says it is an alias for the email address, safe in client code).
 * That is the only change needed: the UI flips from "reviews open soon" to a live Send button.
 */
export const WEB3FORMS_ACCESS_KEY = '';

/** Where "report / take down a review" requests go. Leave empty until a real inbox exists; the UI is honest about it. */
export const TAKEDOWN_EMAIL = '';

export const REVIEWS_LIVE = WEB3FORMS_ACCESS_KEY.trim().length > 0;
export const SUBMIT_URL = 'https://api.web3forms.com/submit';
