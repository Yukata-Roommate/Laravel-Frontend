/*****************************************
 * Package Scripts Markdown
 *
 * Copy Button
 *****************************************/

import { EventListener } from "../../modules/eventListener";
import { Clipboard } from "../../modules/clipboard";

/**
 * setup
 *
 * @return {Promise<void>}
 */
export async function setup(): Promise<void> {
    EventListener.add(".code-copy-button", "click", copyContent);
}

/**
 * copy code block content
 *
 * @param {Event} event
 * @param {Element} target
 * @return {void}
 */
function copyContent(event: Event, target: Element): void {
    const codeBlockInner =
        target.parentElement?.querySelector(".code-block-inner");

    if (!codeBlockInner) return;

    const copyText = codeBlockInner.textContent;

    if (!copyText) return;

    if (Clipboard.isNotSupported()) {
        target.classList.add("warning");

        setTimeout(function () {
            target.classList.remove("warning");
        }, 3000);

        return;
    }

    Clipboard.write(copyText).then(
        function () {
            target.classList.add("success");

            setTimeout(function () {
                target.classList.remove("success");
            }, 3000);
        },
        function () {
            target.classList.add("error");

            setTimeout(function () {
                target.classList.remove("error");
            }, 3000);
        }
    );
}
