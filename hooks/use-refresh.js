import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';

export function useRefresh(refreshFunc) {
    const { refresh } = useLocalSearchParams();

    useEffect(() => {
        console.log('refresh', refresh);
        if (refresh) {
            refreshFunc();

            router.setParams({ refresh: false });
        }
    }, [refresh, refreshFunc]);
}
