import API from "./api";

const GetData_PB = async () => {
    const req = await API.get("/phong-ban/");
    return req;
}

const GetDetail_PB = async (id: string) => {
    const req = await API.get(`/phong-ban/${id}/nhan-vien`);
    return req;
}

export { GetData_PB, GetDetail_PB};