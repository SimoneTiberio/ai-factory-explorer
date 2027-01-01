### What is it?

Inference runs a trained model on new data.

### Why is it needed?

It delivers the result a user or application needs after a model has been trained.

### How does it work?

A model runs a forward computation on an input or batch to produce outputs. Normal inference leaves the weights fixed.

### How does it interact with other components?

Serving handles requests, compute runs the model, and storage supplies the artifact. Latency, throughput and memory are key resource concerns.

### Real-world example

A document classifier returns a category for a new document.
