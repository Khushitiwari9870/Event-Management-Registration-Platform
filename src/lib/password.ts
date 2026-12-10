import { hash, verify } from "@node-rs/argon2";

const ARGON2ID_ALGORITHM = 2;
const ARGON2_MEMORY_KIB = 19456;
const ARGON2_TIME_COST = 2;
const ARGON2_PARALLELISM = 1;

export async function hashPassword(password: string) {
  return hash(password, {
    algorithm: ARGON2ID_ALGORITHM,
    memoryCost: ARGON2_MEMORY_KIB,
    timeCost: ARGON2_TIME_COST,
    parallelism: ARGON2_PARALLELISM,
  });
}

export async function verifyPassword(passwordHash: string, password: string) {
  return verify(passwordHash, password);
}
