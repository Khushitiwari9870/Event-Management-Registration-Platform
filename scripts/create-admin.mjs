import { PrismaClient } from "@prisma/client";
import { hash } from "@node-rs/argon2";

const prisma = new PrismaClient();

const [email, password, name] = process.argv.slice(2);

if (!email || !password || !name) {
  console.error("Usage: npm run create-admin -- <email> <password> <name>");
  process.exit(1);
}
if (password.length < 8 || !/[a-zA-Z]/.test(password) || !/\d/.test(password)) {
  console.error("Password must be at least 8 characters with a letter and a number");
  process.exit(1);
}

const normalizedEmail = email.toLowerCase();

try {
  const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (existing) {
    if (existing.role === "ADMIN") {
      console.log(`Admin account already exists: ${normalizedEmail}`);
    } else {
      await prisma.user.update({ where: { id: existing.id }, data: { role: "ADMIN" } });
      console.log(`Existing user promoted to admin: ${normalizedEmail}`);
    }
  } else {
    const passwordHash = await hash(password, { algorithm: 2, memoryCost: 19456, timeCost: 2, parallelism: 1 });
    await prisma.user.create({
      data: { name, email: normalizedEmail, passwordHash, role: "ADMIN" },
    });
    console.log(`Admin account created: ${normalizedEmail}`);
  }
} finally {
  await prisma.$disconnect();
}
