import {
    View,
    Pressable
} from 'react-native';
import { createIconImage } from '../utils/icons';
import Text from './SexyText';
import FontLoader from './FontLoader';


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
        name,
        icon_int,
        species: {
            name: species_name
        },
        customer
    } = patient;
    const {
        name: customer_name,
        first_name: customer_first_name,
        last_name: customer_last_name
    } = customer || {};
    const species_name_lower = species_name.toLowerCase();
    const customerFullName = customer_name || `${customer_first_name || ''} ${customer_last_name || ''}`;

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
                onPress={onPress}
            >
                <View
                    style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                    }}
                >
                    {createIconImage(
                        `patients/${species_name_lower}/${species_name_lower}_${icon_int}.svg`,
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
                        {name}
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
                        {customerText}{customerFullName}
                    </Text>
                )}
            </Pressable>
        </FontLoader>
    );
}
