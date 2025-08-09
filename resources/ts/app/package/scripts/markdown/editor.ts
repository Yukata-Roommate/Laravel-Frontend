/*****************************************
 * Package Scripts Markdown
 *
 * Editor
 *****************************************/

import { setup as setupMarkdownEditorHandle } from "./editor/handle";
import { setup as setupMarkdownEditorPreview } from "./editor/preview";
import { setup as setupMarkdownEditorFeature } from "./editor/feature";

/**
 * setup
 *
 * @return {Promise<void>}
 */
export async function setup(): Promise<void> {
    await setupMarkdownEditorHandle();
    await setupMarkdownEditorPreview();
    await setupMarkdownEditorFeature();
}
