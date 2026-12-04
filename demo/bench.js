// The test bench: builds a card for every scenario, runs MailtoUI with the options the
// panel sets (kept across reloads), logs the library's events, and simulates what a site or
// a router does to the modal.
import { run } from '/src/index.js';
import { defaultOptions } from '/src/options.js';

const settingsStorageKey = 'mailtoui-bench-settings';

/** Each scenario is one mailto link, grouped as the page shows them. */
const scenarioGroups = [
    {
        title: 'Recipients',
        scenarios: [
            { name: 'One address', href: 'mailto:tony.stark@example.com' },
            {
                name: 'Two addresses',
                note: 'The first address and a +1 chip that lists both. The copy button copies both.',
                href: 'mailto:tony.stark@example.com,pepper.potts@example.com'
            },
            {
                name: 'Six addresses',
                note: 'The list shows three at once, then scrolls.',
                href: 'mailto:tony.stark@example.com,pepper.potts@example.com,happy.hogan@example.com,james.rhodes@example.com,natasha.romanoff@example.com,bruce.banner@example.com'
            },
            {
                name: 'Twelve addresses',
                href: 'mailto:' + Array.from({ length: 12 }, (_, index) => `team.member.${index + 1}@example.com`).join(',')
            },
            {
                name: 'A long address',
                note: 'Ends in an ellipsis rather than widening the modal.',
                href: 'mailto:anthony.edward.stark.office.of.the.ceo@starkindustries.example.com'
            },
            {
                name: 'Addresses in the to field',
                note: 'Joined with the ones before the question mark.',
                href: 'mailto:tony.stark@example.com?to=pepper.potts@example.com,happy.hogan@example.com'
            },
            {
                name: 'No address',
                note: 'Only a subject, so no copy field.',
                href: 'mailto:?subject=Feedback about the site'
            }
        ]
    },
    {
        title: 'Subject and body',
        scenarios: [
            { name: 'Short subject', href: 'mailto:tony.stark@example.com?subject=Hello!' },
            {
                name: 'Long subject',
                note: 'One line, ending in an ellipsis.',
                href: "mailto:tony.stark@example.com?subject=Question about your keynote on clean energy at next month's Stark Expo in Flushing Meadows"
            },
            {
                name: 'Body only',
                note: 'The body goes to the email app, not the modal.',
                href: 'mailto:tony.stark@example.com?body=Hello there,%0A%0AJust checking in.'
            },
            {
                name: 'Accents, emoji, and symbols',
                href: 'mailto:tony.stark@example.com?subject=Caf%C3%A9%20%E2%98%95%20%26%20cr%C3%A8me%20br%C3%BBl%C3%A9e'
            }
        ]
    },
    {
        title: 'Cc and bcc',
        scenarios: [
            {
                name: 'Cc',
                note: 'Outlook says it drops the cc.',
                href: 'mailto:tony.stark@example.com?cc=pepper.potts@example.com'
            },
            {
                name: 'Bcc',
                note: 'Outlook says it drops the bcc.',
                href: 'mailto:tony.stark@example.com?bcc=nick.fury@example.com'
            },
            {
                name: 'Cc and bcc',
                note: 'Several addresses, both fields, and a long subject.',
                href: "mailto:tony.stark@example.com,pepper.potts@example.com,happy.hogan@example.com?cc=bruce.banner@example.com&bcc=nick.fury@example.com&subject=Question about your keynote on clean energy at next month's Stark Expo"
            }
        ]
    },
    {
        title: 'Unusual links',
        scenarios: [
            {
                name: 'Markup in the link',
                note: 'Tags show as plain text and never run.',
                href: 'mailto:%3Cb%3Ebold%3C%2Fb%3E@example.com?subject=%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E'
            },
            {
                name: 'Plus and percent signs',
                href: 'mailto:tony.stark+expo@example.com?subject=50%25%20off%20%2B%20free%20shipping'
            },
            { name: 'Uppercase scheme', href: 'MAILTO:tony.stark@example.com?subject=Shouting' }
        ]
    }
];

