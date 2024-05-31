import axios from 'axios';
import { getKreativeIdToken } from '../utils/async-storage';
import { router } from 'expo-router';
import { NOT_FOUND, UNAUTHORIZED, FORBIDDEN } from '../constants/status-codes';
import { GET, POST, PUT, DELETE } from '../constants/http-methods';
import * as Sentry from '@sentry/react-native';

// dev
const DOCUVET_API_URL = 'https://mm3prw2cp8.us-east-1.awsapprunner.com/api';

// prod
// const DOCUVET_API_URL = 'https://smyfcdrvmx.us-east-1.awsapprunner.com/api';

// TODO: refactor into an api util
export async function tryRequest({ path, method, data, headers, params }) {
    const token = await getKreativeIdToken();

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
            'Kreative-Id-Key': token,
        },
    };

    try {
        const response = await axios.request(requestConfig);

        return response.data;
    } catch (error) {
        if (error.message === 'Network Error') {
            try {
                const response = await axios.request(requestConfig);

                return response.data;
            } catch {}
        }

        Sentry.captureException(error);
        /* eslint-disable indent */
        switch (error.response?.status) {
            case UNAUTHORIZED:
            case FORBIDDEN:
                router.push('/forbidden');
                break;
            case NOT_FOUND:
                return {};
            default:
                router.push('/error');
                router.setParams({
                    errorMessage: `Error when trying to make a request: ${method} ${path}, with data: ${JSON.stringify(data)}, params: ${JSON.stringify(params || '')}. Error: ${error.toString()}`,
                });
        }
        /* eslint-enable indent */
    }
}

// TODO: refactor into separate api files/'services'
export async function getCurrentUser() {
    return tryRequest({
        path: '/veterinarians/me',
        method: GET,
    });
}

export async function createCustomer(customer) {
    return tryRequest({
        path: '/customers',
        method: POST,
        data: customer,
    });
}

export async function updateCustomer(customer) {
    return tryRequest({
        path: `/customers/${customer.id}`,
        method: PUT,
        data: customer,
    });
}

export async function deleteCustomer(customerId) {
    return tryRequest({
        path: `/customers/${customerId}`,
        method: DELETE,
    });
}

export async function getCustomers() {
    return tryRequest({
        path: '/customers',
        method: GET,
    });
}

export async function getSpecies() {
    return tryRequest({
        path: '/species',
        method: GET,
    });
}

export async function updatePatient(patient) {
    return tryRequest({
        path: `/patients/${patient.id}`,
        method: PUT,
        data: patient,
    });
}

export async function createPatient(patient) {
    return tryRequest({
        path: '/patients',
        method: POST,
        data: patient,
    });
}

export async function deletePatient(patientId) {
    return tryRequest({
        path: `/patients/${patientId}`,
        method: DELETE,
    });
}

export async function getPatients() {
    return tryRequest({
        path: '/patients',
        method: GET,
    });
}

export async function getAppointmentTypes() {
    return tryRequest({
        path: '/appointment_types',
        method: GET,
        params: {
            appointment_types_only: true,
        },
    });
}

export async function getDocustreams(startTimeISO, endTimeISO, statuses) {
    const params = {};
    if (statuses) {
        params.statuses = statuses.join(',');
    }

    if (startTimeISO) {
        params.start_time = startTimeISO;
    }

    if (endTimeISO) {
        params.end_time = endTimeISO;
    }

    return tryRequest({
        path: '/docustreams',
        method: GET,
        params,
    });
}

export async function getDocuStreamById(id) {
    return tryRequest({
        path: `/docustreams/${id}`,
        method: GET,
    });
}

export async function getDSTranscript(id) {
    return tryRequest({
        path: `/transcripts/docustreams/${id}`,
        method: GET,
    });
}

export async function getDSNotes(id) {
    return tryRequest({
        path: `/docustreams/${id}/notes`,
        method: GET,
    });
}

export async function getDSEmail(id) {
    return tryRequest({
        path: `/docustreams/${id}/email`,
        method: GET,
    });
}

export async function createDocustream() {
    return tryRequest({
        path: '/docustreams',
        method: POST,
    });
}

export async function upsertOfflineDocustreams(offline_docustreams) {
    const offline_docustreams_fixed = offline_docustreams.map((docustream) => {
        return {
            ...docustream,
            start_time: new Date(docustream.start_time).toISOString(),
        };
    });
    return tryRequest({
        path: '/docustreams/offline',
        method: PUT,
        data: { offline_docustreams: offline_docustreams_fixed },
    });
}

export async function deleteDocustream(docustreamId) {
    return tryRequest({
        path: `/docustreams/${docustreamId}`,
        method: DELETE,
    });
}

export async function archiveDocustream(docustreamId) {
    return tryRequest({
        path: `/docustreams/${docustreamId}/archive`,
        method: DELETE,
    });
}

export async function updateDocustream(docustream) {
    return tryRequest({
        path: `/docustreams/${docustream.id}`,
        method: PUT,
        data: docustream,
    });
}

export async function submitDocustreamAudio(docustreamId, audioUris) {
    const formData = new FormData();

    audioUris.forEach((uri, index) => {
        formData.append('audio_files', {
            uri,
            name: `audio-${index}.mp4`,
            type: 'audio/mp4',
        });
    });

    return tryRequest({
        path: `/docustreams/${docustreamId}/audio`,
        method: PUT,
        data: formData,
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
}

export async function deleteDocustreamAudio(docustreamId) {
    return tryRequest({
        path: `/docustreams/${docustreamId}/audio`,
        method: DELETE,
    });
}
