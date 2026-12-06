import { Icons, Spinner } from 'fara-comp-react';

const DaSongs = ({ album, songs, loading, close }) => {
    return (
        <div className="flex-col-center" style={{ minWidth: 'min(700px, 90vw)' }}>
            <section className="flex jc-between ai-center w-100per">
                <div></div>
                <h3>Canciones de {album?.name}</h3>
                <Icons type="error" color="white" size="25px" hover={true} onClick={close} />
            </section>

            {loading
                ? <Spinner color="#4f46e5" />
                : songs.length === 0
                    ? <p className="pgray">Este álbum no tiene canciones disponibles.</p>
                    : <div className="table-container w-100per">
                        <table>
                            <thead>
                                <tr>
                                    <th>Img</th>
                                    <th>Título</th>
                                    <th>Artista</th>
                                    <th>Álbum</th>
                                    <th>Duración</th>
                                    <th>Activo</th>
                                </tr>
                            </thead>
                            <tbody>
                                {songs.map(song => (
                                    <tr key={song._id}>
                                        <td>
                                            <img src={song.img || '/list.jpg'} alt={song.title} width="45" height="45" />
                                        </td>
                                        <td>{song.title || ''}</td>
                                        <td>{song.author || ''}</td>
                                        <td>{song.album || ''}</td>
                                        <td>{formatTime(song.duration)}</td>
                                        <td>{song.active ? 'Sí' : 'No'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
            }
        </div>
    );
};

export default DaSongs;

const formatTime = (seconds) => {
    if (!seconds) return '00:00';
    const date = new Date(seconds * 1000);
    const minutes = date.getUTCMinutes().toString().padStart(2, '0');
    const remainingSeconds = date.getUTCSeconds().toString().padStart(2, '0');
    return `${minutes}:${remainingSeconds}`;
};
