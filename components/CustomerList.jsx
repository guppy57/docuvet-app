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
} from '../utils/async-storage';
import Text from './SexyText';
import FontLoader from './FontLoader';
import { router } from 'expo-router';
import { getCustomers } from '../api/docuvet';
import { sortBy } from 'lodash';
import SearchList from './SearchList';
import CustomerRow from './CustomerRow';
import Loading from './Loading';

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

    if (loading) {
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
              onPress={() => {
                setCustomerDetail(customer);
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
          triggerRefetch={() => {
            setCustomers([]);
            setRefetch(refetch + 1);
          }}
          loading={loading}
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
