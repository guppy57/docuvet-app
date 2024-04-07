import {
    View,
    Text,
    Pressable
} from 'react-native';
import {
    useState,
    useMemo,
    useEffect
} from 'react';
import { router } from 'expo-router';
import {
    getRecordDocustreamProps,
    addDocustreamRecording,
    removeDocustreamRecordings
} from '../utils/async-storage';
import {
    deleteDocustream,
    updateDocustream
} from '../api/docuvet';
import Loading from '../components/Loading';
import { makeDateDisplay, makeTimeDisplay } from '../utils/dates';
import {
    Pause,
    CloudArrowUp,
    Square,
    Play
} from 'phosphor-react-native'
import { FORREST } from '../constants/colors';
import { Audio } from 'expo-av';
import {
    getDurationFormatted,
    getSoundForUri
} from '../utils/av';

const PAUSE_PLAY_ICON_PROPS = {
    size: 24,
    weight: 'bold',
    color: FORREST,
};

export default function RecordDocustream() {
    const [loading, setLoading] = useState(true);
    const [docustream, setDocustream] = useState({});
    const [recording, setRecording] = useState(null);
    const [hasNewAudio, setHasNewAudio] = useState(false);

    const [recordingPermission, requestPermission] = Audio.usePermissions(Audio.RECORD_AUDIO, { ask: true });

    useEffect(() => {
        getRecordDocustreamProps().then((docustream) => {
            setDocustream(docustream);
            setLoading(false);
        });
    }, []);

    const {
        id: docustreamId,
        title,
        dateDisplay,
        timeDisplay
    } = useMemo(() => {
        return {
            id: docustream.id,
            title: docustream.title,
            ...makeDateDisplay(new Date(docustream.start_time)),
            timeDisplay: makeTimeDisplay(new Date(docustream.start_time))
        };
    }, [docustream]);

    async function startRecording() {
        if (recordingPermission.status !== 'granted') {
            await requestPermission();
        }
        await Audio.setAudioModeAsync({
            allowsRecordingIOS: true,
            playsInSilentModeIOS: true,
        });

        const { recording: newRecording } = await Audio.Recording.createAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
        setRecording(newRecording);
    }

    async function stopRecording() {
        const { durationMillis } = await recording.getStatusAsync();

        await recording.stopAndUnloadAsync();
        await Audio.setAudioModeAsync({
            allowsRecordingIOS: false,
        });

        const uri = recording.getURI();
        const recordingData = {
            uri,
            duration: durationMillis
        };

        addDocustreamRecording(docustreamId, recordingData);
        setRecording(null);
        setHasNewAudio(true);
        setDocustream({
            ...docustream,
            length: docustream.length + durationMillis / 1000
        });

        return durationMillis + docustream.length * 1000;
    }

    if (loading) {
        return <Loading />;
    }

    return (
        <View style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
        }}>
            <Text style={{
                fontSize: 24,
                fontWeight: 'bold',
                // TODO: better title?
            }}>Stream on {dateDisplay}</Text>
            <Text style={{
                fontSize: 16,
            }}>{dateDisplay} at {timeDisplay}</Text>
            <Text style={{
                marginVertical: 16,
                fontSize: 16,
            }}>{getDurationFormatted(docustream.length * 1000)}</Text>
            <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                width: '64%',
            }}>
                <Pressable onPress={recording ? stopRecording : startRecording}>
                    {recording ? <Pause {...PAUSE_PLAY_ICON_PROPS} /> : <Play {...PAUSE_PLAY_ICON_PROPS} />}
                </Pressable>
                <Pressable
                    onPress={async () => {
                        const durationSeconds = (recording ? stopRecording() : totalMillis) / 1000;

                        if (hasNewAudio) {
                            await updateDocustream({
                                id: docustreamId,
                                length: durationSeconds,
                            });
                        }

                        router.back();
                    }}
                    style={{
                        padding: 16,
                        borderRadius: 48,
                        borderWidth: 1,
                        backgroundColor: "#FFE9E9",
                        borderColor: "#FF000040",
                    }}
                >
                    <Square size={48} color={'#FF000080'} />
                </Pressable>
                <CloudArrowUp size={24} onPress={async () => {
                    // await deleteDocustream(docustreamId);
                    // await removeDocustreamRecordings(docustreamId);
                    // TODO: upload audio
                }} />
            </View>
        </View>
    );
}