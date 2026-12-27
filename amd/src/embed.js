// This file is part of Moodle - http://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <http://www.gnu.org/licenses/>.

/**
 * Pure embed HTML builder and parser for tiny_plclab.
 *
 * @module     tiny_plclab/embed
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/** Maximum serialized program JSON size in bytes (the same 64 KB limit as the PHP verifier). */
export const MAX_PROGRAM_BYTES = 64 * 1024;

/**
 * Escape a string for safe inclusion inside an HTML attribute value or text node.
 *
 * @param {string} value
 * @returns {string}
 */
export function escapeHtmlAttr(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

/**
 * Is this a plclab-v1 program (shape only; the viewer validates it fully)?
 *
 * @param {*} program
 * @returns {boolean}
 */
function isProgram(program) {
    return Boolean(program) && typeof program === 'object' && program.schema === 'plclab-v1' &&
        Array.isArray(program.tags) && Array.isArray(program.rungs);
}

/**
 * Build the PLCLab embed HTML markup from a program object.
 *
 * @param {Object} program plclab-v1 program
 * @param {Object} [options]
 * @param {boolean} [options.readOnly=false] students can only operate the switches
 * @param {boolean} [options.analyzer=true] show the monitor and the timing diagram
 * @param {boolean} [options.showPresets=false] show the exercise menu to students
 * @param {string} [options.placeholderText=''] localised placeholder text
 * @param {number} [options.maxBytes=MAX_PROGRAM_BYTES]
 * @returns {{ok: boolean, html?: string, error?: string, sizeBytes?: number}}
 */
export function buildEmbedHtml(program, options = {}) {
    if (!isProgram(program)) {
        return {ok: false, error: 'invalid_program'};
    }
    const serialized = JSON.stringify(program);
    const maxBytes = options.maxBytes ?? MAX_PROGRAM_BYTES;
    const sizeBytes = typeof TextEncoder !== 'undefined' ? new TextEncoder().encode(serialized).length : serialized.length;
    if (sizeBytes > maxBytes) {
        return {ok: false, error: 'too_large', sizeBytes};
    }
    const mode = options.readOnly ? 'readonly' : 'sandbox';
    const analyzer = options.analyzer === false ? '0' : '1';
    const presets = options.showPresets ? '1' : '0';
    const label = escapeHtmlAttr(options.placeholderText || `PLCLab (${program.rungs.length})`);
    const html = `<div class="plclab-embed" data-plclab="1" data-mode="${mode}" data-analyzer="${analyzer}"`
        + ` data-presets="${presets}" data-program="${escapeHtmlAttr(serialized)}"><p>${label}</p></div>`;
    return {ok: true, html, sizeBytes};
}

/**
 * Read the program and the options of an existing embed element.
 *
 * @param {string|null} rawProgram value of data-program
 * @param {string|null} rawMode value of data-mode
 * @param {string|null} rawAnalyzer value of data-analyzer
 * @param {string|null} [rawPresets=null] value of data-presets
 * @returns {{program: (Object|null), readOnly: boolean, analyzer: boolean, showPresets: boolean}}
 */
export function parseEmbedAttributes(rawProgram, rawMode, rawAnalyzer = null, rawPresets = null) {
    const readOnly = rawMode === 'readonly';
    const analyzer = rawAnalyzer !== '0';
    const showPresets = rawPresets === '1';
    if (!rawProgram || typeof rawProgram !== 'string') {
        return {program: null, readOnly, analyzer, showPresets};
    }
    try {
        const parsed = JSON.parse(rawProgram);
        return {program: isProgram(parsed) ? parsed : null, readOnly, analyzer, showPresets};
    } catch (e) {
        return {program: null, readOnly, analyzer, showPresets};
    }
}
