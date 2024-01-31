import Login from '../components/login';
import { getItem } from '../utils/async-storage';
import { router } from 'expo-router';
import { useEffect } from 'react';

export default function LoginScreen() {
   useEffect(() => {
         getItem('token').then(token => {
              if (token) {
                router.replace('(tabs)');
              }
         });
    }, []);

    return <Login />;
}
