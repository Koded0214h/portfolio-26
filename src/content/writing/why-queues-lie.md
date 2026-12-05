Placeholder article. This file is `src/content/writing/why-queues-lie.md`. The title, date and summary come from `data.json`. Everything here is the body.

## Delivery is not processing

A broker can promise that a message is *delivered* once. It cannot promise that your handler *ran* once. Between the two sits your code, your database and the network.

> Exactly-once is a property of the system, not of any single component in it.

## Where duplicates come from

1. The consumer processes the message, then crashes before acknowledging it.
2. The acknowledgement is sent but lost.
3. The visibility timeout expires while a slow handler is still working.

```go
func handle(msg Message) error {
    if seen(msg.ID) {
        return nil // idempotency key
    }
    return process(msg)
}
```

## The fix is boring

Make handlers idempotent and store the key in the same transaction as the side effect.
