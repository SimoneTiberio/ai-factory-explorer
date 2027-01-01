### What is it?

Multiple clients use the same storage service or pool.

### Why is it needed?

Jobs can move or restart on different hardware and still reach their inputs.

### How does it work?

Clients read and write over a network. A service may cache, replicate, or distribute data across disks.

### How does it interact with other components?

Training reads datasets and saves checkpoints. Serving can load trained model artifacts.

### Real-world example

A training job resumes on another server from its latest saved checkpoint.