/** The texts option, by the preset the panel names. */
const textPresets = {
    default: {},
    spanish: {
        title: 'Nuevo correo',
        instruction: 'Elige una app de correo para escribir tu mensaje.',
        subject: 'Asunto:',
        deviceApp: 'App de correo de este dispositivo',
        copy: 'Copiar',
        copyAll: 'Copiar todo',
        copyLabel: 'Copiar dirección',
        copyAllLabel: 'Copiar todas las direcciones',
        copied: 'Copiado',
        close: 'Cerrar',
        moreRecipients: 'Más destinatarios: {count}',
        recipientCount: '{count} destinatarios, desplázate para ver más',
        ccNotSupported: 'No admite Cc',
        bccNotSupported: 'No admite Cco',
        ccAndBccNotSupported: 'No admite Cc ni Cco'
    },
    long: {
        title: 'Écrire un nouveau message électronique à notre équipe',
        instruction: 'Sélectionnez votre application de messagerie préférée pour rédiger votre message.',
        subject: 'Objet du message :',
        gmail: 'Gmail dans un nouvel onglet du navigateur',
        outlook: 'Outlook sur le Web pour les comptes personnels',
        yahoo: 'Yahoo Mail dans un nouvel onglet du navigateur',
        deviceApp: "L'application de messagerie installée sur cet appareil",
        copy: "Copier l'adresse",
        copyAll: 'Copier toutes les adresses',
        ccAndBccNotSupported: 'Les champs Cc et Cci ne sont pas pris en charge par ce service'
    },
    iconOnlyCopy: { copy: '', copyAll: '' }
};

/** The library's own defaults, so the bench starts as a site that sets no options does. */
const defaultSettings = {
    theme: defaultOptions.theme,
    // The system setting, as the default 'auto' theme follows it too.
    pageColorScheme: 'system',
    textPreset: 'default',
    outlookAccount: defaultOptions.outlookAccount,
    closeOnSelect: defaultOptions.closeOnSelect,
    enableOnMobile: defaultOptions.enableOnMobile,
    embedStyles: defaultOptions.embedStyles,
    siteAccentColor: false
};

const colorSchemeValues = { light: 'light', dark: 'dark', system: 'light dark' };

const settingsForm = document.getElementById('bench-settings');
const eventLog = document.getElementById('bench-event-log');

function buildScenarioCards() {
    const scenariosSection = document.getElementById('bench-scenarios');

    for (const group of scenarioGroups) {
        const section = document.createElement('section');
        section.className = 'bench-group';
        const heading = document.createElement('h2');
        heading.className = 'bench-group-title';
        heading.textContent = group.title;
        const cards = document.createElement('div');
        cards.className = 'bench-cards';

        for (const scenario of group.scenarios) {
            cards.append(createScenarioCard(scenario));
        }

        section.append(heading, cards);
        scenariosSection.append(section);
    }
}

function createScenarioCard(scenario) {
    const card = document.createElement('article');
    card.className = 'bench-card';

    const link = document.createElement('a');
    link.className = 'mailtoui bench-card-link';
    link.href = scenario.href;
    link.textContent = scenario.name;
    card.append(link);

    if (scenario.note !== undefined) {
        const note = document.createElement('p');
        note.className = 'bench-card-note';
        note.textContent = scenario.note;
        card.append(note);
    }

    const href = document.createElement('code');
    href.className = 'bench-card-href';
    href.textContent = scenario.href;
    href.title = scenario.href;
    card.append(href);

    return card;
}

function readSettings() {
    const formValues = new FormData(settingsForm);

    return {
        theme: formValues.get('theme'),
        pageColorScheme: formValues.get('pageColorScheme'),
        textPreset: formValues.get('textPreset'),
        outlookAccount: formValues.get('outlookAccount'),
        closeOnSelect: formValues.has('closeOnSelect'),
        enableOnMobile: formValues.has('enableOnMobile'),
        embedStyles: formValues.has('embedStyles'),
        siteAccentColor: formValues.has('siteAccentColor')
    };
}

function fillSettingsForm(settings) {
    for (const [name, value] of Object.entries(settings)) {
        const field = settingsForm.elements.namedItem(name);
        if (field === null) {
            continue;
        }
        if (field.type === 'checkbox') {
            field.checked = value;
        } else {
            field.value = value;
        }
    }
}

