import {
    useEffect,
    useState,
    useRef,
    useCallback,
    useMemo,
} from 'react';
import { View } from 'react-native';
import Text from './SexyText';
import { removeCustomerDetail } from '../utils/async-storage';
import { getCustomers } from '../api/docuvet';
import CustomerRow from './CustomerRow';
import SearchModal from './SearchModal';
import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import FontLoader from './FontLoader';
import { Portal, PortalHost } from '@gorhom/portal';
import { Pressable } from 'react-native';
import { useQuery } from '@tanstack/react-query';

export default function CustomerSelectModal({
    setCustomer,
    children,
}) {
    const [refetch, setRefetch] = useState(0);

    const { data, isPending } = useQuery({
        queryKey: ['customers'],
        queryFn: getCustomers,
    });

    const snapPoints = useMemo(() => ['90%'], []);
    const recorderRef = useRef(null);

    const handleClosePress = () => recorderRef.current?.close();
    const handleOpenPress = () => recorderRef.current?.snapToIndex(0);

    const renderBackdrop = useCallback((props) =>
        <BottomSheetBackdrop opacity={0.75} appearsOnIndex={0} disappearsOnIndex={-1} {...props} />, []);
    
    return (
        <FontLoader>
            <Pressable  onPress={handleOpenPress}>
                {children}
            </Pressable>
            <Portal>
                <BottomSheet
                    index={-1}
                    ref={recorderRef}
                    snapPoints={snapPoints}
                    enablePanDownToClose={true}
                    backdropComponent={renderBackdrop}
                    onClose={handleClosePress}
                    handleIndicatorStyle={{
                        width: 75,
                        height: 4,
                        backgroundColor: 'rgba(0,0,0,0.17)',
                        borderRadius: 100,
                    }}
                    backgroundStyle={{
                        backgroundColor: 'white',
                        borderTopLeftRadius: 28,
                        borderTopRightRadius: 28,
                    }}
                >
                    <SearchModal
                        isLoading={isPending}
                        data={data?.customers}
                        renderDatum={customer => <CustomerRow
                            key={customer.id}
                            customer={customer}
                            onPress={() => {
                                setCustomer(customer);
                                handleClosePress();
                            }}
                        />
                        }
                        filter={(customer, searchTerm) => {
                            const searchTermLower = searchTerm.toLowerCase();
                            const customerFullName = `${customer.first_name} ${customer.last_name}`.toLowerCase();

                            return customerFullName.includes(searchTermLower);
                        }}
                        isVisible={true}
                        style={{
                            width: '100%',
                            borderRadius: 8, 
                        }}
                        closeModal={handleClosePress}
                        searchPlaceholder='Search customers'
                        searchBarRightGap={8}
                    >
                        <View style={{
                            flexDirection: 'row',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            paddingVertical: 8,
                        }}>
                            <Text type="Medium">Name</Text>
                        </View>
                    </SearchModal>
                </BottomSheet> 
            </Portal>
            <PortalHost name="customerSelectModal" />
        </FontLoader>
    );
}
