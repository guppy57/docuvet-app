import {
    View,
    Text
} from 'react-native';
import {
    useEffect,
    useState
} from 'react';
import SearchModal from './SearchModal';
import { getCustomers } from '../api/docuvet';

export default function CustomerSelectModal({
    isVisible,
    style,
    closeModal
}) {
    const [customers, setCustomers] = useState([]);

    useEffect(() => {
        getCustomers().then(res => setCustomers(res.customers));
    }, []);

    return (
        <SearchModal
            data={customers}
            renderDatum={customer => (
                <Text key={customer.id}>
                    {`${customer.first_name} ${customer.last_name}`}
                </Text>
            )}
            filter={(customer, searchTerm) => {
                const searchTermLower = searchTerm.toLowerCase();
                const customerFullName = `${customer.first_name} ${customer.last_name}`.toLowerCase();

                return customerFullName.startsWith(searchTermLower);
            }}
            isVisible={isVisible}
            style={style}
            closeModal={closeModal}
        />
    )
}
