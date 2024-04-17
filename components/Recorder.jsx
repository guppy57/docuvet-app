import {
    View,
    Pressable,
    TextInput,
    TouchableWithoutFeedback,
    TouchableOpacity,
    Image,
} from 'react-native';
import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { useNavigation } from 'expo-router';
import {
    addDocustreamRecording,
    setRecordDocustreamProps,
    setOfflineDocustreams,
    getOfflineDocustreams
} from '../utils/async-storage';
import { updateDocustream, createDocustream } from '../api/docuvet';
import { useQueryClient } from '@tanstack/react-query';
import { makeDateDisplay, makeTimeDisplay } from '../utils/dates';
import { Pause, CloudArrowUp, Play } from 'phosphor-react-native';
import { FORREST } from '../constants/colors';
import { Audio } from 'expo-av';
import { getDurationFormatted } from '../utils/av';
import { Portal, PortalHost } from '@gorhom/portal';
import { IN_PROGRESS } from '../constants/docustream-statuses';
import Loading from './Loading';
import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import SubmitDocustream from './docustreams/SubmitDocustream';
import Text from './SexyText';
import FontLoader from './FontLoader';
import chance from 'chance';

const PAUSE_PLAY_ICON_PROPS = {
    size: 28,
    color: FORREST,
};

const RANDOM_ADJECTIVES = [
    'Adaptable', 'Admirable', 'Adventurous', 'Affable', 'Affectionate', 'Agreeable', 'Ambitious', 'Amiable', 'Amicable', 'Amusing',
    'Articulate', 'Astonishing', 'Attentive', 'Attractive', 'Awesome', 'Beaming', 'Beautiful', 'Benevolent', 'Blissful', 'Brave',
    'Bright', 'Brilliant', 'Calm', 'Capable', 'Captivating', 'Charismatic', 'Charming', 'Cheerful', 'Clever', 'Compassionate',
    'Confident', 'Conscientious', 'Considerate', 'Courageous', 'Courteous', 'Creative', 'Cute', 'Dazzling', 'Dedicated', 'Delightful',
    'Dependable', 'Determined', 'Diligent', 'Dynamic', 'Eager', 'Earnest', 'Easygoing', 'Effervescent', 'Eloquent', 'Energetic',
    'Enthusiastic', 'Exemplary', 'Exquisite', 'Extraordinary', 'Fabulous', 'Fair', 'Faithful', 'Fantastic', 'Fascinating', 'Fearless',
    'Flourishing', 'Friendly', 'Fun', 'Funny', 'Generous', 'Genial', 'Genuine', 'Gifted', 'Gracious', 'Great',
    'Handsome', 'Happy', 'Hardworking', 'Harmonious', 'Helpful', 'Hilarious', 'Honest', 'Honorable', 'Hopeful', 'Hospitable',
    'Humble', 'Humorous', 'Idealistic', 'Imaginative', 'Impartial', 'Industrious', 'Innovative', 'Inspiring', 'Intelligent', 'Intuitive',
    'Inventive', 'Joyful', 'Jubilant', 'Keen', 'Kind', 'Knowledgeable', 'Laudable', 'Lively', 'Lovely', 'Loving',
    'Loyal', 'Lucky', 'Magnificent', 'Marvelous', 'Masterful', 'Merry', 'Meticulous', 'Modest', 'Motivated', 'Nice'
];

const RANDOM_NOUNS = [
    'apple', 'book', 'cloud', 'desk', 'flower', 'garden', 'hat',
    'ice', 'jacket', 'kite', 'leaf', 'moon', 'nest', 'ocean', 'pencil', 'quilt',
    'river', 'sun', 'tree', 'umbrella', 'vase', 'window', 'xylophone', 'yarn',
    'bag', 'egg', 'grass', 'hill', 'island', 'juice',
    'lamp', 'mountain', 'notebook', 'pillow', 'queen', 'rainbow',
    'star', 'violin', 'water', 'x-ray', 'yogurt', 'zoo', 'beach',
    'chair', 'flowerpot', 'grape', 'house', 'iceberg', 'jar', 'key',
    'lemon', 'mango', 'nut', 'orange', 'pear', 'quill', 'rock', 'sand',
    'teapot', 'valley', 'zucchini', 'balloon',
    'coin', 'envelope', 'glove', 'heart', 'ink', 'jungle',
    'kettle', 'lighthouse', 'mirror', 'napkin', 'paintbrush', 'quest',
    'rose', 'ship', 'train', 'village', 'wall', 'box', 'candle', 'daisy', 'feather',
    'basket', 'clock', 'door', 'frame', 'globe', 'keychain', 'letter', 'map',
    'note', 'paper', 'ribbon', 'spoon', 'tent', 'wheel'
];


