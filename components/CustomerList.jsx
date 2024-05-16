import { View } from 'react-native';
import { setCustomerDetail } from '../utils/async-storage';
import { router } from 'expo-router';
import { getCustomers } from '../api/docuvet';
import { sortBy } from 'lodash';
import { useQuery } from '@tanstack/react-query';
import SearchList from './SearchList';
import CustomerRow from './CustomerRow';
import Loading from './Loading';
import Text from './SexyText';
import FontLoader from './FontLoader';

async function customersQuery() {
    const { customers } = await getCustomers();
    return sortBy(customers, ['first_name', 'last_name']);
}

export default function Customers() {
    const { data: customers, isPending, refetch } = useQuery({
        queryKey: ['customersQuery'],
        queryFn: customersQuery,
    });

    if (isPending) {
        return <Loading />;
    }

    return (
        <FontLoader>
            <SearchList
                data={customers}
                renderDatum={(customer) => (
                    <CustomerRow
                        key={customer.id}
                        customer={customer}
                        onPress={async () => {
                            await setCustomerDetail(customer);
                            router.push('/editCustomer');
                        }}
                    />
                )}
                filter={(customer, searchTerm) => {
                    const search = searchTerm.toLowerCase();
                    const customerFullName =
            `${customer.first_name} ${customer.last_name}`.toLowerCase();

                    return customerFullName.includes(search);
                }}
                refresh={refetch}
            >
                <View
                    style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        paddingVertical: 8,
                    }}
                >
                    <Text>Name</Text>
                </View>
            </SearchList>
        </FontLoader>
    );
}
