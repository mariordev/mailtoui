# mailtoUI 2.x

mailtoUI enhances your mailto links with a convenient user interface. Your visitors compose a new message in Gmail, Outlook, or Yahoo Mail in the browser, or in the email app on their device, or copy the address. It has no dependencies.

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
> On the [mailtoUI website](https://mariordev.github.io/mailtoui/v2/), these links open the modal on phones too, because the site turns on `enableOnMobile`. By default, touch-first devices skip the modal and open the email app on the device.

### From npm

Install the package:

```sh
npm install mailtoui
```

then import it and call `run()`:

```js
import { run } from 'mailtoui';

run();
```

### In a framework

Call `run()` once your root component has mounted, never at the top of a module: it listens on `document`, which doesn't exist while a page renders on the server. Links your components render later work without calling it again.

React:

```jsx
import { useEffect } from 'react';
import { run } from 'mailtoui';

export default function App() {
    useEffect(() => {
        run();
    }, []);

    // ...
}
```

In Next.js, put it in a client component (`'use client'`).

Vue, Nuxt included:

```js
import { onMounted } from 'vue';
import { run } from 'mailtoui';

onMounted(() => {
    run();
});
```

It's safe to call any number of times (React StrictMode, remounts): each call takes its options fresh from the defaults.

### Remove mailtoUI from the page

Links can come and go without it, so most apps never need this. To remove mailtoUI entirely, for example when the part of your app that uses it unmounts, call `destroy()`:

```js
import { destroy } from 'mailtoui';

destroy();
```

With the script tag, call `MailtoUI.destroy()`.

In React, return it from the effect that calls `run()`:

```jsx
useEffect(() => {
    run();

    return destroy;
}, []);
```

In Vue, pass it to `onUnmounted`:

```js
onUnmounted(destroy);
```

It stops listening for clicks and removes the modal and the embedded styles, closing the modal first if it's open. Your mailto links then open the device's email app, as they do without mailtoUI. A stylesheet you linked yourself and your own event listeners stay.

It applies to the whole page, whichever component calls it, and is safe to call at any time, even when mailtoUI isn't running. If a router restores a cached page that still holds the modal, call it again to remove that copy. To start again, call `run()` with every option you need: it doesn't read the script tag's `data-options` again.

### With a strict Content Security Policy

By default, mailtoUI embeds its styles in a `<style>` element, which a `style-src` without `'unsafe-inline'` blocks. Link the stylesheet instead, pinned to the same major version as the script, and set `embedStyles: false`:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/mailtoui@2/dist/mailtoui.css" />

<script
    defer
    src="https://cdn.jsdelivr.net/npm/mailtoui@2/dist/mailtoui-min.js"
    data-options='{ "embedStyles": false }'
></script>
```

Your policy then needs the CDN's origin in `script-src` and `style-src`, and nothing inline:

```http
Content-Security-Policy: script-src https://cdn.jsdelivr.net; style-src https://cdn.jsdelivr.net
```

From npm, import the stylesheet with your bundler, so it ships with your own CSS:

```js
import 'mailtoui/mailtoui.css';
import { run } from 'mailtoui';

run({ embedStyles: false });
```

The email apps' brand colors are set from script through the CSSOM, which `style-src` doesn't restrict, so they need nothing more.

## Options

Pass options to `run()`:

```js
run({ closeOnSelect: false, texts: { copy: 'Copy address' } });
```

or, with the script tag, as JSON in its `data-options` attribute:

```html
<script
    defer
    src="https://cdn.jsdelivr.net/npm/mailtoui@2/dist/mailtoui-min.js"
    data-options='{ "closeOnSelect": false, "texts": { "copy": "Copy address" } }'
></script>
```

An unknown option, a value of the wrong type, or malformed JSON stops mailtoUI with an error that names the problem, so a typo never goes unnoticed. A 1.x option name throws an error that names its replacement. An option passed as `undefined` keeps its default.

With `defer`, an inline script after the tag runs before mailtoUI has loaded. Put your options in `data-options` instead, or call `MailtoUI.run({...})` from a `DOMContentLoaded` listener.

| Option           | Type    | Default           | Description                                                                                                                                                                                                                                                                    |
| ---------------- | ------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `linkClass`      | string  | `"mailtoui"`      | The class that marks your mailto links.                                                                                                                                                                                                                                        |
| `closeOnSelect`  | boolean | `true`            | Close the modal when an email app is selected.                                                                                                                                                                                                                                 |
| `enableOnMobile` | boolean | `false`           | Show the modal on touch-first devices (phones, and tablets without a trackpad) too. When it's off, they skip the modal and open the email app on the device.                                                                                                                   |
| `outlookAccount` | string  | `"personal"`      | Which Outlook the Outlook email app opens: `"personal"` for Outlook.com, Hotmail, and Live accounts, or `"work"` for work and school (Microsoft 365) accounts.                                                                                                                 |
| `theme`          | string  | `"auto"`          | The modal's colors: `"auto"` follows the visitor's system setting, `"light"` or `"dark"` pins one, and `"page"` follows your page's own `color-scheme`, so a site with its own light and dark switch never calls `run()` again. A page that sets no `color-scheme` gets light. |
| `embedStyles`    | boolean | `true`            | Embed the modal's stylesheet in the page. Set it to `false` to link `dist/mailtoui.css` yourself, for example under a strict Content Security Policy.                                                                                                                          |
| `texts`          | object  | The English texts | The modal's texts, listed in [Texts](#texts). Any text you leave out keeps its default.                                                                                                                                                                                        |

### Texts

Set only the texts you want to change, for example to translate the modal:

```js
run({ texts: { title: 'Escribir un correo', copy: 'Copiar', copied: 'Copiado' } });
```

| Text                   | Default                                        | Where it shows                                                                                                         |
| ---------------------- | ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `title`                | `"New email"`                                  | The modal title.                                                                                                       |
| `instruction`          | `"Select an email app to write your message."` | The line under the title, which screen readers also announce as the dialog's description. An empty text leaves it out. |
| `subject`              | `"Subject:"`                                   | Before the subject in the header, when the link has one.                                                               |
| `gmail`                | `"Gmail"`                                      | The Gmail email app.                                                                                                   |
| `outlook`              | `"Outlook"`                                    | The Outlook email app.                                                                                                 |
| `yahoo`                | `"Yahoo Mail"`                                 | The Yahoo Mail email app.                                                                                              |
| `deviceApp`            | `"Email app on this device"`                   | The email app on the visitor's device.                                                                                 |
| `copy`                 | `"Copy"`                                       | The copy button. An empty text leaves only its icon.                                                                   |
| `copyAll`              | `"Copy all"`                                   | The copy button when the link has several addresses. An empty text leaves only its icon.                               |
| `copyLabel`            | `"Copy address"`                               | The copy button's accessible name, which screen readers announce, whether its word shows or not.                       |
| `copyAllLabel`         | `"Copy all addresses"`                         | The accessible name of the copy button for several addresses.                                                          |
| `copied`               | `"Copied"`                                     | What screen readers announce once the address is copied.                                                               |
| `close`                | `"Close"`                                      | The close button's accessible name, which screen readers announce.                                                     |
| `moreRecipients`       | `"More recipients: {count}"`                   | The accessible name of the recipients chip, such as `+2`; `{count}` is the number of addresses it hides.               |
| `recipientCount`       | `"{count} recipients, scroll for more"`        | Below a list of more than three addresses; `{count}` is the number of addresses.                                       |
| `ccNotSupported`       | `"Cc not supported"`                           | Under Outlook, when the link has cc, which Outlook ignores.                                                            |
| `bccNotSupported`      | `"Bcc not supported"`                          | Under Outlook, when the link has bcc.                                                                                  |
| `ccAndBccNotSupported` | `"Cc and bcc not supported"`                   | Under Outlook, when the link has both.                                                                                 |

Texts are plain text: HTML tags and entities show as written. An unknown text or one that isn't a string throws.

## Events

mailtoUI fires these events:

| Event              | Fired on                      | When                                                                                                                                                                                             |
| ------------------ | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `mailtoui:open`    | The modal                     | The modal opens.                                                                                                                                                                                 |
| `mailtoui:close`   | The modal                     | The modal closes, however it closes. When a router removed the open modal, it fires on the document at the next mailto link click, whether or not that click opens the modal, or at `destroy()`. |
| `mailtoui:compose` | The selected email app's link | An email app is selected.                                                                                                                                                                        |
| `mailtoui:copy`    | The copy button               | The address is copied to the clipboard.                                                                                                                                                          |

They bubble, so listen for them on `document`:

```js
document.addEventListener('mailtoui:compose', (event) => {
    // mailtoui-gmail, mailtoui-outlook, mailtoui-yahoo, or mailtoui-device-app
    console.log('Composing with', event.target.id);
});
```

The modal is a `<dialog>` with the id `mailtoui-modal`, created at the first mailto link click, not when the script runs, and rebuilt after every later `run()`, so listeners on its own elements don't last.

To open it from your own code, for example from a button, call `click()` on a mailto link that mailtoUI handles: one with your link class (`mailtoui` unless you set `linkClass`), on the link or an element around it. The link must be on the page, though it can be hidden, since mailtoUI listens for clicks on the document. It then behaves as a visitor's click does: on touch-first devices it opens the device's email app instead, unless `enableOnMobile` is on. While the modal is open, a click on any such link does nothing, scripted ones included, so the open modal stays as it is. With a link and a button like these:

```html
<a id="contact-link" class="mailtoui" href="mailto:tony.stark@example.com" hidden>Contact Tony</a>
<button id="contact-button" type="button">Contact us</button>
```

open it from the button:

```js
document.querySelector('#contact-button').addEventListener('click', () => {
    document.querySelector('#contact-link').click();
});
```

To close it from your own code, for example before a single-page app changes page, call its `close()`, which fires `mailtoui:close` as every other way of closing does:

```js
document.querySelector('#mailtoui-modal[open]')?.close();
```

## Theming

The modal follows the visitor's light or dark setting by default; the [`theme`](#options) option pins it or hands it to your page. To change its look, override these custom properties on `.mailtoui-modal`, not on `:root`. Each color takes a `light-dark()` pair, so one value serves both schemes, or a plain color for both. The modal's classes and custom properties are always named `mailtoui-*`, whatever your `linkClass` is.

```css
.mailtoui-modal {
    --mailtoui-accent-color: light-dark(#1d4ed8, #93c5fd);
    --mailtoui-modal-radius: 8px;
}
```

| Property                                                                       | Default                                                 | What it colors                                                                                                        |
| ------------------------------------------------------------------------------ | ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `--mailtoui-surface-color`                                                     | `light-dark(#fff, #1c1c1f)`                             | The modal, the copy button, the recipients list, and the device's email app tile while its row is hovered or focused. |
| `--mailtoui-ink-color`                                                         | `light-dark(#18181b, #f4f4f5)`                          | The text.                                                                                                             |
| `--mailtoui-muted-color`                                                       | `light-dark(#71717a, #a1a1aa)`                          | The header lines, the notes, the icons, the recipient count, and the footer.                                          |
| `--mailtoui-line-color`                                                        | `light-dark(#e4e4e7, #2e2e33)`                          | The borders, and the copy button and recipients chip on hover.                                                        |
| `--mailtoui-field-color`                                                       | `light-dark(#f4f4f5, #2e2e34)`                          | The copy field, the device's email app tile, and the recipients chip.                                                 |
| `--mailtoui-hover-color`                                                       | `light-dark(#f4f4f5, #27272b)`                          | An email app row on hover or keyboard focus, and the close button on hover.                                           |
| `--mailtoui-accent-color`                                                      | `light-dark(#18181b, #f4f4f5)`                          | The keyboard focus ring.                                                                                              |
| `--mailtoui-success-color`                                                     | `light-dark(#15803d, #4ade80)`                          | The check that shows once the address is copied.                                                                      |
| `--mailtoui-backdrop-color`                                                    | `light-dark(rgba(9, 9, 11, 0.42), rgba(0, 0, 0, 0.62))` | The page behind the modal.                                                                                            |
| `--mailtoui-gmail-color`, `--mailtoui-outlook-color`, `--mailtoui-yahoo-color` | `#d93025`, `#0078d4`, `#6001d2`                         | The email apps' letter tiles, behind white letters.                                                                   |
| `--mailtoui-modal-radius`                                                      | `14px`                                                  | The modal's corners.                                                                                                  |
| `--mailtoui-animation-speed`                                                   | `0.2s`                                                  | How long the modal takes to appear.                                                                                   |

The modal and your page keep their styles apart: your page's CSS doesn't change the modal, and the modal's CSS doesn't change your page. mailtoUI scopes its rules to the dialog's id, so to restyle a part on purpose, scope your rule the same way, as in `#mailtoui-modal .mailtoui-email-app { … }`. The styles are embedded at the top of `<head>`, so your rule wins. Overrides inside a CSS `@layer` (Tailwind v4, for example) lose to mailtoUI's unlayered styles, so write them unlayered.

To link the stylesheet yourself instead of having it embedded, set `embedStyles: false` and load `dist/mailtoui.css`, which is exactly the stylesheet the script would embed:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/mailtoui@2/dist/mailtoui.css" />
```

With a bundler, import it as `mailtoui/mailtoui.css`.

## Good to know

- **Browser support:** Chrome and Edge 123, Opera 109, Firefox 121, Safari 17.5, and later versions. The copy button needs HTTPS, because the Clipboard API does; on plain HTTP it's left out.
- **Load the library once per page.** With Turbo, htmx boost, or Astro view transitions, which re-run `<body>` scripts on every visit, put the script tag in `<head>` with `defer`.
- **Script loaders** that run the tag without a current script (Cloudflare Rocket Loader, WordPress delay-JS plugins) stop it with an error, and `MailtoUI` stays undefined. Exclude the tag from the loader (for example with `data-cfasync="false"`) or use the npm package.
- **Content Security Policy:** with the default `embedStyles: true`, `style-src` must allow the embedded `<style>` element. To need only the stylesheet's origin instead, link it as [With a strict Content Security Policy](#with-a-strict-content-security-policy) shows. mailtoUI builds the modal without parsing HTML, so it works under Trusted Types enforcement.
- **`theme: 'page'`** follows the `color-scheme` of your page. A site whose dark mode only sets a class needs a rule that sets `color-scheme` with it, such as `.dark { color-scheme: dark; }`.
- **Outlook** opens without the link's cc and bcc, which Outlook ignores in a compose link. Personal and work accounts sign in at different sites, so set `outlookAccount` to `"work"` if your visitors mostly use Microsoft 365.
- **Mailto links** follow RFC 6068: write `%` as `%25` and `&` inside a value as `%26`. A link with parameters but no `?`, a second `subject` or `body`, or a parameter without `=` throws instead of being guessed at. An unencoded `&` followed by text containing `=` (`a & b=c`) reads as another field, and the rest is dropped.
- **Routers:** a router that swaps `<head>` removes the embedded styles until the next mailto link click, which embeds them again.
- **TypeScript:** no type declarations ship, so add `declare module 'mailtoui'`.

## Upgrading from 1.x

2.0 is a major release with breaking changes, so upgrading takes more than a new version number. Check your options against [Renamed and removed options](#renamed-and-removed-options), then the [other changes](#other-changes) that may affect your page.

To stay on 1.x, pin `mailtoui@1` in your CDN URL, which loads 1.0.4, the last 1.x release. 1.x is no longer maintained. Versions before 1.0.4 insert the link's address as HTML, so a crafted mailto link can run script when the modal opens; 1.0.4 and 2.x fix it.

### Renamed and removed options

Each 1.x option name in this table stops mailtoUI with an error that names its replacement.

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
- The default texts changed: the title reads "New email", the email apps read "Gmail", "Outlook", "Yahoo Mail", and "Email app on this device", and once the address is copied, the copy button shows a check while its word stays, and screen readers hear "Copied". Set [`texts`](#texts) to keep your own.
- Texts are plain text, so HTML tags and entities show as written (1.x stripped tags).
- The modal is redesigned, and rebuilt as a native `<dialog>`: a list of email apps with letter tiles, a line under the title telling visitors what to do, the subject in the header, and a light and a dark look. Its markup, classes, and custom properties are all new, so CSS written for the 1.x modal no longer applies; start again from the properties in [Theming](#theming).
- Sass variables became custom properties, listed in [Theming](#theming).
- A link to several addresses shows the first one and a recipients chip, such as `+2`, that lists them all, and the copy button reads "Copy all" and copies them all.
- Outlook's row says so when the link has cc or bcc, which Outlook ignores.
- To ship your own stylesheet, set `embedStyles: false` and link `dist/mailtoui.css`. An element with the id `mailtoui-styles` no longer stops the styles from being embedded.
- `mailtoui:copy` fires on the copy button, not on the address element.
- The footer links to the mailtoUI website in a new tab.
- Custom modal templates are no longer supported: mailtoUI always builds its own modal, so remove yours from the page.
- `linkClass` only marks your links. The modal's ids and classes are always `mailtoui-*`, so with `linkClass: 'contact'`, CSS written for `.contact-modal` must target `.mailtoui-modal`.
- The email apps' ids name the app: `mailtoui-gmail`, `mailtoui-outlook`, `mailtoui-yahoo`, and `mailtoui-device-app`, instead of `mailtoui-button-1` to `mailtoui-button-4`.
- On plain HTTP the copy button is left out; 1.x copied through the deprecated `execCommand`.
- Touch-first devices (phones, and tablets without a trackpad) count as mobile.
- A link with the class must be a real `mailto:` link; one with another `href` is left alone.
- Mailto fields are now decoded, so a literal `%` (`subject=50% off`) must be written `%25`, and `&` inside a value `%26`. A link with parameters but no `?`, a second `subject` or `body`, or a parameter without `=` (`mailto:a@example.com?cc`) throws.
- Script loaders that leave `document.currentScript` empty stop the library, as [Good to know](#good-to-know) explains.
