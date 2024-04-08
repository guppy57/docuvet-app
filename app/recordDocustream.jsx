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
import { router, useNavigation } from 'expo-router';
import {
    getRecordDocustreamProps,
    addDocustreamRecording,
    setSubmitDocustreamProps,
    setRecordDocustreamProps
} from '../utils/async-storage';
import { updateDocustream } from '../api/docuvet';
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
import { getDurationFormatted } from '../utils/av';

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
    const navigation = useNavigation();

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

        const newLength = docustream.length + durationMillis / 1000
        setDocustream({
            ...docustream,
            length: newLength
        });
        await updateDocustream({
            id: docustreamId,
            length: newLength,
        });
    }

    useEffect(() => {
        getRecordDocustreamProps().then((docustream) => {
            setDocustream(docustream);
            setLoading(false);
        });
    }, []);

    useEffect(() => {
        if (recording) {
            navigation.addListener('beforeRemove', (e) => {
                e.preventDefault();

                stopRecording().then(() => console.log('recording stopped'));

                navigation.dispatch(e.data.action);
            });
        } else {
            navigation.removeListener('beforeRemove');
        }
    }, [recording])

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
                <Pressable onPress={async () => {
                    if (recording) {
                        await stopRecording();
                    }

                    await setRecordDocustreamProps(docustream);

                    router.push('/submitDocustream');
                }}>
                    <CloudArrowUp size={24} />
                </Pressable>
            </View>
        </View>
    );
}