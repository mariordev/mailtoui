# MailtoUI 1.x

> [!WARNING]
> 1.x is legacy and gets security fixes only. Versions before 1.0.4 insert the mailto link's address as HTML, so a crafted link can run script when the modal opens. Use 1.0.4 or later, or [upgrade to 2.x](../v2/README.md#upgrading-from-1x), which fixes it too.

## What is MailtoUI?

MailtoUI is an [open source](https://github.com/mariordev/mailtoui) JavaScript library that enhances your mailto links with a convenient user interface. It gives your users the flexibility to compose a new message using a browser-based email client _or_ their default local email app. MailtoUI is written in vanilla JavaScript, so it's lean, with no dependencies to worry about. It works across virtually all devices and modern browsers for desktop and mobile.

MailtoUI is ideal for static sites or any other site where you don't want to spend time setting up a "Contact us" form. Drop the MailtoUI script into any page where you want to use it, enable your links, and your users get a better, more flexible experience on your site.

### Motivation

We've all done it at some point. You visit a site, you want to contact someone. You click on the mailto link, only to open the default local email app, which you most likely don't use. You then have to close the email app, go back to the site, copy the email address, go to your browser-based email client, compose a new email, and finally paste in the email address. There's got to be a better way!

## Installation

### CDN

The easiest way to load MailtoUI is from a CDN. Add it to the bottom of your page, just before the closing `</body>` tag. `mailtoui@1` loads the latest 1.x release, so you get its security fixes.

```html
<body>
    ...
    <script src="https://cdn.jsdelivr.net/npm/mailtoui@1/dist/mailtoui-min.js"></script>
</body>
```

### Download

Alternatively, [download mailtoui-min.js](https://cdn.jsdelivr.net/npm/mailtoui@1/dist/mailtoui-min.js) and load it at the bottom of your page, just before the closing `</body>` tag.

```html
<body>
    ...
    <script src="your/path/to/mailtoui-min.js"></script>
</body>
```

### Loading MailtoUI at the top

To load MailtoUI at the top of your page, add the `defer` **or** `async=false` attribute to the script tag. Either one defers MailtoUI until the page has been parsed.

```html
<head>
    ...
    <script src="your/path/to/mailtoui-min.js" defer></script>
    <!-- OR -->
    <script src="your/path/to/mailtoui-min.js" async="false"></script>
</head>
```

### npm

MailtoUI is also available on npm and can be installed with `npm` or `yarn`.

```sh
# install using npm
npm i mailtoui@1

# or using yarn
yarn add mailtoui@1
```

## Usage

After adding MailtoUI to your page with the `<script>` tag, attach the mailto links on the page to MailtoUI by adding the `mailtoui` class to each one.

```html
<a class="mailtoui" href="mailto:tony.stark@example.com">Tony</a>
<a class="mailtoui" href="mailto:pepper.potts@example.com">Pepper</a>
```

That's it. Your mailto links are now ready to use MailtoUI. Save your work and reload the page. MailtoUI runs itself on page load, recognizing each mailto link, and renders the UI whenever a mailto link is clicked.

> [!TIP]
> In the unlikely event that the `mailtoui` class collides with your own CSS, you can change it with the [`linkClass`](#linkclass) option.

### Running MailtoUI manually

When you install MailtoUI with npm or yarn, it can't run itself on page load, as it does from the `<script>` tag. MailtoUI supports the `require` method of loading modules. Load MailtoUI into your script and run it once the DOM is ready. With Vue.js, for example, that's the `mounted()` method:

```html
<div id="app">
    <a class="mailtoui" :href="mailtoHref">{{ email }}</a>
</div>
```

```js
const Vue = require('path/to/your/node_modules/vue/dist/vue.js');
const MailtoUI = require('path/to/your/node_modules/mailtoui/dist/mailtoui-min.js');

var app = new Vue({
    el: '#app',
    data: {
        email: 'supergirl@example.com'
    },
    computed: {
        mailtoHref: function () {
            return 'mailto:' + this.email;
        }
    },
    mounted() {
        MailtoUI.run(); // <--- Run MailtoUI manually
    }
});
```

## Options

Options change the behavior and the appearance of MailtoUI to fit your needs. Set them with a `data-options` attribute holding a JSON string on the `<script>` tag, _or_ pass a JavaScript object to the MailtoUI `run()` method.

| Option                                        | Type    | Default                  | Description                                                                                              |
| --------------------------------------------- | ------- | ------------------------ | -------------------------------------------------------------------------------------------------------- |
| [`autoClose`](#autoclose)                     | Boolean | `true`                   | If `true`, the modal closes when an email client choice is clicked. It has no effect when clicking Copy. |
| [`linkClass`](#linkclass)                     | String  | `mailtoui`               | The class name used on mailto links attached to MailtoUI.                                                |
| `title`                                       | String  | `Compose new email with` | The title of the modal.                                                                                  |
| [`buttonText1`](#buttontext-options)          | String  | `Gmail in browser`       | Text displayed on button 1.                                                                              |
| [`buttonText2`](#buttontext-options)          | String  | `Outlook in browser`     | Text displayed on button 2.                                                                              |
| [`buttonText3`](#buttontext-options)          | String  | `Yahoo in browser`       | Text displayed on button 3.                                                                              |
| [`buttonText4`](#buttontext-options)          | String  | `Default email app`      | Text displayed on button 4.                                                                              |
| [`buttonTextCopy`](#buttontext-options)       | String  | `Copy`                   | Text displayed on the Copy button.                                                                       |
| [`buttonTextCopyAction`](#buttontext-options) | String  | `Copied!`                | Text displayed on the Copy button when clicked.                                                          |
| [`buttonIcon1`](#buttonicon-options)          | String  | Embedded                 | URL to an SVG file for the button 1 icon.                                                                |
| [`buttonIcon2`](#buttonicon-options)          | String  | Embedded                 | URL to an SVG file for the button 2 icon.                                                                |
| [`buttonIcon3`](#buttonicon-options)          | String  | Embedded                 | URL to an SVG file for the button 3 icon.                                                                |
| [`buttonIcon4`](#buttonicon-options)          | String  | Embedded                 | URL to an SVG file for the button 4 icon.                                                                |
| [`buttonIconCopy`](#buttonicon-options)       | String  | Embedded                 | URL to an SVG file for the Copy button icon.                                                             |
| `disableOnMobile`                             | Boolean | `true`                   | If `true`, MailtoUI is disabled on mobile devices, including tablets.                                    |

### autoClose

If you set `autoClose` to `false`, the MailtoUI modal stays open after clicking any of the email client choices.

```html
<script src="mailtoui-min.js" data-options='{ "autoClose": false }'></script>
```

### linkClass

Use the `linkClass` option to change the class that attaches mailto links to MailtoUI. This can be handy in the unlikely event that the default `mailtoui` class collides with your own CSS.

```html
<a class="superhero" href="mailto:thor@example.com">Thor</a>
...
<script src="mailtoui-min.js" data-options='{ "linkClass": "superhero" }'></script>
```

If you set a custom link class, use the same class on your mailto links. For example, with `linkClass` set to `superhero`, your mailto links must have the class `superhero`, as shown above.

### buttonText options

The `buttonText1` to `buttonText4`, `buttonTextCopy`, and `buttonTextCopyAction` options take the text displayed on the button. For example, to change the text on the Outlook button, use the `buttonText2` option.

```html
<script src="mailtoui-min.js" data-options='{ "buttonText2": "Outlook" }'></script>
```

### buttonIcon options

The `buttonIcon1` to `buttonIcon4` and `buttonIconCopy` options take a URL that points to a valid SVG file to use as the button icon. For example, to change the icon on the Copy button, use the `buttonIconCopy` option.

```html
<script src="mailtoui-min.js" data-options='{ "buttonIconCopy": "/path/to/your/other-icon.svg" }'></script>
```

The URL can be absolute or relative. An absolute URL must be on your own domain: an SVG file hosted on a different domain is blocked by the browser's CORS policy and doesn't work. In other words, host your own SVG files.

### Setting options at run time

When running MailtoUI manually, pass any of the options above as a JavaScript object to the MailtoUI `run()` method.

```js
const MailtoUI = require('path/to/your/node_modules/mailtoui/dist/mailtoui-min.js');

MailtoUI.run({ autoClose: false, linkClass: 'superhero' });
```

## Custom CSS

Change the look of MailtoUI to match your site's branding by overriding a few MailtoUI classes in your own CSS. Here's an example of a dark theme.

```css
/* Dark theme */
.mailtoui-modal {
    background-color: rgba(250, 250, 250, 0.5);
    color: #fff;
}

.mailtoui-modal-head {
    background-color: #21262c;
}

.mailtoui-modal-title {
    color: #fff;
}

.mailtoui-modal-close:focus,
.mailtoui-modal-close:hover {
    color: #fff;
}

.mailtoui-modal-body {
    background-color: #373b41;
}

.mailtoui-button:focus .mailtoui-button-content {
    background-color: #d8dcdf;
    color: #333;
}

.mailtoui-button-content,
.mailtoui-button-copy {
    background-color: #63676b;
    color: #fff;
}

.mailtoui-button-content:hover,
.mailtoui-button-content:focus,
.mailtoui-button-copy:hover,
.mailtoui-button-copy:focus {
    background-color: #d8dcdf;
    color: #333;
}

.mailtoui-button-copy-clicked,
.mailtoui-button-copy-clicked:hover,
.mailtoui-button-copy-clicked:focus {
    background-color: #1f9d55;
    color: #fff;
}

.mailtoui-email-address {
    background-color: #909295;
    color: #21262c;
}
/* End dark theme */
```

The link class is the prefix of the default MailtoUI CSS. If you set a custom link class with the `linkClass` option, use it as the prefix in your overriding CSS. For example, with `linkClass` set to `superhero`, every class in the code above begins with `.superhero-` instead of `.mailtoui-`.

## Events

MailtoUI fires a few events to make it easier to integrate with your code, as the user interacts with the modal.

| Event     | Element id                                                                         | Description                                         |
| --------- | ---------------------------------------------------------------------------------- | --------------------------------------------------- |
| `open`    | `mailtoui-modal`                                                                   | The modal has opened.                               |
| `close`   | `mailtoui-modal`                                                                   | The modal has closed.                               |
| `compose` | `mailtoui-button-1`, `mailtoui-button-2`, `mailtoui-button-3`, `mailtoui-button-4` | An email client choice has been clicked.            |
| `copy`    | `mailtoui-email-address`                                                           | The email address has been copied to the clipboard. |

For example, to do something when the Gmail button is clicked, listen for the `compose` event on that button:

```js
var gmail = window.document.getElementById('mailtoui-button-1');

gmail.addEventListener(
    'compose',
    function (event) {
        // do your thing...
    },
    false
);
```

If you set a custom class name with the [`linkClass`](#linkclass) option, replace `mailtoui` with your class name in the id passed to `getElementById()`.

## URI scheme

MailtoUI supports the most commonly used mailto header fields, so it works with the mailto links you may already have on your page with any of these parameters:

- `subject`
- `cc`\*
- `bcc`\*
- `body`

These fields must follow the mailto URI scheme's encoding rules, as specified in [RFC 6068](https://www.rfc-editor.org/rfc/rfc6068). For more about mailto links, see MDN's [email links](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Creating_links#email_links).

\* Outlook doesn't support the `cc` and `bcc` fields in mailto links.

For examples with these parameters, see [Examples](#examples).

## Accessibility and responsiveness

MailtoUI is built with accessibility and responsiveness in mind, so it's accessible and renders properly at virtually any screen size:

- Screen readers are told when the modal opens.
- Screen readers are told when the modal closes.
- The Esc key closes the modal.
- Clicking the overlay closes the modal.
- Tabbing stays within the modal while it's open.
- The default styling uses high-contrast colors.
- The modal's size adjusts to the screen size.
- The modal scrolls when the screen is too small to show all of it.
- When the modal closes, focus returns to the element that had it before.

## Examples

Mailto links attached to MailtoUI, with each of the fields.

With a subject:

```html
<a class="mailtoui" href="mailto:user1@example.com?subject=Hi%20there!">With subject</a>
```

With cc:

```html
<a class="mailtoui" href="mailto:user2@example.com?cc=user3@example.com">With cc</a>
```

With multiple bcc addresses (the same works with cc):

```html
<a class="mailtoui" href="mailto:user3@example.com?bcc=user1@example.com,user5@example.com">With multiple bcc</a>
```

With a body:

```html
<a class="mailtoui" href="mailto:user4@example.com?body=Hope%20you're%20doing%20well.">With body</a>
```

With all fields:

```html
<a
    class="mailtoui"
    href="mailto:user5@example.com,user2@example.com?subject=Winter%20is%20coming&amp;cc=user3@example.com,user4@example.com&amp;bcc=user1@example.com&amp;body=Fear%20cuts%20deeper%20than%20swords."
    >With all fields</a
>
```

With no fields, which is a valid mailto link too:

```html
<a class="mailtoui" href="mailto:">With no fields</a>
```