async function createOfflineDocustream() {
    const offlineDocustreams = await getOfflineDocustreams();
    const newOfflineDocustreams = offlineDocustreams.concat({
        start_time: new Date().toISOString(),
        length: 0,
        title: `${chance.pickone(RANDOM_ADJECTIVES)} ${chance.pickone(RANDOM_NOUNS)}`,
        recordings: [],
        status: IN_PROGRESS,
        time_uploaded: null,
        provider_id: providerId,
        clinic_id: clinicId,
        is_active: true,
        audio_s3_url: null,
        is_transcribed: false,
        is_gippitied: false,
        patient_id: null,
        appointment_type_id: null,
        inferred_patient_name: null,
        inferred_patient_species: null
    });

    await setOfflineDocustreams(newOfflineDocustreams);
    return newOfflineDocustreams[offlineDocustreams.length];
}

export default function Recorder({ children, givenDocustream }) {
    const [loading, setLoading] = useState(true);
    const [docustream, setDocustream] = useState({});
    const [length, setLength] = useState(0);
    const [title, setTitle] = useState(null);
    const [recording, setRecording] = useState(null);
    const [initiateRecording, setInitiateRecording] = useState(false);

    const intervalId = useRef(null);
    const unsubscribeListener = useRef(null);

    const editTitleRef = useRef(null);

    const [recordingPermission, requestPermission] = Audio.usePermissions(
        Audio.RECORD_AUDIO,
        { ask: true }
    );
    const navigation = useNavigation();

    const queryClient = useQueryClient();

    const startRecording = async () => {
        await requestPermission();

        await Audio.setAudioModeAsync({
            allowsRecordingIOS: true,
            playsInSilentModeIOS: true,
        });

        const { recording: newRecording } = await Audio.Recording.createAsync(
            Audio.RecordingOptionsPresets.HIGH_QUALITY
        );
        setRecording(newRecording);

        let currentLength = docustream.length;
        intervalId.current = setInterval(() => {
            setLength(++currentLength);
        }, 1000);
    };

    const stopRecording = async () => {
        clearInterval(intervalId.current);
        intervalId.current = null;
        const { durationMillis } = await recording.getStatusAsync();

        await recording.stopAndUnloadAsync();
        await Audio.setAudioModeAsync({
            allowsRecordingIOS: false,
        });

        const uri = recording.getURI();
        const recordingData = {
            uri,
            duration: durationMillis,
        };

        setRecording(null);
        await addDocustreamRecording(docustreamId, recordingData);

        // ?? is there a way to not await this so it can update 'in the background'?
        const { docustream: updatedDocustream } = await updateDocustream({
            id: docustreamId,
            length,
        });

        setDocustream(updatedDocustream);
        setInitiateRecording(false);
        await queryClient.invalidateQueries({ queryKey: ['inProgressDocustreams'] });
    };

    useEffect(() => {
        if (initiateRecording) {
            startRecording();
        }

        return () => {
            clearInterval(intervalId);
        };
    }, [initiateRecording]);

    useEffect(() => {
        if (unsubscribeListener.current) {
            unsubscribeListener.current();
        }
        unsubscribeListener.current = navigation.addListener(
            'beforeRemove',
            async (e) => {
                if (recording) {
                    await stopRecording();
                }
            }
        );
    }, [stopRecording]);

    const {
        id: docustreamId,
        dateDisplay,
        timeDisplay,
    } = useMemo(() => {
        return {
            id: docustream.id,
            ...makeDateDisplay(new Date(docustream.start_time)),
            timeDisplay: makeTimeDisplay(new Date(docustream.start_time)),
        };
    }, [docustream]);

    const snapPoints = useMemo(() => ['45%', '60%'], []);
    const recorderRef = useRef(null);

    const handleClosePress = () => recorderRef.current?.close();

    const handleOpenPress = async () => {
        let docustreamToUse = null;

        if (!givenDocustream) {
            const { docustream } = await createDocustream();
            docustreamToUse = docustream;
        } else {
            docustreamToUse = givenDocustream;
        }

        await setRecordDocustreamProps(docustreamToUse);
        setDocustream(docustreamToUse);
        setLength(docustreamToUse.length);
        setTitle(docustreamToUse.title);
        setLoading(false);
        setInitiateRecording(true);
        recorderRef.current?.snapToIndex(0);
    };

    const renderBackdrop = useCallback((props) =>
        <BottomSheetBackdrop opacity={0.75} appearsOnIndex={0} disappearsOnIndex={-1} {...props} />, []);

    return (
        <FontLoader>
            <Pressable onPress={handleOpenPress}>
                {children}
            </Pressable>
            <Portal>
                <BottomSheet
                    index={-1}
                    ref={recorderRef}
                    snapPoints={snapPoints}
                    enablePanDownToClose={true}
                    backdropComponent={renderBackdrop}
                    onClose={async () => {
                        if (recording) stopRecording();
                    }}
                    handleIndicatorStyle={{
                        width: 75,
                        height: 4,
                        backgroundColor: 'rgba(0,0,0,0.17)',
                        borderRadius: 100,
                    }}
                    backgroundStyle={{
                        backgroundColor: 'rgba(247, 255, 250, 1)',
                        borderTopLeftRadius: 28,
                        borderTopRightRadius: 28,
                    }}
                >
                    {loading && <Loading />}
                    {!loading && (
                        <TouchableWithoutFeedback onPress={() => editTitleRef.current.blur()}>
                            <View
                                style={{
                                    flex: 1,
                                }}
                            >
                                <View
                                    style={{
                                        flex: 1,
                                        alignItems: 'center',
                                        justifyContent: 'start',
                                        paddingTop: 16,
                                    }}
                                >
                                    <Pressable
                                        style={{
                                            flexDirection: 'row',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            width: '80%',
                                        }}
                                        onPress={() => editTitleRef.current.focus()}
                                    >
                                        <TextInput
                                            ref={editTitleRef}
                                            style={{
                                                fontSize: 28,
                                                fontFamily: 'Satoshi-Bold',
                                                textAlign: 'center',
                                                paddingBottom: 4,
                                                letterSpacing: -0.3,
                                            }}
                                            value={title}
                                            onChangeText={setTitle}
                                            onBlur={async () => {
                                                if (title !== docustream.title) {
                                                    const { docustream: updatedDocustream } =
                                                        await updateDocustream({
                                                            id: docustreamId,
                                                            title,
                                                        });
                                                    queryClient.invalidateQueries({
                                                        queryKey: ['inProgressDocustreams'],
                                                    });

                                                    setDocustream(updatedDocustream);
                                                }
                                            }}
                                        />
                                    </Pressable>
                                    <Text
                                        type='Medium'
                                        style={{
                                            fontSize: 20,
                                            color: 'rgba(0,0,0,0.6)',
                                        }}
                                    >
                                        {dateDisplay} at {timeDisplay}
                                    </Text>
                                    <Text
                                        type='Black'
                                        style={{
                                            marginBottom: 24,
                                            marginTop: 18,
                                            fontSize: 18,
                                            color: '#13CA93',
                                        }}
                                    >
                                        {getDurationFormatted(length * 1000)}
                                    </Text>
                                    <View
                                        style={{
                                            flexDirection: 'row',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            width: '64%',
                                        }}
                                    >
                                        <Pressable
                                            style={{ padding: 4 }}
                                            onPress={recording ? stopRecording : startRecording}
                                        >
                                            {recording ? (
                                                <Pause weight={'bold'} {...PAUSE_PLAY_ICON_PROPS} />
                                            ) : (
                                                <Play weight={'bold'} {...PAUSE_PLAY_ICON_PROPS} />
                                            )}
                                        </Pressable>
                                        <TouchableOpacity
                                            activeOpacity={0.7}
                                            onPress={async () => {
                                                if (recording) {
                                                    await stopRecording();
                                                }
                                                handleClosePress();
                                            }}
                                        >
                                            <Image
                                                source={require('../assets/stop-button.png')}
                                                style={{ width: 100, height: 100 }}
                                            />
                                        </TouchableOpacity>
                                        <SubmitDocustream
                                            backdropOpacity={0.5}
                                            docustream={docustream}
                                            parentOnPress={async () => {
                                                if (recording) await stopRecording();
                                            }}
                                            afterSubmit={() => {
                                                recorderRef.current?.close();
                                            }}
                                        >
                                            <CloudArrowUp weight='bold' size={28} color={FORREST} style={{ padding: 4 }} />
                                        </SubmitDocustream>
                                    </View>
                                    <Text
                                        type='Medium'
                                        style={{
                                            marginTop: 32,
                                            fontSize: 18,
                                            width: '70%',
                                            textAlign: 'center',
                                        }}
                                    >
                                        Please state the Patient name and species before starting.
                                    </Text>
                                </View>
                            </View>
                        </TouchableWithoutFeedback>
                    )}
                </BottomSheet>

            </Portal>
            <PortalHost name='recorder' />
        </FontLoader>
    );
}
