/*****************************************
 * Package Scripts Markdown
 *
 * Editor Handle
 *****************************************/

import { EventListener } from "../../../modules/eventListener";

import { MarkdownEditor } from "../../../modules/editor";

/**
 * setup
 *
 * @return {Promise<void>}
 */
export async function setup(): Promise<void> {
    EventListener.add(
        "textarea.markdown-editor__textarea",
        "keydown",
        handleMarkdownEditorKeydown
    );

    EventListener.add(
        "textarea.markdown-editor__textarea",
        "input",
        handleMarkdownEditorInput
    );
}

/**
 * handle markdown editor keydown
 *
 * @param {KeyboardEvent} event
 * @param {Element} target
 * @return {void}
 */
function handleMarkdownEditorKeydown(
    event: KeyboardEvent,
    target: Element
): void {
    MarkdownEditor.onKeydown(event, target);
}

/**
 * handle markdown editor input
 *
 * @param {Event} event
 * @param {Element} target
 * @return {void}
 */
function handleMarkdownEditorInput(event: Event, target: Element): void {
    MarkdownEditor.onInput(event, target);
}
