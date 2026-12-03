/**
 * Parse the fields of a mailto link.
 *
 * @param  {String} href    The link's href property.
 * @return {Object}         The link's emailAddress, subject, cc, bcc and body.
 */
export function parseMailtoLink(href) {
    return {
        emailAddress: getEmail(href),
        subject: getLinkField(href, 'subject'),
        cc: getLinkField(href, 'cc'),
        bcc: getLinkField(href, 'bcc'),
        body: getLinkField(href, 'body')
    };
}

/**
 * Split the URL scheme of given link in two strings: the email address, and the
 * key-value query string. Also remove 'mailto:' to get nice clean values.
 *
 * @param  {String}     href    The link's href property.
 * @return {Array}              The two parts of the link scheme separated at '?'.
 */
function splitLink(href) {
    const scheme = href.replace('mailto:', '').trim();
    const parts = scheme.split('?', 1);

    if (parts !== null && parts.length > 0) {
        parts[1] = scheme.replace(parts[0] + '?', '').trim();
    }

    return parts;
}

/**
 * Extract the value of the given field from the link.
 *
 * @param   {String}    href    The link's href property.
 * @param   {String}    field   The name of the field we want to get.
 * @return  {String}            The value corresponding to the given field.
 */
function getLinkField(href, field) {
    const parts = splitLink(href);
    let query = '';
    let terms = [];
    let keyValues;
    const value = '';

    if (parts !== null && parts.length > 0) {
        query = parts[1];
    }

    if (query !== null && query.length > 0) {
        // Encode any instance of ' & ' inside field values to prevent spliting at the wrong place.
        query = query.replace('%20&%20', '%20%26%20');

        terms = query.split('&');
    }

    for (let i = 0; i < terms.length; i++) {
        // Encode any instance of ' = ' inside field values to prevent spliting at the wrong place.
        terms[i] = terms[i].replace('%20=%20', '%20%3D%20');

        keyValues = terms[i].split('=');

        for (let n = 0; n < keyValues.length; n++) {
            if (keyValues[0] == field) {
                return keyValues[1];
            }
        }
    }

    return value;
}

/**
 * Extract email address from mailto string.
 *
 * @param  {String}     href    The link's href property.
 * @return {String}             The email address.
 */
function getEmail(href) {
    const parts = splitLink(href);
    let email = '';

    if (parts !== null && parts.length > 0) {
        email = parts[0];
    }

    return decodeURIComponent(email);
}
