import { apiFetch } from '../apiFetch.api.js';

const deleteAlbumApi = async (album) => {

    return await apiFetch('/api/album', {
        method: 'DELETE',
        body: JSON.stringify(album),
    });

};

export { deleteAlbumApi };
