<script setup>
// The playground: every scenario as a mailto link, a panel that runs MailtoUI with the options
// it sets (kept across visits), a log of the library's events, and what a site or a router
// does to the modal.
import { onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import { destroy, run } from '../../../src/index.js';
import { defaultOptions } from '../../../src/options.js';
// As text, never ?url: VitePress takes an emitted CSS file for the site's own stylesheet and
// links it on every page in place of the theme's.
import libraryCss from '../../../src/styles.css?inline';
import { scenarioGroups, textPresets } from './playground-scenarios.js';
import { siteRunOptions } from './site-run-options.js';

const settingsStorageKey = 'mailtoui-playground-settings';
const libraryEventTypes = ['mailtoui:open', 'mailtoui:close', 'mailtoui:compose', 'mailtoui:copy'];

/** The library's own defaults, so the playground starts as a site that sets no options does. */
const defaultSettings = Object.freeze({
    theme: defaultOptions.theme,
    textPreset: 'default',
    outlookAccount: defaultOptions.outlookAccount,
    closeOnSelect: defaultOptions.closeOnSelect,
    enableOnMobile: defaultOptions.enableOnMobile,
    embedStyles: defaultOptions.embedStyles,
    siteAccentColor: false
});

const settings = reactive({ ...defaultSettings });
const logEntries = ref([]);
const addedScenarios = ref([]);
let logEntryCount = 0;
let siteSuppliedStyles = null;
let destroyTimer = null;

function logEntry(label, detail, kind = 'page') {
    logEntryCount += 1;
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    logEntries.value.unshift({ id: logEntryCount, time, label, detail, kind });
}

function onLibraryEvent(event) {
    const target = event.target === document ? 'on the document' : 'on #' + (event.target.id || event.target.className);
    logEntry(event.type, target, 'event');
}

function loadSettings() {
    try {
        return { ...defaultSettings, ...JSON.parse(localStorage.getItem(settingsStorageKey) ?? '{}') };
    } catch {
        return { ...defaultSettings };
    }
}

function applySettings() {
    document.documentElement.classList.toggle('playground-site-accent', settings.siteAccentColor);
    // With embedStyles off, the page supplies the stylesheet itself, as a site that links
    // dist/mailtoui.css does.
    if (settings.embedStyles) {
        siteSuppliedStyles?.remove();
        siteSuppliedStyles = null;
    } else if (siteSuppliedStyles === null) {
        siteSuppliedStyles = document.createElement('style');
        siteSuppliedStyles.textContent = libraryCss;
        document.head.append(siteSuppliedStyles);
    }

    // Only what differs from the defaults, so a change to a library default reaches the page.
    const changedSettings = Object.fromEntries(
        Object.entries(settings).filter(([name, value]) => value !== defaultSettings[name])
    );
    localStorage.setItem(settingsStorageKey, JSON.stringify(changedSettings));

    try {
        run({
            theme: settings.theme,
            outlookAccount: settings.outlookAccount,
            closeOnSelect: settings.closeOnSelect,
            enableOnMobile: settings.enableOnMobile,
            embedStyles: settings.embedStyles,
            texts: textPresets[settings.textPreset]
        });
        logEntry(
            'run()',
            `theme ${settings.theme}, texts ${settings.textPreset}, closeOnSelect ${settings.closeOnSelect}, enableOnMobile ${settings.enableOnMobile}, embedStyles ${settings.embedStyles}`,
            'run'
        );
    } catch (error) {
        logEntry('run() threw', error.message, 'error');
    }
}

function resetSettings() {
    Object.assign(settings, defaultSettings);
}

function addLink() {
    const linkNumber = addedScenarios.value.length + 1;
    addedScenarios.value.push({
        name: `Added link ${linkNumber}`,
        note: 'Added after run(), and opens the modal all the same.',
        href: `mailto:added.${linkNumber}@example.com?subject=Added link ${linkNumber}`
    });
    logEntry('page', `added link ${linkNumber}`);
}

function openFromScript() {
    document.querySelector('.playground-card-link').click();
    logEntry('page', 'a script ran link.click() on the first scenario');
}

function closeFromCode() {
    logEntry('page', 'closing the modal from code in 3 seconds');
    setTimeout(() => {
        document.querySelector('#mailtoui-modal[open]')?.close();
    }, 3000);
}

function removeModalLikeRouter() {
    logEntry('router', 'removing the modal in 3 seconds');
    setTimeout(() => {
        const modal = document.getElementById('mailtoui-modal');
        modal?.remove();
        logEntry('router', modal ? 'removed the modal' : 'found no modal to remove');
    }, 3000);
}

function restoreCachedCopy() {
    const modal = document.getElementById('mailtoui-modal');
    if (modal === null) {
        logEntry('router', 'open the modal once first, so there is one to copy');
        return;
    }
    const cachedCopy = modal.cloneNode(true);
    cachedCopy.removeAttribute('id');
    document.body.append(cachedCopy);
    logEntry('router', 'restored a cached copy of the modal; the next mailto link removes it');
}

function destroyFromCode() {
    logEntry('page', 'calling destroy() in 3 seconds');
    clearTimeout(destroyTimer);
    destroyTimer = setTimeout(() => {
        destroy();
        logEntry('destroy()', 'removed mailtoUI; Run again starts it');
    }, 3000);
}

onMounted(() => {
    for (const type of libraryEventTypes) {
        document.addEventListener(type, onLibraryEvent);
    }
    Object.assign(settings, loadSettings());
    applySettings();
    watch(settings, applySettings);
});

onBeforeUnmount(() => {
    for (const type of libraryEventTypes) {
        document.removeEventListener(type, onLibraryEvent);
    }
    // Left running, it would remove mailtoUI from whichever page the visitor went to.
    clearTimeout(destroyTimer);
    siteSuppliedStyles?.remove();
    document.documentElement.classList.remove('playground-site-accent');
    run(siteRunOptions);
});
</script>

<template>
    <div class="playground">
        <aside class="playground-panel">
            <form class="playground-settings" @submit.prevent>
                <h2 class="playground-panel-title">Options</h2>

                <label class="playground-field">
                    <span>Theme</span>
                    <select v-model="settings.theme">
                        <option value="auto">Auto (system setting)</option>
                        <option value="light">Light</option>
                        <option value="dark">Dark</option>
                        <option value="page">Page (follows this site's switch)</option>
                    </select>
                </label>

                <label class="playground-field">
                    <span>Texts</span>
                    <select v-model="settings.textPreset">
                        <option value="default">Default (English)</option>
                        <option value="spanish">Spanish</option>
                        <option value="long">Long texts (French)</option>
                        <option value="iconOnlyCopy">Icon-only copy button</option>
                    </select>
                </label>

                <label class="playground-field">
                    <span>Outlook account</span>
                    <select v-model="settings.outlookAccount">
                        <option value="personal">Personal (Outlook.com)</option>
                        <option value="work">Work (Microsoft 365)</option>
                    </select>
                </label>

                <label class="playground-check"
                    ><input v-model="settings.closeOnSelect" type="checkbox" /> Close on select</label
                >
                <label class="playground-check"
                    ><input v-model="settings.enableOnMobile" type="checkbox" /> Enable on mobile</label
                >
                <label class="playground-check"><input v-model="settings.embedStyles" type="checkbox" /> Embed styles</label>
                <label class="playground-check">
                    <input v-model="settings.siteAccentColor" type="checkbox" /> Site accent color (custom property)
                </label>

                <div class="playground-buttons">
                    <button type="button" @click="applySettings">Run again</button>
                    <button type="button" @click="resetSettings">Reset</button>
                </div>
            </form>

            <section class="playground-log" aria-labelledby="playground-log-title">
                <div class="playground-log-head">
                    <h2 id="playground-log-title" class="playground-panel-title">Events</h2>
                    <button type="button" @click="logEntries = []">Clear</button>
                </div>
                <ol class="playground-log-entries" aria-live="polite">
                    <li
                        v-for="entry in logEntries"
                        :key="entry.id"
                        :class="['playground-log-entry', 'playground-log-' + entry.kind]"
                    >
                        <time>{{ entry.time }}</time>
                        <strong>{{ entry.label }}</strong>
                        <span>{{ entry.detail }}</span>
                    </li>
                </ol>
            </section>
        </aside>

        <div class="playground-main">
            <h1 class="playground-title">Playground</h1>
            <p class="playground-intro">
                Every mailto link here opens the modal with the options set in the panel, which this page keeps across
                visits. The events log shows what your own code can listen for.
            </p>

            <section v-for="group in scenarioGroups" :key="group.title" class="playground-group">
                <h2 class="playground-group-title">{{ group.title }}</h2>
                <div class="playground-cards">
                    <article v-for="scenario in group.scenarios" :key="scenario.name" class="playground-card">
                        <a class="mailtoui playground-card-link" :href="scenario.href">{{ scenario.name }}</a>
                        <p v-if="scenario.note" class="playground-card-note">{{ scenario.note }}</p>
                        <code class="playground-card-href" :title="scenario.href">{{ scenario.href }}</code>
                    </article>
                </div>
            </section>

            <section class="playground-group">
                <h2 class="playground-group-title">Links on the page</h2>
                <div class="playground-cards">
                    <article class="playground-card">
                        <a class="mailtoui playground-card-link" href="mailto:tony.stark@example.com?subject=Icon link">
                            <svg class="playground-icon" viewBox="0 0 24 24" aria-hidden="true">
                                <rect x="3" y="5" width="18" height="14" rx="2" />
                                <path d="m3 7 9 6 9-6" />
                            </svg>
                            <span>Link with an icon inside</span>
                        </a>
                        <p class="playground-card-note">Selecting the icon opens the modal too.</p>
                    </article>

                    <article class="playground-card mailtoui">
                        <a class="playground-card-link" href="mailto:pepper.potts@example.com">Class on a wrapper</a>
                        <p class="playground-card-note">
                            The class sits on this card, so its mailto link opens the modal and its
                            <a href="https://example.com" target="_blank" rel="noopener noreferrer">web link</a>
                            opens as usual.
                        </p>
                    </article>

                    <article class="playground-card">
                        <a class="playground-card-link" href="mailto:happy.hogan@example.com">Link without the class</a>
                        <p class="playground-card-note">Opens your email app directly, without the modal.</p>
                    </article>

                    <article v-for="scenario in addedScenarios" :key="scenario.name" class="playground-card">
                        <a class="mailtoui playground-card-link" :href="scenario.href">{{ scenario.name }}</a>
                        <p class="playground-card-note">{{ scenario.note }}</p>
                    </article>
                </div>
                <div class="playground-buttons">
                    <button type="button" @click="addLink">Add a mailto link</button>
                </div>
            </section>

            <section class="playground-group">
                <h2 class="playground-group-title">Site code and routers</h2>
                <div class="playground-cards">
                    <article class="playground-card">
                        <button type="button" class="playground-card-button" @click="openFromScript">
                            Open from a script
                        </button>
                        <p class="playground-card-note">Runs <code>link.click()</code> on the first scenario.</p>
                    </article>
                    <article class="playground-card">
                        <button type="button" class="playground-card-button" @click="closeFromCode">Close from code</button>
                        <p class="playground-card-note">
                            Closes the modal 3 seconds later. Open a scenario next; it closes and logs one close.
                        </p>
                    </article>
                    <article class="playground-card">
                        <button type="button" class="playground-card-button" @click="removeModalLikeRouter">
                            Remove the modal
                        </button>
                        <p class="playground-card-note">
                            3 seconds later, as a router changing page would. Open a scenario next; the next mailto link logs
                            the close.
                        </p>
                    </article>
                    <article class="playground-card">
                        <button type="button" class="playground-card-button" @click="restoreCachedCopy">
                            Restore a cached copy
                        </button>
                        <p class="playground-card-note">
                            As a router's back button would. The copy stays hidden, and the next mailto link removes it.
                        </p>
                    </article>
                    <article class="playground-card">
                        <button type="button" class="playground-card-button" @click="destroyFromCode">
                            Remove mailtoUI
                        </button>
                        <p class="playground-card-note">
                            Runs <code>destroy()</code> 3 seconds later, which closes an open modal first. Mailto links then
                            open your email app until you select Run again.
                        </p>
                    </article>
                </div>
            </section>
        </div>
    </div>
</template>
