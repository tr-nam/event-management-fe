import API from "@/api/axios"

export const getStats = async (eventId) => {
    return API.get(`/events/${eventId}/stats`)
}
export const getEvent = async (eventId) => {
    return API.get(`/events/${eventId}`)
}
export const getCurrentSession = async () => {
    return API.get(`/volunteers/current-session`)
}
export const reportShift = async (data) => {
    return API.post(`/volunteers/report`, data);
}