<h1 align="center">MailtoUI</h1>

<p align="center">A simple way to enhance your mailto links with a convenient user interface.</p>

<p align="center">
    <a href="https://github.com/mariordev/mailtoui/releases"><img src="https://img.shields.io/npm/v/mailtoui.svg" alt="Latest release"></a>
    <a href="https://www.npmjs.com/package/mailtoui"><img src="https://img.shields.io/npm/dt/mailtoui.svg" alt="Total downloads"></a>
    <a href="https://github.com/mariordev/mailtoui/blob/master/LICENSE"><img src="https://img.shields.io/github/license/mariordev/mailtoui.svg" alt="License"></a>
</p>

## Introduction

MailtoUI is a JavaScript library that enhances your mailto links with a convenient user interface. It gives your users the flexibility to compose a new message using a browser-based email client (Gmail, Outlook, or Yahoo) _or_ their default email app, or to copy the address.

MailtoUI is ideal for static sites or any other site where you don't want to set up a contact form. It has no dependencies.

## Installation

### From a CDN

Add the script to your page and add the class `mailtoui` to your mailto links. Pin the major version, so a future major release never changes your page unannounced:

```html
<a class="mailtoui" href="mailto:tony.stark@example.com">Contact Tony</a>

<script defer src="https://cdn.jsdelivr.net/npm/mailtoui@2/dist/mailtoui-min.js"></script>
```

That's it. The script runs as soon as it loads, and works in `<head>` with `defer` or at the end of `<body>`.

### From npm

```sh
npm install mailtoui
```

```js
import { run } from 'mailtoui';

run();
```

In a framework, call `run()` once your component has mounted. It's safe to call any number of times (React StrictMode, remounts): each call takes its options fresh from the defaults, and links added to the page later work without calling it again.

## Options

Pass options to `run()`, or, with the script tag, as JSON in its `data-options` attribute:

```html
<script
    defer
    src="https://cdn.jsdelivr.net/npm/mailtoui@2/dist/mailtoui-min.js"
    data-options='{ "autoClose": false, "buttonTextCopy": "Copy address" }'
></script>
```

```js
run({ autoClose: false, buttonTextCopy: 'Copy address' });
```

An unknown option, a value of the wrong type, or malformed JSON stops MailtoUI with an error that names the problem, so a typo never goes unnoticed. An option passed as `undefined` keeps its default.

With `defer`, an inline script after the tag runs before MailtoUI has loaded. Put your options in `data-options` instead, or call `MailtoUI.run({...})` from a `DOMContentLoaded` listener.

| Option                 | Type    | Default                    | Description                                                                                                                                                 |
| ---------------------- | ------- | -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `linkClass`            | string  | `"mailtoui"`               | The class that marks your mailto links. It also prefixes every id and class of the modal, so `contact` gives `.contact-modal`.                              |
| `autoClose`            | boolean | `true`                     | Close the modal when an email client is selected.                                                                                                           |
| `disableOnMobile`      | boolean | `true`                     | On touch-first devices (phones, and tablets without a trackpad), skip the modal and open the default email app.                                             |
| `outlookAccount`       | string  | `"personal"`               | Which Outlook the Outlook button opens: `"personal"` for Outlook.com, Hotmail, and Live accounts, or `"work"` for work and school (Microsoft 365) accounts. |
| `title`                | string  | `"Compose new email with"` | The modal title.                                                                                                                                            |
| `buttonText1`          | string  | `"Gmail in browser"`       | The Gmail button's text.                                                                                                                                    |
| `buttonText2`          | string  | `"Outlook in browser"`     | The Outlook button's text.                                                                                                                                  |
| `buttonText3`          | string  | `"Yahoo in browser"`       | The Yahoo button's text.                                                                                                                                    |
| `buttonText4`          | string  | `"Default email app"`      | The default email app button's text.                                                                                                                        |
| `buttonTextCopy`       | string  | `"Copy"`                   | The copy button's text.                                                                                                                                     |
| `buttonTextCopyAction` | string  | `"Copied!"`                | The copy button's text once the address is copied.                                                                                                          |
| `buttonIcon1`          | string  | A globe icon               | The Gmail button's icon URL.                                                                                                                                |
| `buttonIcon2`          | string  | A globe icon               | The Outlook button's icon URL.                                                                                                                              |
| `buttonIcon3`          | string  | A globe icon               | The Yahoo button's icon URL.                                                                                                                                |
| `buttonIcon4`          | string  | A window icon              | The default email app button's icon URL.                                                                                                                    |
| `buttonIconCopy`       | string  | A clipboard icon           | The copy button's icon URL.                                                                                                                                 |

