---
layout: home

hero:
    name: 'Mailto<span class="wordmark-light">UI</span>'
    text: Mailto links your visitors can actually use
    tagline: 'Each mailto link opens a menu: Gmail, Outlook, or Yahoo in the browser, the default email app, or a copy of the address.'
    actions:
        - theme: brand
          text: Get started
          link: /v2/
        - theme: alt
          text: View on GitHub
          link: https://github.com/mariordev/mailtoui

features:
    - title: Their email, their way
      details: Gmail, Outlook, and Yahoo in the browser, or the default email app.
    - title: Copy the address
      details: Copied in one step, for anyone who'd rather paste.
    - title: No dependencies
      details: About 7 kB gzipped. One script tag or one import.
    - title: Accessible and themeable
      details: Works with the keyboard and screen readers, and restyles with CSS custom properties.
---

## Quick start

Add the script and the class `mailtoui` to your mailto links:

```html
<a class="mailtoui" href="mailto:tony.stark@example.com">Contact Tony</a>

<script defer src="https://cdn.jsdelivr.net/npm/mailtoui@2/dist/mailtoui-min.js"></script>
```

Or install it from npm:

```sh
npm install mailtoui
```

```js
import { run } from 'mailtoui';

run();
```

Everything else is in the [2.x docs](/v2/).
