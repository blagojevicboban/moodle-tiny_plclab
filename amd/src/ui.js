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
 * Modal UI controller for inserting and editing PLCLab programs in TinyMCE.
 *
 * @module     tiny_plclab/ui
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import ModalSaveCancel from 'core/modal_save_cancel';
import ModalEvents from 'core/modal_events';
import Templates from 'core/templates';
import {getString} from 'core/str';
import {load as loadWorkspaceStrings} from 'filter_plclab/ui/langload';
import {component} from './common';
import {MAX_PROGRAM_BYTES, buildEmbedHtml, parseEmbedAttributes} from './embed';

/**
 * Show an error message inside the modal body.
 *
 * @param {HTMLElement} bodyEl
 * @param {string} message
 */
function showError(bodyEl, message) {
    const alert = bodyEl.querySelector('.tiny-plclab-error');
    if (alert) {
        alert.textContent = message;
        alert.classList.remove('d-none');
    }
}

/**
 * Open the PLCLab modal to insert a new program or edit an existing embed.
 *
 * @param {Object} editor TinyMCE editor instance
 * @param {Element|null} [existingNode=null] existing .plclab-embed node when editing
 * @returns {Promise<void>}
 */
export async function openDialog(editor, existingNode = null) {
    const existing = existingNode
        ? parseEmbedAttributes(existingNode.getAttribute('data-program'), existingNode.getAttribute('data-mode'),
            existingNode.getAttribute('data-analyzer'), existingNode.getAttribute('data-presets'))
        : {program: null, readOnly: false, analyzer: true, showPresets: false};
    const isEditing = Boolean(existingNode && existing.program);
    const maxKb = Math.round(MAX_PROGRAM_BYTES / 1024);

    const [
        title, saveLabel, readonlyLabel, analyzerLabel, presetsLabel, workspaceAria, mountFailedText, tooLargeText,
    ] = await Promise.all([
        getString('dialogtitle', component),
        getString(isEditing ? 'update' : 'insert', component),
        getString('readonly', component),
        getString('analyzerlabel', component),
        getString('showpresetslabel', component),
        getString('workspacearia', component),
        getString('mountfailed', component),
        getString('programtoolarge', component, maxKb),
    ]);

    const bodyHtml = await Templates.render('tiny_plclab/dialog', {
        readonlylabel: readonlyLabel,
        readonlychecked: existing.readOnly,
        analyzerlabel: analyzerLabel,
        analyzerchecked: existing.analyzer,
        presetslabel: presetsLabel,
        presetschecked: existing.showPresets,
        workspacearia: workspaceAria,
    });

    const modal = await ModalSaveCancel.create({title, body: bodyHtml, large: true, removeOnClose: true});
    modal.setSaveButtonText(saveLabel);

    let workspace = null;
    modal.getRoot().on(ModalEvents.shown, async() => {
        const bodyEl = modal.getBody()[0];
        const mount = bodyEl?.querySelector('.tiny-plclab-builder-mount');
        if (!mount) {
            if (bodyEl) {
                showError(bodyEl, mountFailedText);
            }
            return;
        }
        try {
            const [, {Workspace}] = await Promise.all([
                loadWorkspaceStrings(),
                import('filter_plclab/ui/workspace-lazy'),
            ]);
            workspace = new Workspace(mount, existing.program ?
                {program: existing.program, showPresets: true} : {preset: 'p01_start_stop', showPresets: true});
            await workspace.ready;
        } catch (e) {
            workspace = null;
            showError(bodyEl, mountFailedText);
        }
    });

    modal.getRoot().on(ModalEvents.save, async(ev) => {
        const bodyEl = modal.getBody()[0];
        const program = workspace ? workspace.getProgram() : null;
        if (!program) {
            ev.preventDefault();
            if (bodyEl) {
                showError(bodyEl, mountFailedText);
            }
            return;
        }
        const readOnly = Boolean(bodyEl?.querySelector('#tiny-plclab-readonly')?.checked);
        const analyzer = Boolean(bodyEl?.querySelector('#tiny-plclab-analyzer')?.checked);
        const showPresets = Boolean(bodyEl?.querySelector('#tiny-plclab-presets')?.checked);
        const placeholderText = await getString('placeholder', component, program.rungs.length);
        const result = buildEmbedHtml(program, {readOnly, analyzer, showPresets, placeholderText});
        if (!result.ok) {
            ev.preventDefault();
            if (bodyEl) {
                showError(bodyEl, result.error === 'too_large' ? tooLargeText : mountFailedText);
            }
            return;
        }
        if (existingNode) {
            editor.dom.setOuterHTML(existingNode, result.html);
        } else {
            editor.insertContent(`${result.html}<p></p>`);
        }
        editor.nodeChanged();
    });

    modal.show();
}
