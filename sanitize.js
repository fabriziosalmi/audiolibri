/**
 * Output-escaping helpers shared by app.js and mobile-enhancements.js.
 *
 * Catalogue fields (titles, authors, genres, channels) are scraped from
 * YouTube and LiberLiber and the search term comes from the visitor, so none
 * of it is trusted. Everything that reaches an HTML template goes through
 * escapeHtml (text and attribute values) or safeUrl (href and src values).
 */
(function (global) {
    'use strict';

    const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

    /**
     * Escape a value for use as HTML text or inside a quoted attribute.
     * @param {*} value - anything; null and undefined become an empty string
     * @returns {string}
     */
    function escapeHtml(value) {
        return String(value == null ? '' : value).replace(/[&<>"']/g, (c) => HTML_ESCAPES[c]);
    }

    /**
     * Admit only http(s) and relative URLs. Anything else (javascript:, data:,
     * vbscript:, file: ...) becomes '#'. The result is not HTML-escaped: wrap
     * it in escapeHtml when it goes into an attribute.
     * @param {*} value - URL taken from the catalogue
     * @returns {string}
     */
    function safeUrl(value) {
        const url = String(value == null ? '' : value).trim();
        if (!url) return '#';
        // Browsers drop tabs, newlines and other control characters inside a
        // scheme ("java\tscript:"), so look for the scheme the way they do.
        const probe = url.replace(/[\u0000-\u0020\u007f-\u009f]+/g, '');
        const scheme = /^([a-zA-Z][a-zA-Z0-9+.\-]*):/.exec(probe);
        if (scheme && !/^https?$/i.test(scheme[1])) return '#';
        return encodeURI(url);
    }

    const api = { escapeHtml: escapeHtml, safeUrl: safeUrl };
    if (typeof module === 'object' && module.exports) {
        module.exports = api;
    } else {
        global.escapeHtml = escapeHtml;
        global.safeUrl = safeUrl;
    }
})(typeof window !== 'undefined' ? window : globalThis);
