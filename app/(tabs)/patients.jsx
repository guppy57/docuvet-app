import {
    useState,
    useEffect
} from 'react';
import {
    View,
    Pressable,
    Text
} from 'react-native';
import { Plus } from 'phosphor-react-native';
import {
    setPatientDetail,
    removePatientDetail
} from '../../utils/async-storage';
import { router } from 'expo-router';
import { getPatients } from '../../api/docuvet';
import { sortBy } from 'lodash';
import PatientRow from '../../components/PatientRow';
import Helmet from '../../components/Helmet';
import SearchList from '../../components/SearchList';


export default function Patients() {
    const [patients, setPatients] = useState([]);
    const [refetch, setRefetch] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        getPatients().then(({ patients }) => setPatients(
            sortBy(patients, ['name'])
        )).then(() => setLoading(false));
    }, [refetch]);

    return (
        <View style={{
            paddingTop: 48,
            padding: 16,
            height: '100%',
            backgroundColor: 'white'
        }}>
            <Helmet title="Patients">
                <View style={{
                    flexDirection: 'row',
                    justifyContent: 'flex-end'
                }}>
                    <Pressable
                        style={{
                            padding: 8
                        }}
                        onPress={async () => {
                            await removePatientDetail();
                            router.push('/editPatient');
                        }}
                    >
                        <Plus size={24} />
                    </Pressable>
                </View>
            </Helmet>
            <SearchList
                data={patients}
                renderDatum={patient => <PatientRow
                    key={patient.id}
                    patient={patient}
                    onPress={async () => {
                        await setPatientDetail(patient);
                        router.push('/editPatient')
                    }}
                />}
                filter={(patient, searchTerm) => {
                    const search = searchTerm.toLowerCase();
                    return patient.name.toLowerCase().includes(search);
                }}
                triggerRefetch={() => {
                    setPatients([]);
                    setRefetch(refetch + 1)
                }}
                loading={loading}
            >
                <View style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingVertical: 8,
                }}>
                    <Text>Name</Text>
                    <Text>Owner</Text>
                </View>
            </SearchList>
        </View>
    );
}