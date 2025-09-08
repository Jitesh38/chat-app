// encryption.js
import crypto from "crypto";

const algorithm = "aes-256-gcm"; // secure algorithm
const secretKey = process.env.MESSAGE_SECRET_KEY; // 32-byte key
const iv = crypto.randomBytes(16);

export function encryptMessage(message) {
  const cipher = crypto.createCipheriv(algorithm, Buffer.from(secretKey, "hex"), iv);
  let encrypted = cipher.update(message, "utf8", "hex");
  encrypted += cipher.final("hex");
  const authTag = cipher.getAuthTag().toString("hex");

  return { iv: iv.toString("hex"), content: encrypted, tag: authTag };
}

export function decryptMessage({ iv, content, tag }) {
  const decipher = crypto.createDecipheriv(
    algorithm,
    Buffer.from(secretKey, "hex"),
    Buffer.from(iv, "hex")
  );
  decipher.setAuthTag(Buffer.from(tag, "hex"));

  let decrypted = decipher.update(content, "hex", "utf8");
  decrypted += decipher.final("utf8");
  return decrypted;
}
