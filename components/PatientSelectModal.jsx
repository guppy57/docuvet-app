import {
    Text,
    View
} from 'react-native';
import {
    useEffect,
    useState,
    useMemo
} from 'react';
import { router } from 'expo-router';
import { removePatientDetail } from '../utils/async-storage';
import { getPatients } from '../api/docuvet';
import SearchModal from './SearchModal';
import PatientRow from './PatientRow';

export default function PatientSelectModal({
    isVisible,
    closeModal,
    setPatient,
    customer,
    selectedPatientsIds = new Set()
}) {
    const [patients, setPatients] = useState([]);

    useEffect(() => {
        getPatients().then(({ patients }) => setPatients(patients));
    }, []);

    // only display unselected patients and of the same customer
    const filteredPatients = useMemo(() => patients.filter(patient => !selectedPatientsIds.has(patient.id.toString()) && (!customer?.id || (patient.customer_id === customer?.id))), [patients, customer]);

    return (
        <SearchModal
            data={filteredPatients}
            renderDatum={(patient, index) => (
                <PatientRow
                    key={patient.id}
                    patient={patient}
                    onPress={() => setPatient(patient)}
                    showDivider={index < filteredPatients.length - 1}
                />
            )}
            filter={(patient, searchTerm) => {
                const searchTermLower = searchTerm.toLowerCase();

                return patient.name.includes(searchTermLower);
            }}
            isVisible={isVisible}
            addNew={async () => {
                await removePatientDetail();
                router.push('/editPatient');
                closeModal();
            }}
            style={{
                height: '91%',
                width: '100%',
                borderRadius: 8,
                position: 'absolute',
                bottom: 0,
            }}
            closeModal={closeModal}
            searchPlaceholder='Search patients'
            noDataMessage={`No more patients found${customer ? ` for ${customer.first_name} ${customer.last_name}` : ''}`}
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
        </SearchModal>
    )
}
