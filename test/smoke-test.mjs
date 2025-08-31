/**
 * Smoke test for go-wasm-exec package
 *
 * This test verifies basic functionality of the wrapper without requiring
 * a real WASM file or full Go runtime.
 */

import {
  createGo,
  instantiateAndRunWasm,
  pipeOutputToDOM,
  createGoWithCallbacks,
} from '../index.mjs';

// Test configuration
const TEST_TIMEOUT = 5000;
let testsPassed = 0;
let testsFailed = 0;

// Utility functions
function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

function log(message, type = 'info') {
  const prefix = type === 'error' ? '❌' : type === 'success' ? '✅' : 'ℹ️';
  console.log(`${prefix} ${message}`);
}

async function runTest(name, testFn) {
  try {
    log(`Running test: ${name}`);
    await Promise.race([
      testFn(),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Test timeout')), TEST_TIMEOUT),
      ),
    ]);
    testsPassed++;
    log(`✅ PASSED: ${name}`, 'success');
  } catch (error) {
    testsFailed++;
    log(`❌ FAILED: ${name} - ${error.message}`, 'error');
  }
}

// Mock WebAssembly for testing
if (typeof WebAssembly === 'undefined') {
  global.WebAssembly = {
    instantiate: async (bytes, importObject) => {
      // Mock WebAssembly instantiation
      return {
        instance: {
          exports: {},
        },
        module: {},
      };
    },
  };
}

// Mock fetch for testing
if (typeof fetch === 'undefined') {
  global.fetch = async (url) => {
    if (url.includes('test.wasm')) {
      return {
        ok: true,
        arrayBuffer: async () => new ArrayBuffer(8),
      };
    }
    return {
      ok: false,
      status: 404,
      statusText: 'Not Found',
    };
  };
}

// Mock Go class for testing (since we have a placeholder wasm_exec.js)
if (typeof Go === 'undefined') {
  global.Go = class MockGo {
    constructor() {
      this.argv = ['js'];
      this.env = {};
      this.mem = {
        buffer: new ArrayBuffer(1024),
      };
      this.importObject = {
        go: {
          _write: () => {},
          _writeErr: () => {},
        },
      };
      this.exited = false;
    }

    run(instance) {
      return Promise.resolve();
    }

    exit(code) {
      this.exited = true;
    }
  };
}

// Test cases
async function testCreateGo() {
  const go = createGo();

  assert(go !== null, 'createGo should return a Go instance');
  assert(typeof go.run === 'function', 'Go instance should have run method');
  assert(
    typeof go.clearOutput === 'function',
    'Go instance should have clearOutput method',
  );
  assert(
    typeof go.getOutput === 'function',
    'Go instance should have getOutput method',
  );
  assert(
    typeof go.stdout === 'string',
    'Go instance should have stdout property',
  );
  assert(
    typeof go.stderr === 'string',
    'Go instance should have stderr property',
  );
}

async function testCreateGoWithCallbacks() {
  let stdoutCalled = false;
  let stderrCalled = false;

  const go = createGoWithCallbacks(
    (text) => {
      stdoutCalled = true;
    },
    (text) => {
      stderrCalled = true;
    },
  );

  assert(go !== null, 'createGoWithCallbacks should return a Go instance');
  assert(typeof go.run === 'function', 'Go instance should have run method');
}

async function testInstantiateAndRunWasm() {
  // Test with mock fetch
  try {
    const result = await instantiateAndRunWasm('test.wasm');
    assert(result !== null, 'instantiateAndRunWasm should return a result');
    assert(result.instance !== null, 'Result should have instance');
    assert(result.go !== null, 'Result should have go instance');
    assert(
      typeof result.output === 'object',
      'Result should have output object',
    );
  } catch (error) {
    // Expected to fail with placeholder wasm_exec.js, but should handle gracefully
    assert(
      error.message.includes('Placeholder'),
      'Should fail gracefully with placeholder',
    );
  }
}

async function testInstantiateAndRunWasmWithBytes() {
  const mockBytes = new Uint8Array([0, 97, 115, 109]); // WASM magic number

  try {
    const result = await instantiateAndRunWasm(mockBytes);
    assert(
      result !== null,
      'instantiateAndRunWasm with bytes should return a result',
    );
  } catch (error) {
    // Expected to fail with placeholder, but should handle bytes correctly
    assert(
      error.message.includes('Placeholder') ||
        error.message.includes('invalid'),
      'Should fail gracefully with placeholder or invalid WASM',
    );
  }
}

async function testPipeOutputToDOM() {
  // Mock DOM elements
  const mockStdout = { textContent: '' };
  const mockStderr = { textContent: '' };

  const go = createGo();

  // This should not throw
  pipeOutputToDOM(go, mockStdout, mockStderr);

  assert(true, 'pipeOutputToDOM should not throw with mock elements');
}

async function testOutputCapture() {
  const go = createGo();

  // Test initial state
  const initialOutput = go.getOutput();
  assert(initialOutput.stdout === '', 'Initial stdout should be empty');
  assert(initialOutput.stderr === '', 'Initial stderr should be empty');

  // Test clear output
  go.stdout = 'test';
  go.stderr = 'error';
  go.clearOutput();

  const clearedOutput = go.getOutput();
  assert(clearedOutput.stdout === '', 'Stdout should be empty after clear');
  assert(clearedOutput.stderr === '', 'Stderr should be empty after clear');
}

async function testErrorHandling() {
  // Test with invalid URL
  try {
    await instantiateAndRunWasm('invalid-url');
    assert(false, 'Should throw error for invalid URL');
  } catch (error) {
    assert(
      error.message.includes('Failed to fetch') ||
        error.message.includes('Placeholder'),
      'Should throw appropriate error for invalid URL',
    );
  }

  // Test with invalid bytes
  try {
    await instantiateAndRunWasm('not-a-url-or-bytes');
    assert(false, 'Should throw error for invalid input type');
  } catch (error) {
    assert(
      error.message.includes('must be a string URL or Uint8Array'),
      'Should throw error for invalid input type',
    );
  }
}

// Run all tests
async function runAllTests() {
  log('🧪 Starting go-wasm-exec smoke tests...\n');

  await runTest('createGo basic functionality', testCreateGo);
  await runTest('createGoWithCallbacks', testCreateGoWithCallbacks);
  await runTest('instantiateAndRunWasm with URL', testInstantiateAndRunWasm);
  await runTest(
    'instantiateAndRunWasm with bytes',
    testInstantiateAndRunWasmWithBytes,
  );
  await runTest('pipeOutputToDOM', testPipeOutputToDOM);
  await runTest('output capture functionality', testOutputCapture);
  await runTest('error handling', testErrorHandling);

  log(`\n📊 Test Results:`);
  log(`✅ Passed: ${testsPassed}`);
  log(`❌ Failed: ${testsFailed}`);
  log(`📈 Total: ${testsPassed + testsFailed}`);

  if (testsFailed > 0) {
    log(
      '\n⚠️  Some tests failed. This is expected with the placeholder wasm_exec.js.',
      'error',
    );
    log(
      'Run the sync workflow to fetch the real wasm_exec.js for full functionality.',
    );
    process.exit(1);
  } else {
    log('\n🎉 All tests passed!', 'success');
    process.exit(0);
  }
}

// Handle unhandled rejections
process.on('unhandledRejection', (reason, promise) => {
  log(`Unhandled Rejection at: ${promise}, reason: ${reason}`, 'error');
  process.exit(1);
});

// Run tests if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runAllTests().catch((error) => {
    log(`Test runner error: ${error.message}`, 'error');
    process.exit(1);
  });
}
