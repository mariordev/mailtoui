// Reads a mailto link into the fields the modal shows and the compose URLs carry.

const addressFieldNames = ['to', 'cc', 'bcc'];
const textFieldNames = ['subject', 'body'];

/**
 * Parse a mailto link per RFC 6068. The fields MailtoUI uses (to, cc, bcc, subject and
 * body) are decoded; any other header field is skipped, and still reaches the device's
 * email app through the unchanged link. Throws on a link that can't be read reliably.
 *
 * URLSearchParams isn't used, because it turns "+" into a space, which RFC 6068 forbids.
 * Neither is new URL().search, which would cut a value at "#".
 *
 * @param  {String} href    The link's href property.
 * @return {Object}         The link's decoded emailAddress, subject, cc, bcc and body, and
 *                          its toAddresses, ccAddresses and bccAddresses, one address each.
 */
export function parseMailtoLink(href) {
    if (!href.startsWith('mailto:')) {
        throw new Error(`MailtoUI: invalid mailto link: "${href}" doesn't start with "mailto:".`);
    }

    const withoutScheme = href.slice('mailto:'.length);
    const queryStart = withoutScheme.indexOf('?');
    const addressPart = queryStart === -1 ? withoutScheme : withoutScheme.slice(0, queryStart);
    const query = queryStart === -1 ? '' : withoutScheme.slice(queryStart + 1);

    if (addressPart.includes('&')) {
        throw new Error(`MailtoUI: invalid mailto link: "${href}" has an "&" before any "?"; parameters must follow "?".`);
    }

    const addresses = { to: [], cc: [], bcc: [] };
    const texts = { subject: undefined, body: undefined };

    if (addressPart !== '') {
        addresses.to.push(decodeMailtoValue(addressPart, href));
    }

    for (const pair of query.split('&')) {
        // An empty pair (a trailing "?" or a doubled "&") carries nothing.
        if (pair === '') {
            continue;
        }

        const separatorIndex = pair.indexOf('=');
        if (separatorIndex === -1) {
            throw new Error(
                `MailtoUI: invalid mailto link: "${pair}" has no "=". A bare key needs one, and an "&" inside a value must be written %26.`
            );
        }

        const key = pair.slice(0, separatorIndex).toLowerCase();
        const rawValue = pair.slice(separatorIndex + 1);

        if (addressFieldNames.includes(key)) {
            const value = decodeMailtoValue(rawValue, href);
            if (value !== '') {
                addresses[key].push(value);
            }
        } else if (textFieldNames.includes(key)) {
            // There's no right answer to which of two subjects the user meant.
            if (texts[key] !== undefined) {
                throw new Error(`MailtoUI: invalid mailto link: "${href}" has more than one "${key}".`);
            }
            texts[key] = decodeMailtoValue(rawValue, href);
        }
    }

    return {
        emailAddress: addresses.to.join(','),
        subject: texts.subject ?? '',
        cc: addresses.cc.join(','),
        bcc: addresses.bcc.join(','),
        body: texts.body ?? '',
        toAddresses: splitAddressList(addresses.to),
        ccAddresses: splitAddressList(addresses.cc),
        bccAddresses: splitAddressList(addresses.bcc)
    };
}

// One field value may be a whole address list (RFC 6068), so "a@x.com,b@x.com" is two
// addresses, not one. The joined strings above keep each value whole, as the compose URLs
// always received it.
function splitAddressList(fieldValues) {
    return fieldValues
        .flatMap((fieldValue) => fieldValue.split(','))
        .map((address) => address.trim())
        .filter((address) => address !== '');
}

// A bare URIError names neither MailtoUI nor the link at fault.
function decodeMailtoValue(rawValue, href) {
    try {
        return decodeURIComponent(rawValue);
    } catch (error) {
        throw new Error(
            `MailtoUI: invalid mailto link: "${href}" has a "%" that isn't a valid UTF-8 escape; write a literal "%" as %25.`,
            {
                cause: error
            }
        );
    }
}
