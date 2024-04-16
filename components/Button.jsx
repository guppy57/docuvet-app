import { Pressable } from 'react-native';
import Text from './SexyText';
import FontLoader from './FontLoader';

export default function DocuvetButton(props) {
    const { style, textStyle, icon, color, textColor, text, onPress, useShadows = false, textType = 'Medium' } = props;

    const shadowStyle = {
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 3,
        },
        shadowOpacity: 0.29,
        shadowRadius: 4.65,
        elevation: 7,
    };

    return (
        <FontLoader>
            <Pressable
                onPress={onPress}
                style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: color,
                    borderRadius: 8,
                    paddingVertical: 8,
                    paddingHorizontal: 16,
                    ...style,
                    ...(useShadows ? shadowStyle : {}),
                }}
            >
                {icon}
                <Text
                    type={textType}
                    style={{
                        color: textColor,
                        ...textStyle,
                    }}
                >
                    {text}
                </Text>
            </Pressable>
        </FontLoader>
    );
}
