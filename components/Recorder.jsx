import {
    View,
    Pressable,
    TextInput,
    TouchableWithoutFeedback,
    TouchableOpacity,
    Image,
    Dimensions,
} from 'react-native';
import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { useNavigation } from 'expo-router';
import {
    addDocustreamRecording,
    setRecordDocustreamProps,
    getDocustreams,
    setDocustreams
} from '../utils/async-storage';
import { updateDocustream, createDocustream } from '../api/docuvet';
import { useQueryClient } from '@tanstack/react-query';
import { makeDateDisplay, makeTimeDisplay } from '../utils/dates';
import { Pause, CloudArrowUp, Play } from 'phosphor-react-native';
import { FORREST } from '../constants/colors';
import { Audio } from 'expo-av';
import { getDurationFormatted } from '../utils/av';
import { Portal, PortalHost } from '@gorhom/portal';
import {
    fetch as fetchNetInfo,
    useNetInfo
} from '@react-native-community/netinfo';
import Loading from './Loading';
import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import SubmitDocustream from './docustreams/SubmitDocustream';
import Text from './SexyText';
import FontLoader from './FontLoader';
import Chance from 'chance';

const chance = new Chance();

const PAUSE_PLAY_ICON_PROPS = {
    size: 28,
    color: FORREST,
};

const GPT_ADJECTIVES = [
    'adorable', 'bubbly', 'charming', 'delightful', 'enchanting', 'fluffy', 'giggly', 'happy',
    'irresistible', 'joyful', 'kooky', 'lively', 'magical', 'nice', 'optimistic', 'playful',
    'quirky', 'rosy', 'sparkly', 'twinkly', 'upbeat', 'vibrant', 'whimsical', 'zesty',
    'amusing', 'beaming', 'cuddly', 'dreamy', 'effervescent', 'frolicsome', 'glittery', 'humorous',
    'inviting', 'jubilant', 'kind', 'lovable', 'merry', 'nifty', 'outgoing', 'precious',
    'radiant', 'sunny', 'tender', 'unique', 'velvety', 'witty', 'xoxo', 'yummy', 'zippy',
    'airy', 'breezy', 'cheery', 'dainty', 'energetic', 'fanciful', 'gentle', 'heartwarming',
    'imaginative', 'jolly', 'knickknack', 'light-hearted', 'mystical', 'nuzzly', 'ornate', 'peppy',
    'quaint', 'refreshing', 'snuggly', 'ticklish', 'uplifting', 'vivid', 'warm', 'youthful',
    'zappy', 'angelic', 'blissful', 'cute', 'dazzling', 'elegant', 'fizzy', 'golden',
    'hilarious', 'incredible', 'jovial', 'keen', 'lush', 'mirthful', 'opulent', 'plush',
    'restful', 'sugary', 'thrilling', 'ultra', 'exuberant', 'fancy', 'glowing', 'hip',
    'idyllic', 'jaunty', 'kitschy', 'luxurious'
];

const GPT_NOUNS = [
    'apple', 'book', 'cloud', 'desk', 'flower', 'garden', 'hat',
    'ice', 'jacket', 'kite', 'leaf', 'moon', 'nest', 'ocean', 'pencil', 'quilt',
    'river', 'sun', 'tree', 'umbrella', 'vase', 'window', 'xylophone', 'yarn',
    'bag', 'egg', 'grass', 'hill', 'island', 'juice',
    'lamp', 'mountain', 'notebook', 'pillow', 'queen', 'rainbow',
    'star', 'violin', 'water', 'potato', 'yogurt', 'zoo', 'beach',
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
    const randomTitle = `${chance.pickone(GPT_ADJECTIVES)} ${chance.pickone(GPT_NOUNS)}`;
    const nowISO = new Date().toISOString();

    const offlineDocustream = {
        title: randomTitle,
        start_time: nowISO,
        length: 0,
        hasOfflineEdits: true,
        createdOffline: true,
    };

    const storedDocustreams = await getDocustreams();
    await setDocustreams([...storedDocustreams, offlineDocustream]);

    return offlineDocustream;
}

export default function Recorder({ children, givenDocustream }) {
    const [loading, setLoading] = useState(true);
    const [docustream, setDocustream] = useState({});
    const [length, setLength] = useState(0);
    const [title, setTitle] = useState(null);
    const [recording, setRecording] = useState(null);
    const [initiateRecording, setInitiateRecording] = useState(false);
    const windowHeight = Dimensions.get('window').height;

    const intervalId = useRef(null);
    const unsubscribeListener = useRef(null);

    const editTitleRef = useRef(null);

    const [recordingPermission, requestPermission] = Audio.usePermissions(
        Audio.RECORD_AUDIO,
        { ask: true }
    );
    const navigation = useNavigation();
    const { isConnected } = useNetInfo();
    const queryClient = useQueryClient();

    const startRecording = async () => {
        await requestPermission();

        console.log(recordingPermission);

        await Audio.setAudioModeAsync({
            allowsRecordingIOS: true,
            playsInSilentModeIOS: true,
        });

        try {
            const { recording: newRecording } = await Audio.Recording.createAsync(
                Audio.RecordingOptionsPresets.HIGH_QUALITY
            );
        } catch (error) {
            console.log(error);
        }

        console.log(recording);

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
        let updatedDocustream;

        if (isConnected) {
            const { docustream: updatedDocustreamApi } = await updateDocustream({
                id: docustreamId,
                length,
            });
            updatedDocustream = updatedDocustreamApi;
        } else {
            const storedDocustreams = await getDocustreams();
            const updatedDocustreamIndex = storedDocustreams.findIndex(
                ({ id }) => id === docustreamId
            );
            updatedDocustream = {
                ...storedDocustreams[updatedDocustreamIndex],
                length,
            };
            storedDocustreams[updatedDocustreamIndex] = updatedDocustream;
            await setDocustreams(storedDocustreams);
        }

        setDocustream(updatedDocustream);
        setInitiateRecording(false);

        queryClient.invalidateQueries({ queryKey: ['inProgressDocustreamsQuery'] });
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

        const { isConnected } = await fetchNetInfo();

        if (!givenDocustream) {
            if (isConnected) {
                const { docustream } = await createDocustream();
                docustreamToUse = docustream;
            } else {
                docustreamToUse = await createOfflineDocustream();
            }
        } else {
            docustreamToUse = givenDocustream;
        }

        await setRecordDocustreamProps(docustreamToUse);
        setDocustream(docustreamToUse);
        setLength(docustreamToUse.length);
        setTitle(docustreamToUse.title);
        setLoading(false);
        setInitiateRecording(true);
        recorderRef.current?.snapToIndex(windowHeight < 900 ? 1 : 0);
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
