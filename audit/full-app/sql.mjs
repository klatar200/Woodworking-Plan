// GO_LIVE_FIXES V.3 S-b: read-only SQL runner for the full-app audit.
// Usage: npx dotenv -e .env.local -- node audit/full-app/sql.mjs "<select ...>"
// Every query runs inside a READ ONLY transaction, so a write fails instead of landing (G-5).
import { PrismaClient } from '@prisma/client';

const query = process.argv[2];
if (!query) {
  console.error('usage: node audit/full-app/sql.mjs "<query>"');
  process.exit(2);
}
const prisma = new PrismaClient();
try {
  const rows = await prisma.$transaction(async (tx) => {
    await tx.$executeRawUnsafe('SET TRANSACTION READ ONLY');
    return tx.$queryRawUnsafe(query);
  });
  console.log(`-- ${query}`);
  console.log(JSON.stringify(rows, (_k, v) => (typeof v === 'bigint' ? Number(v) : v), 2));
} catch (err) {
  console.error(String(err?.message ?? err));
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
