import AsyncStorage from '@react-native-async-storage/async-storage';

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

export async function getUpcomingAppointments() {
    return getItem('upcomingAppointments');
}

export async function setUpcomingAppointments(value) {
    await setItem('upcomingAppointments', value);
}

export async function removeUpcomingAppointments() {
    await removeItem('upcomingAppointments');
}

export async function getPastAppointments() {
    return getItem('pastAppointments');
}

export async function setPastAppointments(value) {
    await setItem('pastAppointments', value);
}

export async function removePastAppointments() {
    await removeItem('pastAppointments');
}

export async function getAppointmentsMaxDate() {
    return getItem('appointmentsMaxDate');
}

export async function setAppointmentsMaxDate(value) {
    await setItem('appointmentsMaxDate', value);
}

export async function removeAppointmentsMaxDate() {
    await removeItem('appointmentsMaxDate');
}

export async function getAppointmentsMinDate() {
    return getItem('appointmentsMinDate');
}

export async function setAppointmentsMinDate(value) {
    await setItem('appointmentsMinDate', value);
}

export async function removeAppointmentsMinDate() {
    await removeItem('appointmentsMinDate');
}

export async function getDocustreams() {
    return getItem('docustreams');
}

export async function setDocustreams(value) {
    await setItem('docustreams', value);
}

export async function removeDocustreams() {
    await removeItem('docustreams');
}

export async function getOfflineDocustreams() {
    return getItem('offlineDocustreams');
}

export async function setOfflineDocustreams(value) {
    await setItem('offlineDocustreams', value);
}

export async function removeOfflineDocustreams() {
    await removeItem('offlineDocustreams');
}

export async function setAppointmentPatientRecordsProps(value) {
    await setItem('appointmentPatientRecordsProps', value);
}

export async function getAppointmentPatientRecordsProps() {
    return getItem('appointmentPatientRecordsProps');
}

export async function removeappointmentPatientRecordsProps() {
    await removeItem('appointmentPatientRecordsProps');
}

export async function setAppointmentDetails(value) {
    await setItem('appointmentDetails', value);
}

export async function getAppointmentDetails() {
    return getItem('appointmentDetails');
}

export async function removeAppointmentDetails() {
    await removeItem('appointmentDetails');
}

export async function appointmentIsInProgress(appointmentId) {
    const appointmentPatientRecordings = await getAppointmentPatientRecordings();

    return appointmentPatientRecordings ? appointmentPatientRecordings[appointmentId] : false;
}

export async function addAppointmentPatientRecording(
    appointmentId,
    patientId,
    // recordingData has shape { uri: 'location of recording', duration: milliseconds }
    newRecordingDataList
) {
    const appointmentPatientRecordings = await getAppointmentPatientRecordings();

    const newAppointmentPatientRecordings = appointmentPatientRecordings ? {
        ...appointmentPatientRecordings,
        [appointmentId]: {
            ...(appointmentPatientRecordings[appointmentId] || {}),
            [patientId]: newRecordingDataList
        }
    } : {
        [appointmentId]: {
            [patientId]: newRecordingDataList
        }
    };

    await setItem('appointmentPatientRecordings', newAppointmentPatientRecordings);
}

export async function getAppointmentPatientRecordings() {
    return getItem('appointmentPatientRecordings');
}

export async function removeAppointmentRecordings(appointmentId) {
    const appointmentPatientRecordings = await getAppointmentPatientRecordings();

    if (appointmentPatientRecordings) {
        delete appointmentPatientRecordings[appointmentId];

        await setItem('appointmentPatientRecordings', appointmentPatientRecordings);
    }
}

export async function removeAppointmentPatientRecording(appointmentId, patientId) {
    const appointmentPatientRecordings = await getAppointmentPatientRecordings();

    if (appointmentPatientRecordings) {
        delete appointmentPatientRecordings[appointmentId][patientId];

        await setItem('appointmentPatientRecordings', appointmentPatientRecordings);
    }
}

export async function clearAppointmentPatientRecordings() {
    await removeItem('appointmentPatientRecordings');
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

        return removedRecordingData;
    }

    return [];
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
