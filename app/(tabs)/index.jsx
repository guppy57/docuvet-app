import {
    View,
    TouchableOpacity,
} from 'react-native';
import Text from '../../components/SexyText';
import {
    useMemo,
    useState,
} from 'react';
import { IN_PROGRESS } from '../../constants/docustream-statuses';
import {
    getDocustreams,
    createOfflineDocustreams
} from '../../api/docuvet';
import {
    useQuery,
    useQueryClient
} from '@tanstack/react-query';
import {
    getDocustreams as getStoredDocustreams,
    setDocustreams as setStoredDocustreams,
    getOfflineDocustreams,
    setOfflineDocustreams
} from '../../utils/async-storage';
import FontLoader from '../../components/FontLoader';
import DocustreamInboxButtons from '../../components/docustreams/DocustreamInboxButtons';
import Helmet from '../../components/Helmet';
import SearchList from '../../components/SearchList';
import DocustreamRow from '../../components/docustreams/DocustreamRow';
import DocustreamSkeleton from '../../components/docustreams/DocustreamSkeleton';
import { fetch as fetchNetInfo } from '@react-native-community/netinfo';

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

async function inProgressDocustreamsQuery() {
    const { isConnected } = await fetchNetInfo();

    if (isConnected) {
        const { docustreams } = await getDocustreams(null, null, [IN_PROGRESS])

        const offlineDocustreams = await getOfflineDocustreams();
        if (offlineDocustreams?.length) {
            const { docustreams: newDocustreams } = await createOfflineDocustreams(offlineDocustreams);
            await setOfflineDocustreams([]);
            docustreams.push(...newDocustreams);
        }

        await setStoredDocustreams(docustreams);

        return docustreams
    }

    const storedDocustreams = await getStoredDocustreams();
    const offlineDocustreams = await getOfflineDocustreams();

    return [...storedDocustreams, ...offlineDocustreams];
}

export default function YourDocustreams() {
    const [selectedDocustreamId, setSelectedDocustreamId] = useState(null);

    const queryClient = useQueryClient();

    const { data: docustreams, isLoading, refetch } = useQuery({
        queryKey: ['inProgressDocustreamsQuery'],
        queryFn: inProgressDocustreamsQuery,
    });

    const sortedDocustreams = useMemo(
        () => {
            if (!docustreams) return [];
            return docustreams.sort((a, b) => new Date(b.start_time) - new Date(a.start_time));
        },
        [docustreams]
    );

    const refresh = () => queryClient.invalidateQueries({ queryKey: ['inProgressDocustreams'] });

    const ResumeSubmitDiscardButtons = useMemo(() => <DocustreamInboxButtons
        docustream={sortedDocustreams.find(docustream => docustream.id === selectedDocustreamId)}
    />, [sortedDocustreams, selectedDocustreamId]);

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
                        refresh={refetch}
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
                                    </TouchableOpacity>
                                    {docustream.id === selectedDocustreamId && ResumeSubmitDiscardButtons}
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
