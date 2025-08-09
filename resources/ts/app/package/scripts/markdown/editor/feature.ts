/*****************************************
 * Package Scripts Markdown
 *
 * Editor Feature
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
        ".markdown-show-feature-button",
        "click",
        showFeatureButtons
    );

    EventListener.add(
        ".markdown-add-heading-button",
        "click",
        clickAddHeadingButton
    );

    EventListener.add(".markdown-add-text-button", "click", clickAddTextButton);

    EventListener.add(".markdown-add-list-button", "click", clickAddListButton);

    EventListener.add(
        ".markdown-add-other-button",
        "click",
        clickAddOtherButton
    );

    EventListener.add(
        ".markdown-add-indent-button",
        "click",
        dispatchKeydownTabEvent
    );
}

/**
 * show feature buttons
 *
 * @param {Event} event
 * @param {Element} element
 * @returns {void}
 */
function showFeatureButtons(event: Event, element: Element): void {
    const category = element.getAttribute("category");

    if (!category) return;

    const editorId = element.getAttribute("editor-id");

    if (!editorId) return;

    document
        .querySelectorAll(`.markdown-feature-buttons[editor-id="${editorId}"]`)
        .forEach((button) => {
            button.classList.remove("active");
        });

    const featureButtons = document.querySelector(
        `.markdown-feature-buttons[editor-id="${editorId}"][category="${category}"]`
    );

    if (!featureButtons) return;

    featureButtons.classList.add("active");
}

/**
 * click add heading button
 *
 * @param {Event} event
 * @param {Element} element
 * @returns {void}
 */
function clickAddHeadingButton(event: Event, element: Element): void {
    if (!(element instanceof HTMLButtonElement)) return;

    const sourceId = element.getAttribute("source");
    const level = Number(element.getAttribute("level"));

    if (!sourceId || isNaN(level)) return;

    const sourceElement = document.getElementById(
        sourceId
    ) as HTMLTextAreaElement;

    if (!sourceElement) return;

    MarkdownEditor.insertHeading(sourceElement, level);
}

/**
 * click add text button
 *
 * @param {Event} event
 * @param {Element} element
 * @returns {void}
 */
function clickAddTextButton(event: Event, element: Element): void {
    if (!(element instanceof HTMLButtonElement)) return;

    const sourceId = element.getAttribute("source");
    const type = element.getAttribute("add-type");

    if (!sourceId || !type) return;

    const sourceElement = document.getElementById(
        sourceId
    ) as HTMLTextAreaElement;

    if (!sourceElement) return;

    switch (type) {
        case "bold":
            MarkdownEditor.insertBold(sourceElement);
            break;
        case "italic":
            MarkdownEditor.insertItalic(sourceElement);
            break;
        case "strike":
            MarkdownEditor.insertStrike(sourceElement);
            break;
        case "code":
            MarkdownEditor.insertCode(sourceElement);
            break;
    }
}

/**
 * click add list button
 *
 * @param {Event} event
 * @param {Element} element
 * @returns {void}
 */
function clickAddListButton(event: Event, element: Element): void {
    if (!(element instanceof HTMLButtonElement)) return;

    const sourceId = element.getAttribute("source");
    const type = element.getAttribute("add-type");

    if (!sourceId || !type) return;

    const sourceElement = document.getElementById(
        sourceId
    ) as HTMLTextAreaElement;

    if (!sourceElement) return;

    switch (type) {
        case "unordered":
            MarkdownEditor.insertUnorderedList(sourceElement);
            break;
        case "ordered":
            MarkdownEditor.insertOrderedList(sourceElement);
            break;
    }
}

/**
 * click add other button
 *
 * @param {Event} event
 * @param {Element} element
 * @returns {void}
 */
function clickAddOtherButton(event: Event, element: Element): void {
    if (!(element instanceof HTMLButtonElement)) return;

    const sourceId = element.getAttribute("source");
    const type = element.getAttribute("add-type");

    if (!sourceId || !type) return;

    const sourceElement = document.getElementById(
        sourceId
    ) as HTMLTextAreaElement;

    if (!sourceElement) return;

    switch (type) {
        case "link":
            MarkdownEditor.insertLink(sourceElement);
            break;
        case "code-block":
            MarkdownEditor.insertCodeBlock(sourceElement);
            break;
        case "horizontal-rule":
            MarkdownEditor.insertHorizontalRule(sourceElement);
            break;
    }
}

/**
 * dispatch keydown tab event
 *
 * @param {Event} event
 * @param {Element} element
 * @returns {void}
 */
function dispatchKeydownTabEvent(event: Event, element: Element): void {
    if (!(element instanceof HTMLButtonElement)) return;

    const sourceId = element.getAttribute("source");

    if (!sourceId) return;

    const sourceElement = document.getElementById(
        sourceId
    ) as HTMLTextAreaElement;

    if (!sourceElement) return;

    const tabEvent = new KeyboardEvent("keydown", {
        bubbles: true,
        cancelable: true,
        key: "Tab",
        code: "Tab",
        keyCode: 9,
    });

    sourceElement.dispatchEvent(tabEvent);
}
