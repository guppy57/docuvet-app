import {
    View,
    Text,
    ScrollView,
    Pressable
} from 'react-native';
import {
    getAppointmentDetails,
    addAppointmentPatientRecording,
    getAppointmentPatientRecordings,
    // removeAppointmentPatientRecording,
    setAppointmentDetails
} from '../utils/async-storage';
import { useState, useEffect, useMemo } from 'react';
import { FORREST, MEDICAL_BLUE } from '../constants/colors';
import { LinearGradient } from 'expo-linear-gradient';
import {
    NOT_STARTED,
    IN_PROGRESS,
    GENERATING,
    COMPLETED
} from '../constants/appointment-statuses';
import { setStatusBarStyle } from 'expo-status-bar';
import {
    Trash,
    Microphone,
    FileAudio,
    Play,
    Record,
    Stop
} from 'phosphor-react-native';
import { APPOINTMENT_STATUS_ICONS } from '../utils/icons';
import { createIconImage } from '../utils/icons';
import { router } from 'expo-router';
import { Audio } from 'expo-av';
import { updateAppointment, uploadAppointmentPatientAudio } from '../api/docuvet';
import FormSubmitButton from '../components/form/FormSubmitButton';
import SectionedCard from '../components/SectionedCard';
import * as FileSystem from 'expo-file-system';

const APPOINTMENT_STATUS_VERBS = {
    [NOT_STARTED]: 'has',
    [IN_PROGRESS]: 'is',
    [GENERATING]: 'is',
    [COMPLETED]: 'is'
};

async function getSoundForUri(uri) {
    const { sound } = await Audio.Sound.createAsync({uri});

    return sound;
}

function getDurationFormatted(milliseconds) {
    const minutes = milliseconds / 1000 / 60;
    const seconds = Math.round((minutes - Math.floor(minutes)) * 60);
    return seconds < 10 ? `${Math.floor(minutes)}:0${seconds}` : `${Math.floor(minutes)}:${seconds}`
}

