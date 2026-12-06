import { useState, useEffect } from 'react';
import { useDebounce } from '@/hooks/useDebounce.jsx';
import { Popup, Icons, Tooltip } from 'fara-comp-react';

const DashAlbumFilter = ({ setQuery }) => {

    const [values, setValues] = useState({ name: '', author: '' });

    const debName = useDebounce(values.name, 800);
    const debAuthor = useDebounce(values.author, 800);

    useEffect(() => {
        const name = debName.trim();
        const author = debAuthor.trim();

        setQuery(prev => {
            if ((prev.name || '') === name && (prev.author || '') === author) return prev;

            const next = { ...prev };
            if (name) next.name = name;
            else delete next.name;
            if (author) next.author = author;
            else delete next.author;
            delete next.page;
            return next;
        });
    }, [debName, debAuthor, setQuery]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setValues(prev => ({ ...prev, [name]: value }));
    };

    const handleClear = () => setValues({ name: '', author: '' });

    return (
        <div className="bgdash flex-between">
            <h4>Álbumes</h4>

            <div className="flex-line">

                <Tooltip text='Limpiar' backgroundColor='var(--colf)' cursor='pointer'>
                    <Icons type='delete' color='var(--colf)' size='20px' onClick={handleClear} />
                </Tooltip>

                <Popup icon='dotver' styles={{ position: 'lb', width: '260px', color: 'var(--colf)', size: '25px' }} closeOnClickContent={false}>

                    <div className="flex-col gap-05" style={{ padding: '10px', backgroundColor: 'var(--cola)' }}>
                        <input type="text" name="name" placeholder="Nombre del álbum"
                            value={values.name} onChange={handleChange}
                        />
                        <input type="text" name="author" placeholder="Autor"
                            value={values.author} onChange={handleChange}
                        />
                    </div>
                </Popup>

            </div>
        </div>
    );
};

export default DashAlbumFilter;