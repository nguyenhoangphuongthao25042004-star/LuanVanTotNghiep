import API from "./api";

const GetDataLoaiPC = async () => {
  const res = await API.get("/loai-phu-cap/");
  return res;
};

const CreateLoaiPC = async (data: any) => {
  const res = await API.post("/loai-phu-cap/create", data);
  return res;
};

const DeleteLoaiPC = async (id: string) => {
  const res = await API.delete(`/loai-phu-cap/delete/${id}`);
  return res;
};

const UpdateLoaiPC = async (id: string, data: any) => {
  const res = await API.put(`/loai-phu-cap/update/${id}`, data);
  return res;
}
export { GetDataLoaiPC, CreateLoaiPC , DeleteLoaiPC, UpdateLoaiPC };
