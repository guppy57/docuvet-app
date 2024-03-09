import {
    useEffect,
    useState
} from 'react';
import { removeCustomerDetail } from '../utils/async-storage';
import { getCustomers } from '../api/docuvet';
import { router } from 'expo-router';
import CustomerRow from './CustomerRow';
import SearchModal from './SearchModal';

export default function CustomerSelectModal({
    isVisible,
    closeModal,
    setCustomer
}) {
    const [customers, setCustomers] = useState([]);
    const [refetch, setRefetch] = useState(0);

    useEffect(() => {
        getCustomers().then(res => setCustomers(res.customers));
    }, [refetch]);

    return (
        <SearchModal
            data={customers}
            renderDatum={customer => <CustomerRow
                key={customer.id}
                customer={customer}
                onPress={() => {
                    setCustomer(customer);
                }}
            />
            }
            filter={(customer, searchTerm) => {
                const searchTermLower = searchTerm.toLowerCase();
                const customerFullName = `${customer.first_name} ${customer.last_name}`.toLowerCase();

                return customerFullName.includes(searchTermLower);
            }}
            isVisible={isVisible}
            style={{
                height: '91%',
                width: '100%',
                borderRadius: 8,
                position: 'absolute',
                bottom: 0,
                padding: 16
            }}
            closeModal={closeModal}
            searchPlaceholder='Search customers'
            addNew={async () => {
                await removeCustomerDetail();
                router.push('/editCustomer')
                closeModal();
            }}
            triggerRefetch={() => {
                setCustomers([]);
                setRefetch(refetch + 1)
            }}
        />
    )
}
