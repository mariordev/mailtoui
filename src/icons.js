// The modal's line icons, drawn for MailtoUI on a 24 by 24 grid and built as SVG elements.

const svgNamespace = 'http://www.w3.org/2000/svg';

/*
 * Each icon's path data. Plain data, so importing builds nothing and touches no document;
 * the elements are made only inside the modal build.
 */
const iconPaths = Object.freeze({
    close: ['M6.5 6.5l11 11M17.5 6.5l-11 11'],
    externalLink: ['M13.5 4.5h6v6', 'M19.5 4.5l-8 8', 'M17.5 14v3.5a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2H10'],
    chevron: ['M9.5 6l6 6-6 6'],
    device: [
        'M5.5 5h13a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 14.5v-8A1.5 1.5 0 0 1 5.5 5z',
        'M2.5 19h19'
    ],
    copy: [
        'M10 8.5h8a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5h-8A1.5 1.5 0 0 1 8.5 18v-8A1.5 1.5 0 0 1 10 8.5z',
        'M15.5 8.5V6A1.5 1.5 0 0 0 14 4.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5'
    ],
    check: ['M5 12.5l4.5 4.5L19 7.5']
});

/**
 * Build one of the modal's icons. Decorative: the control around it carries the name.
 *
 * @param  {String}     iconName    One of close, externalLink, chevron, device, copy, or check.
 * @return {SVGElement}             The icon, sized and colored by the stylesheet.
 */
export function createIcon(iconName) {
    if (!Object.hasOwn(iconPaths, iconName)) {
        throw new Error(`MailtoUI: unknown icon "${iconName}".`);
    }

    const svg = document.createElementNS(svgNamespace, 'svg');
    svg.setAttribute('class', 'mailtoui-icon');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');

    for (const pathData of iconPaths[iconName]) {
        const path = document.createElementNS(svgNamespace, 'path');
        path.setAttribute('d', pathData);
        svg.append(path);
    }

    return svg;
}
