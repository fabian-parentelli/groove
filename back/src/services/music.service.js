import { musicRepository, activityRepository, listRepository, albumRepository } from "../repositories/index.repositories.js";
import { formatYoTube, getYoutubeId } from "../utils/support/music.suport.js";
import { getPlayListApi } from '../helpers/getPlayList.api.js';
import { getVideoInfoApi } from '../helpers/getVideoInfo.api.js';
import { CustomNotFound } from '../utils/custom-exceptions.utils.js';
import * as musicValidate from '../utils/validates/music.validate.js';
import { postCategory } from "./category.service.js";

const postMusic = async (body, user) => {

    musicValidate.postMusicVal(body, user);
    const id = getYoutubeId(body);

    let music;
    let videoIds;
    if (body.type.startsWith("p")) {
        videoIds = await getPlayListApi(id, body.type);
        if (!Array.isArray(videoIds) || videoIds.length === 0) {
            throw new CustomNotFound(
                'La playlist de YouTube no existe, es privada o no contiene videos disponibles',
                'info'
            );
        }
        music = await getVideoInfoApi(videoIds);
    } else music = await getVideoInfoApi([id]);

    if (!Array.isArray(music) || music.length === 0) {
        throw new CustomNotFound(
            'No se pudo obtener información de los videos de YouTube',
            'info'
        );
    }

    const musicFormat = formatYoTube(music, body);

    const saveMusic = await musicRepository.postMany(musicFormat);
    if (!saveMusic || saveMusic.length === 0) throw new CustomNotFound('No se insertó ninguna canción, todas ya existían');

    if (!body.type.startsWith("p")) {
        setImmediate(async () => {
            await activityRepository.postActivity({ eid: saveMusic.upsertedIds[0], uid: user._id, type: 'newSong' });
            await postCategory(musicFormat);
        });
        return { status: 'success', result: saveMusic.upsertedIds[0] };
    };

    const objSave = {
        name: body.name, list: videoIds, uid: user._id, originUrl: body.path, img: musicFormat[0].img
    };

    let result;
    if (body.is === 'list') result = await listRepository.postList(objSave);
    else result = await albumRepository.postAlbum({ ...objSave, author: body.author });

    if (!result) throw new CustomNotFound('Error al guardar la lisat');

    setImmediate(async () => {
        await activityRepository.postActivity({ eid: result._id, uid: user._id, type: 'newList' });
        await postCategory(musicFormat);
    });

    return { status: 'success', result: result._id };
};

const getSearch = async ({ id }) => {
    const song = await musicRepository.getById(id);
    if (!song) throw new CustomNotFound('Error al traer la canción de db');
    let result = await musicRepository.getSearch(song.topics);
    if (!result) throw new CustomNotFound('Error al tarer el resto de las canciones');
    result.unshift(song);
    return { status: 'success', result };
};

const getMusic = async ({ 
    page = 1, limit = 1, active = true, lid, category, random = false, yids, name, id, author }) => {

    // validar datos
    const query = {};

    if (lid) {
        const list = await listRepository.getById(lid);
        if (!list) throw new CustomNotFound('Error al tarer la lista de reproducción');
        const songs = await musicRepository.getAll({ yid: { $in: list.list }, active: true });
        if (!songs) throw new CustomNotFound('Error a tarer las canciones');
        return { status: 'success', result: { songs, listName: list.name, lid } };
    };

    if (id) query._id = id;

    if (category) query.topics = { $in: [category] };
    if (author) query.author = { $regex: author, $options: 'i' };

    if (active !== undefined) query.active = active;
    if (yids) query.yid = { $in: yids.split(',') };

    if (name) {
        const search = name.trim();
        query.$or = [
            { title: { $regex: search, $options: 'i' } },
            { album: { $regex: search, $options: 'i' } },
            { author: { $regex: search, $options: 'i' } }
        ];
    };

    let result;
    if (random) {
        if (active !== undefined) query.active = active === true || active === 'true';
        result = await musicRepository.getRandom(query, +limit || 24)
    } else result = await musicRepository.getMusic(query, page, limit);

    if (!result) throw new CustomNotFound('Error al tarer al traer las canciones');
    return { status: 'success', result };
};

const putMusic = async (body, user) => {
    const fbody = musicValidate.putMusicVal(body, user);
    const song = await musicRepository.getById(fbody._id);
    if (!song) throw new CustomNotFound('Error al traer la canción de Bd');
    const result = await musicRepository.update({ ...song, ...fbody });
    if (!result) throw new CustomNotFound('Error al actualizar la canción');
    setImmediate(async () => {
        await activityRepository.postActivity({ eid: fbody._id, uid: user._id, type: 'putMusic' });
    });
    return { status: 'success', result };
};

const deleteMusic = async (body) => {
    const { _id } = musicValidate.deleteMusicVal(body);
    const song = await musicRepository.getById(_id);
    if (!song) throw new CustomNotFound('Canción no encontrada', 'info');

    await albumRepository.removeSong(song.yid);
    const result = await musicRepository.delete(_id);
    return { status: 'success', result };
};

const putManyForAlbum = async (data) => {
    const { yids, album, author } = data;
    if (!yids?.length) return;
    const update = {};
    if (album) update.album = album;
    if (author) update.author = author;
    if (Object.keys(update).length === 0) return;
    await musicRepository.putMany(yids, update);
};

export { postMusic, getSearch, getMusic, putMusic, deleteMusic, putManyForAlbum };
