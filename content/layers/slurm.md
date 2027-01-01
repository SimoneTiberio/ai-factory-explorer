### What is it?

Slurm manages batch queues and node allocations, often for high-performance computing.

### Why is it needed?

Teams need to share clusters while reserving enough resources for parallel or long-running jobs.

### How does it work?

A job requests resources. Slurm decides when it can run, allocates nodes, and starts its tasks.

### How does it interact with other components?

A Slurm job can train on GPU nodes, read shared datasets, and save checkpoints to shared storage.

### Real-world example

A training script requests a total of eight GPUs across several nodes.
