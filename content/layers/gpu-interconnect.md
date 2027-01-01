### What is it?

An interconnect links nearby accelerators directly or through a switch within a server or scale-up system.

### Why is it needed?

Parallel jobs can stall while workers exchange data. A local link can reduce that wait.

### How does it work?

Supported systems transfer data between devices over peripheral or specialized links. Performance depends on the equipment and topology.

### How does it interact with other components?

Software libraries coordinate the transfers, while traffic between servers can travel over a separate fabric.

### Real-world example

NVIDIA NVLink connects GPUs within compatible systems.
