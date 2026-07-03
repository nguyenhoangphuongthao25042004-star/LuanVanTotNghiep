import API from "./api";

const GetDataDoiTuongPhuCap = async () => {
    const res = await API.get("/doi-tuong-pc/");
    return res;
}
export { GetDataDoiTuongPhuCap };