Texts are plain text: HTML tags and entities show as written.

### Icons

Icons are image URLs (`https:`, `http:`, or `data:`), relative to the page or absolute, rendered as single-color masks in the button's text color. An SVG icon must have `xmlns="http://www.w3.org/2000/svg"` and be served as `image/svg+xml`, or it renders nothing. In a `data:` URL, write `#` as `%23`. Icons from another origin need CORS headers, because masks are fetched in CORS mode.

## Events

MailtoUI fires these events, which bubble, so listen for them on `document`:

| Event              | Fired on                 | When                                    |
| ------------------ | ------------------------ | --------------------------------------- |
| `mailtoui:open`    | The modal                | The modal opens.                        |
| `mailtoui:close`   | The modal                | The modal closes.                       |
| `mailtoui:compose` | The selected client link | An email client is selected.            |
| `mailtoui:copy`    | The address element      | The address is copied to the clipboard. |

```js
document.addEventListener('mailtoui:compose', (event) => {
    console.log('Composing with', event.target.id);
});
```

The modal is created at the first mailto link click, not when the script runs, and is rebuilt after a `run()` with new options, so listeners on its own elements don't last.

## Theming

Override these custom properties on `.mailtoui-modal` (`.<linkClass>-modal` with a custom `linkClass`), not on `:root`. Their names stay `--mailtoui-*` whatever `linkClass` is.

```css
.mailtoui-modal {
    --mailtoui-button-hover-bg-color: #1d4ed8;
    --mailtoui-radius: 4px;
}
```

| Property                                                                                                       | Default                                                            |
| -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `--mailtoui-animation-speed`                                                                                   | `0.2s`                                                             |
| `--mailtoui-overlay-bg-color`                                                                                  | `rgba(0, 0, 0, 0.4)`                                               |
| `--mailtoui-radius`                                                                                            | `8px`                                                              |
| `--mailtoui-success-bg-color`, `--mailtoui-success-color`                                                      | `#1f9d55`, `#fff`                                                  |
| `--mailtoui-modal-color`                                                                                       | `#303131`                                                          |
| `--mailtoui-modal-border-radius`                                                                               | `var(--mailtoui-radius)`                                           |
| `--mailtoui-modal-box-shadow`                                                                                  | `0 4px 8px 0 rgba(0, 0, 0, 0.2), 0 6px 20px 0 rgba(0, 0, 0, 0.19)` |
| `--mailtoui-modal-head-bg-color`                                                                               | `#fff`                                                             |
| `--mailtoui-modal-head-padding-x`, `--mailtoui-modal-head-padding-y`                                           | `20px`, `10px`                                                     |
| `--mailtoui-modal-title-color`                                                                                 | `#303131`                                                          |
| `--mailtoui-modal-title-font-family`, `--mailtoui-modal-title-font-size`, `--mailtoui-modal-title-font-weight` | `sans-serif`, `120%`, `700`                                        |
| `--mailtoui-modal-close-color-1`, `--mailtoui-modal-close-color-2` (hover)                                     | `#aaa`, `#000`                                                     |
| `--mailtoui-modal-close-font-size`, `--mailtoui-modal-close-top`                                               | `38px`, `-4px`                                                     |
| `--mailtoui-modal-content-bg-color`                                                                            | `#f1f5f8`                                                          |
| `--mailtoui-modal-body-padding`                                                                                | `20px`                                                             |
| `--mailtoui-button-bg-color`, `--mailtoui-button-color`                                                        | `#fff`, `#333`                                                     |
| `--mailtoui-button-hover-bg-color`, `--mailtoui-button-hover-color` (hover and focus)                          | `#555`, `#fff`                                                     |
| `--mailtoui-button-border`, `--mailtoui-button-border-radius`                                                  | `none`, `var(--mailtoui-radius)`                                   |
| `--mailtoui-button-box-shadow`                                                                                 | `0 2px 4px rgba(0, 0, 0, 0.18)`                                    |
| `--mailtoui-button-margin-bottom`, `--mailtoui-button-padding-x`, `--mailtoui-button-padding-y`                | `20px`, `20px`, `15px`                                             |
| `--mailtoui-button-icon-width`, `--mailtoui-button-icon-height`, `--mailtoui-button-icon-top`                  | `24px`, `24px`, `4px`                                              |
| `--mailtoui-button-copy-border`                                                                                | `var(--mailtoui-button-border)`                                    |
| `--mailtoui-email-bg-color`, `--mailtoui-email-color`                                                          | `#d8dcdf`, `#48494a`                                               |
| `--mailtoui-email-box-shadow`, `--mailtoui-email-margin-top`                                                   | `unset`, `20px`                                                    |
| `--mailtoui-brand-color`, `--mailtoui-brand-font-size`                                                         | `#888`, `80%`                                                      |

