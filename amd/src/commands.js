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
 * Commands and editor event handlers for tiny_plclab.
 *
 * @module     tiny_plclab/commands
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {getString} from 'core/str';
import {component, buttonName, menuItemName, icon, iconSvg, dataAttribute, embedClass} from './common';
import {openDialog} from './ui';

/**
 * Find the enclosing PLCLab embed container for a DOM node.
 *
 * @param {Element|null} node
 * @returns {Element|null}
 */
const findEmbedNode = (node) => {
    if (!node || node.nodeType !== Node.ELEMENT_NODE) {
        return null;
    }
    if (node.hasAttribute(dataAttribute) || node.classList.contains(embedClass)) {
        return node;
    }
    return node.closest(`[${dataAttribute}]`) || node.closest(`.${embedClass}`) || null;
};

/**
 * Set up TinyMCE icon, toolbar button, menu item, and double-click handler.
 *
 * @returns {Promise<Function>}
 */
export const getSetup = async() => {
    const [buttonTitle, menuTitle] = await Promise.all([
        getString('buttontitle', component),
        getString('menuitem', component),
    ]);

    return (editor) => {
        editor.ui.registry.addIcon(icon, iconSvg);

        const open = (existingNode = null) => openDialog(editor, existingNode);

        editor.ui.registry.addButton(buttonName, {
            icon,
            tooltip: buttonTitle,
            onAction: () => open(null),
        });

        editor.ui.registry.addMenuItem(menuItemName, {
            icon,
            text: menuTitle,
            onAction: () => open(null),
        });

        editor.on('dblclick', (e) => {
            const embedNode = findEmbedNode(e.target);
            if (embedNode) {
                editor.selection.select(embedNode);
                open(embedNode);
            }
        });
    };
};
