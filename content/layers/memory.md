### What is it?

Host memory serves the CPU. Accelerator memory is close to the device, for example high-bandwidth memory (HBM) on some GPUs.

### Why is it needed?

Processors need fast access to data. Capacity helps determine what can fit on each device.

### How does it work?

Software places inputs, weights, and temporary results in memory, and transfers or splits data where needed.

### How does it interact with other components?

Training uses memory for weights, gradients and optimizer state. Serving uses it for weights and active requests.

### Real-world example

A model too large for one GPU is split across multiple devices.
