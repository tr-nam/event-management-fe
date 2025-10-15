import API from "./axios";

export async function fetchMediaBanners() {
    const response = await API.get("/media-banners");
    const banners = Array.isArray(response.data) ? response.data : (response.data?.data || []);
    return banners
        .filter((b) => b?.media_is_active !== false)
        .sort((a, b) => (a?.media_order || 0) - (b?.media_order || 0));
}