You can also override the `.mailtoui-*` classes directly. The styles are embedded at the top of `<head>`, so your own CSS at the same specificity wins. Overrides inside a CSS `@layer` (Tailwind v4, for example) lose to MailtoUI's unlayered styles, so write them unlayered.

To ship your own stylesheet instead, give it the id `mailtoui-styles` (`<linkClass>-styles`) and MailtoUI embeds none. It must include the rules for the icon masks (`.mailtoui-button-icon-mask`), the address without a copy button (`.mailtoui-email-address-no-copy`), and the close button reset (`.mailtoui-modal-close`); start from the library's own `src/styles.css`.

## Custom modal template

To use your own markup, put it in the page with the id and class `mailtoui-modal` (`<linkClass>-modal`). The class is what lets the embedded styles hide it until the first click. It must contain elements with these ids (prefixed with your `linkClass`):

- `mailtoui-button-1` to `mailtoui-button-4`: `<a>` elements for Gmail, Outlook, Yahoo, and the default email app.
- `mailtoui-email-address`, which shows the address, inside `mailtoui-copy`, the copy area.
- `mailtoui-button-copy`, a `<button>`, with the text element `mailtoui-button-text-copy` inside it.
- `mailtoui-modal-close`, the close control.

Use the classes the stylesheet styles, and give the dialog element `role="dialog"`, `aria-modal="true"`, and `aria-labelledby`, which MailtoUI doesn't add to your markup. Your template's own icons and texts show, so icon and text options don't apply to it and throw if set, except `buttonTextCopyAction`.

## Good to know

- **Browser support:** current versions of Chrome, Edge, Firefox, Safari, and Opera. The copy button needs HTTPS, because the Clipboard API does; on plain HTTP it's left out.
- **Load the library once per page.** With Turbo, htmx boost, or Astro view transitions, which re-run `<body>` scripts on every visit, put the script tag in `<head>` with `defer`.
- **Script loaders** that run the tag without a current script (Cloudflare Rocket Loader, WordPress delay-JS plugins) stop it with an error, and `MailtoUI` stays undefined. Exclude the tag from the loader (for example with `data-cfasync="false"`) or use the npm package.
- **Content Security Policy:** `style-src` must allow the embedded `<style>` element (or ship your own stylesheet), and `img-src` must allow `data:` for the default icons, plus the origin of any custom icon. Trusted Types enforcement isn't supported.
- **Outlook** opens without the link's cc and bcc, which Outlook ignores in a compose link. Personal and work accounts sign in at different sites, so set `outlookAccount` to `"work"` if your visitors mostly use Microsoft 365.
- **Mailto links** follow RFC 6068: write `%` as `%25` and `&` inside a value as `%26`. A link with parameters but no `?`, a second `subject` or `body`, or a parameter without `=` throws instead of being guessed at. An unencoded `&` followed by text containing `=` (`a & b=c`) reads as another field, and the rest is dropped.
- **Routers:** navigating away while the modal is open (browser back or forward) leaves the next page unscrollable until the first click or key press. A router that swaps `<head>` removes the embedded styles until the next click or key press.
- **TypeScript:** no type declarations ship, so add `declare module 'mailtoui'`.
- The close button's accessible label is "Close", in English, whatever language your option texts use.

