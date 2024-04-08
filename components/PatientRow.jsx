import {
    Text,
    View,
    Pressable
} from 'react-native';
import { createIconImage } from '../utils/icons';


export default function PatientRow({
    patient,
    onPress,
    showDivider,
    style
}) {
    const {
        name,
        icon_int,
        species: {
            name: species_name
        },
        customer: {
            first_name: customer_first_name,
            last_name: customer_last_name
        }
    } = patient;
    const species_name_lower = species_name.toLowerCase();
    const customerFullName = `${customer_first_name} ${customer_last_name}`;

    return (
        <Pressable
            style={{
                flexDirection: 'row',
                paddingVertical: 8,
                alignItems: 'center',
                justifyContent: 'space-between',
                borderBottomWidth: showDivider ? 1 : 0,
                borderColor: '#DBDBDB',
                ...style
            }}
            onPress={onPress}
        >
            <View style={{
                flexDirection: 'row',
                alignItems: 'center'
            }}>
                {createIconImage(`patients/${species_name_lower}/${species_name_lower}_${icon_int}.svg`, {
                    width: 28,
                    height: 28,
                    marginRight: 8
                })}
                <Text style={{
                    fontSize: 16
                }}>{name}</Text>
            </View>
            <Text style={{
                fontSize: 14,
                color: '#9A999A'
            }}>{customerFullName}</Text>
        </Pressable>
    )
}
