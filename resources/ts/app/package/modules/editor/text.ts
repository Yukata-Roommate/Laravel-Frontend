/*****************************************
 * Package Module Editor
 *
 * Text
 *****************************************/

import { BaseEditor } from "./base";

import { Clipboard } from "../clipboard";

/**
 * Text Editor
 */
export class TextEditor extends BaseEditor {
    /*----------------------------------------*
     * Keydown Handler
     *----------------------------------------*/

    /**
     * setup event handlers
     *
     * @return {void}
     */
    protected setupHandlers(): void {
        this.addKeydownHandler(
            { ctrl: false, shift: false, alt: false, meta: false, key: "tab" },
            () => this.onTab()
        );

        this.addKeydownHandler(
            { ctrl: true, shift: false, alt: false, meta: false, key: "c" },
            () => this.onCtrlC()
        );

        this.addKeydownHandler(
            { ctrl: true, shift: false, alt: false, meta: false, key: "x" },
            () => this.onCtrlX()
        );

        this.addKeydownHandler(
            { ctrl: true, shift: false, alt: false, meta: false, key: "v" },
            () => this.onCtrlV()
        );

        this.addKeydownHandler(
            { ctrl: true, shift: false, alt: false, meta: false, key: "z" },
            () => this.onCtrlZ()
        );

        this.addKeydownHandler(
            { ctrl: true, shift: false, alt: false, meta: false, key: "y" },
            () => this.onCtrlY()
        );

        this.addKeydownHandler(
            { ctrl: false, shift: true, alt: false, meta: false, key: "'" },
            () => this.onSingleQuote()
        );

        this.addKeydownHandler(
            { ctrl: false, shift: true, alt: false, meta: false, key: '"' },
            () => this.onDoubleQuote()
        );

        this.addKeydownHandler(
            { ctrl: false, shift: true, alt: false, meta: false, key: "`" },
            () => this.onBacktick()
        );

        this.addKeydownHandler(
            { ctrl: false, shift: false, alt: false, meta: false, key: "[" },
            () => this.onLeftBracket()
        );

        this.addKeydownHandler(
            { ctrl: false, shift: true, alt: false, meta: false, key: "{" },
            () => this.onLeftBrace()
        );

        this.addKeydownHandler(
            { ctrl: false, shift: true, alt: false, meta: false, key: "(" },
            () => this.onLeftParenthesis()
        );

        this.addHandler("input", () => {
            this.saveCurrentState();
        });
    }

    /*----------------------------------------*
     * Tab
     *----------------------------------------*/

    /**
     * handle tab
     *
     * @returns {void}
     */
    protected onTab(): void {
        this.preventDefault();

        this.insertTab();
    }

    /**
     * insert tab character
     *
     * @returns {void}
     */
    protected insertTab(): void {
        this.insertText("\t", true);
    }

    /*----------------------------------------*
     * Ctrl + c
     *----------------------------------------*/

    /**
     * handle ctrl + c
     *
     * @returns {void}
     */
    protected onCtrlC(): void {
        Clipboard.clear();

        this.preventDefault();

        this.hasSelection
            ? this.copySelectionText()
            : this.copyCurrentLineText();
    }

    /**
     * copy selection text
     *
     * @returns {void}
     */
    protected copySelectionText(): void {
        Clipboard.write(this.selectionText);
    }

    /**
     * copy current line text
     *
     * @returns {void}
     */
    protected copyCurrentLineText(): void {
        Clipboard.write(this.cleanLineText + "\n");
    }

    /*----------------------------------------*
     * Ctrl + x
     *----------------------------------------*/

    /**
     * handle ctrl + x
     *
     * @returns {void}
     */
    protected onCtrlX(): void {
        Clipboard.clear();

        this.preventDefault();

        this.hasSelection ? this.cutSelectionText() : this.cutCurrentLineText();
    }

    /**
     * cut selection text
     *
     * @returns {void}
     */
    protected cutSelectionText(): void {
        Clipboard.write(this.selectionText).then(() => {
            this.setValue(
                this.beforeText + this.afterText,
                this.selectionStart
            );
        });
    }

    /**
     * cut current line text
     *
     * @returns {void}
     */
    protected cutCurrentLineText(): void {
        Clipboard.write(this.cleanLineText + "\n").then(() => {
            const lineBeforeText = this.lineAfterText
                ? this.lineBeforeText
                : this.lineBeforeText.replace(/\n$/, "");

            const newValue =
                lineBeforeText + this.lineAfterText.replace(/\n$/, "");

            const newCursorPos = Math.min(
                lineBeforeText.length,
                newValue.length
            );

            this.setValue(newValue, newCursorPos);
        });
    }

    /*----------------------------------------*
     * Ctrl + v
     *----------------------------------------*/

