# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2024-08-31

### Added

- Initial release of go-wasm-exec package
- Official Go `wasm_exec.js` runtime packaged for npm
- ES Module wrapper (`index.mjs`) with convenience functions:
  - `createGo()` - Enhanced Go instance with output capture
  - `instantiateAndRunWasm()` - One-line WASM instantiation and execution
  - `pipeOutputToDOM()` - Direct output to DOM elements
  - `createGoWithCallbacks()` - Custom output handling
- TypeScript definitions (`index.d.ts`) for full type support
- Browser-compatible global loader (`browser-loader.js`)
- CDN support via jsDelivr with multiple loading methods
- Comprehensive examples:
  - `examples/hello/` - Basic usage demonstration
  - `examples/live/` - Interactive Go code editor
- Automated testing suite with smoke tests
- GitHub Actions workflows:
  - Automatic syncing of `wasm_exec.js` from Go upstream
  - Automated npm publishing on releases
- Complete documentation with usage examples
- BSD-3-Clause license matching Go's license

### Features

- **Zero Dependencies**: No runtime dependencies
- **Browser Compatible**: Works in all modern browsers
- **CDN Ready**: Available via jsDelivr for easy inclusion
- **TypeScript Support**: Full type definitions included
- **Output Capture**: Built-in stdout/stderr capture and handling
- **Automatic Updates**: Syncs with Go releases automatically
- **Multiple Loading Methods**: Script tags, ES modules, and direct usage

### CDN URLs

- Latest: `https://cdn.jsdelivr.net/npm/go-wasm-exec/`
- Specific: `https://cdn.jsdelivr.net/npm/go-wasm-exec@1.0.0/`
- Files:
  - `wasm_exec.js` - Official Go WebAssembly runtime
  - `index.mjs` - ES module wrapper
  - `browser-loader.js` - Global script loader
  - `index.d.ts` - TypeScript definitions

### Documentation

- Complete API reference
- CDN usage examples
- Go compilation instructions
- Browser integration patterns
- Troubleshooting guide

### Automation

- Daily checks for Go updates
- Automatic PR creation for upstream changes
- Semantic versioning for updates
- Continuous integration and testing
- Automated npm publishing

---

## Future Releases

### Planned Features

- [ ] WebWorker support for background execution
- [ ] Streaming compilation for large WASM files
- [ ] Performance monitoring and metrics
- [ ] Additional output formats (JSON, structured logs)
- [ ] Integration examples for popular frameworks
- [ ] Server-side rendering support

### Update Schedule

This package automatically tracks Go releases and updates `wasm_exec.js` accordingly:

- **Patch versions** (1.0.x) - Updated `wasm_exec.js` from Go upstream
- **Minor versions** (1.x.0) - New features, enhancements, additional APIs
- **Major versions** (x.0.0) - Breaking changes, major API updates

---

## Contributing

We welcome contributions! Please see our GitHub repository for:

- Issue reporting
- Feature requests
- Pull requests
- Development setup

## License

BSD-3-Clause License - see LICENSE file for details.
Original `wasm_exec.js` copyright The Go Authors.
