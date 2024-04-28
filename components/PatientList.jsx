import { View } from 'react-native';
import { useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { patientsQuery } from '../utils/tanstack-queries';
import PatientRow from './PatientRow';
import SearchList from './SearchList';
import Text from './SexyText';
import FontLoader from './FontLoader';
import EditPatientModal from './EditPatientModal';

export default function Patients() {
    const { data: patients, isLoading, refetch } = useQuery({
        queryKey: ['patientsQuery'],
        queryFn: patientsQuery,
    });

    const [patientToEdit, setPatientToEdit] = useState({});
    const editPatientModalRef = useRef(null);

    return (
        <FontLoader>
            <SearchList
                data={patients}
                renderDatum={(patient, index) => (
                    <PatientRow
                        key={index}
                        patient={patient}
                        onPress={async () => {
                            setPatientToEdit(patient);
                            editPatientModalRef.current.snapToIndex(0);
                        }}
                        showDivider={index < patients.length - 1}
                    />
                )}
                filter={(patient, searchTerm) => {
                    const search = searchTerm.toLowerCase();
                    return patient.name.toLowerCase().includes(search);
                }}
                refresh={refetch}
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
            <EditPatientModal
                patientToEdit={patientToEdit}
                modalRef={editPatientModalRef}
            />
        </FontLoader>
    );
}
