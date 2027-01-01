### What is it?

InfiniBand connects compatible adapters and switches into a high-performance network.

### Why is it needed?

Distributed jobs may need to exchange large amounts of data before work can continue.

### How does it work?

A fabric manager configures paths. Remote direct memory access (RDMA) lets supported applications move data with less host processor intervention.

### How does it interact with other components?

It can carry traffic between servers. A separate local interconnect can carry traffic between accelerators in the same server.

### Real-world example

Training servers exchange gradient updates over InfiniBand.
