<p align="center">
    <a href="https://mariordev.github.io/mailtoui/">
        <picture>
            <source media="(prefers-color-scheme: dark)" srcset="docs/public/wordmark-dark.svg">
            <img src="docs/public/wordmark-light.svg" width="300" alt="mailtoUI">
        </picture>
    </a>
</p>

<p align="center">A simple way to enhance your mailto links with a convenient user interface.</p>

<p align="center">
    <a href="https://github.com/mariordev/mailtoui/releases"><img src="https://img.shields.io/npm/v/mailtoui.svg" alt="Latest release"></a>
    <a href="https://www.npmjs.com/package/mailtoui"><img src="https://img.shields.io/npm/dt/mailtoui.svg" alt="Total downloads"></a>
    <a href="https://github.com/mariordev/mailtoui/blob/master/LICENSE"><img src="https://img.shields.io/github/license/mariordev/mailtoui.svg" alt="License"></a>
</p>

mailtoUI turns your mailto links into a small menu: your visitors compose a new message in Gmail, Outlook, or Yahoo Mail in the browser, open the email app on their device, or copy the address. It's ideal for static sites or any site where you'd rather not build a contact form, and it has no dependencies.

<p align="center">
    <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/public/screenshot-dark.png">
        <img src="docs/public/screenshot-light.png" width="440" alt="The mailtoUI modal, listing Gmail, Outlook, Yahoo Mail, and the email app on this device, with a copy button next to the address">
    </picture>
</p>

Try it live at [mariordev.github.io/mailtoui](https://mariordev.github.io/mailtoui/).

## Quick start

Add the script to your page and the class `mailtoui` to your mailto links:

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

Using React or Vue? Call `run()` once your app has mounted, as [In a framework](https://mariordev.github.io/mailtoui/v2/#in-a-framework) shows.

## Documentation

| Version | Status               | Docs                                                                                 |
| ------- | -------------------- | ------------------------------------------------------------------------------------ |
| 2.x     | Current              | [Website](https://mariordev.github.io/mailtoui/v2/) or [Markdown](docs/v2/README.md) |
| 1.x     | No longer maintained | [Website](https://mariordev.github.io/mailtoui/v1/) or [Markdown](docs/v1/README.md) |

Upgrading from 1.x? [Upgrading from 1.x](docs/v2/README.md#upgrading-from-1x) lists every breaking change, and the [changelog](CHANGELOG.md) has what changed in each release.

## Contributing

If you're interested in contributing to mailtoUI, please follow the directions in the [contributing docs](.github/CONTRIBUTING.md) **before working on a pull request**.

## License

[MIT](LICENSE)
