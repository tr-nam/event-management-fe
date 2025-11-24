import API from "@/api/axios";

export const checkinVolunteer = (data) => {
    return API.post("/check-in", data);
}