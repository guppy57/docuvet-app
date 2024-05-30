import {
    View,
    TouchableOpacity,
} from 'react-native';
import Text from '../../components/SexyText';
import {
    useEffect,
    useMemo,
    useState,
} from 'react';
import { IN_PROGRESS } from '../../constants/docustream-statuses';
import {
    getDocustreams,
    upsertOfflineDocustreams,
    deleteDocustream
} from '../../api/docuvet';
import {
    useQuery,
    useQueryClient
} from '@tanstack/react-query';
import {
    getDocustreams as getStoredDocustreams,
    setDocustreams as setStoredDocustreams,
    removeDocustreamRecordings,
} from '../../utils/async-storage';
import FontLoader from '../../components/FontLoader';
import DocustreamInboxButtons from '../../components/docustreams/DocustreamInboxButtons';
import Helmet from '../../components/Helmet';
import SearchList from '../../components/SearchList';
import DocustreamRow from '../../components/docustreams/DocustreamRow';
import DocustreamSkeleton from '../../components/docustreams/DocustreamSkeleton';
import {
    fetch as fetchNetInfo,
    useNetInfo
} from '@react-native-community/netinfo';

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

async function deleteDocustreamAndClearAudio(docustreamId) {
    await deleteDocustream(docustreamId);
    await removeDocustreamRecordings(docustreamId);
}

async function inProgressDocustreamsQuery() {
    const { isConnected } = await fetchNetInfo();
    const storedDocustreams = await getStoredDocustreams();

    if (isConnected) {
        const offlineDocustreams = storedDocustreams.filter(({ hasOfflineEdits }) => hasOfflineEdits);
        const idsToDelete = [];
        if (offlineDocustreams?.length) {
            const toUpsert = offlineDocustreams.reduce((acc, docustream) => {
                if (docustream.deleted) {
                    idsToDelete.push(docustream.id);
                    return acc;
                }

                acc.push(docustream);

                return acc;
            }, []);

            if (toUpsert.length) await upsertOfflineDocustreams(toUpsert);
        }
        await Promise.all(idsToDelete.map((id) => deleteDocustreamAndClearAudio(id)));

        // implicitly clears hasOfflineEdits
        const { docustreams } = await getDocustreams(null, null, [IN_PROGRESS]);

        docustreams.sort((a, b) => {
            const dateA = new Date(a.start_time);
            const dateB = new Date(b.start_time);
            return dateB - dateA;
        });

        await setStoredDocustreams(docustreams);

        return docustreams;
    }

    return storedDocustreams;
}

export default function YourDocustreams() {
    const [selectedDocustream, setSelectedDocustream] = useState({});

    const { isConnected } = useNetInfo();
    const queryClient = useQueryClient();

    const { data: docustreams, isPending, refetch } = useQuery({
        queryKey: ['inProgressDocustreamsQuery'],
        queryFn: inProgressDocustreamsQuery,
    });

    useEffect(() => {
        if (isConnected) {
            queryClient.invalidateQueries({ queryKey: ['inProgressDocustreamsQuery'] });
        }
    }, [isConnected]);


    const sortedDocustreams = useMemo(
        () => {
            if (!docustreams) return [];
            return docustreams
                .sort((a, b) => new Date(b.start_time) - new Date(a.start_time))
                .filter(({ deleted }) => !deleted);
        },
        [docustreams]
    );

    const ResumeSubmitDiscardButtons = useMemo(() => <DocustreamInboxButtons
        docustream={sortedDocustreams.find(docustream => docustream.id === selectedDocustream.id)}
    />, [sortedDocustreams, selectedDocustream]);

    return (
        <FontLoader>
            <View
                style={{
                    flex: 1,       
                    flexDirection: 'column',
                }}
            >   
                <Helmet title='In Progress' />
                {isPending ? (
                    <SkeletonList />
                ) : (
                    <SearchList
                        style={{
                            height: '100%',
                        }}
                        refresh={refetch}
                        data={sortedDocustreams}
                        emptyMessage="You currently have no In Progress Docustreams. Click the record button to get started and take back your time!"
                        renderDatum={(docustream, index) => {
                            return (
                                <View key={docustream.id || -1 * index} style={{
                                    borderBottomWidth: 1,
                                    borderBottomColor: '#DBDBDB',
                                }}>
                                    <TouchableOpacity
                                        activeOpacity={0.7}
                                        onPress={() => {
                                            const newSelectedDocustream =
                                                docustream.id === selectedDocustream.id
                                                    ? {}
                                                    : docustream;
                                            setSelectedDocustream(newSelectedDocustream);
                                        }}
                                    >
                                        <DocustreamRow
                                            id={docustream.id}
                                            title={docustream.title}
                                            startTime={docustream.start_time}
                                            timeUploaded={docustream.time_uploaded}
                                            length={docustream.length}
                                            status={docustream.status}
                                            hasOfflineEdits={docustream.hasOfflineEdits}
                                        />
                                    </TouchableOpacity>
                                    {docustream.id === selectedDocustream.id && ResumeSubmitDiscardButtons}
                                </View>
                            );
                        }}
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
