import { View } from 'react-native';
import { setPatientDetail, } from '../utils/async-storage';
import { router } from 'expo-router';
import { getPatients } from '../api/docuvet';
import { sortBy } from 'lodash';
import { useQuery } from '@tanstack/react-query';
import PatientRow from './PatientRow';
import SearchList from './SearchList';
import Text from './SexyText';
import FontLoader from './FontLoader';

export default function Patients() {
    const { data: patients, isLoading, refetch } = useQuery({
        queryKey: ['patients'],
        queryFn: async () => {
            const { patients } = await getPatients();
            return sortBy(patients, ['name']);
        },
    });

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
                            router.push('/editPatient');
                        }}
                        showDivider={index < patients.length - 1}
                    />
                )}
                filter={(patient, searchTerm) => {
                    const search = searchTerm.toLowerCase();
                    return patient.name.toLowerCase().includes(search);
                }}
                triggerRefetch={refetch}
                isLoading={isLoading}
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
