---
layout: home

hero:
    text: '<span class="hero-mailto">mailto:</span> links your website visitors can actually use'
    tagline: Each mailto link opens a menu to compose in Gmail, Outlook, Yahoo Mail, or the email app on their device, or to copy the email address.
    actions:
        - theme: brand
          text: Get started
          link: /v2/
        - theme: alt
          text: View on GitHub
          link: https://github.com/mariordev/mailtoui

features:
    - icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>'
      title: Their email, their way
      details: Most people don't use the email app on their device and get annoyed when it opens.
    - icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M15 9V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h4"/></svg>'
      title: Copy the address
      details: Copied in one step, for anyone who would rather copy and paste. No judgment.
    - icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/><path d="M16 8 2 22M17.5 15H9"/></svg>'
      title: No dependencies
      details: About 7 kB gzipped. One script tag or one import. That's it!
    - icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="7.5" r="0.75"/><path d="m7.5 10 4.5 1 4.5-1M12 11v3l-2.5 4M12 14l2.5 4"/></svg>'
      title: Accessible & themeable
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

then import it and call `run()`:

```js
import { run } from 'mailtoui';

run();
```

Using React or Vue? Call `run()` once your app has mounted, as [In a framework](/v2/#in-a-framework) shows.

## Next steps

Find the full instructions and more details in the [2.x docs](/v2/).
