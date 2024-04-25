import { useRef, useCallback, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import Text from './SexyText';
import FontLoader from './FontLoader';
import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { Portal, PortalHost } from '@gorhom/portal';
import FormInput from './form/FormInput';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import RNPickerSelect from 'react-native-picker-select';

export default function AddNewPatientModal({ 
    parentOnPress,
    parentOnSubmit,
    children
}) {
    const [name, setName] = useState('');
    const [species, setSpecies] = useState('');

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
                            marginBottom: 16,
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
                        />
                        <RNPickerSelect
                            style={{
                                inputAndroidContainer: {
                                    height: 48,
                                    marginBottom: 16,
                                },
                                inputIOSContainer: {
                                    height: 48,
                                    marginBottom: 16,
                                },
                            }}
                            onValueChange={(value) => console.log(value)}
                            items={[
                                { label: 'Football', value: 'football' },
                                { label: 'Baseball', value: 'baseball' },
                                { label: 'Hockey', value: 'hockey' },
                            ]}
                        />
                    </KeyboardAwareScrollView>
                </BottomSheet>
            </Portal>
            <PortalHost name="addNewPatientModal" />
        </FontLoader>
    );
}