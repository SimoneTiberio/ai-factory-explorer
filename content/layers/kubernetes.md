### What is it?

Kubernetes coordinates container workloads on multiple machines. It groups related containers into Pods.

### Why is it needed?

Teams need consistent placement, recovery and access to services across multiple hosts.

### How does it work?

The scheduler matches a pending Pod to a node using resource requests and placement rules. Node services then run it.

### How does it interact with other components?

Compatible tooling can advertise GPUs. Serving workloads can use a stable service endpoint for applications.

### Real-world example

A model-serving Pod requesting a GPU is assigned to a node with one available.