function loadSettings() {
    try {
        return { ...defaultSettings, ...JSON.parse(localStorage.getItem(settingsStorageKey) ?? '{}') };
    } catch {
        return { ...defaultSettings };
    }
}

function applySettings(settings) {
    document.documentElement.style.colorScheme = colorSchemeValues[settings.pageColorScheme];
    document.documentElement.classList.toggle('bench-site-accent', settings.siteAccentColor);
    // With embedStyles off, the site links the stylesheet itself, as dist/mailtoui.css would be.
    document.getElementById('bench-linked-styles').disabled = settings.embedStyles;
    // Only what differs from the defaults, so a change to a library default reaches the bench.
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
        logEntry('run()', describeSettings(settings));
    } catch (error) {
        logEntry('run() threw', error.message, 'bench-log-error');
    }
}

function describeSettings(settings) {
    return `theme ${settings.theme}, texts ${settings.textPreset}, closeOnSelect ${settings.closeOnSelect}, enableOnMobile ${settings.enableOnMobile}, embedStyles ${settings.embedStyles}`;
}

function logEntry(label, detail, extraClass = '') {
    const entry = document.createElement('li');
    entry.className = ('bench-log-entry ' + extraClass).trim();
    const time = document.createElement('time');
    time.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const labelText = document.createElement('strong');
    labelText.textContent = label;
    const detailText = document.createElement('span');
    detailText.textContent = detail;
    entry.append(time, labelText, detailText);
    eventLog.prepend(entry);
}

function describeEventTarget(target) {
    if (target === document) {
        return 'on the document';
    }
    return 'on #' + (target.id || target.className);
}

function listenForLibraryEvents() {
    for (const type of ['mailtoui:open', 'mailtoui:close', 'mailtoui:compose', 'mailtoui:copy']) {
        document.addEventListener(type, (event) => logEntry(type, describeEventTarget(event.target), 'bench-log-event'));
    }
}

/** What a site or a router does to the modal, by the action button that does it. */
const benchActions = {
    addLink() {
        const addedLinks = document.getElementById('bench-added-links');
        const linkNumber = addedLinks.children.length + 1;
        addedLinks.append(
            createScenarioCard({
                name: `Added link ${linkNumber}`,
                note: 'Added after run(), and opens the modal all the same.',
                href: `mailto:added.${linkNumber}@example.com?subject=Added link ${linkNumber}`
            })
        );
        logEntry('page', `added link ${linkNumber}`);
    },
    clickFromScript() {
        document.querySelector('.bench-card-link').click();
        logEntry('page', 'a script ran link.click() on the first scenario');
    },
    closeFromCode() {
        logEntry('page', 'closing the modal from code in 3 seconds');
        setTimeout(() => {
            document.querySelector('#mailtoui-modal[open]')?.close();
        }, 3000);
    },
    removeModalLikeRouter() {
        logEntry('router', 'removing the modal in 3 seconds');
        setTimeout(() => {
            const modal = document.getElementById('mailtoui-modal');
            modal?.remove();
            logEntry('router', modal ? 'removed the modal' : 'found no modal to remove');
        }, 3000);
    },
    restoreCachedCopy() {
        const modal = document.getElementById('mailtoui-modal');
        if (modal === null) {
            logEntry('router', 'open the modal once first, so there is one to copy');
            return;
        }
        const cachedCopy = modal.cloneNode(true);
        cachedCopy.removeAttribute('id');
        document.body.append(cachedCopy);
        logEntry('router', 'restored a cached copy of the modal; the next mailto link removes it');
    },
    runAgain() {
        applySettings(readSettings());
    },
    resetSettings() {
        fillSettingsForm(defaultSettings);
        applySettings(defaultSettings);
    },
    clearLog() {
        eventLog.replaceChildren();
    }
};

buildScenarioCards();
listenForLibraryEvents();
fillSettingsForm(loadSettings());
applySettings(readSettings());

settingsForm.addEventListener('change', () => applySettings(readSettings()));

for (const button of document.querySelectorAll('[data-bench-action]')) {
    const action = benchActions[button.dataset.benchAction];
    if (action === undefined) {
        throw new Error(`Test bench: unknown action "${button.dataset.benchAction}".`);
    }
    button.addEventListener('click', action);
}
