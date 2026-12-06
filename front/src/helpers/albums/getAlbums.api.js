import { apiFetch } from "../apiFetch.api.js";

const getAlbumsApi = async (obj = {}) => {

    let urlData = '/api/album?';

    if (obj.page) urlData += `page=${obj.page}&`;
    if (obj.limit) urlData += `limit=${obj.limit}&`;
    if (obj.yid) urlData += `yid=${obj.yid}&`;
    if (obj.name) urlData += `name=${encodeURIComponent(obj.name)}&`;
    if (obj.author) urlData += `author=${encodeURIComponent(obj.author)}&`;

    if (obj.active !== undefined) urlData += `active=${obj.active}&`;

    if (urlData.endsWith('&')) urlData = urlData.slice(0, -1);

    return await apiFetch(urlData, {
        method: 'GET',
    });
};

export { getAlbumsApi };