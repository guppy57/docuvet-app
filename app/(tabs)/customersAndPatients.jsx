import {
    useState,
    useEffect,
    useRef
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
    View,
    Pressable
} from 'react-native';
import { removeCustomerDetail } from '../../utils/async-storage';
import { router } from 'expo-router';
import { Plus } from 'phosphor-react-native';
import { useNetInfo } from '@react-native-community/netinfo';
import CustomerList from '../../components/CustomerList';
import PatientList from '../../components/PatientList';
import SwitchTabs from '../../components/form/SwitchTabs';
import NoNetwork from '../../components/NoNetwork';
import EditPatientModal from '../../components/EditPatientModal';
import * as Haptics from 'expo-haptics';

const PATIENT_TAB = 'Patients';
const CUSTOMER_TAB = 'Customers';

export default function CustomersAndPatients() {
    const [activeTab, setActiveTab] = useState(PATIENT_TAB);

    const { isConnected } = useNetInfo();
    const queryClient = useQueryClient();

    useEffect(() => {
        if (isConnected) {
            queryClient.invalidateQueries({ queryKey: ['patientsQuery'] });
            queryClient.invalidateQueries({ queryKey: ['customersQuery'] });
        }
    }, [isConnected]);

    // TODO: AddNewCustomerModal
    const modalRef = useRef(null);
    const AddNewModal = activeTab === PATIENT_TAB ? EditPatientModal : ({ children }) => (
        <Pressable onPress={async () => {
            await Haptics.selectionAsync();
            await removeCustomerDetail();
            router.push('editCustomer');
        }}>
            {children}
        </Pressable>
    );

    return (
        <View style={{
            flex: 1,
            paddingTop: 64,
            padding: 16,
            backgroundColor: 'white'
        }}>
            <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 16
            }}>
                <SwitchTabs
                    tabs={[PATIENT_TAB, CUSTOMER_TAB]}
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                />
                <AddNewModal modalRef={modalRef}>
                    <Plus size={24} />
                </AddNewModal>
            </View>
            {/* Q: Why not just conditionally render? A: Re-rendering due to tab change causes refetch of data. Render both to prevent refetches */}
            {
                isConnected ? <>
                    <View style={{
                        display: activeTab === PATIENT_TAB ? 'flex' : 'none'
                    }}>
                        <PatientList />
                    </View>
                    <View style={{
                        display: activeTab === CUSTOMER_TAB ? 'flex' : 'none'
                    }}>
                        <CustomerList />
                    </View>
                </> : <View style={{
                    flex: 1,
                    justifyContent: 'center',
                    alignItems: 'center',
                    paddingBottom: 64
                }}>
                    <NoNetwork message='Patients & Customers are currently not supported when offline' />
                </View>
            }
        </View>
    );
}
