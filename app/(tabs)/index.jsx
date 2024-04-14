import {
    View,
    Pressable,
    Alert,
    TouchableOpacity,
} from 'react-native';
import Text from '../../components/SexyText';
import {
    useMemo,
    useState,
} from 'react';
import {
    Play,
    CloudArrowUp,
    TrashSimple
} from 'phosphor-react-native';
import { IN_PROGRESS } from '../../constants/docustream-statuses';
import { SEAFOAM, FORREST, CHERRY } from '../../constants/colors';
import {
    removeDocustreamRecordings,
} from '../../utils/async-storage';
import {
    deleteDocustream,
    getDocustreams
} from '../../api/docuvet';
import Helmet from '../../components/Helmet';
import SearchList from '../../components/SearchList';
import DocustreamRow from '../../components/docustreams/DocustreamRow';
import ImageButton from '../../components/ImageButton';
import DocustreamSkeleton from '../../components/docustreams/DocustreamSkeleton';
import {
    useQuery,
    useQueryClient,
    useMutation
} from '@tanstack/react-query';
import * as FileSystem from 'expo-file-system';
import FontLoader from '../../components/FontLoader';
import Animated, { FadeIn } from 'react-native-reanimated';
import Recorder from '../../components/Recorder';
import SubmitDocustream from '../../components/docustreams/SubmitDocustream';
import InsetShadow from 'react-native-inset-shadow';

function SkeletonList() {
    return (
        <View style={{ paddingHorizontal: 16 }}>
            <DocustreamSkeleton />
            <DocustreamSkeleton />
            <DocustreamSkeleton />
            <DocustreamSkeleton />
            <DocustreamSkeleton />
            <DocustreamSkeleton />
            <DocustreamSkeleton />
            <DocustreamSkeleton />
        </View>
    );
}

export default function YourDocustreams() {
    const [selectedDocustreamId, setSelectedDocustreamId] = useState(null);

    const queryClient = useQueryClient();

    const deleteDocustreamMutation = useMutation({
        mutationFn: (docustreamId) => deleteDocustream(docustreamId),
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ['inProgressDocustreams'] });
        },
    });

    const { data, isLoading } = useQuery({
        queryKey: ['inProgressDocustreams'],
        queryFn: async () => await getDocustreams(null, null, [IN_PROGRESS]),
    });

    const sortedDocustreams = useMemo(
        () => {
            if (!data) return [];
            return data.docustreams.sort((a, b) => new Date(b.start_time) - new Date(a.start_time));
        },
        [data]
    );

    const refresh = () => queryClient.invalidateQueries({ queryKey: ['inProgressDocustreams'] });

    return (
        <FontLoader>
            <View
                style={{
                    flex: 1,
                    paddingTop: 64,
                    flexDirection: 'column',
                }}
            >
                <View style={{ paddingHorizontal: 16 }}>
                    <Helmet title='Your DocuStreams' />
                </View>
                {isLoading ? (
                    <SkeletonList />
                ) : (
                    <SearchList
                        style={{
                            height: '100%',
                        }}
                        refresh={refresh}
                        data={sortedDocustreams}
                        renderDatum={(docustream) => {
                            return (
                                <View key={docustream.id} style={{
                                    borderBottomWidth: 1,
                                    borderBottomColor: '#DBDBDB',
                                }}>
                                    <TouchableOpacity
                                        activeOpacity={0.7}
                                        onPress={() => {
                                            const newSelectedDocustreamId =
                                          docustream.id === selectedDocustreamId
                                              ? null
                                              : docustream.id;
                                            setSelectedDocustreamId(newSelectedDocustreamId);
                                        }}
                                    >
                                        <DocustreamRow
                                            id={docustream.id}
                                            title={docustream.title}
                                            startTime={docustream.start_time}
                                            timeUploaded={docustream.time_uploaded}
                                            length={docustream.length}
                                            status={docustream.status}
                                        />
                                        {docustream.id === selectedDocustreamId && (
                                            <Animated.View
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
                                                            shadowColor: '#000',
                                                            shadowOffset: {
                                                                width: 0,
                                                                height: 3,
                                                            },
                                                            shadowOpacity: 0.29,
                                                            shadowRadius: 4.65,
                                                            elevation: 7,
                                                        }}>
                                                            <InsetShadow shadowRadius={5} shadowColor={'rgba(0,0,0,0.5)'} containerStyle={{
                                                                flex: 1,
                                                                borderRadius: 8,
                                                            }}>
                                                                <View
                                                                    style={{
                                                                        backgroundColor: SEAFOAM,
                                                                        flexDirection: 'row',
                                                                        alignItems: 'center',
                                                                        justifyContent: 'center',
                                                                        paddingVertical: 15,
                                                                        paddingHorizontal: 16,
                                                                        borderRadius: 8,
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
                                                    <SubmitDocustream backdropOpacity={0.75} docustream={docustream} parentOnPress={() => {}}>
                                                        <View style={{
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
                                                                        backgroundColor: FORREST,
                                                                        flexDirection: 'row',
                                                                        alignItems: 'center',
                                                                        justifyContent: 'center',
                                                                        paddingVertical: 15,
                                                                        paddingHorizontal: 16,
                                                                        borderRadius: 8,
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
                                                        color={'red'}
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
                                            </Animated.View>
                                        )}
                                    </TouchableOpacity>
                                </View>
                            );
                        }}
                        loading={isLoading}
                    >
                        <View
                            style={{
                                flexDirection: 'row',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                paddingVertical: 8,
                                paddingHorizontal: 16,
                            }}
                        >
                            <Text>Title</Text>
                            <Text>Length</Text>
                        </View>
                    </SearchList>
                )}
            </View>
        </FontLoader>
    );
}
