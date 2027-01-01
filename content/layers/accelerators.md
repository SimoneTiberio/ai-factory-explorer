### What is it?

An accelerator is hardware designed to run certain calculations efficiently, such as matrix operations.

### Why is it needed?

Specialization can improve throughput or energy use for compatible work.

### How does it work?

A runtime sends work to the device, whose processing units calculate many values in parallel.

### How does it interact with other components?

The host still handles general tasks. Drivers and frameworks must support the device, and the scheduler needs to know it is available.

### Real-world example

A GPU or a tensor processing unit (TPU) runs matrix multiplication for a neural network.
