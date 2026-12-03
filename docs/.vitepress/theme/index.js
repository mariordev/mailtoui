import { inBrowser } from 'vitepress';
import DefaultTheme from 'vitepress/theme';
import { h } from 'vue';
import { run } from '../../../src/index.js';
import HeroDemo from './HeroDemo.vue';
import './style.css';

export default {
    extends: DefaultTheme,
    Layout: () => h(DefaultTheme.Layout, null, { 'home-hero-image': () => h(HeroDemo) }),
    enhanceApp({ router }) {
        // Pages are prerendered in Node, where there's no document.
        if (!inBrowser) {
            return;
        }

        // The demos are the point of the site, so phones get the modal too.
        run({ disableOnMobile: false });

        // The modal lives outside the app, so a new page would open under it. Escape closes
        // it through the library's own handler. onBeforePageLoad, not onBeforeRouteChange,
        // because only it runs for browser back and forward as well as for link clicks.
        router.onBeforePageLoad = () => {
            document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
        };
    }
};
