import {
    Pressable
} from 'react-native';
import { createIconImage } from '../utils/icons';
import Text from './SexyText';
import FontLoader from './FontLoader';

export default function CustomerRow({
    customer,
    onPress,
    verticalPadding = 8,
    showDivider = true,
}) {
    const {
        id,
        first_name,
        last_name,
        avatar_bg_int
    } = customer;
    
    return (
        <FontLoader>
            <Pressable
                key={id}
                style={{
                    flexDirection: 'row',
                    paddingVertical: verticalPadding,
                    alignItems: 'center',
                    borderBottomWidth: showDivider? 1 : 0,
                    borderColor: '#DBDBDB',
                }}
                onPress={onPress}
            >
                {createIconImage(`customers/avatars/${avatar_bg_int}.png`, {
                    width: 28,
                    height: 28,
                    marginRight: 8,
                })}
                <Text
                    type='Bold'
                    style={{
                        fontSize: 16,
                        letterSpacing: -0.2
                    }}
                >{`${first_name} ${last_name}`}</Text>
            </Pressable>
        </FontLoader>
    );
}
