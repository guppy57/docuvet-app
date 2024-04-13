import {
    View,
    Pressable,
    Alert
} from 'react-native';
import Text from '../../components/SexyText';
import {
    useMemo,
    useState,
    useRef,
    useEffect
} from 'react';
import {
    Play,
    CloudArrowUp,
    TrashSimple
} from 'phosphor-react-native';
import {IN_PROGRESS} from '../../constants/docustream-statuses';
import { SEAFOAM, FORREST } from '../../constants/colors';
import {
    removeDocustreamRecordings,
    setRecordDocustreamProps,
    setSubmitDocustreamProps
} from '../../utils/async-storage';
import {
    deleteDocustream,
    getDocustreams
} from '../../api/docuvet';
import { router } from 'expo-router';
import Helmet from '../../components/Helmet';
import SearchList from '../../components/SearchList';
import DocustreamRow from '../../components/docustreams/DocustreamRow';
import Button from '../../components/Button';
import ImageButton from '../../components/ImageButton';
import DocustreamSkeleton from '../../components/docustreams/DocustreamSkeleton';
import {
    useQuery,
    useQueryClient,
    useMutation
} from '@tanstack/react-query';
import * as FileSystem from 'expo-file-system';
import FontLoader from '../../components/FontLoader';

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
                                <Pressable
                                    style={{
                                        borderBottomWidth: 1,
                                        borderBottomColor: '#DBDBDB'
                                    }}
                                    key={docustream.id}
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
                                        <View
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
                                                <ImageButton
                                                    icon={<Play size={24} color='white' weight="bold" />}
                                                    text='Resume'
                                                    textColor='white'
                                                    textStyle={{
                                                        marginLeft: 8,
                                                        fontSize: 16,
                                                    }}
                                                    color="seafoam"
                                                    onPress={async () => {
                                                        await setRecordDocustreamProps(docustream);
                                                        router.push('/recordDocustream');
                                                    }}
                                                />
                                            </View>
                                            <View style={{ flex: 1, marginHorizontal: 3 }}>
                                                <ImageButton
                                                    icon={<CloudArrowUp size={24} color='white' weight="bold" />}
                                                    text='Submit'
                                                    textColor='white'
                                                    textStyle={{
                                                        marginLeft: 8,
                                                        fontSize: 16,
                                                    }}
                                                    color={'forrest'}
                                                    onPress={async () => {
                                                        await setSubmitDocustreamProps(docustream);
                                                        router.push('/submitDocustream');
                                                    }}
                                                />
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
                                                    color='grey'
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
                                        </View>
                                    )}
                                </Pressable>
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
