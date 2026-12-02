

/** True for a data: URL (an inline document, decoded locally) */
export function isDataUrl(url: string): boolean {
    return url.startsWith("data:");
}

/**
 * Extracts the parameter section of a data: URL's media type (RFC 2397, section 3):
 *
 *     dataurl   := "data:" [ mediatype ] [ ";base64" ] "," data
 *     mediatype := [ type "/" subtype ] *( ";" parameter )
 *     parameter := attribute "=" value
 *
 * Attribute names are case-insensitive, so they are returned in lower case. Values may be
 * percent-encoded or written as an RFC 2045 quoted-string; both forms are decoded.
 * The ";base64" extension is not a parameter and is not returned. No default is added
 * (an omitted media type means "text/plain;charset=US-ASCII", but only what the URL states is returned).
 * Returns an empty map when the URL is not a data: URL or has no "," before its data.
 */
export function getParameters(url: string): Map<string, string> {
    const parameters = new Map<string, string>();

    // the header: everything between "data:" and the "," that starts the data ("," inside a quoted-string excluded)
    const header = DATA_URL_HEADER.exec(url)?.[1];
    if (header === undefined) {
        return parameters;
    }

    // only ";attribute=value" pairs: "type/subtype" has no leading ";" and ";base64" has no "="
    for (const [, attribute, value] of header.matchAll(PARAMETER)) {
        parameters.set(percentDecode(attribute).toLowerCase(), decodeValue(value.trim()));
    }

    return parameters;
}

/** "data:" [ mediatype ] [ ";base64" ] "," — group 1 is the part before the "," */
const DATA_URL_HEADER = /^data:((?:[^,"]|"(?:[^"\\]|\\.)*")*),/i;

/** ";" attribute "=" value — the value is a quoted-string or a run of characters up to the next ";" */
const PARAMETER = /;\s*([^;=\s]+)\s*=\s*("(?:[^"\\]|\\.)*"|[^;]*)/g;

/** Decodes a parameter value: an RFC 2045 quoted-string, or a (percent-encoded) token */
function decodeValue(raw: string): string {
    if (raw.length >= 2 && raw.startsWith('"') && raw.endsWith('"')) {
        return percentDecode(raw.slice(1, -1).replace(/\\(.)/g, "$1"));
    }
    return percentDecode(raw);
}

/** Percent-decodes, keeping the text as is when it is not valid percent-encoding */
function percentDecode(text: string): string {
    try {
        return decodeURIComponent(text);
    } catch {
        return text;
    }
}

