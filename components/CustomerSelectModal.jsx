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
import { createIconImage } from '../utils/icons';


export default function CustomerSelectModal({
    isVisible,
    closeModal
}) {
    const [customers, setCustomers] = useState([]);

    useEffect(() => {
        getCustomers().then(res => setCustomers(res.customers));
    }, []);

    return (
        <SearchModal
            data={customers}
            renderDatum={customer => {
                const {
                    id,
                    first_name,
                    last_name,
                    avatar_bg_int
                } = customer;
                
                return (
                    <View style ={{
                        flexDirection: 'row',
                        paddingVertical: 8,
                        alignItems: 'center'
                    }}>
                        {createIconImage(`customers/avatars/${avatar_bg_int}.png`, {
                            width: 28,
                            height: 28,
                            marginRight: 8
                        })}
                        <Text
                            key={id}
                            style={{
                                fontSize: 16
                            }}
                        >
                            {`${first_name} ${last_name}`}
                        </Text>
                    </View>
                )
            }}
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
            }}
            closeModal={closeModal}
            searchPlaceholder='Search customers'
        />
    )
}
