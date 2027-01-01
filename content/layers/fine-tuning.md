### What is it?

Fine-tuning starts from trained weights and continues learning for a narrower task or domain.

### Why is it needed?

Starting from an existing model usually takes less data and compute than training a similar model from scratch.

### How does it work?

A job loads baseline weights and trains on new examples. It saves updated weights or a smaller set of adapter parameters.

### How does it interact with other components?

It uses the same kinds of compute, software, and storage services as training. Its artifact can be served for inference.

### Real-world example

Fine-tune a language model on equipment manual questions and answers.
