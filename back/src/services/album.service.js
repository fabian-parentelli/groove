import { putManyForAlbum } from './music.service.js';
import { validation } from "../validations/album.val.js";
import { CustomNotFound } from "../utils/custom-exceptions.utils.js";
import { albumRepository, musicRepository } from '../repositories/index.repositories.js';

const getById = async (params) => {
    const { id } = validation.getById(params);
    const result = await albumRepository.getById(id);
    if (!result) throw new CustomNotFound('Error al tarer el álbum');
    return { status: 'success', result };
};

const getAlbums = async (query) => {

    query = validation.getAlbums(query);
    const { page = 1, limit = 12, yid, name, author } = query;
    
    let queries = {};
    if (yid) queries.list = { $in: [yid] };
    if (name) queries.name = { $regex: name, $options: 'i' };
    if (author) queries.author = { $regex: author, $options: 'i' };

    const result = await albumRepository.getAlbums(queries, { page, limit });
    if (!result) throw new CustomNotFound('Error al tarer los álbumes');
    return { status: 'success', result };
};

const putAlbum = async (body) => {
    body = validation.putAlbum(body);
    const album = await albumRepository.getById(body._id, false);
    if (!album) throw new CustomNotFound('Error al traer el álbum');

    const nameChanged = body.name !== album.name;
    const authorChanged = body.author !== album.author;

    const result = await albumRepository.update({ ...album, ...body });
    if (!result) throw new CustomNotFound('Error al editar el álbum');

    if (nameChanged || authorChanged) {
        setImmediate(async () => {
            await putManyForAlbum({
                yids: body.list || album.list,
                album: body.name,
                author: body.author
            });
        });
    }

    return { status: 'success', result };
};

const deleteAlbum = async (body) => {
    const { _id } = validation.deleteAlbum(body);
    const album = await albumRepository.getById(_id, false);
    if (!album) throw new CustomNotFound('Álbum no encontrado', 'info');

    const yids = (album.list || []).filter(Boolean);
    if (yids.length) await musicRepository.deleteMany(yids);

    const result = await albumRepository.delete(_id);
    if (!result) throw new CustomNotFound('Error al eliminar el álbum', 'info');
    return { status: 'success', result };
};

export { getById, getAlbums, putAlbum, deleteAlbum };