    /**
     * handle ctrl + v
     *
     * @returns {void}
     */
    protected onCtrlV(): void {
        this.preventDefault();

        this.hasSelection
            ? this.pasteClipboardText()
            : this.pasteClipboardTextAtCurrentLine();
    }

    /**
     * paste clipboard text
     *
     * @returns {void}
     */
    protected pasteClipboardText(): void {
        Clipboard.read().then((clipboardText) => {
            if (!clipboardText) return;

            this.insertText(clipboardText, true);
        });
    }

    /**
     * paste clipboard text at current line
     *
     * @returns {void}
     */
    protected pasteClipboardTextAtCurrentLine(): void {
        Clipboard.read().then((clipboardText) => {
            if (!clipboardText) return;

            if (!clipboardText.endsWith("\n")) {
                this.insertText(clipboardText);
                return;
            }

            if (clipboardText.split("\n").length > 2) {
                this.insertText(clipboardText);
                return;
            }

            const newLine = clipboardText + this.lineText;
            const cursorPosition = this.lineAfterText
                ? newLine.length - 1
                : newLine.length;

            this.replaceLineText(this.lineNumber, newLine, cursorPosition);
        });
    }

    /*----------------------------------------*
     * Undo/Redo
     *----------------------------------------*/

    /**
     * handle ctrl + z
     *
     * @returns {void}
     */
    protected onCtrlZ(): void {
        this.preventDefault();

        this.undo();
    }

    /**
     * handle ctrl + y
     *
     * @returns {void}
     */
    protected onCtrlY(): void {
        this.preventDefault();

        this.redo();
    }

    /*----------------------------------------*
     * Single Quote
     *----------------------------------------*/

    /**
     * handle single quote
     *
     * @returns {void}
     */
    protected onSingleQuote(): void {
        this.preventDefault();

        this.wrapSelectionWithSingleQuotes();
    }

    /**
     * wrap selection with single quotes
     *
     * @returns {void}
     */
    protected wrapSelectionWithSingleQuotes(): void {
        this.wrapSelection("'", "'", true);
    }

    /*----------------------------------------*
     * Double Quote
     *----------------------------------------*/

    /**
     * handle double quote
     *
     * @returns {void}
     */
    protected onDoubleQuote(): void {
        this.preventDefault();

        this.wrapSelectionWithDoubleQuotes();
    }

    /**
     * wrap selection with double quotes
     *
     * @returns {void}
     */
    protected wrapSelectionWithDoubleQuotes(): void {
        this.wrapSelection('"', '"', true);
    }

    /*----------------------------------------*
     * Backtick
     *----------------------------------------*/

    /**
     * handle backtick
     *
     * @returns {void}
     */
    protected onBacktick(): void {
        this.preventDefault();

        this.wrapSelectionWithBackticks();
    }

    /**
     * wrap selection with backticks
     *
     * @returns {void}
     */
    protected wrapSelectionWithBackticks(): void {
        this.wrapSelection("`", "`", true);
    }

    /*----------------------------------------*
     * Left Bracket
     *----------------------------------------*/

    /**
     * handle left bracket
     *
     * @returns {void}
     */
    protected onLeftBracket(): void {
        this.preventDefault();

        this.wrapSelectionWithBrackets();
    }

    /**
     * wrap selection with left and right brackets
     *
     * @returns {void}
     */
    protected wrapSelectionWithBrackets(): void {
        this.wrapSelection("[", "]", true);
    }

    /*----------------------------------------*
     * Left Brace
     *----------------------------------------*/

    /**
     * handle left brace
     *
     * @returns {void}
     */
    protected onLeftBrace(): void {
        this.preventDefault();

        this.wrapSelectionWithBraces();
    }

    /**
     * wrap selection with left and right braces
     *
     * @returns {void}
     */
    protected wrapSelectionWithBraces(): void {
        this.wrapSelection("{", "}", true);
    }

    /*----------------------------------------*
     * Left Parenthesis
     *----------------------------------------*/

    /**
     * handle left parenthesis
     *
     * @returns {void}
     */
    protected onLeftParenthesis(): void {
        this.preventDefault();

        this.wrapSelectionWithParentheses();
    }

    /**
     * wrap selection with left and right parentheses
     *
     * @returns {void}
     */
    protected wrapSelectionWithParentheses(): void {
        this.wrapSelection("(", ")", true);
    }

    /*----------------------------------------*
     * Static Method
     *----------------------------------------*/

    /**
     * text editor instance
     *
     * @type {TextEditor}
     */
    public static readonly instance: TextEditor = new TextEditor();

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
     * insert tab character
     *
     * @param {Element} element
     * @returns {void}
     */
    public static insertTab(element: Element): void {
        this.instance.setElement(element).insertTab();
    }
}
