const { Client } = require("pg");
require("dotenv").config({ path: ".env.local" });

async function main() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();

  const result = await client.query(
    "UPDATE users SET role = 'admin', updated_at = NOW() WHERE email = $1 RETURNING name, email, role",
    ["avni34381@gmail.com"]
  );

  console.table(result.rows);
  await client.end();
}

main().catch(console.error);