## Upgrading from 1.x

To stay on 1.x, pin `mailtoui@1` in your CDN URL. Upgrade for the security fix: 1.x inserted the link's address as HTML, so a crafted mailto link could run script when the modal opened.

- The `mailtouiApp` global is gone. Use `MailtoUI.run()`.
- Unknown or invalid options throw, and a typo in `data-options` stops the library with an error.
- A later `run({...})` no longer inherits the script tag's `data-options`, and a no-argument `run()` no longer re-reads them. Pass every option you need.
- The package is ESM only. Import it by name, `import { run } from 'mailtoui'`. Importing `dist/` files directly no longer works, and CommonJS-only bundlers such as browserify can't load it; use an ESM-capable bundler or the CDN build. Jest users need to transform `mailtoui` (`transformIgnorePatterns`).
- jsDelivr URLs that load from GitHub (`/gh/mariordev/mailtoui@master/...`) and `npm i github:mariordev/mailtoui` no longer work, since built files aren't committed. Use `/npm/mailtoui@1` or `/npm/mailtoui@2`.
- The modal doesn't exist until the first mailto link click, so code that looks up `#mailtoui-modal` at load gets `null`. Listen for the events on `document`.
- Events are renamed with a `mailtoui:` prefix (`mailtoui:open`, `mailtoui:close`, `mailtoui:compose`, and `mailtoui:copy`) and now bubble.
- Clicks on the modal's client buttons now reach your page's own click handlers (1.x stopped them).
- Option texts are plain text, so HTML tags and entities show as written (1.x stripped tags).
- Icon options render as single-color masks, and must be URLs, not markup. A custom SVG icon needs `xmlns` and the `image/svg+xml` type. CSS aimed at `.mailtoui-button-icon svg` no longer applies to the default icons.
- A Content Security Policy's `img-src` must allow `data:` for the default icons.
- Sass variables became custom properties (see Theming).
- The close control is a `<button>`, so selectors like `a.mailtoui-modal-close` no longer match.
- A site that ships its own `#mailtoui-styles` must add the 2.0 rules (the icon masks, the address without a copy button, and the close button reset).
- A custom modal template combined with icon or text options (other than `buttonTextCopyAction`) throws at the first mailto link click; remove those options. A template must meet the contract above (the root's id and class, the required ids, and `<a>` and `<button>` elements), or the first click throws.
- On plain HTTP the copy button is left out; 1.x copied through the deprecated `execCommand`.
- Touch-first devices (phones, and tablets without a trackpad) count as mobile.
- A link with the class must be a real `mailto:` link; one with another `href` is left alone.
- Mailto fields are now decoded, so a literal `%` (`subject=50% off`) must be written `%25`, and `&` inside a value `%26`. A link with parameters but no `?`, a second `subject` or `body`, or a parameter without `=` (`mailto:a@example.com?cc`) throws.
- Script loaders that leave `document.currentScript` empty stop the library (see Good to know).

## Contributing

If you're interested in contributing to MailtoUI, please follow the directions in the [contributing docs](https://github.com/mariordev/mailtoui/blob/master/.github/CONTRIBUTING.md) **before working on a pull request**.

## License

[MIT](https://github.com/mariordev/mailtoui/blob/master/LICENSE)
