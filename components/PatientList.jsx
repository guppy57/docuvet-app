import { View } from 'react-native';
import { useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { patientsQuery } from '../utils/tanstack-queries';
import PatientRow from './PatientRow';
import SearchList from './SearchList';
import Loading from './Loading';
import Text from './SexyText';
import FontLoader from './FontLoader';
import EditPatientModal from './EditPatientModal';

export default function PatientList() {
  const { data: patients, isLoading, refetch } = useQuery(patientsQuery);

  if (isLoading) {
    return <Loading />;
  }

  return (
    <FontLoader>
      <SearchList
        data={patients}
        renderDatum={(patient, index) => (
          // TODO: Can't put EditPatientModel here because it causes a render of the modal for each patient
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
