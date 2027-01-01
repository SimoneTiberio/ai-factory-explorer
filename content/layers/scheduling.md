### What is it?

Scheduling matches pending work with suitable processors, accelerators, memory, and nodes.

### Why is it needed?

Users share a pool, and jobs may require a specific device type or several devices together.

### How does it work?

The scheduler checks requests and constraints, then applies policy to place work or keep it queued.

### How does it interact with other components?

Kubernetes schedules Pods, and Slurm allocates resources to batch jobs. Node software starts work on the assigned resources.

### Real-world example

A four-GPU job waits until a suitable allocation becomes available.
