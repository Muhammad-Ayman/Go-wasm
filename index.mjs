/**
 * Go WebAssembly Execution Runtime Wrapper
 *
 * This module provides convenience wrappers around Go's official wasm_exec.js runtime.
 * It offers a clean API for loading and running Go WebAssembly modules in the browser.
 */

// Import the Go runtime (will be loaded globally)
import './wasm_exec.js';

/**
 * Create a new Go instance with enhanced capabilities
 * @returns {object} Enhanced Go instance with convenience methods
 */
export function createGo() {
  if (typeof Go === 'undefined') {
    throw new Error(
      'Go runtime not available. Make sure wasm_exec.js is loaded.',
    );
  }

  const go = new Go();

  // Store original methods
  const originalRun = go.run.bind(go);

  // Add convenience properties
  go.stdout = '';
  go.stderr = '';

  // Capture stdout/stderr
  const originalWrite = go.importObject.go._write || (() => {});
  const originalWriteErr = go.importObject.go._writeErr || (() => {});

  // Override write methods to capture output
  go.importObject.go._write = (fd, ptr, len) => {
    const decoder = new TextDecoder();
    const data = new Uint8Array(go.mem.buffer, ptr, len);
    const text = decoder.decode(data);

    if (fd === 1) {
      // stdout
      go.stdout += text;
    } else if (fd === 2) {
      // stderr
      go.stderr += text;
    }

    return originalWrite(fd, ptr, len);
  };

  go.importObject.go._writeErr = (ptr, len) => {
    const decoder = new TextDecoder();
    const data = new Uint8Array(go.mem.buffer, ptr, len);
    go.stderr += decoder.decode(data);
    return originalWriteErr(ptr, len);
  };

  // Enhanced run method
  go.run = async (instance) => {
    go.stdout = '';
    go.stderr = '';
    return originalRun(instance);
  };

  // Add helper methods
  go.clearOutput = () => {
    go.stdout = '';
    go.stderr = '';
  };

  go.getOutput = () => ({
    stdout: go.stdout,
    stderr: go.stderr,
  });

  return go;
}

/**
 * Convenience function to instantiate and run a WebAssembly module
 * @param {string|Uint8Array} urlOrBytes - URL to fetch WASM from or raw bytes
 * @param {object} goInstance - Go instance (from createGo())
 * @param {object} options - Additional options
 * @returns {Promise<object>} Result with instance and output
 */
export async function instantiateAndRunWasm(
  urlOrBytes,
  goInstance = null,
  options = {},
) {
  if (!goInstance) {
    goInstance = createGo();
  }

  let wasmBytes;

  if (typeof urlOrBytes === 'string') {
    // Fetch from URL
    const response = await fetch(urlOrBytes);
    if (!response.ok) {
      throw new Error(
        `Failed to fetch WASM: ${response.status} ${response.statusText}`,
      );
    }
    wasmBytes = await response.arrayBuffer();
  } else if (
    urlOrBytes instanceof Uint8Array ||
    urlOrBytes instanceof ArrayBuffer
  ) {
    // Use provided bytes
    wasmBytes = urlOrBytes;
  } else {
    throw new Error(
      'urlOrBytes must be a string URL or Uint8Array/ArrayBuffer',
    );
  }

  // Instantiate the WebAssembly module
  const result = await WebAssembly.instantiate(
    wasmBytes,
    goInstance.importObject,
  );

  // Run the Go program
  goInstance.run(result.instance);

  return {
    instance: result.instance,
    module: result.module,
    go: goInstance,
    output: goInstance.getOutput(),
  };
}

/**
 * Helper to pipe Go output to DOM elements
 * @param {object} goInstance - Go instance
 * @param {HTMLElement} stdoutElement - Element for stdout
 * @param {HTMLElement} stderrElement - Element for stderr
 */
export function pipeOutputToDOM(
  goInstance,
  stdoutElement = null,
  stderrElement = null,
) {
  if (!goInstance) return;

  const originalWrite = goInstance.importObject.go._write;
  const originalWriteErr = goInstance.importObject.go._writeErr;

  goInstance.importObject.go._write = (fd, ptr, len) => {
    const decoder = new TextDecoder();
    const data = new Uint8Array(goInstance.mem.buffer, ptr, len);
    const text = decoder.decode(data);

    if (fd === 1 && stdoutElement) {
      // stdout
      stdoutElement.textContent += text;
    } else if (fd === 2 && stderrElement) {
      // stderr
      stderrElement.textContent += text;
    }

    return originalWrite ? originalWrite(fd, ptr, len) : len;
  };

  goInstance.importObject.go._writeErr = (ptr, len) => {
    const decoder = new TextDecoder();
    const data = new Uint8Array(goInstance.mem.buffer, ptr, len);
    const text = decoder.decode(data);

    if (stderrElement) {
      stderrElement.textContent += text;
    }

    return originalWriteErr ? originalWriteErr(ptr, len) : len;
  };
}

/**
 * Create callbacks for output handling
 * @param {function} onStdout - Callback for stdout data
 * @param {function} onStderr - Callback for stderr data
 * @returns {object} Go instance with configured callbacks
 */
export function createGoWithCallbacks(onStdout = null, onStderr = null) {
  const go = createGo();

  if (onStdout || onStderr) {
    const originalWrite = go.importObject.go._write;

    go.importObject.go._write = (fd, ptr, len) => {
      const decoder = new TextDecoder();
      const data = new Uint8Array(go.mem.buffer, ptr, len);
      const text = decoder.decode(data);

      if (fd === 1 && onStdout) {
        // stdout
        onStdout(text);
      } else if (fd === 2 && onStderr) {
        // stderr
        onStderr(text);
      }

      return originalWrite ? originalWrite(fd, ptr, len) : len;
    };
  }

  return go;
}

// Default export for convenience
export default {
  createGo,
  instantiateAndRunWasm,
  pipeOutputToDOM,
  createGoWithCallbacks,
};
