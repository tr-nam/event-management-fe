import API from "./axios";

export async function fetchFeaturedEvents(limit = 5) {
    const response = await API.get(`/events/featured`, { params: { limit } });
    const list = Array.isArray(response.data) ? response.data : (response.data?.data || []);
    return list.slice(0, limit);
}


