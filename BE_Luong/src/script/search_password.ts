import * as fs from "fs";
import * as path from "path";

function main() {
  const seedPath = path.join(__dirname, "../../prisma/seed.ts");
  const content = fs.readFileSync(seedPath, "utf-8");
  const lines = content.split("\n");
  lines.forEach((line, idx) => {
    if (line.includes("hashedPassword") || line.includes("bcrypt.hash")) {
      console.log(`${idx + 1}: ${line}`);
    }
  });
}

main();
