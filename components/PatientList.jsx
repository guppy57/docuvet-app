import {
    useState,
    useEffect
} from 'react';
import {
    View,

} from 'react-native';
import Text from './SexyText';
import FontLoader from './FontLoader';
import {
    setPatientDetail,
} from '../utils/async-storage';
import { router } from 'expo-router';
import { getPatients } from '../api/docuvet';
import { sortBy } from 'lodash';
import PatientRow from './PatientRow';
import SearchList from './SearchList';
import Loading from './Loading';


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

    if (loading) {
        return <Loading />;
    }

    return (
      <FontLoader>
        <SearchList
          data={patients}
          renderDatum={(patient, index) => (
            <PatientRow
              key={patient.id}
              patient={patient}
              onPress={async () => {
                await setPatientDetail(patient);
                router.push("/editPatient");
              }}
              showDivider={index < patients.length - 1}
            />
          )}
          filter={(patient, searchTerm) => {
            const search = searchTerm.toLowerCase();
            return patient.name.toLowerCase().includes(search);
          }}
          triggerRefetch={() => {
            setPatients([]);
            setRefetch(refetch + 1);
          }}
          loading={loading}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              paddingVertical: 8,
            }}
          >
            <Text>Name</Text>
            <Text>Owner</Text>
          </View>
        </SearchList>
      </FontLoader>
    );
}
