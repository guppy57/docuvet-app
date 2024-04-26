import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system';

export async function setItem(key, value) {
    if (typeof myVar === 'string') {
        await AsyncStorage.setItem(key, value);
    } else {
        const jsonValue = JSON.stringify(value);

        await AsyncStorage.setItem(key, jsonValue);
    }
}

export async function getItem(key) {
    const value = await AsyncStorage.getItem(key);

    try {
        return JSON.parse(value);
    } catch (error) {
        return value;
    }
}

export async function removeItem(key) {
    await AsyncStorage.removeItem(key);
}

export async function getDocustreams() {
    const storedDocustreams = await getItem('docustreams');
    return storedDocustreams || [];
}

export async function setDocustreams(value) {
    await setItem('docustreams', value);
}

export async function removeDocustreams() {
    await removeItem('docustreams');
}

export async function setCustomerDetail(value) {
    await setItem('customerDetail', value);
}

export async function getCustomerDetail() {
    return getItem('customerDetail');
}

export async function removeCustomerDetail() {
    await removeItem('customerDetail');
}

export async function setNewCustomer(value) {
    await setItem('newCustomer', value);
}

export async function getNewCustomer() {
    return getItem('newCustomer');
}

export async function removeNewCustomer() {
    await removeItem('newCustomer');
}

export async function setPatientDetail(value) {
    await setItem('patientDetail', value);
}

export async function getPatientDetail() {
    return getItem('patientDetail');
}

export async function removePatientDetail() {
    await removeItem('patientDetail');
}

export async function setNewPatient(value) {
    await setItem('newPatient', value);
}

export async function getNewPatient() {
    return getItem('newPatient');
}

export async function removeNewPatient() {
    await removeItem('newPatient');
}

export async function setKreativeIdToken(value) {
    await setItem('kreativeIdToken', value);
}

export async function getKreativeIdToken() {
    return getItem('kreativeIdToken');
}

export async function removeKreativeIdToken() {
    await removeItem('kreativeIdToken');
}

export async function setAccount(value) {
    await setItem('account', value);
}

export async function getAccount() {
    return getItem('account');
}

export async function removeAccount() {
    await removeItem('account');
}

export async function getCurrentUser() {
    return getItem('currentUser');
}

export async function setCurrentUser(value) {
    await setItem('currentUser', value);
}

export async function removeCurrentUser() {
    await removeItem('currentUser');
}

export async function getClinic() {
    return getItem('clinic');
}

export async function setClinic(value) {
    await setItem('clinic', value);
}

export async function removeClinic() {
    await removeItem('clinic');
}

export async function setTranscriptProps(value) {
    await setItem('transcriptProps', value);
}

export async function getTranscriptProps() {
    return getItem('transcriptProps');
}

export async function setDocustreamDetails(value) {
    await setItem('docustreamDetails', value);
}

export async function getDocustreamDetails() {
    return getItem('docustreamDetails');
}

export async function setRecordDocustreamProps(value) {
    await setItem('recordDocustreamProps', value);
}

export async function getRecordDocustreamProps() {
    return getItem('recordDocustreamProps');
}

export async function removeRecordDocustreamProps() {
    await removeItem('recordDocustreamProps');
}

export async function getDocustreamRecordings() {
    return getItem('docustreamRecordings');
}

export async function addDocustreamRecording(docustreamId, recordingData) {
    const docustreamRecordings = await getDocustreamRecordings();

    const newDocustreamRecordings = docustreamRecordings ? {
        ...docustreamRecordings,
        [docustreamId]: [
            ...(docustreamRecordings[docustreamId] || []),
            recordingData
        ]
    } : {
        [docustreamId]: [recordingData]
    };

    await setItem('docustreamRecordings', newDocustreamRecordings);
}

export async function removeDocustreamRecordings(docustreamId) {
    const docustreamRecordings = await getDocustreamRecordings();

    if (docustreamRecordings?.[docustreamId]) {
        const removedRecordingData = docustreamRecordings[docustreamId];
        delete docustreamRecordings[docustreamId];

        await setItem('docustreamRecordings', docustreamRecordings);

        for (const {
            uri,
        } of removedRecordingData) {
            await FileSystem.deleteAsync(uri);
        }
    }
}

export async function removeDocustreamRecording(docustreamId, index) {
    const docustreamRecordings = await getDocustreamRecordings();

    if (docustreamRecordings?.[docustreamId]) {
        docustreamRecordings[docustreamId].splice(index, 1);

        await setItem('docustreamRecordings', docustreamRecordings);
    }
}

export async function setSubmitDocustreamProps(value) {
    await setItem('submitDocustreamProps', value);
}

export async function getSubmitDocustreamProps() {
    return getItem('submitDocustreamProps');
}