export default function RecordAppointment() {
    const [appointment, setAppointment] = useState(null);
    const [loading, setLoading] = useState(true);
    const [invalidInputs, setInvalidInputs] = useState(new Set());

    const [recordingPermission, requestPermission] = Audio.usePermissions(Audio.RECORD_AUDIO, { ask: true });
    const [recording, setRecording] = useState(null);

    // i sincerely apologize for the following state management
    const [recordingPatientId, setRecordingPatientId] = useState(null);
    const [patientRecordingThatIsPlaying, setPatientRecordingThatIsPlaying] = useState({
        patientId: null,
        recordingIndex: null,
        playingSound: null,
    });
    const [appointmentPatientRecordings, setAppointmentPatientRecordings] = useState({});

    useEffect(() => {
        setStatusBarStyle('light');

        // FAQ: why use Promise.all if RN is single-threaded?
        // A: setLoading(false) must happen after ALL promises resolve, else we risk a race condition.
        Promise.all([
            getAppointmentDetails().then(appointment => {
                setAppointment(appointment);
            }),
            getAppointmentPatientRecordings().then(appointmentPatientRecordings => {
                if (appointmentPatientRecordings) {
                    setAppointmentPatientRecordings(
                        appointmentPatientRecordings?.[appointment.id] || {}
                    );
                }
            }),
        ]).then(() => setLoading(false));
    }, []);

    async function startRecording(patientId) {
        if (recordingPermission.status !== 'granted') {
            await requestPermission();
        }
        await Audio.setAudioModeAsync({
            allowsRecordingIOS: true,
            playsInSilentModeIOS: true,
        });

        const { recording: newRecording } = await Audio.Recording.createAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
        setRecording(newRecording);
        setRecordingPatientId(patientId);
    }

    async function stopRecording(patientId) {
        const { durationMillis } = await recording.getStatusAsync()

        await recording.stopAndUnloadAsync();
        await Audio.setAudioModeAsync(
          {
            allowsRecordingIOS: false,
          }
        );

        const uri = recording.getURI();
        const recordingData = {
            uri,
            duration: getDurationFormatted(durationMillis)
        };
        setAppointmentPatientRecordings(prev => {
            const next = {...prev};
            const newUriList = next[patientId] ? [...next[patientId], recordingData] : [recordingData];
            next[patientId] = newUriList;

            addAppointmentPatientRecording(
                appointment.id,
                patientId,
                newUriList
            ).then(() => {});

            return next;
        })

        setRecording(undefined);
        setRecordingPatientId(null);
    }

    const {
        customerName,
        status,
        // NOTE: This default is needed to prevent the first render from crashing.
        StatusIcon = Trash,
        patients = []
    } = useMemo(() => {
        if (!appointment) return {};

        return {
            customerName: `${appointment.customer.first_name} ${appointment.customer.last_name}`,
            status: appointment.status,
            StatusIcon: APPOINTMENT_STATUS_ICONS[appointment.status].IconType,
            patients: appointment.appointment_patients.map(({patient, appointment_type}) => ({patient, appointmentType: appointment_type}))
        };
    }, [appointment]);

    // validate all patients have at least one recording
    useEffect(() => {
        const invalidPatientIds = patients.reduce((invalidIds, {patient}) => {
            if (!appointmentPatientRecordings[patient.id]) {
                invalidIds.push(patient.id);
            }
            return invalidIds;
        }, []);

        setInvalidInputs(new Set(invalidPatientIds));
    }, [appointmentPatientRecordings]);
    
    return (
        <LinearGradient
            colors={[FORREST, MEDICAL_BLUE]}
            style={{
                flex: 1,
                flexDirection: 'column',
                padding: 20
            }}
        >
            <View
                style={{
                    paddingTop: 20,
                    flexDirection: 'column'
                }}
            >
                <Text style={{ color: 'white', opacity: 0.5, fontSize: 16 }}>Your appointment with</Text>
                <Text style={{
                    color: 'white',
                    fontSize: 40,
                    marginVertical: 8,
                    fontWeight: 'medium'
                }}>
                    {customerName}
                </Text>
                <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginBottom: 16
                }}>
                    <Text style={{ color: 'white', opacity: 0.7, fontSize: 16 }}>
                        {APPOINTMENT_STATUS_VERBS[status]}
                    </Text>
                    <StatusIcon
                        size={16}
                        style={{ marginHorizontal: 4 }}
                        color={'white'}
                    />
                    <Text style={{ color: 'white', opacity: 0.7, fontSize: 16 }}>
                        {status}
                    </Text>
                </View>
            </View>
            <ScrollView>
                {patients.map(({patient}) => {
                    const audioKey = `appointment-${appointment.id}-patient-${patient.id}-audio`;
                    const currentPatientIsRecording = (recordingPatientId === patient.id);
                    const patientRecordings = appointmentPatientRecordings?.[patient.id] || [];

                    return (
                        <SectionedCard
                            key={audioKey}
                            style={{
                                marginBottom: 16
                            }}
                        >
                            <View style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContent: 'space-between'
                            }}>
                                <View style={{
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                }}>
                                    {createIconImage(`patients/${patient.species.name.toLowerCase()}/${patient.species.name.toLowerCase()}_${patient.icon_int}.svg`, {
                                        marginRight: 8,
                                        width: 28,
                                        height: 28
                                    })}
                                    <Text style={{
                                        color: 'white',
                                        fontSize: 20
                                    }}>{patient.name}</Text>
                                </View>
                                <Pressable
                                    style={{ padding: 4 }}
                                    onPress={() => {
                                        if (loading || (recordingPatientId && !currentPatientIsRecording)) return;

                                        if (recording) {
                                            stopRecording(patient.id);
                                        } else {
                                            startRecording(patient.id);
                                        }
                                    }}
                                >
                                    {currentPatientIsRecording ? <Stop size={20} color='red' /> : <Microphone size={20} color='white' />}
                                </Pressable>
                            </View>
                            <View>
                                {patientRecordings.map((recording, index) => {
                                    const {
                                        patientId: patientIdBeingPlayed,
                                        recordingIndex: recordingIndexBeingPlayed,
                                        playingSound 
                                    } = patientRecordingThatIsPlaying;

                                    const thisRecordingIsBeingPlayed = patientIdBeingPlayed === patient.id && recordingIndexBeingPlayed === index;
                                    const recordingToPlay = {
                                        patientId: patient.id,
                                        recordingIndex: index,
                                        uri: recording.uri,
                                    };

                                    return (
                                        <View
                                            key={`${audioKey}-recording-${index}`}
                                            style={{
                                                flexDirection: 'row',
                                                alignItems: 'center',
                                                justifyContent: 'space-between',
                                                marginVertical: 8
                                            }}
                                        >
                                            <View style={{
                                                flexDirection: 'row',
                                                alignItems: 'center'
                                            }}>
                                                <FileAudio size={20} color='white' />
                                                <Text style={{
                                                    color: 'white',
                                                    fontSize: 16,
                                                    marginLeft: 8
                                                }}>
                                                    {recording.duration}
                                                </Text>
                                            </View>
                                            <Pressable
                                                style={{ padding: 4 }}
                                                onPress={async () => {
                                                    if (playingSound) {
                                                        await playingSound.stopAsync();
                                                    }
                                                    if (thisRecordingIsBeingPlayed) {
                                                        setPatientRecordingThatIsPlaying({});
                                                        return;
                                                    }

                                                    recordingToPlay.playingSound = await getSoundForUri(recordingToPlay.uri);
                                                    setPatientRecordingThatIsPlaying(recordingToPlay);

                                                    recordingToPlay.playingSound.setOnPlaybackStatusUpdate(({didJustFinish}) => {
                                                        if (didJustFinish) {
                                                            setPatientRecordingThatIsPlaying({});
                                                        }
                                                    });
                                                    await recordingToPlay.playingSound.playAsync();
                                                }}
                                            >
                                                {thisRecordingIsBeingPlayed ? 
                                                    <Stop size={20} color='white' /> :
                                                    <Play size={20} color='white' />
                                                }
                                            </Pressable>
                                        </View>
                                    );
                                })}
                                {
                                    currentPatientIsRecording && <View style={{
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                    }}>
                                        <Record size={20} color={'white'} />
                                        <Text style={{
                                            color: 'white',
                                        }}>
                                            Recording...
                                        </Text>
                                    </View>
                                }
                            </View>
                        </SectionedCard>
                    );
                })}
            </ScrollView>
            <FormSubmitButton
                text='Submit'
                color='white'
                textColor='black'
                onPress={async () => {
                    setLoading(true);
                    Object.entries(appointmentPatientRecordings).forEach(async ([patientId, recordings]) => {
                        const audioUris = recordings.map(({uri}) => uri);
                        await uploadAppointmentPatientAudio(appointment.id, patientId, audioUris);
                        await removeAppointmentRecordings(appointment.id);

                        recordings.forEach(async ({uri}) => await FileSystem.deleteAsync(uri));
                    });

                    // updating appointment status to GENERATING
                    const { appointment: updatedAppointment } = await updateAppointment({
                        id: appointment.id,
                        status: GENERATING
                    });
                    await setAppointmentDetails(updatedAppointment);

                    setLoading(false);
                    router.replace('/appointmentDetails');
                }}
                disabled={invalidInputs.size > 0 || loading}
                askConfirmation={true}
            />
        </LinearGradient>
  );
}
