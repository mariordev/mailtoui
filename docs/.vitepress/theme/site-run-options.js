// The options the site runs MailtoUI with. The playground runs its own and puts these back
// when the visitor leaves it, so no other page inherits the playground's settings.

/**
 * The demos are the point of the site, so phones get the modal too. VitePress's appearance
 * switch sets color-scheme on <html>, which theme 'page' follows, so the modal changes with
 * it and run() never needs calling again.
 */
export const siteRunOptions = Object.freeze({ theme: 'page', enableOnMobile: true });
