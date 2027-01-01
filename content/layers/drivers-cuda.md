### What is it?

A driver controls a device. NVIDIA CUDA, originally Compute Unified Device Architecture, is a programming platform for compatible NVIDIA GPUs.

### Why is it needed?

Frameworks need a supported way to submit work and manage device memory.

### How does it work?

Accelerator libraries call a runtime, which uses a compatible driver to launch operations and move data.

### How does it interact with other components?

A container can carry user-space libraries. It still relies on a compatible driver on the host.

### Real-world example

A PyTorch job uses a CUDA-enabled build and a compatible host driver.
