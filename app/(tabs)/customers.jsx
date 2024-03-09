import {
    useState,
    useEffect
} from 'react';
import {
    setCustomerDetail,
    removeCustomerDetail
} from '../../utils/async-storage';
import { router } from 'expo-router';
import SearchList from '../../components/SearchList';
import { getCustomers } from '../../api/docuvet';
import CustomerRow from '../../components/CustomerRow';
import { sortBy } from 'lodash';

export default function Customers() {
    const [customers, setCustomers] = useState([]);
    const [refetch, setRefetch] = useState(0);

    useEffect(() => {
        getCustomers().then(({customers}) => setCustomers(
            sortBy(customers, ['first_name', 'last_name'])
        ));
    }, [refetch]);

    return (
        <SearchList
            data={customers}
            renderDatum={customer => <CustomerRow
                key={customer.id}
                customer={customer}
                onPress={() => {
                    setCustomerDetail(customer);
                    router.push('/editCustomer')
                }}
            />
            }
            addNew={() => {
                removeCustomerDetail();
                router.push('/editCustomer')
            }}
            triggerRefetch={() => {
                setCustomers([]);
                setRefetch(refetch + 1)
            }}
            style={{
                paddingTop: 48,
                padding: 16,
                height: '100%'
            }}
        />
    );
}