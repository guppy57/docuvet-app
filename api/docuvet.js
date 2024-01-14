import axios from 'axios';
import { getItem } from '../utils/async-storage';
import { router } from 'expo-router';
import { NOT_FOUND, UNAUTHORIZED, FORBIDDEN } from '../constants/status-codes';
import { GET } from '../constants/http-methods';
import { LOGIN } from '../constants/routes';

const DOCUVET_API_URL = 'https://smyfcdrvmx.us-east-1.awsapprunner.com/api';

const docuvetApiClient = axios.create({
    baseURL: DOCUVET_API_URL,
    timeout: 2000,
    headers: {
        'Content-Type': 'application/json'
    }
});

export async function tryRequest(path, method, data, headers) {
    const idToken = await getItem('idToken');

    if (!idToken) {
        router.replace(LOGIN);
    }
    try {
        const response = await docuvetApiClient.request({
            url: path,
            method,
            data,
            headers: {
                ...headers,
                'Kreative-Id-Key': idToken
            }
        });
        
        return response.data;
    }
    catch (error) {
        const { status } = error.response;
        
        /* eslint-disable indent */
        switch (status) {
            case UNAUTHORIZED:
                router.replace('login');
                break;
            case FORBIDDEN:
            case NOT_FOUND:
                return null;
            default:
                throw error;
        }
        /* eslint-enable indent */
    }
}

export async function getCurrentVet() {
    return tryRequest('/veterinarians/me', GET);
}

export async function getCurrentVetAppointments() {
    return tryRequest('/veterinarians/appointments', GET);
}
