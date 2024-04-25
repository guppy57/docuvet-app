import { useRef, useCallback, useMemo, useState, useEffect } from 'react';
import { Pressable, View, Dimensions, ActivityIndicator } from 'react-native';
import Text from './SexyText';
import FontLoader from './FontLoader';
import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { Portal, PortalHost } from '@gorhom/portal';
import FormInput from './form/FormInput';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import RNPickerSelect from 'react-native-picker-select';
import { getSpecies } from '../api/docuvet';
import { FORREST } from '../constants/colors';

export default function AddNewPatientModal({ 
    parentOnPress,
    parentOnSubmit,
    children
}) {
    const [name, setName] = useState('');
    const [species, setSpecies] = useState('');
    const [selectedSpecies, setSelectedSpecies] = useState(null);
    const [loading, setLoading] = useState(false);
    const [existingCustomer, setExistingCustomer] = useState(null);
    const [newCustomerName, setNewCustomerName] = useState('');

    const windowHeight = Dimensions.get('window').height;

    useEffect(() => {
        getSpecies().then(({species}) => setSpecies(species));
    }, []);

    const handleSubmit = () => {
        if (parentOnSubmit) parentOnSubmit();
    };

    const snapPoints = useMemo(() => ['50%'], []);
    const recorderRef = useRef(null);

    const handleClosePress = () => recorderRef.current?.close();

    const handleOpenPress = () => {
        if (parentOnPress) parentOnPress();
        recorderRef.current?.snapToIndex(0);
    };

    const renderBackdrop = useCallback((props) =>
        <BottomSheetBackdrop opacity={0.75} appearsOnIndex={0} disappearsOnIndex={-1} {...props} />, []);   
    
    return (
        <FontLoader>
            <Pressable onPress={handleOpenPress}>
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
                    style={{
                        paddingHorizontal: 16,
                    }}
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
                    <View
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            marginBottom: 24,
                            paddingTop: 16,
                        }}
                    >
                        <Pressable
                            style={{
                                flex: 1,
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                            onPress={() => {
                                handleClosePress();
                            }}
                        >
                            <Text style={{ fontSize: 16 }}>Cancel</Text>
                        </Pressable>
                        <Text
                            type='Medium'
                            style={{
                                flex: 4,
                                letterSpacing: -0.3,
                                fontSize: 18,
                                textAlign: 'center',
                            }}
                        >
                New patient
                        </Text>
                        <View style={{ flex: 1 }} /> 
                    </View>
                    <KeyboardAwareScrollView>
                        <FormInput
                            height={48}
                            placeholder={'Name'}
                            placeholderColor={'rgba(0,0,0,0.5)'}
                            value={name}
                            onChange={setName}
                            style={{ marginBottom: 12 }}
                        />
                        {species && (
                            <RNPickerSelect
                                placeholder={{ label: 'Select a species', value: null }}
                                style={{
                                    placeholder: {
                                        color: 'rgba(0,0,0,0.5)',
                                    },
                                    inputIOS: {
                                        fontSize: 16,
                                        height: 48,
                                        paddingHorizontal: 10,
                                        borderRadius: 8,
                                        color: 'black',
                                        paddingRight: 30,
                                        backgroundColor: '#00000010',
                                        fontFamily: 'Satoshi-Regular',
                                    },
                                    inputAndroid: {
                                        fontSize: 16,
                                        height: 48,
                                        paddingVertical: 8,
                                        borderRadius: 8,
                                        color: 'black',
                                        paddingRight: 30,
                                        backgroundColor: '#00000010',
                                        placeholderColor: 'rgba(0,0,0,0.5)',
                                    }
                                }}
                                onValueChange={(value) => setSelectedSpecies(value)}
                                items={species?.map(({ id, name }) => ({ label: name, value: id }))}
                            />
                        )}
                    </KeyboardAwareScrollView>
                    <Pressable
                        onPress={handleSubmit}
                        style={{
                            flex: 1,
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginTop: 12,
                            paddingHorizontal: 24,
                            paddingVertical: 21,
                            backgroundColor: FORREST,
                            borderRadius: 300,
                            shadowColor: 'rgba(0,0,0,1)',
                            shadowOffset: {
                                width: 0,
                                height: 3,
                            },
                            shadowOpacity: 0.45,
                            shadowRadius: 4.65,
                            elevation: 7,
                            position: 'absolute',
                            bottom: windowHeight < 900 ? 24 : 42,
                            left: 0,
                            right: 0,
                        }}
                    >
                        {!loading && (
                            <View style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}>
                                <Text
                                    type="Bold"
                                    style={{
                                        fontSize: 17,
                                        marginLeft: 12,
                                        letterSpacing: -0.4,
                                        color: 'white',
                                    }}
                                >                            
                            Create new patient
                                </Text>
                            </View>
                        )}
                        {loading && (
                            <View style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}>
                                <ActivityIndicator color="white" />
                                <Text
                                    type="Bold"
                                    style={{
                                        fontSize: 17,
                                        marginLeft: 12,
                                        letterSpacing: -0.4,
                                        color: 'white',
                                    }}
                                >                            
                                    Creating...
                                </Text>
                            </View>
                        )}
                    </Pressable>
                </BottomSheet>
            </Portal>
            <PortalHost name="addNewPatientModal" />
        </FontLoader>
    );
}