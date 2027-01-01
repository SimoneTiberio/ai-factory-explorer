### What is it?

Management and compute networks are two traffic roles. Storage can use a separate path too.

### Why is it needed?

Separating traffic helps keep large job transfers from disrupting operators and supports different security policies.

### How does it work?

Management carries health checks and administration. Compute carries data exchanged by jobs. Roles can use separate hardware or logically isolated paths.

### How does it interact with other components?

Server management can stay reachable while accelerator workers communicate across the compute fabric.

### Real-world example

An operator reads server health while a training job exchanges updates on a dedicated fabric.
