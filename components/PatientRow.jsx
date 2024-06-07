import {
    View,
    Pressable
} from 'react-native';
import { createIconImage } from '../utils/icons';
import Text from './SexyText';
import FontLoader from './FontLoader';
import * as Haptics from 'expo-haptics';


export default function PatientRow({
    patient,
    onPress,
    showDivider,
    style,
    customerText = '',
    verticalPadding = 8,
    disabled = false,
}) {
    const {
        name: patientName,
        icon_int: iconInt,
        species: {
            name: speciesName
        },
        customer
    } = patient;
    const {
        name: customerName,
    } = customer || {};
    const speciesNameLower = speciesName.toLowerCase();

    return (
        <FontLoader>
            <Pressable
                disabled={disabled}
                style={{
                    flexDirection: 'row',
                    paddingVertical: verticalPadding,
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderBottomWidth: showDivider ? 1 : 0,
                    borderColor: '#DBDBDB',
                    ...style,
                }}
                onPress={async () => {
                    await Haptics.selectionAsync();
                    onPress();
                }}
            >
                <View
                    style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                    }}
                >
                    {createIconImage(
                        `patients/${speciesNameLower}/${speciesNameLower}_${iconInt}.svg`,
                        {
                            width: 28,
                            height: 28,
                            marginRight: 8,
                        }
                    )}
                    <Text
                        type='Bold'
                        style={{
                            fontSize: 16,
                            letterSpacing: -0.2,
                        }}
                    >
                        {patientName}
                    </Text>
                </View>
                {customer && (
                    <Text
                        type='Medium'
                        style={{
                            fontSize: 14,
                            color: 'rgba(0,0,0,0.6)',
                        }}
                    >
                        {customerText}{customerName}
                    </Text>
                )}
            </Pressable>
        </FontLoader>
    );
}
