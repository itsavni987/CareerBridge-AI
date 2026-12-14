const { Client } = require("pg");
require("dotenv").config({ path: ".env.local" });

async function main() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();

  const result = await client.query(
    "SELECT id, name, email, role FROM users ORDER BY created_at"
  );

  console.table(result.rows);
  await client.end();
}

main().catch(console.error);
