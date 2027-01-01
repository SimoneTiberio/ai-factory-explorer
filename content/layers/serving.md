### What is it?

Model-serving software runs a model as a service or handles inference batches.

### Why is it needed?

Applications need a consistent way to pass inputs and receive predictions.

### How does it work?

A server loads weights, accepts inputs, executes inference, and returns outputs. It may batch compatible requests.

### How does it interact with other components?

Serving uses compute and memory to run the model and storage to supply its artifacts.

### Real-world example

A model server batches compatible document classification requests.
