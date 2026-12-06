import { apiFetch } from '../apiFetch.api.js';

const deleteMusicApi = async (music) => {
    return await apiFetch('/api/music', {
        method: 'DELETE',
        body: JSON.stringify(music),
    });
};

export { deleteMusicApi };
