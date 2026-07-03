import { prisma } from "../config/prisma";

async function main() {
  const accounts = await prisma.tai_khoan.findMany({
    take: 5,
    include: {
      vai_tro: true,
      nhan_vien: true
    }
  });
  console.log(JSON.stringify(accounts, null, 2));
}

main().catch(console.error);
