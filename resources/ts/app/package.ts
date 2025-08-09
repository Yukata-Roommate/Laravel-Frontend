/*****************************************
 * TypeScript
 *
 * Package
 *****************************************/

/*----------------------------------------*
 * Markdown
 *----------------------------------------*/

import { setup as setupMarkdownLandmark } from "./package/scripts/markdown/landmark";
import { setup as setupMarkdownCopyButton } from "./package/scripts/markdown/copyButton";
import { setup as setupMarkdownEditor } from "./package/scripts/markdown/editor";

/*----------------------------------------*
 * Clock
 *----------------------------------------*/

import { setup as setupClockSimple } from "./package/scripts/clock/simple";
import { setup as setupClockAnalog } from "./package/scripts/clock/analog";

/*----------------------------------------*
 * Event Listener
 *----------------------------------------*/

document.addEventListener("DOMContentLoaded", async function () {
    // Markdown
    await setupMarkdownLandmark();
    await setupMarkdownCopyButton();
    await setupMarkdownEditor();

    // Clock
    await setupClockSimple();
    await setupClockAnalog();
});
