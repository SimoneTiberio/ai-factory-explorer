### What is it?

Training adjusts a model's parameters using examples and an objective.

### Why is it needed?

A model needs to learn patterns from its training examples before it can generalize.

### How does it work?

Training repeatedly reads batches, computes outputs and errors, and updates weights. It can save checkpoints along the way.

### How does it interact with other components?

Storage supplies data and receives artifacts. Compute and network capacity affect distributed training throughput.

### Real-world example

Training an image classifier from labeled photos produces learned weights and validation results.
