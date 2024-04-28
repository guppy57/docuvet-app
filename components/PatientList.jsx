import { View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { patientsQuery } from '../utils/tanstack-queries';
import PatientRow from './PatientRow';
import SearchList from './SearchList';
import Loading from './Loading';
import Text from './SexyText';
import FontLoader from './FontLoader';




export default function Patients() {
  const { data: patients, isLoading, refetch } = useQuery(patientsQuery);

  if (isLoading) {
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
              // TODO: open EditPatientModal
            }}
            showDivider={index < patients.length - 1}
          />
        )}
        filter={(patient, searchTerm) => {
          const search = searchTerm.toLowerCase();
          return patient.name.toLowerCase().includes(search);
        }}
        triggerRefetch={refetch}
        loading={isLoading}
      >
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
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
