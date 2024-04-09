import {
    View,
    Text,
    Pressable,
    Alert
} from 'react-native';
import {
    useMemo,
    useState
} from 'react';
import {
    Play,
    CloudArrowUp,
    TrashSimple
} from 'phosphor-react-native';
import { useInProgressDocustreams } from '../../hooks/use-docustreams';
import { useRefresh } from '../../hooks/use-refresh';
import { IN_PROGRESS } from '../../constants/docustream-statuses';
import { SEAFOAM, FORREST } from '../../constants/colors';
import {
    removeDocustreamRecordings,
    setRecordDocustreamProps,
    setSubmitDocustreamProps
} from '../../utils/async-storage';
import { deleteDocustream } from '../../api/docuvet';
import { router } from 'expo-router'
import Loading from '../../components/Loading';
import Helmet from '../../components/Helmet';
import SearchList from '../../components/SearchList';
import DocustreamRow from '../../components/docustreams/DocustreamRow';
import Button from '../../components/Button';
import * as FileSystem from 'expo-file-system';
import DocustreamSkeleton from '../../components/docustreams/DocustreamSkeleton';

function SkeletonList() {
  return (
    <View>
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
    const [loading, setLoading] = useState(true);
    const [selectedDocustreamId, setSelectedDocustreamId] = useState(null);
    const {
        docustreams,
        refreshDocustreams
    } = useInProgressDocustreams(setLoading);

    useRefresh(refreshDocustreams);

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
            {loading ? <SkeletonList /> : <SearchList
                data={inProgressDocustreams}
                renderDatum={docustream => {
                    return (
                        <Pressable
                            key={docustream.id}
                            onPress={() => {
                                const newSelectedDocustreamId = docustream.id === selectedDocustreamId ? null : docustream.id;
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
                            {docustream.id === selectedDocustreamId && <View style={{
                                flexDirection: 'row',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                paddingVertical: 8,
                            }}>
                                <Button
                                    icon={<Play
                                        size={24}
                                        color='white'
                                    />}
                                    text='Resume'
                                    textColor='white'
                                    textStyle={{
                                        marginLeft: 8,
                                        fontSize: 16
                                    }}
                                    color={SEAFOAM}
                                    onPress={async () => {
                                        await setRecordDocustreamProps(docustream);

                                        router.push('/recordDocustream');
                                    }}
                                />
                                <Button
                                    icon={<CloudArrowUp
                                        size={24}
                                        color='white'
                                    />}
                                    text='Submit'
                                    textColor='white'
                                    textStyle={{
                                        marginLeft: 8,
                                        fontSize: 16
                                    }}
                                    color={FORREST}
                                    onPress={async () => {
                                        await setSubmitDocustreamProps(docustream);
                                        router.push('/submitDocustream');
                                    }}
                                />
                                <Button
                                    icon={<TrashSimple
                                        size={24}
                                        color='white'
                                    />}
                                    text='Discard'
                                    textColor='white'
                                    textStyle={{
                                        marginLeft: 8,
                                        fontSize: 16
                                    }}
                                    color='#5B5A5B'
                                    onPress={async () => {
                                        Alert.alert('Discard DocuStream', `Are you sure you want to discard ${docustream.title}? You will not be able to recover any recordings.`, [
                                            {
                                                text: 'Nevermind',
                                                style: 'cancel',
                                            },
                                            {
                                                text: 'Yes, delete',
                                                onPress: async () => {
                                                    const removedRecordingData = await removeDocustreamRecordings(docustream.id);
                                                    for (const { uri } of removedRecordingData) {
                                                        await FileSystem.deleteAsync(uri);
                                                    }
                                                    await deleteDocustream(docustream.id);
                                                    refreshDocustreams();
                                                }
                                            },
                                        ]);
                                    }}
                                />
                            </View>}
                        </Pressable>
                    );
                }}
                // triggerRefetch={refreshDocustreams}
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
