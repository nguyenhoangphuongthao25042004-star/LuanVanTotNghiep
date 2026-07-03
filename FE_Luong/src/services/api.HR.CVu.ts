import API from "./api";

const GetData = async () => {
    const res = await API.get("/chuc-vu/");
    return res;
}

const GetDetail = async (id: string) => {
    const res = await API.get(`/chuc-vu/${id}/nhan-vien`);
    return res;
}

export {GetData, GetDetail};