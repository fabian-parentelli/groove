import { Modal, Pager } from 'fara-comp-react';
import { useEffect, useState } from "react";
import DashSongsTable from "./DashSongsTable.jsx";
import DsUpdate from './modals/DsUpdate.jsx';
import YoureSure from '../../../../components/modals/YouareSure.jsx';
import { useOutletContext } from 'react-router-dom';
import { useAlertContext } from "@/context/AlertContext.jsx";
import { getMusicApi } from "@/helpers/music/getMusic.api.js";
import { putMusicApi } from '@/helpers/music/putMusic.api.js';
import { deleteMusicApi } from '@/helpers/music/deleteMusic.api.js';
import { useDebounce } from '@/hooks/useDebounce.jsx';

const DashSongs = () => {

    const { user } = useOutletContext();
    const { showAlert, setLoading } = useAlertContext();

    const [songs, setSongs] = useState(null);
    const [query, setQuery] = useState({ limit: 12 });
    const [search, setSearch] = useState('');
    const debouncedSearch = useDebounce(search, 500);
    const [modal, setModal] = useState({ open: false, data: null, type: null });

    useEffect(() => {
        const name = debouncedSearch.trim();

        setQuery(prev => {
            if ((prev.name || '') === name) return prev;

            const next = { ...prev };
            if (name) next.name = name;
            else delete next.name;
            delete next.page;
            return next;
        });
    }, [debouncedSearch]);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            const response = await getMusicApi(query);
            if (response.status === 'success') setSongs(response.result);
            else showAlert(response.error, 'error');
            setLoading(false);
        }; fetchData();
    }, [query]);

    const handleUpdate = async (song) => {
        const response = await putMusicApi(song);
        if (response.status === 'success') {
            setSongs(prev => ({
                ...prev,
                docs: prev.docs.map(doc => doc._id === song._id ? response.result : doc)
            }));
            setModal({ open: false, data: null, type: null });
            showAlert('Canción actualizada');
        } else showAlert(response.error, 'error');
    };

    const handleDelete = async (song) => {
        const response = await deleteMusicApi({ _id: song._id });
        if (response.status === 'success') {
            setSongs(prev => ({
                ...prev,
                docs: prev.docs.filter(doc => doc._id !== song._id),
                totalDocs: Math.max(0, (prev.totalDocs || 0) - 1)
            }));
            showAlert('Canción eliminada');
            return true;
        }
        showAlert(response.error, 'error');
        return false;
    };

    return (
        <div className="flex-col" style={{ paddingBottom: '4rem' }}>

            <div className="bgdash flex-between">
                <h4>Canciones</h4>
                <input
                    type="text"
                    placeholder="Buscar por nombre, artista o álbum"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />
            </div>

            {songs &&
                <DashSongsTable
                    songs={songs.docs} user={user} setModal={setModal}
                />
            }

            <Pager docs={songs} setQuery={setQuery} backgroundColor='#1B263B' />

            <Modal open={modal.open}
                onClose={() => setModal({ open: false, data: null, type: null })}
                backgroundColor='#1B263B'
            >
                {modal.type === 'update' &&
                    <DsUpdate song={modal.data} setModal={setModal} handleUpdate={handleUpdate} />
                }
                {modal.type === 'delete' &&
                    <YoureSure
                        data={modal.data}
                        setModal={setModal}
                        title='Eliminar canción'
                        body='Esta acción eliminará la canción definitivamente.'
                        onExecute={handleDelete}
                    />
                }
            </Modal>
        </div>
    );
};

export default DashSongs;