import { View, Pressable } from 'react-native';
import { FORREST, CHERRY } from '../constants/colors';
import Text from './SexyText';
import FontLoader from './FontLoader';
import InsetShadow from 'react-native-inset-shadow';

export default function ImageButton(props) {
    const { textStyle, icon, textColor, text, onPress, color = FORREST, vertical = 15 } = props;

    const shadowStyle = {
        backgroundColor: color,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 3,
        },
        shadowOpacity: 0.29,
        shadowRadius: 4.65,
        elevation: 7,
        borderRadius: 8,
    };

    const insetStyles = {
        flex: 1,
        borderRadius: 8,
    };

    const buttonStyles = {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: vertical,
        paddingHorizontal: 16
    };

    const shadowColor = color === CHERRY ? 'rgba(0,0,0,0.7)' : 'rgba(255,255,255,0.6)';
    const shadowRadius = color === CHERRY ? 4 : 5;

    return (
        <FontLoader>
            <View style={shadowStyle}>
                <InsetShadow shadowRadius={shadowRadius} shadowColor={shadowColor} containerStyle={insetStyles}>
                    <Pressable
                        onPress={onPress}
                        style={{
                            ...buttonStyles,
                            ...shadowStyle,
                        }}
                    >
                        {icon}
                        <Text
                            type='Bold'
                            style={{
                                color: textColor,
                                letterSpacing: -0.02,
                                ...textStyle,
                            }}
                        >
                            {text}
                        </Text>
                    </Pressable>
                </InsetShadow>
            </View>
        </FontLoader>
    );
}
