import { scrypt, timingSafeEqual, type ScryptOptions } from "node:crypto";

function scryptAsync(password: Buffer, salt: Buffer, keylen: number, options: ScryptOptions): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, keylen, options, (err, derived) => {
      if (err) reject(err);
      else resolve(derived);
    });
  });
}

/** Comprueba la clave contra `scrypt$N$r$p$salt_base64$hash_base64` (dklen = largo del hash). */
export async function coincideHuella(clave: string, huella: string): Promise<boolean> {
  const partes = huella.trim().split("$");
  if (partes.length !== 6 || partes[0] !== "scrypt") return false;
  const N = Number(partes[1]);
  const r = Number(partes[2]);
  const p = Number(partes[3]);
  if (!Number.isInteger(N) || !Number.isInteger(r) || !Number.isInteger(p)) return false;
  if (N < 2 || r < 1 || p < 1) return false;
  const salt = Buffer.from(partes[4], "base64");
  const esperado = Buffer.from(partes[5], "base64");
  if (salt.length === 0 || esperado.length === 0) return false;
  const necesaria = 128 * N * r;
  if (necesaria > 128 * 1024 * 1024) return false;
  let calculado: Buffer;
  try {
    calculado = await scryptAsync(Buffer.from(clave, "utf8"), salt, esperado.length, {
      N,
      r,
      p,
      maxmem: Math.max(necesaria + 1024 * 1024, 64 * 1024 * 1024),
    });
  } catch {
    return false;
  }
  if (calculado.length !== esperado.length) return false;
  return timingSafeEqual(calculado, esperado);
}
