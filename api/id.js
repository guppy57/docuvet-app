import axios from 'axios';

const ID_API_URL = 'https://id-api.kreativeusa.com/v1';
const AIDN = 289473;

const idApiClient = axios.create({
    baseURL: ID_API_URL,
    timeout: 5000,
    headers: {
        'Content-Type': 'application/json'
    }
});

export async function signin(email, password) {
    try {
        const response = await idApiClient.post('/accounts/signin', {
            email,
            password,
            aidn: AIDN,
            rememberMe: true
        });

        return response.data.data;
    }
    catch (error) {
        return {
            error: error.response
        };
    }
}
