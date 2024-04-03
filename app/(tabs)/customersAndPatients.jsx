import {
    useState,
    useMemo
} from 'react';
import {
    View,
    Pressable
} from 'react-native';
import {
    removeCustomerDetail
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

    const ActiveList = useMemo(() => activeTab === CUSTOMER_TAB ? <CustomerList /> : <PatientList />, [activeTab]);

    return (
        <View style={{
            flex: 1,
            paddingTop: 48,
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
                        await removeCustomerDetail();
                        router.push('/editCustomer');
                    }}
                >
                    <Plus size={24} />
                </Pressable>
            </View>
            {ActiveList}
        </View>
    );
}
