# go-wasm-exec

[![npm version](https://badge.fury.io/js/go-wasm-exec.svg)](https://badge.fury.io/js/go-wasm-exec)
[![jsDelivr](https://data.jsdelivr.com/v1/package/npm/go-wasm-exec/badge)](https://www.jsdelivr.com/package/npm/go-wasm-exec)
[![License](https://img.shields.io/badge/License-BSD%203--Clause-blue.svg)](https://opensource.org/licenses/BSD-3-Clause)

**Go's official WebAssembly runtime (`wasm_exec.js`) packaged for npm with convenience wrappers and CDN support.**

This package provides Go's official `wasm_exec.js` runtime in a clean npm package that can be easily loaded from CDNs like jsDelivr, with additional convenience wrappers for a polished development experience.

## 🚀 Quick Start

### CDN Usage (Recommended)

#### Method 1: Global Script Tag

```html
<script src="https://cdn.jsdelivr.net/npm/go-wasm-exec@1.0.0/browser-loader.js"></script>
<script>
  GoWasm.instantiateAndRun('path/to/main.wasm').then((result) => {
    console.log('Output:', result.output.stdout);
  });
</script>
```

#### Method 2: ES Modules

```html
<script type="module">
  import { instantiateAndRunWasm } from 'https://cdn.jsdelivr.net/npm/go-wasm-exec@1.0.0/index.mjs';

  const result = await instantiateAndRunWasm('path/to/main.wasm');
  console.log('Output:', result.output.stdout);
</script>
```

#### Method 3: Direct wasm_exec.js

```html
<script src="https://cdn.jsdelivr.net/npm/go-wasm-exec@1.0.0/wasm_exec.js"></script>
<script>
  const go = new Go();
  WebAssembly.instantiateStreaming(fetch('main.wasm'), go.importObject).then(
    (result) => go.run(result.instance),
  );
</script>
```

### npm Installation

```bash
npm install go-wasm-exec
```

```javascript
import { createGo, instantiateAndRunWasm } from 'go-wasm-exec';

const result = await instantiateAndRunWasm('./main.wasm');
console.log('Output:', result.output.stdout);
```

## 📖 API Reference

### `createGo()`

Creates a new Go instance with enhanced output capture capabilities.

```javascript
import { createGo } from 'go-wasm-exec';

const go = createGo();
// Enhanced Go instance with stdout/stderr capture
```

**Returns:** Enhanced Go instance with additional methods:

- `clearOutput()` - Clear captured output
- `getOutput()` - Get captured stdout/stderr
- `stdout` - Captured stdout string
- `stderr` - Captured stderr string

### `instantiateAndRunWasm(urlOrBytes, goInstance?, options?)`

Convenience function to fetch, instantiate, and run a WebAssembly module.

```javascript
// From URL
const result = await instantiateAndRunWasm('https://example.com/main.wasm');

// From bytes
const wasmBytes = new Uint8Array([...]);
const result = await instantiateAndRunWasm(wasmBytes);

// With custom Go instance
const go = createGo();
const result = await instantiateAndRunWasm('main.wasm', go);
```

**Parameters:**

- `urlOrBytes` - URL string or Uint8Array/ArrayBuffer of WASM bytes
- `goInstance` - Optional Go instance (creates new one if not provided)
- `options` - Reserved for future use

**Returns:** Promise resolving to:

```javascript
{
  instance: WebAssembly.Instance,
  module: WebAssembly.Module,
  go: GoInstance,
  output: { stdout: string, stderr: string }
}
```

### `pipeOutputToDOM(goInstance, stdoutElement?, stderrElement?)`

Pipe Go output directly to DOM elements.

```javascript
const go = createGo();
const stdoutDiv = document.getElementById('stdout');
const stderrDiv = document.getElementById('stderr');

pipeOutputToDOM(go, stdoutDiv, stderrDiv);
```

### `createGoWithCallbacks(onStdout?, onStderr?)`

Create a Go instance with output callbacks.

```javascript
const go = createGoWithCallbacks(
  (text) => console.log('STDOUT:', text),
  (text) => console.error('STDERR:', text),
);
```

## 🌐 CDN Examples

### jsDelivr URLs

- **Latest version**: `https://cdn.jsdelivr.net/npm/go-wasm-exec/`
- **Specific version**: `https://cdn.jsdelivr.net/npm/go-wasm-exec@1.0.0/`
- **Individual files**:
  - `https://cdn.jsdelivr.net/npm/go-wasm-exec@1.0.0/wasm_exec.js`
  - `https://cdn.jsdelivr.net/npm/go-wasm-exec@1.0.0/index.mjs`
  - `https://cdn.jsdelivr.net/npm/go-wasm-exec@1.0.0/browser-loader.js`

### Complete HTML Example

```html
<!DOCTYPE html>
<html>
  <head>
    <title>Go WASM Example</title>
  </head>
  <body>
    <h1>Go WebAssembly Demo</h1>
    <button onclick="runWasm()">Run WASM</button>
    <pre id="output"></pre>

    <script src="https://cdn.jsdelivr.net/npm/go-wasm-exec@1.0.0/browser-loader.js"></script>
    <script>
      async function runWasm() {
        try {
          const result = await GoWasm.instantiateAndRun('main.wasm', {
            stdoutElement: document.getElementById('output'),
          });
          console.log('WASM executed successfully');
        } catch (error) {
          console.error('Error:', error);
        }
      }
    </script>
  </body>
</html>
```

## 🔧 Creating Go WebAssembly

To create a `main.wasm` file from Go source:

### 1. Create a Go program

```go
// main.go
package main

import "fmt"

func main() {
    fmt.Println("Hello, WebAssembly from Go!")
    fmt.Println("This runs in the browser! 🎉")
}
```

### 2. Compile to WebAssembly

```bash
GOOS=js GOARCH=wasm go build -o main.wasm main.go
```

### 3. Use with go-wasm-exec

```html
<script src="https://cdn.jsdelivr.net/npm/go-wasm-exec@1.0.0/browser-loader.js"></script>
<script>
  GoWasm.instantiateAndRun('main.wasm').then((result) => {
    console.log(result.output.stdout);
    // Output: Hello, WebAssembly from Go!
    //         This runs in the browser! 🎉
  });
</script>
```

## 📚 Examples

### Live Examples

- **[Hello World](examples/hello/)** - Basic usage with different loading methods
- **[Live Editor](examples/live/)** - Interactive Go code editor with WASM compilation

### Browser Integration

```javascript
// React/Vue/Angular component example
import { instantiateAndRunWasm } from 'go-wasm-exec';

export function GoWasmComponent() {
  const [output, setOutput] = useState('');

  const runWasm = async () => {
    const result = await instantiateAndRunWasm('/assets/main.wasm');
    setOutput(result.output.stdout);
  };

  return (
    <div>
      <button onClick={runWasm}>Run Go WASM</button>
      <pre>{output}</pre>
    </div>
  );
}
```

### Node.js Usage

```javascript
// Node.js (requires additional polyfills for WebAssembly)
import { createGo } from 'go-wasm-exec';
import fs from 'fs';

const wasmBytes = fs.readFileSync('main.wasm');
const go = createGo();

const result = await WebAssembly.instantiate(wasmBytes, go.importObject);
go.run(result.instance);
```

## 🔄 Automatic Updates

This package automatically syncs with Go's upstream repository:

- **Source**: [`golang/go/misc/wasm/wasm_exec.js`](https://github.com/golang/go/blob/master/misc/wasm/wasm_exec.js)
- **Update Schedule**: Daily checks for new Go releases
- **Process**: Automated PRs are created when updates are detected
- **Versioning**: Patch version is bumped for each update

## 📄 License & Attribution

This package is licensed under the **BSD-3-Clause License**, matching Go's license.

### Original Go License

The `wasm_exec.js` file is sourced from the official Go project:

- **Copyright**: 2018 The Go Authors
- **License**: BSD-3-Clause
- **Source**: https://github.com/golang/go/blob/master/misc/wasm/wasm_exec.js

### Package License

The wrapper code and packaging are also licensed under BSD-3-Clause.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit issues and pull requests.

### Development Setup

```bash
git clone https://github.com/yourusername/go-wasm-exec.git
cd go-wasm-exec
npm install
npm test
```

### Running Examples Locally

```bash
# Serve examples directory
npx http-server examples -p 8080
# Visit http://localhost:8080/hello/ or http://localhost:8080/live/
```

## 🔧 Publishing Setup

### For Repository Maintainers

1. **Add npm token to repository secrets:**

   ```
   NPM_TOKEN=your-npm-token-here
   ```

2. **Publishing commands:**

   ```bash
   # Bump version
   npm version patch|minor|major

   # Publish to npm
   npm publish

   # Or trigger automated publishing
   git push origin main  # Triggers CI/CD
   ```

### Manual Publishing

```bash
# Login to npm
npm login

# Publish package
npm publish

# Verify publication
npm info go-wasm-exec
```

## 📊 Package Stats

- **Size**: ~50KB (includes full Go WASM runtime)
- **Dependencies**: Zero runtime dependencies
- **Browser Support**: All modern browsers with WebAssembly support
- **Node.js**: Requires WebAssembly polyfills

## 🆘 Troubleshooting

### Common Issues

**1. "Go runtime not available" error**

```javascript
// Ensure wasm_exec.js is loaded before using the wrapper
// Wait for the script to load if loading dynamically
```

**2. CORS issues when loading WASM files**

```javascript
// Serve WASM files from the same origin or configure CORS headers
// For development, use a local server: npx http-server
```

**3. Large WASM file loading**

```javascript
// Use streaming instantiation for better performance
const result = await WebAssembly.instantiateStreaming(
  fetch('large.wasm'),
  go.importObject,
);
```

### Getting Help

- **Issues**: [GitHub Issues](https://github.com/yourusername/go-wasm-exec/issues)
- **Go WASM Docs**: [Official Go WebAssembly Documentation](https://github.com/golang/go/wiki/WebAssembly)
- **Examples**: See the `examples/` directory in this repository

---

**Made with ❤️ for the Go and WebAssembly community**
