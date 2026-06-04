const t = new TransformStream();
const a = new AbortController();
const iterator = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10][Symbol.iterator]();
const r = new ReadableStream({
  pull(controller) {
    const next = iterator.next();
    if (next.done === true) {
      controller.close();
    } else {
      controller.enqueue(next.value);
    }
  },
});

r.pipeTo(t.writable, { signal: a.signal, preventCancel: true }).catch((e) =>
  console.log("pipeToError", e)
);

await readOne(t.readable);
a.abort("a.abort()");
await readOne(t.readable);
await new Promise((r) => setTimeout(r, 0)); // remove this line and only deno will error
await readOne(t.readable);
await readOne(r);

async function readOne(r) {
  const reader = r.getReader();
  console.log("read", await reader.read().catch((e) => e));
  reader.releaseLock();
}
