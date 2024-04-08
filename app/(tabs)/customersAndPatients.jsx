import {
    useState,
} from 'react';
import {
    View,
    Pressable
} from 'react-native';
import {
    removeCustomerDetail,
    removePatientDetail
} from '../../utils/async-storage';
import { router } from 'expo-router';
import { Plus } from 'phosphor-react-native';
import CustomerList from '../../components/CustomerList';
import PatientList from '../../components/PatientList';
import SwitchTabs from '../../components/form/SwitchTabs';

const PATIENT_TAB = 'Patients';
const CUSTOMER_TAB = 'Customers';

export default function CustomersAndPatients() {
    const [activeTab, setActiveTab] = useState(PATIENT_TAB);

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
                <Pressable
                    style={{
                        padding: 8
                    }}
                    onPress={async () => {
                        if (activeTab === PATIENT_TAB) {
                            await removePatientDetail();
                            router.push('/editPatient');
                        } else {
                            await removeCustomerDetail();
                            router.push('/editCustomer');
                        }
                    }}
                >
                    <Plus size={24} />
                </Pressable>
            </View>
            {/* Q: Why not just conditionally render? A: Re-rendering due to tab change causes refetch of data. Render both to prevent refetches */}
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
        </View>
    );
}
