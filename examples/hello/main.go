// Example Go program to compile to WebAssembly
// Compile with: GOOS=js GOARCH=wasm go build -o main.wasm main.go

package main

import (
	"fmt"
	"time"
)

func main() {
	fmt.Println("Hello, WebAssembly from Go!")
	fmt.Println("This is running in the browser! 🎉")
	
	// Show current time
	fmt.Printf("Current time: %s\n", time.Now().Format("2006-01-02 15:04:05"))
	
	// Demonstrate some computation
	fmt.Println("\nComputing fibonacci numbers:")
	for i := 0; i < 10; i++ {
		fmt.Printf("fib(%d) = %d\n", i, fibonacci(i))
	}
	
	fmt.Println("\n✅ Go WebAssembly execution completed!")
}

func fibonacci(n int) int {
	if n <= 1 {
		return n
	}
	return fibonacci(n-1) + fibonacci(n-2)
}
