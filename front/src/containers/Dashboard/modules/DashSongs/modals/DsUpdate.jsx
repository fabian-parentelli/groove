import { useState } from 'react';
import { Icons, SpinnerH } from 'fara-comp-react';

const DsUpdate = ({ song, setModal, handleUpdate }) => {
    const [values, setValues] = useState({
        ...song,
        topicsText: (song.topics || []).join(', ')
    });
    const [change, setChange] = useState(false);

    const close = () => setModal({ open: false, data: null, type: null });

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setValues(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
        setChange(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!change) return close();

        const payload = {
            ...values,
            duration: Number(values.duration),
            topics: values.topicsText
                .split(',')
                .map(topic => topic.trim())
                .filter(Boolean)
        };
        delete payload.topicsText;
        await handleUpdate(payload);
    };

    return (
        <div className="flex-col-center">
            <section className="flex jc-between ai-center w-100per">
                <div></div>
                <h3>Editar canción</h3>
                <Icons type="error" color="white" size="25px" hover={true} onClick={close} />
            </section>

            <form onSubmit={handleSubmit} className="flex-col w-300">
                <label className="pgray">ID de YouTube
                    <input type="text" name="yid" value={values.yid || ''} onChange={handleChange} required />
                </label>
                <label className="pgray">Título
                    <input type="text" name="title" value={values.title || ''} onChange={handleChange} required />
                </label>
                <label className="pgray">Artista
                    <input type="text" name="author" value={values.author || ''} onChange={handleChange} />
                </label>
                <label className="pgray">Álbum
                    <input type="text" name="album" value={values.album || ''} onChange={handleChange} />
                </label>
                <label className="pgray">Imagen URL
                    <input type="text" name="img" value={values.img || ''} onChange={handleChange} required />
                </label>
                <label className="pgray">Duración en segundos
                    <input type="number" name="duration" min="1" value={values.duration || ''} onChange={handleChange} required />
                </label>
                <label className="pgray">Temas separados por comas
                    <input type="text" name="topicsText" value={values.topicsText} onChange={handleChange} />
                </label>
                <label className="flex ai-center jc-center gap-1">
                    <input type="checkbox" name="active" checked={values.active || false} onChange={handleChange}
                        style={{ accentColor: '#1B263B', width: '20px' }}
                    />
                    Activa
                </label>
                <button className="btn btnF btn-center">
                    {change ? 'Guardar cambios' : 'Cerrar'}
                </button>
            </form>
        </div>
    );
};

export default DsUpdate;
