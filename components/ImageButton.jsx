import { View, Pressable } from 'react-native';
import { FORREST, SEAFOAM, CHERRY, DARK_GREY } from '../constants/colors';
import Text from './SexyText';
import FontLoader from './FontLoader';
import InsetShadow from 'react-native-inset-shadow';

export default function DocuvetButton(props) {
    const { textStyle, icon, textColor, text, onPress, color = 'seafoam' } = props;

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

    const insetStyles = {
        flex: 1,
        borderRadius: 8,
    };

    const buttonStyles = {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 15,
        paddingHorizontal: 16,
        borderRadius: 8,
    };

    if (color === 'seafoam') {
        return (
            <FontLoader>
                <View style={shadowStyle}>
                    <InsetShadow shadowRadius={5} shadowColor={'rgba(0,0,0,0.5)'} containerStyle={insetStyles}>
                        <Pressable
                            onPress={onPress}
                            style={{
                                backgroundColor: SEAFOAM,
                                ...buttonStyles,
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

    if (color === 'forrest') {
        return (
            <FontLoader>
                <View style={shadowStyle}>
                    <InsetShadow shadowRadius={5} shadowColor={'rgba(255,255,255,0.6)'} containerStyle={insetStyles}>
                        <Pressable
                            onPress={onPress}
                            style={{
                                backgroundColor: FORREST,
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

    if (color === 'red') {
        return (
            <FontLoader>
                <View style={shadowStyle}>
                    <InsetShadow shadowRadius={4} shadowColor={'rgba(0,0,0,0.7)'} containerStyle={insetStyles}>
                        <Pressable
                            onPress={onPress}
                            style={{
                                backgroundColor: CHERRY,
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

    if (color === 'grey') {
        return (
            <FontLoader>
                <View style={shadowStyle}>
                    <InsetShadow shadowRadius={5} shadowColor={'rgba(255,255,255,0.6)'} containerStyle={insetStyles}>
                        <Pressable
                            onPress={onPress}
                            style={{
                                backgroundColor: DARK_GREY,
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
}
