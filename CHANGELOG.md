# Changelog

All notable changes to mailtoUI are documented in this file. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

This project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.1.0](https://github.com/mariordev/mailtoui/releases/tag/v2.1.0) - 2026-12-12

### Added

- `destroy()` (`MailtoUI.destroy()` with the script tag) removes mailtoUI from the page: its listeners, its embedded styles, and the modal, for single-page apps that mount and unmount it. `run()` starts it again ([#50](https://github.com/mariordev/mailtoui/issues/50)).

## [2.0.1](https://github.com/mariordev/mailtoui/releases/tag/v2.0.1) - 2026-12-04

### Added

- The guide shows how to open the modal from your own code, by clicking a mailto link from a script.

### Fixed

- While the modal is open, a script's click on another mailto link mailtoUI handles no longer opens the device's email app behind it.
- The ES module build and the standalone stylesheet open with the same license banner as the script-tag build, so a copy of any of them keeps its version and license notice.
- The banner writes the name as mailtoUI.

## [2.0.0](https://github.com/mariordev/mailtoui/releases/tag/v2.0.0) - 2026-12-04

A modernized release with breaking changes. [Upgrading from 1.x](https://mariordev.github.io/mailtoui/v2/#upgrading-from-1x) lists each one.

### Security

- The mailto address and option texts are set as text, not HTML. In 1.0.3 and earlier, a crafted mailto link could run script when the modal opened.
- The modal is built element by element, never from HTML strings, so it works under Trusted Types enforcement.
- The web email apps open with `noreferrer`, so they don't learn which page the visitor came from.

### Added

- An ES module build (`import { run } from 'mailtoui'`), next to the script-tag build that now exposes `MailtoUI.run()`.
- A redesigned modal: a native `<dialog>` that lists the email apps with letter tiles in their brand colors, tells visitors what to do under its title, shows the subject in its header, and has a light and a dark look.
- The `theme` option: the visitor's system setting by default, light, dark, or the page's own `color-scheme`.
- A link to several addresses shows the first one and a recipients chip, such as `+2`, that lists them all, and "Copy all" copies them all.
- Outlook's row notes when the link's cc or bcc won't reach it.
- A standalone `dist/mailtoui.css` (`mailtoui/mailtoui.css`) for sites that link the stylesheet themselves, with `embedStyles: false`.
- Theming through a short set of `--mailtoui-*` CSS custom properties.
- The modal and your page keep their styles apart: your page's CSS no longer changes the modal, and the modal's CSS doesn't change your page. Restyle a part on purpose with `#mailtoui-modal .mailtoui-*`.
- Keyboard focus stays inside the modal while it's open and returns to the link on close, the page behind it doesn't scroll, and screen readers announce a copy.
- A website with live demos and a Playground for every option at [mariordev.github.io/mailtoui](https://mariordev.github.io/mailtoui/), replacing mailtoui.com. The docs for each major version are Markdown in `docs/`, which the site is built from.

### Changed

- Events are prefixed with `mailtoui:` and bubble, so they can be handled on `document`.
- Options are renamed: `disableOnMobile` is now `enableOnMobile`, with the opposite meaning, and `autoClose` is now `closeOnSelect`. The texts moved into one `texts` object (`texts.title`, `texts.gmail`, `texts.copy`, and so on), where each text you leave out keeps its default. A 1.x option name throws an error that names its replacement.
- The email apps read "Gmail", "Outlook", "Yahoo Mail", and "Email app on this device", the title reads "New email", and their ids name the app (`mailtoui-gmail`, not `mailtoui-button-1`).
- `linkClass` only marks links. The modal's ids and classes are always `mailtoui-*`, whatever `linkClass` is.
- Unknown or invalid options throw an error that names the problem, and every error starts with "MailtoUI:".
- Copying uses the Clipboard API, and is left out on plain HTTP.
- Mobile is detected with a media query, so tablets without a trackpad count as mobile.
- Outlook opens the compose page for personal accounts (Outlook.com), or for work and school accounts (Microsoft 365) with `outlookAccount: 'work'`. 1.x opened the work and school page, which opens no message for a personal account.
- The modal grows in subtly, over 0.2s instead of 0.4s, and only fades in when reduced motion is on.
- Copying shows a check on the copy button for a moment, and the button's word no longer changes.
- The footer is the mailtoUI wordmark, linking to the new website, since mailtoui.com is no longer the project's.
- `mailtoui:copy` fires on the copy button.
- The build moved from gulp and browserify to Vite, with tests in Vitest.
- Supported browsers are Chrome and Edge 123, Firefox 121, Safari 17.5, and later versions.

### Removed

- The icon options (`buttonIcon1` to `buttonIcon4`, and `buttonIconCopy`).
- Custom modal templates. mailtoUI always builds its own modal.
- Turning off the embedded styles with an element whose id is `mailtoui-styles`. Use `embedStyles: false`.
- The 1.x custom properties and classes, replaced by the new modal's.

### Fixed

- Mailto links added to the page after it loads open the modal ([#15](https://github.com/mariordev/mailtoui/issues/15)).
- A client button opens one tab, and calling `run()` again never stacks listeners ([#12](https://github.com/mariordev/mailtoui/issues/12)).
- Importing the library in a bundler works ([#47](https://github.com/mariordev/mailtoui/issues/47)).
- Options are read from the script tag that loaded the library, not from the page's last script ([#10](https://github.com/mariordev/mailtoui/issues/10)).
- Compose URLs leave out empty fields and encode the rest, following RFC 6068 ([#11](https://github.com/mariordev/mailtoui/issues/11)).
- The copy button no longer throws an error ([#20](https://github.com/mariordev/mailtoui/issues/20)).
- Pressing Esc before the modal has opened no longer throws an error.

## [1.0.4](https://github.com/mariordev/mailtoui/releases/tag/v1.0.4) - 2026-12-03

### Security

- Fixed a cross-site scripting (XSS) vulnerability: the email address of a mailto link was inserted into the modal as HTML, so a crafted link could run script when its modal opened. The address is now inserted as plain text.

## [1.0.3](https://github.com/mariordev/mailtoui/releases/tag/v1.0.3) - 2019-09-06

### Fixed

- Closing modal via Esc key generates an error when another modal on the page is also closed via Esc key.
- Button icon and text don't align horizontally.
- Prefix animation keyframes name to minimize possibility of collision with other css.

### Changed

- Cleaned up the demo page a bit.

## [1.0.2](https://github.com/mariordev/mailtoui/releases/tag/v1.0.2) - 2019-05-10

### Fixed

- Fixed scrollbar issue when hovering on modal's edge. (Thanks to @machida: https://github.com/mariordev/mailtoui/pull/9/commits/76b5f57c0b01a6b04c7ea8a6f9949f8eeb4129ed)

### Added

- Sass variables to aid in theming.
- `disableOnMobile` option to disable modal on mobile devices.

## [1.0.1](https://github.com/mariordev/mailtoui/releases/tag/v1.0.1) - 2019-02-12

### Fixed

- Update correct version number displayed in mailtoui-min.js header comments. No code changes.

## [1.0.0](https://github.com/mariordev/mailtoui/releases/tag/v1.0.0) - 2019-02-08

### Added

- Ability to customize the following via newly added options:
    - Modal title
    - SVG icon and text of each button
- Improved visual feedback when Copy button is clicked.
- Added a clipboard as the default Copy button icon.

### Changed

- Copy button is now on the left side to improve rendering of email address.
- Clean up css.
- Some css classes and ids have been renamed for better consistency:

    - `#mailtoui-client-gmail` -> `#mailtoui-button-1`
    - `#mailtoui-client-outlook` -> `#mailtoui-button-2`
    - `#mailtoui-client-yahoo` -> `#mailtoui-button-3`
    - `#mailtoui-client-default` -> `#mailtoui-button-4`
    - `#mailtoui-copy-button` -> `#mailtoui-button-copy`
    - `#mailtoui-copy-email-address` -> `#mailtoui-email-address`
    - `.mailtoui-client` -> `.mailtoui-button`
    - `.mailtoui-label` -> `.mailtoui-button-content`
    - `.mailtoui-label-icon` -> `.mailtoui-button-icon`
    - `.mailtoui-label-text` -> `.mailtoui-button-text`
    - `.mailtoui-copy-button` -> `.mailtoui-button-copy`

- The element id associated with the `compose` event has changed:

    - `mailtoui-client-gmail` -> `mailtoui-button-1`
    - `mailtoui-client-outlook` -> `mailtoui-button-2`
    - `mailtoui-client-yahoo` -> `mailtoui-button-3`
    - `mailtoui-client-default` -> `mailtoui-button-4`

- The element id associated with the `copy` event has changed:
    - `mailtoui-copy-email-address` -> `mailtoui-email-address`

## [0.2.2](https://github.com/mariordev/mailtoui/releases/tag/v0.2.2) - 2019-01-25

### Fixed

- Fix scrolling issue when page scroll-behavior:smooth.

## [0.2.1](https://github.com/mariordev/mailtoui/releases/tag/v0.2.1) - 2019-01-24

### Fixed

- Disable page scroll when modal is displayed.

## [0.2.0](https://github.com/mariordev/mailtoui/releases/tag/v0.2.0) - 2019-01-18

### Added

- Ability to "require" the mailtoUI module to load it into your own script.
- You can now run mailtoUI manually.
- Custom events for better integration with your own code.
- Smaller footprint, as all mailto links are handled with a single modal component

### Changed

- Move docs to its own repo.

### Removed

- Removed multiple modal components in favor of a single component.

## [0.1.14](https://github.com/mariordev/mailtoui/releases/tag/v0.1.14) - 2019-01-14

### Removed

- Removed the requirement to have an `id` assigned to each mailto link.

## [0.1.13](https://github.com/mariordev/mailtoui/releases/tag/v0.1.13) - 2019-01-10

### Changed

- Update documentation and cleanup build files. No library changes.

## [0.1.12](https://github.com/mariordev/mailtoui/releases/tag/v0.1.12) - 2019-01-07

### Fixed

- Fix flashing/scrolling issue when Copying email address in mobile.

## [0.1.11](https://github.com/mariordev/mailtoui/releases/tag/v0.1.11) - 2019-01-07

### Changed

- Refactor UI and Copy button functionality.

## [0.1.10](https://github.com/mariordev/mailtoui/releases/tag/v0.1.10) - 2019-01-05

### Fixed

Fix version number for npm release.

## [0.1.9](https://github.com/mariordev/mailtoui/releases/tag/v0.1.09) - 2019-01-05

### Fixed

- Improve email copy functionality for iOS.

## [0.1.8](https://github.com/mariordev/mailtoui/releases/tag/v0.1.08) - 2018-12-21

### Changed

- Update documentation. No changes to library.
