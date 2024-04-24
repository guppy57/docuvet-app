import axios from 'axios';
import { getKreativeIdToken } from '../utils/async-storage';
import { router } from 'expo-router';
import { NOT_FOUND, UNAUTHORIZED, FORBIDDEN } from '../constants/status-codes';
import { GET, POST, PUT, DELETE } from '../constants/http-methods';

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
        console.log('docuvet api error', error);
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

export async function getCurrentVetAppointments(startDateISO, endDateISO) {
    return tryRequest({
        path: '/veterinarians/appointments',
        method: GET,
        params: {
            start_time: startDateISO,
            end_time: endDateISO,
        },
    });
}

export async function getAppointments(startDateISO, endDateISO) {
    return tryRequest({
        path: '/appointments',
        method: GET,
        params: {
            start_time: startDateISO,
            end_time: endDateISO,
        },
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
    });
}

export async function createAppointment(appointment) {
    return tryRequest({
        path: '/appointments',
        method: POST,
        data: appointment,
    });
}

export async function deleteAppointment(appointmentId) {
    return tryRequest({
        path: `/appointments/${appointmentId}`,
        method: DELETE,
    });
}

export async function updateAppointment(appointment) {
    return tryRequest({
        path: `/appointments/${appointment.id}`,
        method: PUT,
        data: appointment,
    });
}

export async function upsertAppointmentPatient(
    appointmentId,
    patientId,
    appointmentTypeId
) {
    return tryRequest({
        path: `/appointments/${appointmentId}/patients`,
        method: PUT,
        data: {
            patient_id: patientId,
            appointment_type_id: appointmentTypeId,
        },
    });
}

export async function deleteAppointmentPatient(appointmentId, patientId) {
    return tryRequest({
        path: `/appointments/${appointmentId}/patients/${patientId}`,
        method: DELETE,
    });
}

// PUT /api/audio takes form data with audio_files (list of audio files), appointment_id, and patient_id
export async function uploadAppointmentPatientAudio(
    appointmentId,
    patientId,
    audioUris
) {
    const formData = new FormData();
    formData.append('appointment_id', appointmentId);
    formData.append('patient_id', patientId);

    audioUris.forEach((uri, index) => {
        formData.append('audio_files', {
            uri,
            name: `audio-${index}.m4a`,
            type: 'audio/m4a',
        });
    });

    return tryRequest({
        path: '/audio',
        method: PUT,
        data: formData,
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
}

export async function getAppointmentPatientRecords(appointmentId, patientId) {
    return tryRequest({
        path: `/appointments/${appointmentId}/patients/${patientId}/records`,
        method: GET,
    });
}

export async function getTranscript(appointmentId, patientId) {
    return tryRequest({
        path: '/transcripts',
        method: GET,
        params: {
            appointment_id: appointmentId,
            patient_id: patientId,
        },
    });
}

export async function upsertAppointmentPatientField() {
    return tryRequest({});
}

export async function getDocustreams(startTimeISO, endTimeISO, statuses) {
    console.log('getDocustreams');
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
    console.log('getDocuStreamById');
    return tryRequest({
        path: `/docustreams/${id}`,
        method: GET,
    });
}

export async function getDSTranscript(id) {
    console.log('getDSTranscript');
    return tryRequest({
        path: `/transcripts/docustreams/${id}`,
        method: GET,
    });
}

export async function getDSNotes(id) {
    console.log('getDSNotes');
    return tryRequest({
        path: `/docustreams/${id}/notes`,
        method: GET,
    });
}

export async function getDSEmail(id) {
    console.log('getDSEmail');
    return tryRequest({
        path: `/docustreams/${id}/email`,
        method: GET,
    });
}

export async function createDocustream() {
    console.log('createDocustream');
    return tryRequest({
        path: '/docustreams',
        method: POST,
    });
}

export async function upsertOfflineDocustreams(offline_docustreams) {
    console.log('upsertOfflineDocustreams');
    const offline_docustreams_fixed = offline_docustreams.map((docustream) => {
        return {
            ...docustream,
            start_time: new Date(docustream.start_time).toISOString(),
        }
    });
    return tryRequest({
        path: '/docustreams/offline',
        method: PUT,
        data: { offline_docustreams: offline_docustreams_fixed },
    });
}

export async function deleteDocustream(docustreamId) {
    console.log('deleteDocustream');
    return tryRequest({
        path: `/docustreams/${docustreamId}`,
        method: DELETE,
    });
}

export async function updateDocustream(docustream) {
    console.log('updateDocustream');
    return tryRequest({
        path: `/docustreams/${docustream.id}`,
        method: PUT,
        data: docustream,
    });
}

export async function submitDocustreamAudio(
    docustreamId,
    audioUris
) {
    console.log('submitDocustreamAudio');
    const formData = new FormData();

    audioUris.forEach((uri, index) => {
        formData.append('audio_files', {
            uri,
            name: `audio-${index}.m4a`,
            type: 'audio/m4a',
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