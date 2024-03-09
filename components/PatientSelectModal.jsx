import {
    Text,
    Pressable
} from 'react-native';
import {
    useEffect,
    useState,
    useMemo
} from 'react';
import { router } from 'expo-router';
import { removePatientDetail } from '../utils/async-storage';
import { getPatients } from '../api/docuvet';
import { createIconImage } from '../utils/icons';
import SearchModal from './SearchModal';

// TODO: support multiselect
export default function PatientSelectModal({
    isVisible,
    closeModal,
    setPatient,
    customer,
    selectedPatientsIds = new Set()
}) {
    const [patients, setPatients] = useState([]);

    useEffect(() => {
        getPatients().then(({patients}) => setPatients(patients));
    }, []);

    // only display unselected patients and of the same customer
    const filteredPatients = useMemo(() => patients.filter(patient => !selectedPatientsIds.has(patient.id.toString()) && (!customer?.id || (patient.customer_id === customer?.id))), [patients, customer]);

    return (
        <SearchModal
            data={filteredPatients}
            renderDatum={patient => {
                const {
                    id,
                    name,
                    icon_int,
                    species: {
                        name: species_name
                    }
                } = patient;
                const species_name_lower = species_name.toLowerCase();
                
                return (
                    <Pressable
                        key={id}
                        style ={{
                            flexDirection: 'row',
                            paddingVertical: 8,
                            alignItems: 'center'
                        }}
                        onPress={() => setPatient(patient)}
                    >
                        {createIconImage(`patients/${species_name_lower}/${species_name_lower}_${icon_int}.svg`, {
                            width: 28,
                            height: 28,
                            marginRight: 8
                        })}
                        <Text style={{
                            fontSize: 16
                        }}>{name}</Text>
                    </Pressable>
                )
            }}
            filter={(patient, searchTerm) => {
                const searchTermLower = searchTerm.toLowerCase();

                return patient.name.includes(searchTermLower);
            }}
            isVisible={isVisible}
            addNew={async () => {
                await removePatientDetail();
                router.push('/editPatient')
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
        />
    )
}
