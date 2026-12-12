// Embeds the modal's stylesheet in the page, or takes it out when the site links dist/mailtoui.css itself.
import css from './styles.css?inline';

/** The style tag this library embedded, or null when none is in the page. */
let embeddedStyleTag = null;

/**
 * Put the page's style tag in step with the embedStyles option. A missing tag (never
 * embedded, or removed by a router that swapped head) is embedded; with embedStyles off,
 * the tag goes, but only once no dialog is open, so an open dialog never loses its styles.
 *
 * @param {Boolean} embedStyles     The current embedStyles option.
 * @param {Boolean} isModalOpen    Whether the library's dialog is open.
 */
export function syncStyleTag(embedStyles, isModalOpen) {
    if (embedStyles) {
        embedStyleTag();
    } else if (!isModalOpen) {
        removeStyleTags(null);
    }
}

/**
 * Embed the styles at the top of head, as 1.x did, so a site's overrides at equal
 * specificity win. Embedded at run(), not at the first click, so the page never shows the
 * modal unstyled.
 */
function embedStyleTag() {
    // An unchanged re-run keeps the same node, so an open dialog's animation never restarts.
    if (embeddedStyleTag !== null && embeddedStyleTag.isConnected) {
        removeStyleTags(embeddedStyleTag);
        return;
    }

    removeStyleTags(null);

    const styleTag = document.createElement('style');
    styleTag.id = 'mailtoui-styles';
    styleTag.setAttribute('data-mailtoui-built', 'styles');
    styleTag.textContent = css;
    document.head.prepend(styleTag);
    embeddedStyleTag = styleTag;
}

/**
 * Remove every style tag this library embedded, a router's restored copies included,
 * except the one to keep.
 *
 * @param {HTMLStyleElement|null}    keptStyleTag    The tag to keep, or null to remove them all.
 */
export function removeStyleTags(keptStyleTag) {
    for (const styleTag of document.querySelectorAll('[data-mailtoui-built="styles"]')) {
        if (styleTag !== keptStyleTag) {
            styleTag.remove();
        }
    }

    if (keptStyleTag === null) {
        embeddedStyleTag = null;
    }
}
