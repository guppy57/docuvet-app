import axios from 'axios';
import { getKreativeIdToken } from '../utils/async-storage';

const ID_API_URL = 'https://id-api.kreativeusa.com/v1';
const AIDN = 289473;

const idApiClient = axios.create({
    baseURL: ID_API_URL,
    timeout: 5000,
    headers: {
        'Content-Type': 'application/json',
    },
});

export async function signin(email, password) {
    try {
        const response = await idApiClient.post('/accounts/signin', {
            email,
            password,
            aidn: AIDN,
            rememberMe: true,
            environment: process.env.EXPO_PUBLIC_ENV,
        });

        return response.data.data;
    } catch (error) {
        return {
            error: error.response,
        };
    }
}

export async function getAccount() {
    const key = await getKreativeIdToken();

    const client = axios.create({
        baseURL: ID_API_URL,
        timeout: 5000,
        headers: {
            'Content-Type': 'application/json',
            KREATIVE_ID_KEY: key,
            KREATIVE_AIDN: AIDN,
        },
    });

    try {
        return await client.get('/accounts');
    } catch (error) {
        return {
            error: error.response,
        };
    }
}
