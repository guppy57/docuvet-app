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
import { getDocustreams } from '../../api/docuvet';
import Helmet from '../../components/Helmet';
import SearchList from '../../components/SearchList';
import DocustreamRow from '../../components/docustreams/DocustreamRow';
import DocustreamSkeleton from '../../components/docustreams/DocustreamSkeleton';
import {
    useQuery,
    useQueryClient
} from '@tanstack/react-query';
import FontLoader from '../../components/FontLoader';
import DocustreamInboxButtons from '../../components/docustreams/DocustreamInboxButtons';
import NoNetwork from '../../components/NoNetwork';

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
                {/* {isLoading ? (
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
                )} */}
                <View style={{ flex: 1, paddingBottom: 100, justifyContent: 'center', alignItems: 'center'}}>
                    <NoNetwork message="You’ll be able to load your pipeline once you're connected to a network." />
                </View>
            </View>
        </FontLoader>
    );
}
