import { Pressable, View } from 'react-native';
import {
    useMemo,
    useRef,
    useCallback,
} from 'react';
import { removePatientDetail } from '../utils/async-storage';
import Text from './SexyText';
import FontLoader from './FontLoader';
import SearchModal from './SearchModal';
import PatientRow from './PatientRow';
import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { Portal, PortalHost } from '@gorhom/portal';
import EditPatientModal from './EditPatientModal';
import { useQuery } from '@tanstack/react-query';
import { patientsQuery } from '../utils/tanstack-queries';
import * as Haptics from 'expo-haptics';

export default function PatientSelectModal({
    setPatient,
    customer,
    selectedPatientsIds = new Set(),
    children,
}) {
    const { data: patients, isPending } = useQuery(patientsQuery);

    // only display unselected patients and of the same customer
    const filteredPatients = useMemo(() => patients?.filter(patient => !selectedPatientsIds.has(patient.id.toString()) && (!customer?.id || (patient.customer_id === customer?.id))), [patients, customer]);

    const snapPoints = useMemo(() => ['90%'], []);
    const patientSelectModalRef = useRef(null);
    const editPatientModalRef = useRef(null);

    const handleClosePress = () => patientSelectModalRef.current?.close();
    const handleOpenPress = () => patientSelectModalRef.current?.snapToIndex(0);

    const renderBackdrop = useCallback((props) =>
        <BottomSheetBackdrop opacity={0.75} appearsOnIndex={0} disappearsOnIndex={-1} {...props} />, []);
    
    return (
        <FontLoader>
            <Pressable onPress={async () => {
                await Haptics.selectionAsync();
                handleOpenPress();
            }}>
                {children}
            </Pressable>
            <Portal>
                <BottomSheet
                    index={-1}
                    ref={patientSelectModalRef}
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
                        isLoading={isPending}
                        showRightSideWhileLoading={true}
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
                        filter={({name}, searchTerm) => {
                            const searchTermLower = searchTerm.toLowerCase();
                            const nameLower = name.toLowerCase();

                            return nameLower.includes(searchTermLower);
                        }}
                        isVisible={true}
                        addNewComponent={
                            <EditPatientModal
                                modalRef={editPatientModalRef}
                                parentOnPress={async () => {
                                    handleClosePress();
                                    await removePatientDetail();
                                }}
                                parentOnSubmit={async (patient) => {
                                    await setPatient(patient);
                                    handleClosePress();
                                }}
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
                            </EditPatientModal>
                        }
                        style={{
                            width: '100%',
                            borderRadius: 8,
                        }}
                        closeModal={handleClosePress}
                        searchPlaceholder='Search patients'
                        noDataMessage={`No more patients found${customer ? ` for ${customer.name}` : ''}`}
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
