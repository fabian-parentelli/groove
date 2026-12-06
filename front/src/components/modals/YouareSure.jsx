import { useState } from 'react';
import { Switch, SpinnerH, Icons } from 'fara-comp-react';

const YoureSure = ({
    data,
    title = '¿Estás seguro?',
    body,
    onExecute = () => true,
    onClose,
    setModal,
    confirmText = 'Confirmar',
    cancelText = 'Cerrar',
    className = 'w-400'
}) => {

    const [values, setValues] = useState({ isSure: false });
    const [loading, setLoading] = useState(false);

    const closed = () => {
        if (onClose) onClose();
        else if (setModal) setModal({ open: false, data: null, type: null });
    };

    const handleExecute = async () => {
        if (!values.isSure || loading) return;

        setLoading(true);
        try {
            const response = await onExecute(data);
            if (response) closed();
        } catch {
            setLoading(false);
            return;
        }
        setLoading(false);
    };

    return (
        <div className={`flex-col-center ${className}`}>

            <section className="flex-between w-100per">
                <h4>{title}</h4>
                <Icons type="error" color="white" size='23px' hover={true} onClick={closed} />
            </section>

            {body && <p className="pgray">{body}</p>}

            <Switch values={values} setValues={setValues} activeColor='var(--colf)' name='isSure' />

            <br />
            {values.isSure
                ? <button type="button" className="btn btnA" disabled={loading} onClick={handleExecute}>
                    {loading ? <SpinnerH color='white' /> : confirmText}
                </button>
                : <button type="button" className="btn btnA" onClick={closed}>
                    {cancelText}
                </button>
            }
        </div>
    );
};

export default YoureSure;
