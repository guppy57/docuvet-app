import {
    useState,
    useEffect
} from 'react';
import {
    setPatientDetail,
    removePatientDetail
} from '../../utils/async-storage';
import { router } from 'expo-router';
import SearchList from '../../components/SearchList';
import { getPatients } from '../../api/docuvet';
import PatientRow from '../../components/PatientRow';
import { sortBy } from 'lodash';

export default function Patients() {
    const [patients, setPatients] = useState([]);
    const [refetch, setRefetch] = useState(0);

    useEffect(() => {
        getPatients().then(({patients}) => setPatients(
            sortBy(patients, ['name'])
        ));
    }, [refetch]);

    return (
        <SearchList
            data={patients}
            renderDatum={patient => <PatientRow
                key={patient.id}
                patient={patient}
                onPress={() => {
                    setPatientDetail(patient);
                    router.push('/editPatient')
                }}
            />
            }
            addNew={() => {
                removePatientDetail();
                router.push('/editPatient')
            }}
            triggerRefetch={() => {
                setPatients([]);
                setRefetch(refetch + 1)
            }}
            style={{
                paddingTop: 48,
                padding: 16,
                height: '100%'
            }}
        />
    );
}