import { useEffect, useState } from 'react';
import axios from 'axios';

export default function useSecureFile(path) {
    const [fileState, setFileState] = useState({ path: null, url: null, loading: false, error: false });

    useEffect(() => {
        let active = true;
        let objectUrl;

        if (!path) {
            setFileState({ path: null, url: null, loading: false, error: false });
            return undefined;
        }

        setFileState({ path, url: null, loading: true, error: false });

        axios.get(path, { responseType: 'blob' })
            .then(({ data }) => {
                if (!active) return;
                objectUrl = URL.createObjectURL(data);
                setFileState({ path, url: objectUrl, loading: false, error: false });
            })
            .catch(() => {
                if (active) setFileState({ path, url: null, loading: false, error: true });
            });

        return () => {
            active = false;
            if (objectUrl) URL.revokeObjectURL(objectUrl);
        };
    }, [path]);

    if (!path) return { url: null, loading: false, error: false };
    if (fileState.path !== path) return { url: null, loading: true, error: false };
    return { url: fileState.url, loading: fileState.loading, error: fileState.error };
}
