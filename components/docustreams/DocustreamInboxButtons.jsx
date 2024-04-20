import {
    Text,
    View,
    Alert,
} from 'react-native';
import { SEAFOAM, FORREST, CHERRY } from '../../constants/colors';
import {
    removeDocustreamRecordings,
} from '../../utils/async-storage';
import { deleteDocustream } from '../../api/docuvet';
import {
    Play,
    CloudArrowUp,
    TrashSimple
} from 'phosphor-react-native';
import ImageButton from '../../components/ImageButton';
import {
    useQueryClient,
    useMutation
} from '@tanstack/react-query';
import {
    getDocustreams,
    setDocustreams
} from '../../utils/async-storage';
import { fetch as fetchNetInfo } from '@react-native-community/netinfo';
import Animated, { FadeIn } from 'react-native-reanimated';
import Recorder from '../../components/Recorder';
import SubmitDocustream from '../../components/docustreams/SubmitDocustream';
import InsetShadow from 'react-native-inset-shadow';
import * as FileSystem from 'expo-file-system';

export default function DocustreamInboxButtons({ docustream }) {
    const queryClient = useQueryClient();
    const deleteDocustreamMutation = useMutation({
        mutationFn: async (docustreamId) => {
            const { isConnected } = await fetchNetInfo();

            if (isConnected) {
                await deleteDocustream(docustreamId)
            } else {
                const storedDocustreams = await getDocustreams();
                const indexToDelete = storedDocustreams.findIndex(
                    ({ id }) => id === docustreamId
                );

                if (storedDocustreams[indexToDelete].createdOffline) {
                    storedDocustreams.splice(indexToDelete, 1);
                    await setDocustreams(storedDocustreams);
                    return;
                }

                storedDocustreams[indexToDelete].hasOfflineEdits = true;
                storedDocustreams[indexToDelete].deleted = true;

                await setDocustreams(storedDocustreams);
            }
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ['inProgressDocustreamsQuery'] });
        },
    });

    return <Animated.View
        entering={FadeIn}
        style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingTop: 8,
            paddingBottom: 16,
            paddingHorizontal: 16,
        }}
    >
        <View style={{ flex: 1, marginRight: 3 }}>
            <Recorder givenDocustream={docustream}>
                <View style={{
                    backgroundColor: SEAFOAM,
                    shadowColor: '#000',
                    shadowOffset: {
                        width: 0,
                        height: 3,
                    },
                    shadowOpacity: 0.29,
                    shadowRadius: 4.65,
                    elevation: 7,
                    borderRadius: 8,
                }}>
                    <InsetShadow shadowRadius={5} shadowColor={'rgba(0,0,0,0.5)'} containerStyle={{
                        flex: 1,
                        borderRadius: 8,
                    }}>
                        <View
                            style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContent: 'center',
                                paddingVertical: 15,
                                paddingHorizontal: 16
                            }}
                        >
                            <Play size={24} color='white' weight="bold" />
                            <Text
                                type='Bold'
                                style={{
                                    color: 'white',
                                    letterSpacing: -0.02,
                                    marginLeft: 8,
                                    fontSize: 16,
                                }}
                            >
                                Resume
                            </Text>
                        </View>
                    </InsetShadow>
                </View>
            </Recorder>
        </View>
        <View style={{ flex: 1, marginHorizontal: 3 }}>
            <SubmitDocustream backdropOpacity={0.75} docustream={docustream} parentOnPress={() => { }}>
                <View style={{
                    backgroundColor: FORREST,
                    borderRadius: 8,
                    shadowColor: '#000',
                    shadowOffset: {
                        width: 0,
                        height: 3,
                    },
                    shadowOpacity: 0.29,
                    shadowRadius: 4.65,
                    elevation: 7,
                }}>
                    <InsetShadow shadowRadius={5} shadowColor={'rgba(255,255,255,0.6)'} containerStyle={{
                        flex: 1,
                        borderRadius: 8,
                    }}>
                        <View
                            style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContent: 'center',
                                paddingVertical: 15,
                                paddingHorizontal: 16,
                            }}
                        >
                            <CloudArrowUp size={24} color='white' weight="bold" />
                            <Text
                                type='Bold'
                                style={{
                                    color: 'white',
                                    letterSpacing: -0.02,
                                    marginLeft: 8,
                                    fontSize: 16,
                                }}
                            >
                                Submit
                            </Text>
                        </View>
                    </InsetShadow>
                </View>
            </SubmitDocustream>
        </View>
        <View style={{ flex: 1, marginLeft: 3 }}>
            <ImageButton
                icon={<TrashSimple size={24} color='white' weight="bold" />}
                text='Discard'
                textColor='white'
                textStyle={{
                    marginLeft: 8,
                    fontSize: 16,
                }}
                color={CHERRY}
                onPress={async () => {
                    Alert.alert(
                        'Discard DocuStream',
                        `Are you sure you want to discard ${docustream.title}? You will not be able to recover any recordings.`,
                        [
                            {
                                text: 'Nevermind',
                                style: 'cancel',
                            },
                            {
                                text: 'Yes, delete',
                                onPress: async () => {
                                    const removedRecordingData =
                                        await removeDocustreamRecordings(
                                            docustream.id
                                        );
                                    for (const {
                                        uri,
                                    } of removedRecordingData) {
                                        await FileSystem.deleteAsync(uri);
                                    }
                                    await deleteDocustreamMutation.mutateAsync(
                                        docustream.id
                                    );
                                },
                            },
                        ]
                    );
                }}
            />
        </View>
    </Animated.View>;
}
