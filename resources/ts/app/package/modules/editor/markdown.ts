/*****************************************
 * Package Module Editor
 *
 * Markdown
 *****************************************/

import { TextEditor } from "./text";

/**
 * Markdown Editor
 */
export class MarkdownEditor extends TextEditor {
    /*----------------------------------------*
     * Keydown Handler
     *----------------------------------------*/

    /**
     * setup event handlers
     *
     * @return {void}
     */
    protected setupHandlers(): void {
        super.setupHandlers();

        this.addKeydownHandler(
            {
                ctrl: false,
                shift: false,
                alt: false,
                meta: false,
                key: "enter",
            },
            () => this.onEnter()
        );
    }

    /*----------------------------------------*
     * Tab
     *----------------------------------------*/

    /**
     * handle tab
     *
     * @returns {void}
     */
    protected override onTab(): void {
        const listMatch = this.findListPattern();

        if (!listMatch) {
            super.onTab();

            return;
        }

        this.preventDefault();

        const [, indent, marker, content] = listMatch;
        const newIndent = indent + "\t";
        const newLine = `${newIndent}${marker} ${content}`;

        this.replaceLineText(this.lineNumber, newLine);
    }

    /**
     * find list pattern in line
     *
     * @returns {RegExpMatchArray | null}
     */
    protected findListPattern(): RegExpMatchArray | null {
        const listPatterns = [/^(\s*)([-*+])\s+(.*)$/, /^(\s*)(\d+\.)\s+(.*)$/];

        for (const pattern of listPatterns) {
            const match = this.cleanLineText.match(pattern);

            if (match) return match;
        }

        return null;
    }

    /*----------------------------------------*
     * Enter
     *----------------------------------------*/

    /**
     * handle enter
     *
     * @returns {void}
     */
    protected onEnter(): void {
        const listMatch = this.findListOrQuotePattern();

        if (listMatch) {
            this.preventDefault();

            if (listMatch[3].trim()) {
                this.insertIndentedLineOrList(listMatch[1], listMatch[2]);
            } else {
                this.replaceLineText(this.lineNumber, "");
            }

            return;
        }

        const indentMatch = this.cleanLineText.match(/^([ \t]*)/);

        if (!indentMatch || !indentMatch[1]) return;

        this.preventDefault();

        this.insertIndentedLine(indentMatch[1]);
    }

    /**
     * find list or quote pattern in line
     *
     * @returns {RegExpMatchArray | null}
     */
    protected findListOrQuotePattern(): RegExpMatchArray | null {
        const listPatterns = [
            /^(\s*)([-*+])\s+(.*)$/,
            /^(\s*)(\d+\.)\s+(.*)$/,
            /^(\s*)(>\s*)(.*)$/,
        ];

        for (const pattern of listPatterns) {
            const match = this.cleanLineText.match(pattern);

            if (match) return match;
        }

        return null;
    }

    /**
     * insert list or quote line
     *
     * @param {string} indent
     * @param {string} marker
     * @returns {void}
     */
    protected insertIndentedLineOrList(indent: string, marker: string): void {
        if (/^\d+\.$/.test(marker)) {
            const num = parseInt(marker) + 1;

            marker = `${num}.`;
        }

        const newLine = `\n${indent}${marker} `;

        this.insertText(newLine);
    }

    /**
     * insert indented line
     *
     * @param {string} indent
     * @returns {void}
     */
    protected insertIndentedLine(indent: string): void {
        this.insertText(`\n${indent}`);
    }

    /*----------------------------------------*
     * Insert Markdown
     *----------------------------------------*/

    /**
     * insert heading
     *
     * @param {number} level
     * @returns {void}
     */
    public insertHeading(level: number): void {
        const heading = "#".repeat(level);

        const newValue = `${heading} ${this.cleanLineText}`;
        const cursorPosition = newValue.length;

        this.replaceLineText(this.lineNumber, newValue, cursorPosition);
    }

    /**
     * insert bold text
     *
     * @returns {void}
     */
    public insertBold(): void {
        this.wrapSelection("**", undefined, true);
    }

    /**
     * insert italic text
     *
     * @returns {void}
     */
    public insertItalic(): void {
        this.wrapSelection("*", undefined, true);
    }

    /**
     * insert strike text
     *
     * @returns {void}
     */
    public insertStrike(): void {
        this.wrapSelection("~~", undefined, true);
    }

    /**
     * insert code text
     *
     * @returns {void}
     */
    public insertCode(): void {
        this.wrapSelection("`", undefined, true);
    }

