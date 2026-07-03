import API from "./api";
const GetData_PhuCap = async () => {
    const res = await API.get("/phu-cap/");
    return res;
}

const GetDetail_PhuCap = async (id: string) => {
    const res = await API.get(`/phu-cap/${id}`);
    return res;
}

const Create_PhuCap = async (data: any) => {
    const res = await API.post("/phu-cap/create-phu-cap", data);
    return res;
}

const Update_PhuCap = async (id: string, data: any) => {
    const res = await API.patch(`/phu-cap/update-phu-cap/${id}`, data);
    return res;
}

const Delete_PhuCap = async (id: string) => {
    const res = await API.delete(`/phu-cap/delete-phu-cap/${id}`);
    return res;
}

export  {GetData_PhuCap, GetDetail_PhuCap, Create_PhuCap, Update_PhuCap, Delete_PhuCap}