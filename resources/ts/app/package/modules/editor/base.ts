/*****************************************
 * Package Module Editor
 *
 * Base
 *****************************************/

import type {
    EditorState,
    EventHandler,
    EventHandlerCallback,
    EventHandlerCondition,
    TypeSafetyEventHandler,
    TypeSafetyEventHandlerCondition,
    PressedKeys,
} from "./types";

import { History } from "../history";

/**
 * Base Editor
 */
export abstract class BaseEditor {
    /*----------------------------------------*
     * Constructor
     *----------------------------------------*/

    /**
     * constructor
     *
     * @param {number} maxHistorySize
     */
    public constructor(maxHistorySize: number = 100) {
        this.history = new History<EditorState>(maxHistorySize);

        this.setupHandlers();
    }

    /*----------------------------------------*
     * Event Handler
     *----------------------------------------*/

    /**
     * event handlers
     *
     * @type {EventHandler[]}
     */
    protected handlers: EventHandler[] = [];

    /**
     * setup event handlers
     *
     * @return {void}
     */
    protected abstract setupHandlers(): void;

    /**
     * handle event
     *
     * @param {Event} event
     * @returns {void}
     */
    public handle(event: Event): void {
        this.setEvent(event);

        if (this.history.isEmpty && !this.isRestoring) this.saveCurrentState();

        this.executeHandlers();
    }

    /**
     * execute event handler
     *
     * @returns {void}
     */
    protected executeHandlers(): void {
        this.handlers.forEach((handler) => {
            if (handler.event !== this.event.type) return;

            if (handler.condition && !handler.condition(this.event)) return;

            handler.callback();
        });
    }

    /**
     * add event handler
     *
     * @param {EventName} event
     * @param {EventHandlerCallback} callback
     * @param {TypeSafetyEventHandlerCondition<EventName> | undefined} condition
     * @returns {void}
     */
    protected addHandler<EventName extends keyof DocumentEventMap>(
        event: EventName,
        callback: EventHandlerCallback,
        condition?: TypeSafetyEventHandlerCondition<EventName>
    ): void {
        const typeSafetyHandler: TypeSafetyEventHandler<EventName> = {
            event: event,
            callback: callback,
            condition: condition,
        };

        const handler: EventHandler = {
            event: typeSafetyHandler.event,
            callback: typeSafetyHandler.callback,
            condition: typeSafetyHandler.condition as
                | EventHandlerCondition
                | undefined,
        };

        this.handlers.push(handler);
    }

    /**
     * add keydown handler
     *
     * @param {PressedKeys} keys
     * @param {EventHandlerCallback} callback
     * @returns {void}
     */
    protected addKeydownHandler(
        keys: PressedKeys,
        callback: EventHandlerCallback
    ): void {
        this.addHandler("keydown", callback, (event: KeyboardEvent) => {
            return (
                event.ctrlKey === keys.ctrl &&
                event.shiftKey === keys.shift &&
                event.altKey === keys.alt &&
                event.metaKey === keys.meta &&
                event.key.toLowerCase() === keys.key
            );
        });
    }

    /*----------------------------------------*
     * History
     *----------------------------------------*/

    /**
     * history
     *
     * @type {History<EditorState>}
     */
    protected history: History<EditorState>;

    /**
     * whether currently restoring state
     *
     * @type {boolean}
     */
    protected isRestoring: boolean = false;

    /**
     * save current state to history
     *
     * @returns {void}
     */
    protected saveCurrentState(): void {
        if (this.isRestoring) return;

        this.history.save({
            value: this.value,
            selectionStart: this.selectionStart,
            selectionEnd: this.selectionEnd,
        });
    }

    /**
     * restore editor state
     *
     * @param {EditorState} state
     * @returns {void}
     */
    protected restoreState(state: EditorState): void {
        this.isRestoring = true;

        try {
            this.setValue(
                state.value,
                state.selectionStart,
                state.selectionEnd,
                false,
                false
            );
        } finally {
            this.isRestoring = false;
        }
    }

    /**
     * undo last change
     *
     * @returns {void}
     */
    protected undo(): void {
        if (!this.history.hasPrevious()) return;

        this.history.previous();

        this.restoreState(this.history.currentValue);
    }

    /**
     * redo last undone change
     *
     * @returns {void}
     */
    protected redo(): void {
        if (!this.history.hasNext()) return;

        this.history.next();

        this.restoreState(this.history.currentValue);
    }

    /*----------------------------------------*
     * Event
     *----------------------------------------*/

    /**
     * event
     *
     * @type {Event}
     */
    protected event: Event;

    /**
     * set event
     *
     * @param {Event} event
     * @returns {typeof this}
     */
    public setEvent(event: Event): typeof this {
        this.event = event;

        return this;
    }

    /**
     * prevent default event
     *
     * @returns {void}
     */
    protected preventDefault(): void {
        if (this.event.defaultPrevented) return;

        this.event.preventDefault();
    }

    /*----------------------------------------*
     * Element
     *----------------------------------------*/

