/**
 * WebMCP's `window.toolManager` API, from https://webmachinelearning.github.io/webmcp/ (December 2026 draft).
 *
 * `webmcp-types` covers only `document.modelContext`, whose types sit in its `WebMCP` namespace. The names here
 * are global, as the spec has them, so the two `ToolAnnotations` stay apart. Delete this file when the package
 * covers ToolManager.
 */

// ── registering tools ──

interface Window {
    /** Undefined in browsers without the API and outside secure contexts. */
    readonly toolManager?: ToolManager;
}

interface ToolManager {
    /** Rejects if the name is taken or invalid, or if a description or schema is missing or invalid. */
    registerTool(tool: ToolManagerTool): Promise<void>;
    /** Asks agents to hold off reading this page's tools until `promise` settles or the browser's timeout passes. */
    waitForToolsUntil(promise: Promise<unknown>): void;
}

interface ToolManagerTool {
    /** 1-128 characters: ASCII letters, digits, `_`, `-` or `.`. */
    name: string;
    /** The browser's agent only sees tools that have this. Without it, only other documents can call the tool. */
    naturalLanguageProperties?: NaturalLanguageProperties;
    execute: ToolExecuteCallback;
    /** Origins whose documents may call the tool. Same-origin only by default. */
    exposedToOrigins?: string[];
    /** Ancestor origins this document may be embedded under and still offer the tool to the browser's agent. */
    composedUnderAncestorOrigins?: string[];
    /** Aborting it unregisters the tool. */
    signal?: AbortSignal;
}

interface NaturalLanguageProperties {
    title?: string;
    description: string;
    inputSchema: object;
    /** Agents may reject output that does not match. */
    outputSchema: object;
    annotations?: ToolAnnotations;
}

/** Each hint defaults to `"unknown"`, which a cautious agent may treat as the riskiest value. */
interface ToolAnnotations {
    effectHint?: 'unknown' | 'none' | 'modifies' | 'consequential';
    outputTrustHint?: 'unknown' | 'trusted' | 'untrusted';
    audienceHint?: 'unknown' | 'user' | 'developer';
}

type ToolExecuteCallback = (inputObject: Record<string, unknown>, options: { signal: AbortSignal }) => Promise<unknown>;

// ── finding and calling tools ──

/** Tracks the tools another window (or this one) exposes, and fires `change` when they change. */
interface ToolSource extends EventTarget {
    readonly source: WindowProxy;
    /** Sorted by name. Starts empty and fills in asynchronously. */
    readonly tools: readonly Tool[];
    onchange: ((this: ToolSource, ev: Event) => unknown) | null;
}

declare var ToolSource: {
    prototype: ToolSource;
    new (source: WindowProxy, options?: { fromOrigins?: string[]; signal?: AbortSignal }): ToolSource;
};

/** One specific registration. The text is empty and the objects null without `naturalLanguageProperties`. */
interface Tool {
    readonly name: string;
    readonly title: string;
    readonly description: string;
    readonly inputSchema: object | null;
    readonly outputSchema: object | null;
    readonly annotations: object | null;
    readonly source: WindowProxy | null;
    readonly origin: string;
    /** Rejects with a `ToolExecutionError` if the tool itself failed, or another `DOMException` if the browser did. */
    execute(inputObject?: object, options?: { signal?: AbortSignal }): Promise<unknown>;
}

interface ToolExecutionError extends DOMException {
    /** A structured clone of what the tool rejected with. */
    readonly cause: unknown;
}

// ── document.modelContext ──

declare namespace WebMCP {
    interface ModelContext {
        /** Newer Chrome builds have this here too; it moved to `ToolManager` with `registerTool`. */
        waitForToolsUntil?(promise: Promise<unknown>): void;
    }
}
