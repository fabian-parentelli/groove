import './dashAlbum.css';
import { useEffect, useState } from "react";
import DaUpdate from './modals/DaUpdate.jsx';
import DaSongs from './modals/DaSongs.jsx';
import DashAlbumTable from './DashAlbumTable.jsx';
import DashAlbumFilter from './DashAlbumFilter.jsx';
import { Spinner, Pager, Modal } from 'fara-comp-react';
import { useAlertContext } from "@/context/AlertContext.jsx";
import { putAlbumApi } from '@/helpers/albums/putAlbum.api.js';
import { getAlbumsApi } from "@/helpers/albums/getAlbums.api.js";
import { deleteAlbumApi } from '@/helpers/albums/deleteAlbum.api.js';
import { getAlbumByIdApi } from '@/helpers/albums/getAlbumById.api.js';
import YoureSure from '../../../../components/modals/YouareSure.jsx';

const DashAlbum = () => {

    const { showAlert } = useAlertContext();

    const [query, setQuery] = useState({});
    const [albums, setAlbums] = useState(null);
    const [modal, setModal] = useState({ open: false, data: null, type: null });
    const [albumSongs, setAlbumSongs] = useState({ loading: false, songs: [] });

    useEffect(() => {
        const fetchData = async () => {
            const response = await getAlbumsApi(query);
            if (response.status === 'success') setAlbums(response.result);
            else showAlert(response.error, 'error');
        }; fetchData();
    }, [query]);

    const handleDelete = async (album) => {
        const response = await deleteAlbumApi({ _id: album?._id });
        if (response?.status === 'success') {
            setAlbums(prev => ({
                ...prev,
                docs: prev.docs.filter(doc => doc._id !== album._id),
                totalDocs: Math.max(0, (prev.totalDocs || 0) - 1)
            }));
            return true;
        };
        showAlert(response?.error || 'Error al eliminar el álbum', 'error');
        return false;
    };

    const handleUpdate = async (album) => {
        const response = await putAlbumApi(album);
        if (response.status === 'success') {
            setAlbums(prev => ({
                ...prev,
                docs: prev.docs.map(doc => doc._id === album._id ? response.result : doc)
            }));
            setModal({ open: false, data: null, type: null });
        } else showAlert(response.error, 'error');
    };

    const handleSongs = async (album) => {
        setModal({ open: true, data: album, type: 'songs' });
        setAlbumSongs({ loading: true, songs: [] });

        const response = await getAlbumByIdApi(album._id);

        if (response.status === 'success') {
            setAlbumSongs({ loading: false, songs: response.result?.songs || [] });
        } else {
            setAlbumSongs({ loading: false, songs: [] });
            showAlert(response.error, 'error');
        }
    };

    return (
        <div className="flex-col gap-05">

            <DashAlbumFilter setQuery={setQuery} />

            <section className='bgdash'>
                {!albums
                    ? <Spinner color='#4f46e5' />
                    : <DashAlbumTable albums={albums.docs} setModal={setModal} handleSongs={handleSongs} />
                }
            </section>

            <Pager docs={albums} setQuery={setQuery} backgroundColor='#4f46e5' />

            <Modal open={modal.open} onClose={() => setModal({ open: false, data: null, type: null })} backgroundColor='#1B263B'>
                {modal.type === 'songs' &&
                    <DaSongs
                        album={modal.data}
                        songs={albumSongs.songs}
                        loading={albumSongs.loading}
                        close={() => setModal({ open: false, data: null, type: null })}
                    />
                }
                {modal.type === 'update' && <DaUpdate album={modal.data} setModal={setModal} handleUpdate={handleUpdate} />}
                {modal.type === 'delete' && <YoureSure data={modal.data} setModal={setModal}
                    title='Eliminar album' body='Esto eliminará el álbum y sus canciones'
                    onExecute={handleDelete}
                />}
            </Modal>
        </div>
    );
};

export default DashAlbum;
