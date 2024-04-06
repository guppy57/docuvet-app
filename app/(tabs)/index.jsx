import {
    View,
    Text,
    Pressable
} from 'react-native';
import {
    useMemo,
    useState
} from 'react';
import { useInProgressDocustreams } from '../../hooks/use-docustreams';
import {IN_PROGRESS} from '../../constants/docustream-statuses';
import Loading from '../../components/Loading';
import Helmet from '../../components/Helmet';
import SearchList from '../../components/SearchList';
import DocustreamRow from '../../components/docustreams/DocustreamRow';

export default function YourDocustreams() {
    const [loading, setLoading] = useState(true);
    const [selectedDocustreamId, setSelectedDocustreamId] = useState(null);
    const {
        docustreams,
        refreshDocustreams
    } = useInProgressDocustreams(setLoading);

    const inProgressDocustreams = useMemo(
        () => docustreams.filter(docustream => docustream.status === IN_PROGRESS),
        [docustreams]
    );

    return (
        <View style={{
            flex: 1,
            paddingTop: 64,
            paddingHorizontal: 16,
            flexDirection: 'column'
        }}>
            <Helmet title='Your DocuStreams' />
            {loading ? <Loading /> : <SearchList
                data={inProgressDocustreams}
                renderDatum={docustream => {
                    return (
                        <DocustreamRow
                            key={docustream.id}
                            title={docustream.title}
                            startTime={docustream.start_time}
                            timeUploaded={docustream.time_uploaded}
                            length={docustream.length}
                            status={docustream.status}
                        />
                    );
                }}
                filter={(docustream, searchTerm) => {
                    const search = searchTerm.toLowerCase();
                    return docustream.title.toLowerCase().includes(search);
                }}
                triggerRefetch={refreshDocustreams}
                loading={loading}
            >
                <View style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingVertical: 8,
                }}>
                    <Text>Title</Text>
                    <Text>Length</Text>
                </View>
            </SearchList>}
        </View>
    );
}
