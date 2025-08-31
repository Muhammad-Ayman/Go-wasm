/**
 * TypeScript definitions for go-wasm-exec
 *
 * Provides type definitions for Go's WebAssembly runtime wrapper
 */

// Go instance interface based on the official Go WASM runtime
export interface GoInstance {
  /** WebAssembly memory */
  mem: WebAssembly.Memory;

  /** Import object for WebAssembly instantiation */
  importObject: {
    go: Record<string, any>;
    [key: string]: any;
  };

  /** Run the Go WebAssembly instance */
  run(instance: WebAssembly.Instance): Promise<void>;

  /** Exit the Go program */
  exit(code: number): void;

  /** Enhanced properties added by wrapper */
  stdout: string;
  stderr: string;

  /** Clear captured output */
  clearOutput(): void;

  /** Get captured output */
  getOutput(): {
    stdout: string;
    stderr: string;
  };
}

// Options for instantiateAndRunWasm
export interface WasmRunOptions {
  /** Additional options (reserved for future use) */
  [key: string]: any;
}

// Result from instantiateAndRunWasm
export interface WasmRunResult {
  /** The WebAssembly instance */
  instance: WebAssembly.Instance;

  /** The WebAssembly module */
  module: WebAssembly.Module;

  /** The Go instance used */
  go: GoInstance;

  /** Captured output */
  output: {
    stdout: string;
    stderr: string;
  };
}

// Callback function types
export type OutputCallback = (text: string) => void;

/**
 * Create a new Go instance with enhanced capabilities
 * @returns Enhanced Go instance with convenience methods
 */
export declare function createGo(): GoInstance;

/**
 * Convenience function to instantiate and run a WebAssembly module
 * @param urlOrBytes - URL to fetch WASM from or raw bytes
 * @param goInstance - Go instance (from createGo())
 * @param options - Additional options
 * @returns Promise resolving to result with instance and output
 */
export declare function instantiateAndRunWasm(
  urlOrBytes: string | Uint8Array | ArrayBuffer,
  goInstance?: GoInstance | null,
  options?: WasmRunOptions,
): Promise<WasmRunResult>;

/**
 * Helper to pipe Go output to DOM elements
 * @param goInstance - Go instance
 * @param stdoutElement - Element for stdout
 * @param stderrElement - Element for stderr
 */
export declare function pipeOutputToDOM(
  goInstance: GoInstance,
  stdoutElement?: HTMLElement | null,
  stderrElement?: HTMLElement | null,
): void;

/**
 * Create callbacks for output handling
 * @param onStdout - Callback for stdout data
 * @param onStderr - Callback for stderr data
 * @returns Go instance with configured callbacks
 */
export declare function createGoWithCallbacks(
  onStdout?: OutputCallback | null,
  onStderr?: OutputCallback | null,
): GoInstance;

// Default export interface
export interface GoWasmExec {
  createGo: typeof createGo;
  instantiateAndRunWasm: typeof instantiateAndRunWasm;
  pipeOutputToDOM: typeof pipeOutputToDOM;
  createGoWithCallbacks: typeof createGoWithCallbacks;
}

declare const _default: GoWasmExec;
export default _default;

// Global types for browser-loader.js
declare global {
  interface Window {
    GoWasm?: {
      instantiateAndRun(
        url: string,
        options?: WasmRunOptions & {
          onStdout?: OutputCallback;
          onStderr?: OutputCallback;
          stdoutElement?: HTMLElement;
          stderrElement?: HTMLElement;
        },
      ): Promise<WasmRunResult>;
      createGo(): GoInstance;
    };
  }
}
