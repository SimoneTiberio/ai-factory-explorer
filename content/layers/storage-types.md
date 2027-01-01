### What is it?

Object storage addresses objects by key, file storage uses paths, and block storage exposes numbered blocks to a host.

### Why is it needed?

Applications need different access patterns, from fetching a model artifact to using a database disk.

### How does it work?

Object clients call a service interface, file clients open paths, and operating systems can format a block device into a file system.

### How does it interact with other components?

A shared storage service can expose more than one interface. The application chooses a compatible one.

### Real-world example

Store model artifacts as objects, working files in a shared directory, and a database on a block volume.