    /**
     * textarea element
     *
     * @type {HTMLTextAreaElement}
     */
    protected element: HTMLTextAreaElement;

    /**
     * set textarea element
     *
     * @param {Element} element
     * @returns {typeof this}
     */
    public setElement(element: Element): typeof this {
        if (!(element instanceof HTMLTextAreaElement))
            throw new Error("Element must be an HTMLTextAreaElement");

        this.element = element;

        return this;
    }

    /**
     * get editor value
     *
     * @return {string}
     */
    protected get value(): string {
        return this.element.value;
    }

    /**
     * get editor selection start
     *
     * @return {number}
     */
    protected get selectionStart(): number {
        return this.element.selectionStart;
    }

    /**
     * get editor selection end
     *
     * @return {number}
     */
    protected get selectionEnd(): number {
        return this.element.selectionEnd;
    }

    /**
     * whether editor has selection
     *
     * @return {boolean}
     */
    protected get hasSelection(): boolean {
        return this.selectionStart !== this.selectionEnd;
    }

    /**
     * get editor lines
     *
     * @return {string[]}
     */
    protected get lines(): string[] {
        return this.getCached("lines", () => {
            const rawLines = this.value.split("\n");

            return rawLines.map((line, index) => {
                return index < rawLines.length - 1 ? line + "\n" : line;
            });
        });
    }

    /**
     * get editor selection text
     *
     * @return {string}
     */
    protected get selectionText(): string {
        return this.getCached("selectionText", () =>
            this.value.substring(this.selectionStart, this.selectionEnd)
        );
    }

    /**
     * get editor selection before text
     *
     * @return {string}
     */
    protected get beforeText(): string {
        return this.getCached("beforeText", () =>
            this.value.substring(0, this.selectionStart)
        );
    }

    /**
     * get editor selection after text
     *
     * @return {string}
     */
    protected get afterText(): string {
        return this.getCached("afterText", () =>
            this.value.substring(this.selectionEnd)
        );
    }

    /**
     * get current line number
     *
     * @return {number}
     */
    protected get lineNumber(): number {
        return this.getCached(
            "lineNumber",
            () => this.beforeText.split("\n").length
        );
    }

    /**
     * get current line text
     *
     * @return {string}
     */
    protected get lineText(): string {
        return this.getCached("lineText", () =>
            this.getLineText(this.lineNumber)
        );
    }

    /**
     * get current line clean text
     *
     * @return {string}
     */
    protected get cleanLineText(): string {
        return this.getCached("cleanLineText", () =>
            this.lineText.replace(/\n$/, "")
        );
    }

    /**
     * get before current line text
     *
     * @return {string}
     */
    protected get lineBeforeText(): string {
        return this.getCached("lineBeforeText", () =>
            this.lines.slice(0, this.lineNumber - 1).join("")
        );
    }

    /**
     * get after current line text
     *
     * @return {string}
     */
    protected get lineAfterText(): string {
        return this.getCached("lineAfterText", () =>
            this.lines.slice(this.lineNumber).join("")
        );
    }

    /**
     * get line text by line number
     *
     * @param {number} lineNumber
     * @return {string}
     */
    protected getLineText(lineNumber: number): string {
        if (lineNumber < 1) return "";
        if (lineNumber > this.lines.length) return "";

        return this.lines[lineNumber - 1] || "";
    }

    /*----------------------------------------*
     * Element Cache
     *----------------------------------------*/

    /**
     * value cache
     *
     * @type {Map<string, unknown>}
     */
    protected valueCache: Map<string, unknown> = new Map();

    /**
     * last cached value
     *
     * @type {string}
     */
    protected lastCachedValue: string = "";

    /**
     * last cached selection start
     *
     * @type {number}
     */
    protected lastCachedSelectionStart: number = 0;

    /**
     * last cached selection end
     *
     * @type {number}
     */
    protected lastCachedSelectionEnd: number = 0;

    /**
     * get cached value
     *
     * @param {string} key
     * @param {() => T} calculator
     * @return {T}
     */
    protected getCached<T>(key: string, calculator: () => T): T {
        this.updateCacheState();

        if (!this.valueCache.has(key)) {
            this.valueCache.set(key, calculator());
        }

        return this.valueCache.get(key) as T;
    }

    /**
     * update cache state
     *
     * @return {void}
     */
    protected updateCacheState(): void {
        if (
            this.element.value === this.lastCachedValue &&
            this.element.selectionStart === this.lastCachedSelectionStart &&
            this.element.selectionEnd === this.lastCachedSelectionEnd
        )
            return;

        this.valueCache.clear();
        this.lastCachedValue = this.element.value;
        this.lastCachedSelectionStart = this.element.selectionStart;
        this.lastCachedSelectionEnd = this.element.selectionEnd;
    }

    /*----------------------------------------*
     * Set Value
     *----------------------------------------*/

