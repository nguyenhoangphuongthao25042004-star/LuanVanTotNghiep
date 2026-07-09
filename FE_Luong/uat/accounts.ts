export const ACCOUNTS = {
  employee: { username: "bui.van.in.9", password: "123456", name: "Bùi Văn In" },
  employee2: { username: "quach.van.son.17", password: "123456", name: "Quách Văn Sơn" },
  employee3: { username: "luong.van.tin.19", password: "123456", name: "Lương Văn Tín" },
  employee4: { username: "do.thi.khanh.10", password: "123456", name: "Đỗ Thị Khánh" },
  manager2: { username: "huynh.thi.phuong.6", password: "123456", name: "Huỳnh Thị Phượng" },
  employee5: { username: "vu.thi.oanh.14", password: "123456", name: "Vũ Thị Oanh" },
  manager3: { username: "vo.van.giang.7", password: "123456", name: "Võ Văn Giang" },
  manager: { username: "le.van.cuong.3", password: "123456", name: "Lê Văn Cường" },
  hr: { username: "hoang.van.em.5", password: "123456", name: "Hoàng Văn Em" },
  director: { username: "tran.thi.binh.2", password: "123456", name: "Trần Thị Bình" },
  admin: { username: "nguyen.van.an.1", password: "123456", name: "Nguyễn Văn An" },
  employee6: { username: "ngo.van.linh.11", password: "123456", name: "Ngô Văn Linh" },
  employee7: { username: "duong.thi.my.12", password: "123456", name: "Dương Thị Mỹ" },
} as const;

export type Role = keyof typeof ACCOUNTS;
