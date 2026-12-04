// The playground's scenarios, one mailto link each, and the texts presets its panel offers.

/** Each scenario is one mailto link, grouped as the page shows them. */
export const scenarioGroups = [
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
                note: 'Shown as plain text, never run, so a link can never inject anything into your page.',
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
export const textPresets = {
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
