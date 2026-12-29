import { doc, serverTimestamp, setDoc, type WriteBatch } from 'firebase/firestore';
import { db } from './firebase';

export function makeAdminTxId(): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `tx-${Date.now()}-${rand}`;
}

/**
 * Verifies the entered passcode directly against Firestore Security Rules
 * (server-side salted SHA-256 check). The plaintext passcode is never stored
 * in client source code or any publicly readable database document.
 */
export async function verifyAdminPasscode(passcode: string): Promise<boolean> {
  const txId = makeAdminTxId();
  try {
    await setDoc(doc(db, 'adminPass', txId), {
      pass: passcode,
      at: serverTimestamp(),
    });
    return true;
  } catch {
    return false;
  }
}

/**
 * Stages a one-time write-only /adminPass/{txId} proof document inside an
 * atomic WriteBatch so Firestore Security Rules authorize the companion write.
 */
export function stageAdminPassReceipt(batch: WriteBatch, passcode: string): string {
  const txId = makeAdminTxId();
  batch.set(doc(db, 'adminPass', txId), {
    pass: passcode,
    at: serverTimestamp(),
  });
  return txId;
}
