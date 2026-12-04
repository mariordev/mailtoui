import { inBrowser } from 'vitepress';
import DefaultTheme from 'vitepress/theme';
import { h } from 'vue';
import { run } from '../../../src/index.js';
import HeroDemo from './HeroDemo.vue';
import VersionMenu from './VersionMenu.vue';
import './style.css';

export default {
    extends: DefaultTheme,
    Layout: () => h(DefaultTheme.Layout, null, { 'home-hero-image': () => h(HeroDemo) }),
    enhanceApp({ app, router }) {
        // Registered by name, since the nav config refers to its components that way. Before
        // the browser check, so prerendered pages carry the right label.
        app.component('VersionMenu', VersionMenu);

        // Pages are prerendered in Node, where there's no document.
        if (!inBrowser) {
            return;
        }

        // The demos are the point of the site, so phones get the modal too. VitePress's
        // appearance switch sets color-scheme on <html>, which theme 'page' follows, so the
        // modal changes with it and run() never needs calling again.
        run({ theme: 'page', enableOnMobile: true });

        // The modal lives outside the app, so a new page would open under it. Closed as the
        // library closes it, which fires mailtoui:close. onBeforePageLoad, not
        // onBeforeRouteChange, because only it runs for browser back and forward as well as
        // for link clicks.
        router.onBeforePageLoad = () => {
            document.querySelector('dialog.mailtoui-modal[open]')?.close();
        };
    }
};
