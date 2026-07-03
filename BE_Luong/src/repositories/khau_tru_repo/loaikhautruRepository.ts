import { prisma } from "../../config/prisma";

const GetDataLoaiKT = async () => {
  const data = await prisma.loai_khau_tru.findMany({
    include: { _count: { select: { bao_hiem: true, khau_tru_khac: true } } },
    orderBy: { id_loai_khau_tru: "asc" },
  });
  return data;
};

const GetDetaillLoaiKT = async (id: string) => {
  const data = await prisma.loai_khau_tru.findUnique({
    where: { id_loai_khau_tru: id },
    include: {
      bao_hiem: true,

      khau_tru_khac: true,

      _count: {
        select: {
          bao_hiem: true,
          khau_tru_khac: true,
        },
      },
    },
  });
  return data;
};

const CreateLoaiKT = async (data: any) => {
  const req = await prisma.loai_khau_tru.create({
    data: data,
  });
  return req;
};

const UpdateLoaiKT = async (id: string, data: any) => {
  const req = await prisma.loai_khau_tru.update({
    where: { id_loai_khau_tru: id },
    data: data,
  });
  return req;
};

const DeleteLoaiKT = async (id: string) => {
  const req = await prisma.loai_khau_tru.update({
    where: { id_loai_khau_tru: id },
    data: { trang_thai: "NGUNG_HOAT_DONG" },
  });
  return req;
};
export const loaikhautruRepository = {
  GetDataLoaiKT,
  GetDetaillLoaiKT,
  CreateLoaiKT,
  UpdateLoaiKT,
  DeleteLoaiKT,
};

