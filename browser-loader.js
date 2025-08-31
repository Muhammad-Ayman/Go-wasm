/**
 * Browser Loader for go-wasm-exec
 *
 * This script provides a global GoWasm object for easy usage in non-module environments.
 * Include this script with a <script> tag to access Go WebAssembly functionality globally.
 *
 * Usage:
 * <script src="https://cdn.jsdelivr.net/npm/go-wasm-exec@1.0.0/browser-loader.js"></script>
 * <script>
 *   GoWasm.instantiateAndRun('path/to/main.wasm').then(result => {
 *     console.log('Output:', result.output.stdout);
 *   });
 * </script>
 */

(function (global) {
  'use strict';

  // Check if we're in a browser environment
  if (typeof window === 'undefined') {
    console.warn('go-wasm-exec browser-loader: Not in a browser environment');
    return;
  }

  // Load wasm_exec.js if not already loaded
  if (typeof Go === 'undefined') {
    // Try to load from same directory
    const script = document.createElement('script');
    script.src = new URL(
      './wasm_exec.js',
      import.meta.url || document.currentScript.src,
    ).href;
    script.async = false;
    document.head.appendChild(script);
  }

  // Wait for Go to be available
  function waitForGo() {
    return new Promise((resolve, reject) => {
      if (typeof Go !== 'undefined') {
        resolve();
        return;
      }

      let attempts = 0;
      const maxAttempts = 50;
      const interval = setInterval(() => {
        attempts++;
        if (typeof Go !== 'undefined') {
          clearInterval(interval);
          resolve();
        } else if (attempts >= maxAttempts) {
          clearInterval(interval);
          reject(new Error('Go runtime failed to load'));
        }
      }, 100);
    });
  }

  // Enhanced Go instance creation
  function createGo() {
    if (typeof Go === 'undefined') {
      throw new Error(
        'Go runtime not available. Make sure wasm_exec.js is loaded.',
      );
    }

    const go = new Go();

    // Add output capture
    go.stdout = '';
    go.stderr = '';

    // Store original methods
    const originalRun = go.run.bind(go);

    // Enhance with output capture
    const originalWrite = go.importObject.go._write || (() => {});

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

    // Enhanced run method
    go.run = async (instance) => {
      go.stdout = '';
      go.stderr = '';
      return originalRun(instance);
    };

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

  // Main instantiate and run function
  async function instantiateAndRun(url, options = {}) {
    await waitForGo();

    const go = createGo();

    // Set up output callbacks/elements if provided
    if (
      options.onStdout ||
      options.onStderr ||
      options.stdoutElement ||
      options.stderrElement
    ) {
      const originalWrite = go.importObject.go._write;

      go.importObject.go._write = (fd, ptr, len) => {
        const decoder = new TextDecoder();
        const data = new Uint8Array(go.mem.buffer, ptr, len);
        const text = decoder.decode(data);

        if (fd === 1) {
          // stdout
          if (options.onStdout) options.onStdout(text);
          if (options.stdoutElement) options.stdoutElement.textContent += text;
          go.stdout += text;
        } else if (fd === 2) {
          // stderr
          if (options.onStderr) options.onStderr(text);
          if (options.stderrElement) options.stderrElement.textContent += text;
          go.stderr += text;
        }

        return originalWrite ? originalWrite(fd, ptr, len) : len;
      };
    }

    // Fetch and instantiate WASM
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(
        `Failed to fetch WASM: ${response.status} ${response.statusText}`,
      );
    }

    const wasmBytes = await response.arrayBuffer();
    const result = await WebAssembly.instantiate(wasmBytes, go.importObject);

    // Run the Go program
    go.run(result.instance);

    return {
      instance: result.instance,
      module: result.module,
      go: go,
      output: go.getOutput(),
    };
  }

  // Create global GoWasm object
  global.GoWasm = {
    instantiateAndRun: instantiateAndRun,
    createGo: createGo,
  };

  // Also expose on window for explicit access
  if (typeof window !== 'undefined') {
    window.GoWasm = global.GoWasm;
  }
})(this);
