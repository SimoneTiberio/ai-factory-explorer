### What is it?

A container runs an application from an image that includes the application and its required files.

### Why is it needed?

A repeatable image helps teams run the same software across compatible hosts.

### How does it work?

A runtime starts an isolated process using host operating-system features and can expose requested devices and volumes.

### How does it interact with other components?

Kubernetes manages containers across machines. A GPU container still depends on compatible hardware and drivers.

### Real-world example

A training image includes Python and the framework libraries needed by a job.