    /**
     * insert ordered list
     *
     * @returns {void}
     */
    public insertOrderedList(): void {
        if (/^\s*\d+\.\s/.test(this.cleanLineText)) return;

        let indent = "";
        let order = 1;
        if (this.lineNumber > 1) {
            const previousLineText = this.getLineText(this.lineNumber - 1);
            const cleanPreviousLineText = previousLineText.replace(/\n$/, "");

            indent = cleanPreviousLineText.match(/^\s*/)?.[0] || "";

            if (/^\s*\d+\.\s/.test(cleanPreviousLineText)) {
                const match = cleanPreviousLineText.match(/^\s*(\d+)\.\s/);

                if (match) order = parseInt(match[1]) + 1;
            }
        }

        this.insertText(`${indent}${order}. `);
    }

    /**
     * insert unordered list
     *
     * @returns {void}
     */
    public insertUnorderedList(): void {
        if (/^\s*[-*+]\s/.test(this.cleanLineText)) return;

        let indent = "";
        if (this.lineNumber > 1) {
            const previousLineText = this.getLineText(this.lineNumber - 1);
            const cleanPreviousLineText = previousLineText.replace(/\n$/, "");

            indent = cleanPreviousLineText.match(/^\s*/)?.[0] || "";
        }

        this.insertText(`${indent}* `);
    }

    /**
     * insert link
     *
     * @returns {void}
     */
    public insertLink(): void {
        this.wrapSelection("[", "]()", true);
    }

    /**
     * insert code block
     *
     * @returns {void}
     */
    public insertCodeBlock(): void {
        this.wrapSelection("```\n", "\n```");
    }

    /**
     * insert horizontal rule
     *
     * @returns {void}
     */
    public insertHorizontalRule(): void {
        this.insertText("\n---\n");
    }

    /*----------------------------------------*
     * Static Method
     *----------------------------------------*/

    /**
     * markdown editor instance
     *
     * @type {MarkdownEditor}
     */
    public static readonly instance: MarkdownEditor = new MarkdownEditor();

    /**
     * on keydown event handler
     *
     * @param {KeyboardEvent} event
     * @param {Element} element
     * @returns {void}
     */
    public static onKeydown(event: KeyboardEvent, element: Element): void {
        this.instance.setElement(element).handle(event);
    }

    /**
     * on input event handler
     *
     * @param {Event} event
     * @param {Element} element
     * @returns {void}
     */
    public static onInput(event: Event, element: Element): void {
        this.instance.setElement(element).handle(event);
    }

    /**
     * insert heading
     *
     * @param {Element} element
     * @param {number} level
     * @returns {void}
     */
    public static insertHeading(element: Element, level: number): void {
        this.instance.setElement(element).insertHeading(level);
    }

    /**
     * insert bold text
     *
     * @param {Element} element
     * @returns {void}
     */
    public static insertBold(element: Element): void {
        this.instance.setElement(element).insertBold();
    }

    /**
     * insert italic text
     *
     * @param {Element} element
     * @returns {void}
     */
    public static insertItalic(element: Element): void {
        this.instance.setElement(element).insertItalic();
    }

    /**
     * insert strike text
     *
     * @param {Element} element
     * @returns {void}
     */
    public static insertStrike(element: Element): void {
        this.instance.setElement(element).insertStrike();
    }

    /**
     * insert code text
     *
     * @param {Element} element
     * @returns {void}
     */
    public static insertCode(element: Element): void {
        this.instance.setElement(element).insertCode();
    }

    /**
     * insert ordered list
     *
     * @param {Element} element
     * @returns {void}
     */
    public static insertOrderedList(element: Element): void {
        this.instance.setElement(element).insertOrderedList();
    }

    /**
     * insert unordered list
     *
     * @param {Element} element
     * @returns {void}
     */
    public static insertUnorderedList(element: Element): void {
        this.instance.setElement(element).insertUnorderedList();
    }

    /**
     * insert link
     *
     * @param {Element} element
     * @returns {void}
     */
    public static insertLink(element: Element): void {
        this.instance.setElement(element).insertLink();
    }

    /**
     * insert code block
     *
     * @param {Element} element
     * @returns {void}
     */
    public static insertCodeBlock(element: Element): void {
        this.instance.setElement(element).insertCodeBlock();
    }

    /**
     * insert horizontal rule
     *
     * @param {Element} element
     * @returns {void}
     */
    public static insertHorizontalRule(element: Element): void {
        this.instance.setElement(element).insertHorizontalRule();
    }
}
