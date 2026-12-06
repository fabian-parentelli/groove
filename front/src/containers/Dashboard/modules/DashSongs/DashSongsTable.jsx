import { useRadioContext } from '@/context/RadioContext.jsx';
import { ImgHover, Icons, Copy } from 'fara-comp-react';

const DashSongsTable = ({ songs, user, setModal }) => {

    const { setPlayList, isPlaying, handlePlayPause, playAtIndex, playlist, videoId } = useRadioContext();

    const handleSongPlay = (song) => {
        const songIndex = playlist.indexOf(song.yid);

        if (songIndex === -1) return setPlayList([song.yid]);
        if (videoId === song.yid) return handlePlayPause();
        playAtIndex(songIndex);
    };

    return (
        <div className="table-container">
            <table>
                <thead>
                    <tr>
                        <th>Img</th>
                        <th>Play</th>
                        <th>Nombre</th>
                        <th>Autor</th>
                        {user.role === 'admin' &&
                            <th>Usuario</th>
                        }
                        <th>Topics</th>
                        <th>Time</th>
                        <th>Activo</th>
                        <th></th>
                        <th></th>
                    </tr>
                </thead>

                <tbody>
                    {songs.map(doc => (
                        <tr key={doc._id}>
                            <td data-label="Img"><ImgHover img={doc.img} border={false} /></td>

                            <td onClick={() => handleSongPlay(doc)}>
                                <Icons
                                    color='white'
                                    hover={true}
                                    type={videoId === doc.yid && isPlaying ? 'pause' : 'play'}
                                />
                            </td>

                            <td data-label="Nombre" style={{ maxWidth: '120px' }}>
                                {doc?.title || ''}
                                <Copy text={doc._id} color='gray' size='10px' />
                            </td>

                            <td data-label='Autor' style={{ maxWidth: '120px' }}>
                                {doc?.author || ''}
                            </td>

                            {user.role === 'admin' &&
                                <td data-label="Usuario"> <Icons type='user' color='white' size='25' /> </td>
                            }
                            <td data-label="Topics"> <Icons type='album' color='white' size='25' /> </td>
                            <td data-label="Time">{formatTime(doc.duration)}</td>

                            <td data-label="Activo">{doc.active ? 'SI' : 'NO'}</td>

                            <td data-label="Editar">
                                <Icons type="pencil" color="white" hover={true} size='25'
                                    onClick={() => setModal({ open: true, data: doc, type: 'update' })}
                                />
                            </td>

                            <td data-label="Eliminar">
                                <Icons type="delete" color="white" hover={true} size='25'
                                    onClick={() => setModal({ open: true, data: doc, type: 'delete' })}
                                />
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default DashSongsTable;

const formatTime = (seconds) => {
    if (!seconds) return "00:00";
    const date = new Date(seconds * 1000);
    const mm = date.getUTCMinutes().toString().padStart(2, '0');
    const ss = date.getUTCSeconds().toString().padStart(2, '0');
    return `${mm}:${ss}`;
};
