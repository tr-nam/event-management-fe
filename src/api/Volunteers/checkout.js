import API from "@/api/axios"

export const checkoutVolunteer = async (sessionId) => {
    return API.get(`/sessions/${sessionId}/qrcode-checkout`)
}