/* ============================================================
   RequestQueue — ensures minimum interval between async tasks
   
   Used to comply with Nominatim's "1 request per second" rule.
   Queued tasks run sequentially with enforced spacing.
   ============================================================ */

export class RequestQueue {
  constructor(minIntervalMs = 1100) {
    this.minIntervalMs = minIntervalMs;
    this.lastRunAt = 0;
    this.chain = Promise.resolve();
  }

  /**
   * Enqueue an async task. Returns a promise that resolves with
   * the task's result, after waiting for its turn.
   */
  enqueue(taskFn, retries = 2) {
    const run = async () => {
      const now = Date.now();
      const wait = Math.max(0, this.minIntervalMs - (now - this.lastRunAt));
      if (wait > 0) await sleep(wait);

      try {
        const result = await taskFn();
        this.lastRunAt = Date.now();
        return result;
      } catch (err) {
        // Retry with backoff on rate-limit errors
        if (retries > 0 && err.retryAfterMs) {
          await sleep(err.retryAfterMs);
          return this.enqueue(taskFn, retries - 1);
        }
        throw err;
      }
    };

    // Chain onto previous task so tasks serialize
    const next = this.chain.then(run, run);
    this.chain = next.catch(() => {}); // swallow to keep chain alive
    return next;
  }
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
