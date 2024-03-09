import {
    useState,
    useEffect
} from 'react';
import {
    View,
    Pressable
} from 'react-native';
import {
    setCustomerDetail,
    removeCustomerDetail
} from '../../utils/async-storage';
import { router } from 'expo-router';
import { getCustomers } from '../../api/docuvet';
import { sortBy } from 'lodash';
import { Plus } from 'phosphor-react-native';
import SearchList from '../../components/SearchList';
import Helmet from '../../components/Helmet';
import CustomerRow from '../../components/CustomerRow';

export default function Customers() {
    const [customers, setCustomers] = useState([]);
    const [refetch, setRefetch] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        getCustomers().then(({ customers }) => setCustomers(
            sortBy(customers, ['first_name', 'last_name'])
        )).then(() => setLoading(false));
    }, [refetch]);

    return (
        <View style={{
            paddingTop: 48,
            padding: 16,
            height: '100%',
            backgroundColor: 'white'
        }}>
            <Helmet title="Customers">
                <View style={{
                    flexDirection: 'row',
                    justifyContent: 'flex-end'
                }}>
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
            </Helmet>
            <SearchList
                data={customers}
                renderDatum={customer => <CustomerRow
                    key={customer.id}
                    customer={customer}
                    onPress={() => {
                        setCustomerDetail(customer);
                        router.push('/editCustomer');
                    }}
                />}
                filter={(customer, searchTerm) => {
                    const search = searchTerm.toLowerCase();
                    const customerFullName = `${customer.first_name} ${customer.last_name}`.toLowerCase();

                    return customerFullName.includes(search);
                }}
                triggerRefetch={() => {
                    setCustomers([]);
                    setRefetch(refetch + 1);
                }}
                loading={loading}
            />
        </View>
    );
}