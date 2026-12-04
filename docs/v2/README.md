# MailtoUI 2.x

MailtoUI enhances your mailto links with a convenient user interface. Your visitors compose a new message in Gmail, Outlook, or Yahoo Mail in the browser, or in the email app on their device, or copy the address. It has no dependencies.

Using 1.x? Its docs are in the [1.x docs](../v1/README.md). Versions before 1.0.4 let a crafted mailto link run script when the modal opens; 1.0.4 and 2.x fix it.

## Installation

### From a CDN

Add the script to your page and add the class `mailtoui` to your mailto links. Pin the major version, so a future major release never changes your page unannounced:

```html
<a class="mailtoui" href="mailto:tony.stark@example.com">Contact Tony</a>

<script defer src="https://cdn.jsdelivr.net/npm/mailtoui@2/dist/mailtoui-min.js"></script>
```

That's it. The script runs as soon as it loads, and works in `<head>` with `defer` or at the end of `<body>`.

Try it: <a class="mailtoui" href="mailto:tony.stark@example.com">Contact Tony</a> or <a class="mailtoui" href="mailto:pepper.potts@example.com?subject=Hello&cc=happy.hogan@example.com">a link with a subject and cc</a>.

> [!NOTE]
> On the [MailtoUI website](https://mariordev.github.io/mailtoui/v2/), these links open the modal on phones too, because the site turns on `enableOnMobile`. By default, touch-first devices skip the modal and open the email app on the device.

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
    data-options='{ "closeOnSelect": false, "texts": { "copy": "Copy address" } }'
></script>
```

```js
run({ closeOnSelect: false, texts: { copy: 'Copy address' } });
```

An unknown option, a value of the wrong type, or malformed JSON stops MailtoUI with an error that names the problem, so a typo never goes unnoticed. A 1.x option name throws an error that names its replacement. An option passed as `undefined` keeps its default.

With `defer`, an inline script after the tag runs before MailtoUI has loaded. Put your options in `data-options` instead, or call `MailtoUI.run({...})` from a `DOMContentLoaded` listener.

| Option           | Type    | Default           | Description                                                                                                                                                    |
| ---------------- | ------- | ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `linkClass`      | string  | `"mailtoui"`      | The class that marks your mailto links.                                                                                                                        |
| `closeOnSelect`  | boolean | `true`            | Close the modal when an email app is selected.                                                                                                                 |
| `enableOnMobile` | boolean | `false`           | Show the modal on touch-first devices (phones, and tablets without a trackpad) too. When it's off, they skip the modal and open the email app on the device.   |
| `outlookAccount` | string  | `"personal"`      | Which Outlook the Outlook email app opens: `"personal"` for Outlook.com, Hotmail, and Live accounts, or `"work"` for work and school (Microsoft 365) accounts. |
| `texts`          | object  | The English texts | The modal's texts, listed in [Texts](#texts). Any text you leave out keeps its default.                                                                        |

### Texts

Set only the texts you want to change, for example to translate the modal:

```js
run({ texts: { title: 'Escribir un correo', copy: 'Copiar', copied: 'Copiado' } });
```

| Text        | Default                      | Where it shows                                                                |
| ----------- | ---------------------------- | ----------------------------------------------------------------------------- |
| `title`     | `"Send an email"`            | The modal title.                                                              |
| `gmail`     | `"Gmail"`                    | The Gmail email app.                                                          |
| `outlook`   | `"Outlook"`                  | The Outlook email app.                                                        |
| `yahoo`     | `"Yahoo Mail"`               | The Yahoo Mail email app.                                                     |
| `deviceApp` | `"Email app on this device"` | The email app on the visitor's device.                                        |
| `copy`      | `"Copy"`                     | The copy button.                                                              |
| `copied`    | `"Copied"`                   | The copy button once the address is copied, and what screen readers announce. |
| `close`     | `"Close"`                    | The close button's accessible name, which screen readers announce.            |

Texts are plain text: HTML tags and entities show as written. An unknown text or one that isn't a string throws.

## Events

MailtoUI fires these events, which bubble, so listen for them on `document`:

| Event              | Fired on                      | When                                    |
| ------------------ | ----------------------------- | --------------------------------------- |
| `mailtoui:open`    | The modal                     | The modal opens.                        |
| `mailtoui:close`   | The modal                     | The modal closes.                       |
| `mailtoui:compose` | The selected email app's link | An email app is selected.               |
| `mailtoui:copy`    | The address element           | The address is copied to the clipboard. |

```js
document.addEventListener('mailtoui:compose', (event) => {
    console.log('Composing with', event.target.id);
});
```

The modal is created at the first mailto link click, not when the script runs, and is rebuilt after a `run()` with new options, so listeners on its own elements don't last.

## Theming

Override these custom properties on `.mailtoui-modal`, not on `:root`. The modal's classes and custom properties are always named `mailtoui-*`, whatever your `linkClass` is.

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

To ship your own stylesheet instead, give it the id `mailtoui-styles` and MailtoUI embeds none. It must include the rules for the icon masks (`.mailtoui-button-icon-mask`), the address without a copy button (`.mailtoui-email-address-no-copy`), and the close button reset (`.mailtoui-modal-close`); start from the library's own [`src/styles.css`](../../src/styles.css).

## Good to know

- **Browser support:** Chrome and Edge 123, Opera 109, Firefox 121, Safari 17.5, and later versions. The copy button needs HTTPS, because the Clipboard API does; on plain HTTP it's left out.
- **Load the library once per page.** With Turbo, htmx boost, or Astro view transitions, which re-run `<body>` scripts on every visit, put the script tag in `<head>` with `defer`.
- **Script loaders** that run the tag without a current script (Cloudflare Rocket Loader, WordPress delay-JS plugins) stop it with an error, and `MailtoUI` stays undefined. Exclude the tag from the loader (for example with `data-cfasync="false"`) or use the npm package.
- **Content Security Policy:** `style-src` must allow the embedded `<style>` element (or ship your own stylesheet), and `img-src` must allow `data:` for the default icons, plus the origin of any custom icon. Trusted Types enforcement isn't supported.
- **Outlook** opens without the link's cc and bcc, which Outlook ignores in a compose link. Personal and work accounts sign in at different sites, so set `outlookAccount` to `"work"` if your visitors mostly use Microsoft 365.
- **Mailto links** follow RFC 6068: write `%` as `%25` and `&` inside a value as `%26`. A link with parameters but no `?`, a second `subject` or `body`, or a parameter without `=` throws instead of being guessed at. An unencoded `&` followed by text containing `=` (`a & b=c`) reads as another field, and the rest is dropped.
- **Routers:** navigating away while the modal is open (browser back or forward) leaves the next page unscrollable until the first click or key press. A router that swaps `<head>` removes the embedded styles until the next click or key press.
- **TypeScript:** no type declarations ship, so add `declare module 'mailtoui'`.

## Upgrading from 1.x

2.0 is a major release with breaking changes, so upgrading takes more than a new version number. Check your options against [Renamed and removed options](#renamed-and-removed-options), then the [other changes](#other-changes) that may affect your page.

To stay on 1.x, pin `mailtoui@1` in your CDN URL, which loads 1.0.4 or later. Versions before 1.0.4 insert the link's address as HTML, so a crafted mailto link can run script when the modal opens; 1.0.4 and 2.x fix it.

### Renamed and removed options

Each 1.x option name in this table stops MailtoUI with an error that names its replacement.

| 1.x option                                                                       | 2.0 replacement                                                                                                                               |
| -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `disableOnMobile`                                                                | `enableOnMobile`, with the opposite meaning: `disableOnMobile: false` becomes `enableOnMobile: true`. Phones still skip the modal by default. |
| `autoClose`                                                                      | `closeOnSelect`                                                                                                                               |
| `title`                                                                          | `texts.title`                                                                                                                                 |
| `buttonText1`                                                                    | `texts.gmail`                                                                                                                                 |
| `buttonText2`                                                                    | `texts.outlook`                                                                                                                               |
| `buttonText3`                                                                    | `texts.yahoo`                                                                                                                                 |
| `buttonText4`                                                                    | `texts.deviceApp`                                                                                                                             |
| `buttonTextCopy`                                                                 | `texts.copy`                                                                                                                                  |
| `buttonTextCopyAction`                                                           | `texts.copied`                                                                                                                                |
| `buttonIcon1`, `buttonIcon2`, `buttonIcon3`, `buttonIcon4`, and `buttonIconCopy` | Removed, with no replacement: the email apps show letters.                                                                                    |

For example, `run({ autoClose: false, buttonTextCopy: 'Copia' })` becomes `run({ closeOnSelect: false, texts: { copy: 'Copia' } })`.

### Other changes

- The `mailtouiApp` global is gone. Use `MailtoUI.run()`.
- Unknown or invalid options throw, and a typo in `data-options` stops the library with an error.
- A later `run({...})` no longer inherits the script tag's `data-options`, and a no-argument `run()` no longer re-reads them. Pass every option you need.
- The package is ESM only. Import it by name, `import { run } from 'mailtoui'`. Importing `dist/` files directly no longer works, and CommonJS-only bundlers such as browserify can't load it; use an ESM-capable bundler or the CDN build. Jest users need to transform `mailtoui` (`transformIgnorePatterns`).
- jsDelivr URLs that load from GitHub (`/gh/mariordev/mailtoui@master/...`) and `npm i github:mariordev/mailtoui` no longer work, since built files aren't committed. Use `/npm/mailtoui@1` or `/npm/mailtoui@2`.
- The modal doesn't exist until the first mailto link click, so code that looks up `#mailtoui-modal` at load gets `null`. Listen for the events on `document`.
- Events are renamed with a `mailtoui:` prefix (`mailtoui:open`, `mailtoui:close`, `mailtoui:compose`, and `mailtoui:copy`) and now bubble.
- Clicks on the modal's email apps now reach your page's own click handlers (1.x stopped them).
- The default texts changed: the title reads "Send an email", the email apps read "Gmail", "Outlook", "Yahoo Mail", and "Email app on this device", and the copy button reads "Copied" once the address is copied. Set [`texts`](#texts) to keep your own.
- Texts are plain text, so HTML tags and entities show as written (1.x stripped tags).
- CSS aimed at `.mailtoui-button-icon svg` no longer applies, since the icons are masks.
- A Content Security Policy's `img-src` must allow `data:` for the default icons.
- Sass variables became custom properties, listed in [Theming](#theming).
- The close control is a `<button>`, so selectors like `a.mailtoui-modal-close` no longer match.
- A site that ships its own `#mailtoui-styles` must add the 2.0 rules (the icon masks, the address without a copy button, and the close button reset).
- Custom modal templates are no longer supported: MailtoUI always builds its own modal, so remove yours from the page.
- `linkClass` only marks your links. The modal's ids and classes are always `mailtoui-*`, so CSS written for `.<linkClass>-modal` must target `.mailtoui-modal`.
- The email apps' ids name the app: `mailtoui-gmail`, `mailtoui-outlook`, `mailtoui-yahoo`, and `mailtoui-deviceApp`, instead of `mailtoui-button-1` to `mailtoui-button-4`.
- On plain HTTP the copy button is left out; 1.x copied through the deprecated `execCommand`.
- Touch-first devices (phones, and tablets without a trackpad) count as mobile.
- A link with the class must be a real `mailto:` link; one with another `href` is left alone.
- Mailto fields are now decoded, so a literal `%` (`subject=50% off`) must be written `%25`, and `&` inside a value `%26`. A link with parameters but no `?`, a second `subject` or `body`, or a parameter without `=` (`mailto:a@example.com?cc`) throws.
- Script loaders that leave `document.currentScript` empty stop the library, as [Good to know](#good-to-know) explains.
