/** Content-addressed storage path for blog images (covers and in-body uploads).
 *  SHA-256 is taken of the final bytes that will be uploaded, after any client-side conversion. */
export function blogImageExt(mime: string): string {
  return mime === "image/jpeg" ? "jpg" : mime.split("/")[1] || "bin";
}

export async function sha256Hex(bytes: BufferSource): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function blogImageStoragePath(bytes: BufferSource, mime: string): Promise<string> {
  return `covers/${await sha256Hex(bytes)}.${blogImageExt(mime)}`;
}

export function isStorageObjectExistsError(
  error: { message?: string; statusCode?: string | number; status?: number; error?: string } | null | undefined,
): boolean {
  if (!error) return false;
  const status = Number(error.statusCode ?? error.status);
  if (status === 409) return true;
  return /duplicate|already exists/i.test(`${error.message || ""} ${error.error || ""}`);
}
