import axios from 'axios';
import { getItem } from '../utils/async-storage';
import { router } from 'expo-router';
import { NOT_FOUND, UNAUTHORIZED, FORBIDDEN } from '../constants/status-codes';
import {
    GET,
    POST,
    PUT
} from '../constants/http-methods';

const DOCUVET_API_URL = 'https://smyfcdrvmx.us-east-1.awsapprunner.com/api';

export async function tryRequest({path, method, data, headers, params}) {
    const token = await getItem('token');

    if (!token) {
        router.replace('../index');
    }

    const requestConfig = {
        url: DOCUVET_API_URL + path,
        method,
        data,
        params,
        headers: {
            ...headers,
            'Kreative-Id-Key': token
        }
    };
    
    try {
        console.log('requesting')
        const response = await axios.request(requestConfig);
        
        console.log('request successful')
        return response.data;
    }
    catch (error) {
        console.error(`request failed: ${JSON.stringify(requestConfig)}; error:`, error);
        
        /* eslint-disable indent */
        switch (error.response?.status) {
            case UNAUTHORIZED:
                router.replace('/index');
                break;
            case FORBIDDEN:
            case NOT_FOUND:
                return null;
            default:
                router.push('/error')
        }
        /* eslint-enable indent */
    }
}

export async function getCurrentVet() {
    return tryRequest({
        path: '/veterinarians/me',
        method: GET
    });
}

export async function getCurrentVetAppointments(startDateISO, endDateISO) {
    return tryRequest({
        path: `/veterinarians/appointments`,
        method: GET,
        params: {
            start_time: startDateISO,
            end_time: endDateISO
        }
    });
}

export async function createCustomer(customer) {
    return tryRequest({
        path: '/customers',
        method: POST,
        data: customer
    });
}

export async function updateCustomer(customer) {
    return tryRequest({
        path: `/customers/${customer.id}`,
        method: PUT,
        data: customer
    });
}

export async function getCustomers() {
    return tryRequest({
        path: '/customers',
        method: GET
    });
}

export async function getPatients() {

}
