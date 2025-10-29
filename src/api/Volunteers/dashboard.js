import API from "@/api/axios"

export const getStats = async (eventId) => {
    return API.get(`/events/${eventId}/stats`)
}
export const getEvent = async (eventId) => {
    return API.get(`/events/${eventId}`)
}