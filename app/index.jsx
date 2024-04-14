import Login from '../components/Login';
import { getKreativeIdToken } from '../utils/async-storage';
import { router } from 'expo-router';
import { useEffect } from 'react';

export default function LoginScreen() {
    useEffect(() => {
        getKreativeIdToken().then((token) => {
            if (token) {
                router.replace('(tabs)');
            }
        });
    }, []);

    return <Login />;
}
