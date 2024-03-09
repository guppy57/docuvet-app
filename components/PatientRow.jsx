import {
    Text,
    Pressable
} from 'react-native';
import { createIconImage } from '../utils/icons';


export default function PatientRow({ patient, onPress }) {
    const {
        id,
        name,
        icon_int,
        species: {
            name: species_name
        }
    } = patient;
    const species_name_lower = species_name.toLowerCase();

    return (
        <Pressable
            key={id}
            style={{
                flexDirection: 'row',
                paddingVertical: 8,
                alignItems: 'center',
                borderBottomWidth: 1,
                borderColor: '#DBDBDB'
            }}
            onPress={onPress}
        >
            {createIconImage(`patients/${species_name_lower}/${species_name_lower}_${icon_int}.svg`, {
                width: 28,
                height: 28,
                marginRight: 8
            })}
            <Text style={{
                fontSize: 16
            }}>{name}</Text>
        </Pressable>
    )
}
