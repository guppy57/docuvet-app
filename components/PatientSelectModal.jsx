import { Pressable, View } from 'react-native';
import {
    useEffect,
    useState,
    useMemo,
    useRef,
    useCallback,
} from 'react';
import { router } from 'expo-router';
import { removePatientDetail } from '../utils/async-storage';
import { getPatients } from '../api/docuvet';
import Text from './SexyText';
import FontLoader from './FontLoader';
import SearchModal from './SearchModal';
import PatientRow from './PatientRow';
import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { Portal, PortalHost } from '@gorhom/portal';
import AddNewPatientModal from './AddNewPatientModal';
export default function PatientSelectModal({
    setPatient,
    customer,
    selectedPatientsIds = new Set(),
    children,
}) {
    const [patients, setPatients] = useState([]);

    useEffect(() => {
        getPatients().then(({ patients }) => setPatients(patients));
    }, []);

    // only display unselected patients and of the same customer
    const filteredPatients = useMemo(() => patients.filter(patient => !selectedPatientsIds.has(patient.id.toString()) && (!customer?.id || (patient.customer_id === customer?.id))), [patients, customer]);

    const snapPoints = useMemo(() => ['90%'], []);
    const recorderRef = useRef(null);

    const handleClosePress = () => recorderRef.current?.close();
    const handleOpenPress = () => recorderRef.current?.snapToIndex(0);

    const renderBackdrop = useCallback((props) =>
        <BottomSheetBackdrop opacity={0.75} appearsOnIndex={0} disappearsOnIndex={-1} {...props} />, []);
    
    return (
        <FontLoader>
            <Pressable onPress={handleOpenPress}>
                {children}
            </Pressable>
            <Portal>
                <BottomSheet
                    index={-1}
                    ref={recorderRef}
                    snapPoints={snapPoints}
                    enablePanDownToClose={true}
                    backdropComponent={renderBackdrop}
                    onClose={handleClosePress}
                    handleIndicatorStyle={{
                        width: 75,
                        height: 4,
                        backgroundColor: 'rgba(0,0,0,0.17)',
                        borderRadius: 100,
                    }}
                    backgroundStyle={{
                        backgroundColor: 'white',
                        borderTopLeftRadius: 28,
                        borderTopRightRadius: 28,
                    }}
                >
                    <SearchModal
                        data={filteredPatients}
                        renderDatum={(patient, index) => (
                            <PatientRow
                                key={patient.id}
                                patient={patient}
                                onPress={() => {
                                    setPatient(patient);
                                    handleClosePress();
                                }}
                                showDivider={index < filteredPatients.length - 1}
                            />
                        )}
                        filter={(patient, searchTerm) => {
                            const searchTermLower = searchTerm.toLowerCase();

                            return patient.name.includes(searchTermLower);
                        }}
                        isVisible={true}
                        addNewComponent={
                            <AddNewPatientModal
                                parentOnPress={async () => await removePatientDetail()}
                                parentOnSubmit={() => console.log('parent on press clicked')}
                            >
                                <View style={{
                                    paddingVertical: 8,
                                    paddingLeft: 16,
                                    paddingRight: 8,
                                }}>
                                    <Text style={{
                                        fontSize: 16
                                    }}>Add New</Text>
                                </View>
                            </AddNewPatientModal>
                        }
                        style={{
                            width: '100%',
                            borderRadius: 8,
                            bottom: 0,
                        }}
                        closeModal={handleClosePress}
                        searchPlaceholder='Search patients'
                        noDataMessage={`No more patients found${customer ? ` for ${customer.first_name} ${customer.last_name}` : ''}`}
                    >
                        <View style={{
                            flexDirection: 'row',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            paddingVertical: 8,
                        }}>
                            <Text type="Medium">Name</Text>
                            <Text type="Medium">Owner</Text>
                        </View>
                    </SearchModal>
                </BottomSheet>
            </Portal>
            <PortalHost name='patientSelectModal' />
        </FontLoader>
    );
}
