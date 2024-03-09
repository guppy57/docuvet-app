import {
    Text,
    Pressable
} from 'react-native';
import { createIconImage } from '../utils/icons';


export default function CustomerRow({customer, onPress}) {
    const {
        id,
        first_name,
        last_name,
        avatar_bg_int
    } = customer;
    
    return (
        <Pressable
            key={id}
            style ={{
                flexDirection: 'row',
                paddingVertical: 8,
                alignItems: 'center',
                borderBottomWidth: 1,
                borderColor: '#DBDBDB'
            }}
            onPress={onPress}
        >
            {createIconImage(`customers/avatars/${avatar_bg_int}.png`, {
                width: 28,
                height: 28,
                marginRight: 8
            })}
            <Text style={{
                fontSize: 16
            }}>{`${first_name} ${last_name}`}</Text>
        </Pressable>
    )
}
