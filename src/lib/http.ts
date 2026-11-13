export async function readJsonBody(request: Request, maxBytes: number) {
  const reader = request.body?.getReader();
  if (!reader) return { ok: false as const, status: 400 as const };

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel();
        return { ok: false as const, status: 413 as const };
      }
      chunks.push(value);
    }

    const body = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) {
      body.set(chunk, offset);
      offset += chunk.byteLength;
    }
    try {
      return { ok: true as const, data: JSON.parse(new TextDecoder().decode(body)) as unknown };
    } catch {
      return { ok: false as const, status: 400 as const };
    }
  } catch {
    return { ok: false as const, status: 400 as const };
  } finally {
    reader.releaseLock();
  }
}
