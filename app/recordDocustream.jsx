import {
    View,
    Text,
    Pressable,
    TextInput,
    TouchableWithoutFeedback
} from 'react-native';
import {
    useState,
    useMemo,
    useEffect,
    useRef,
    useCallback
} from 'react';
import { router, useNavigation } from 'expo-router';
import {
    getRecordDocustreamProps,
    addDocustreamRecording,
    setSubmitDocustreamProps
} from '../utils/async-storage';
import { updateDocustream } from '../api/docuvet';
import {
    useQuery,
    useQueryClient,
    useMutation
} from "@tanstack/react-query";
import { makeDateDisplay, makeTimeDisplay } from '../utils/dates';
import {
    Pause,
    CloudArrowUp,
    Square,
    Play,
    Pencil
} from 'phosphor-react-native'
import { FORREST } from '../constants/colors';
import { Audio } from 'expo-av';
import { getDurationFormatted } from '../utils/av';
import Loading from '../components/Loading';

const PAUSE_PLAY_ICON_PROPS = {
    size: 24,
    weight: 'bold',
    color: FORREST,
};

export default function RecordDocustream() {
    const [loading, setLoading] = useState(true);
    const [docustream, setDocustream] = useState({});
    const [title, setTitle] = useState(null);
    const [titleFocused, setTitleFocused] = useState(false);
    const [recording, setRecording] = useState(null);
    const [intervalId, setIntervalId] = useState(null);
    const [initiateRecording, setInitiateRecording] = useState(false);

    const editTitleRef = useRef(null);

    const [recordingPermission, requestPermission] = Audio.usePermissions(Audio.RECORD_AUDIO, { ask: true });
    const navigation = useNavigation();

    const startRecording = useCallback(async () => {
        await requestPermission();

        await Audio.setAudioModeAsync({
            allowsRecordingIOS: true,
            playsInSilentModeIOS: true,
        });

        const { recording: newRecording } = await Audio.Recording.createAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
        setRecording(newRecording);

        let currentLength = docustream.length;
        const id = setInterval(() => {
            console.log('currentLength', currentLength);
            setDocustream({
                ...docustream,
                length: ++currentLength
            });
        }, 1000);
        setIntervalId(id);
    }, [recordingPermission, docustream, setDocustream, requestPermission, setRecording]);

    const stopRecording = useCallback(async () => {
        clearInterval(intervalId);
        setIntervalId(null);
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

        await updateDocustream({
            id: docustreamId,
            length: docustream.length,
        });
    }, [recording, docustreamId, docustream, addDocustreamRecording, setRecording, setDocustream, updateDocustream]);

    useEffect(() => {
        getRecordDocustreamProps().then((docustream) => {
            setDocustream(docustream);
            setTitle(docustream.title);
            setLoading(false);
            setInitiateRecording(true);
        });
    }, []);

    useEffect(() => {
        if (initiateRecording) {
            startRecording()
        }
    }, [initiateRecording]);

    useEffect(() => {
        navigation.removeListener('beforeRemove');
        navigation.addListener('beforeRemove', (e) => {
            e.preventDefault();

            if (recording) {
                stopRecording().then(() => console.log('recording stopped'));
            }

            navigation.dispatch(e.data.action);
            router.setParams({ refresh: true });
        });
    }, [recording])

    const {
        id: docustreamId,
        dateDisplay,
        timeDisplay
    } = useMemo(() => {
        return {
            id: docustream.id,
            ...makeDateDisplay(new Date(docustream.start_time)),
            timeDisplay: makeTimeDisplay(new Date(docustream.start_time))
        };
    }, [docustream]);

    if (loading) {
        return <Loading />;
    }

    return (
        <TouchableWithoutFeedback onPress={() => editTitleRef.current.blur()}>
            <View style={{
                flex: 1,
                alignItems: 'center',
                justifyContent: 'center',
            }}>
                <Pressable
                    style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '80%'
                    }}
                    onPress={() => editTitleRef.current.focus()}
                >
                    <TextInput
                        ref={editTitleRef}
                        style={{
                            fontSize: 24,
                            fontWeight: 'bold',
                            textAlign: 'center',
                            paddingBottom: 4,
                            borderBottomWidth: titleFocused ? 1 : 0,
                            borderBottomColor: FORREST
                        }}
                        value={title}
                        onChangeText={setTitle}
                        onFocus={() => setTitleFocused(true)}
                        onBlur={async () => {
                            setTitleFocused(false);

                            if (title !== docustream.title) {
                                const { docustream: updatedDocustream } = await updateDocustream({
                                    id: docustreamId,
                                    title
                                });
                                setDocustream(updatedDocustream);
                            }
                        }}
                    />
                    <Pencil />
                </Pressable>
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
                    <Pressable
                        style={{ padding: 4 }}
                        onPress={recording ? stopRecording : startRecording}
                    >
                        {recording ? <Pause {...PAUSE_PLAY_ICON_PROPS} /> : <Play {...PAUSE_PLAY_ICON_PROPS} />}
                    </Pressable>
                    <Pressable
                        onPress={() => {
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
                    <Pressable
                        style={{ padding: 4 }}
                        onPress={async () => {
                            if (recording) {
                                await stopRecording();
                            }
                            await setSubmitDocustreamProps(docustream);
                            router.push('/submitDocustream');
                        }}>
                        <CloudArrowUp size={24} />
                    </Pressable>
                </View>
            </View>
        </TouchableWithoutFeedback>
    );
}