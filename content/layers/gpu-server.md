### What is it?

A server with one or more graphics processing units (GPUs), processors that can perform many similar calculations at once.

### Why is it needed?

Neural networks work with large arrays. Parallel execution can accelerate those operations.

### How does it work?

The host prepares and submits work. The GPU executes many operations together using local memory.

### How does it interact with other components?

CPUs coordinate work, device links connect GPUs, and networks connect separate servers.

### Real-world example

A server with NVIDIA GPUs processes several training samples in parallel.

This top view illustrates an NVIDIA GB200 tray within the Compute lesson. The Blackwell GPUs and Grace CPUs sit toward the coolant connections. A manifold distributes coolant to the processors, and a row of fans moves air over other equipment. Network cards, power distribution, and management connections occupy the other end of the tray.