    /**
     * set textarea value
     *
     * @param {string} text
     * @param {number} start
     * @param {number | undefined} end
     * @param {boolean} dispatchEvent
     * @param {boolean} saveHistory
     * @returns {void}
     */
    protected setValue(
        text: string,
        start: number,
        end: number | undefined = undefined,
        dispatchEvent: boolean = true,
        saveHistory: boolean = true
    ): void {
        if (end === undefined) end = start;

        this.element.value = text;
        this.element.setSelectionRange(start, end);

        this.element.focus();

        this.ensureCursorVisible();

        if (saveHistory && !this.isRestoring) this.saveCurrentState();

        if (!dispatchEvent) return;

        this.element.dispatchEvent(new Event("input", { bubbles: true }));
    }

    /**
     * insert text at current cursor position or selection
     *
     * @param {string} text
     * @param {boolean} replaceSelection
     * @param {number | undefined} cursorPosition
     * @return {void}
     */
    protected insertText(
        text: string,
        replaceSelection: boolean = false,
        cursorPosition: number | undefined = undefined
    ): void {
        if (!cursorPosition) cursorPosition = text.length;

        const afterText = replaceSelection
            ? this.afterText
            : this.value.substring(this.selectionStart);

        const newValue = this.beforeText + text + afterText;
        const newCursorPosition = this.selectionStart + cursorPosition;

        this.setValue(newValue, newCursorPosition);
    }

    /**
     * replace line text
     *
     * @param {number} lineNumber
     * @param {string} text
     * @param {number | undefined} cursorPosition
     * @return {void}
     */
    protected replaceLineText(
        lineNumber: number,
        text: string,
        cursorPosition: number | undefined = undefined
    ): void {
        if (lineNumber < 1 || lineNumber > this.lines.length) return;

        if (cursorPosition === undefined) cursorPosition = text.length;

        const newValue = this.lineBeforeText + text + this.lineAfterText;
        const newCursorPosition = this.lineBeforeText.length + cursorPosition;

        this.setValue(newValue, newCursorPosition, undefined);
    }

    /**
     * wrap selection with markers
     *
     * @param {string} startMarker
     * @param {string | undefined} endMarker
     * @param {boolean} isInline
     * @returns {void}
     */
    protected wrapSelection(
        startMarker: string,
        endMarker: string | undefined = undefined,
        isInline: boolean = false
    ): void {
        if (endMarker === undefined) endMarker = startMarker;

        if (isInline && this.selectionText.includes("\n")) return;

        const newText = startMarker + this.selectionText + endMarker;
        const newValue = this.beforeText + newText + this.afterText;
        const newSelectionStart = this.selectionStart + startMarker.length;
        const newSelectionEnd = newSelectionStart + this.selectionText.length;

        this.setValue(newValue, newSelectionStart, newSelectionEnd);
    }

    /*----------------------------------------*
     * Ensure Cursor Visible
     *----------------------------------------*/

    /**
     * ensure cursor visible
     *
     * @returns {void}
     */
    protected ensureCursorVisible(): void {
        const lineHeight = this.calculateLineHeight();
        const cursorPositionY = (this.lineNumber - 1) * lineHeight;

        if (this.isCursorVisible(lineHeight, cursorPositionY)) return;

        this.element.scrollTop = this.clampedScrollPosition(
            lineHeight,
            cursorPositionY
        );
    }

    /**
     * calculate line height
     *
     * @return {number}
     */
    protected calculateLineHeight(): number {
        const computedStyle = window.getComputedStyle(this.element);
        const lineHeight = parseFloat(computedStyle.lineHeight);

        return isNaN(lineHeight)
            ? parseFloat(computedStyle.fontSize) * 1.2
            : lineHeight;
    }

    /**
     * whether cursor is visible
     *
     * @param {number} lineHeight
     * @param {number} cursorPositionY
     * @return {boolean}
     */
    protected isCursorVisible(
        lineHeight: number,
        cursorPositionY: number
    ): boolean {
        const bottomCursorY = cursorPositionY + lineHeight;
        const bottomScrollY =
            this.element.scrollTop + this.element.clientHeight;

        const isCursorBeyondTop = cursorPositionY < this.element.scrollTop;
        const isCursorBeyondBottom = bottomCursorY > bottomScrollY;

        return !isCursorBeyondTop && !isCursorBeyondBottom;
    }

    /**
     * get clamped scroll position
     *
     * @param {number} lineHeight
     * @param {number} cursorPositionY
     * @return {number}
     */
    protected clampedScrollPosition(
        lineHeight: number,
        cursorPositionY: number
    ): number {
        const scrollTop = this.element.scrollTop;
        const scrollHeight = this.element.scrollHeight;
        const visibleHeight = this.element.clientHeight;

        let targetScrollTop = scrollTop;

        if (cursorPositionY < scrollTop) {
            targetScrollTop = cursorPositionY;
        } else if (cursorPositionY + lineHeight > scrollTop + visibleHeight) {
            targetScrollTop = cursorPositionY + lineHeight - visibleHeight;
        }

        const maxScrollTop = scrollHeight - visibleHeight;

        return Math.max(0, Math.min(targetScrollTop, maxScrollTop));
    }
}
