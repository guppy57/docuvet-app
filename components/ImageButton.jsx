import { Pressable, ImageBackground } from 'react-native';
import Text from './SexyText';
import FontLoader from './FontLoader';

export default function DocuvetButton(props) {
    const { style, textStyle, icon, textColor, text, onPress, color = 'seafoam' } = props;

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
                <ImageBackground source={require('../assets/seafoam-button-bg.png')} resizeMode="cover" imageStyle={{ borderRadius: 8 }} 
                    style={{
                        ...shadowStyle,
                        ...style,
                    }}
                >
                    <Pressable
                        onPress={onPress}
                        style={buttonStyles}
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
                </ImageBackground>
            </FontLoader>
        );
    }

    if (color === 'forrest') {
        return (
            <FontLoader>
                <ImageBackground source={require('../assets/forrest-button-bg.png')} resizeMode="cover" imageStyle={{ borderRadius: 8 }} style={{
                    ...shadowStyle,
                    ...style,
                }}>
                    <Pressable
                        onPress={onPress}
                        style={buttonStyles}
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
                </ImageBackground>
            </FontLoader>
        );
    }

    if (color === 'red') {
        return (
            <FontLoader>
                <ImageBackground source={require('../assets/red-button-bg.png')} resizeMode="cover" imageStyle={{ borderRadius: 8 }} style={{
                    ...shadowStyle,
                    ...style,
                }}>
                    <Pressable
                        onPress={onPress}
                        style={buttonStyles}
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
                </ImageBackground>
            </FontLoader>
        );
    }

    if (color === 'grey') {
        return (
            <FontLoader>
                <ImageBackground source={require('../assets/grey-button-bg.png')} resizeMode="cover" imageStyle={{ borderRadius: 8 }} style={{
                    ...shadowStyle,
                    ...style,
                }}>
                    <Pressable
                        onPress={onPress}
                        style={buttonStyles}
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
                </ImageBackground>
            </FontLoader>
        );
    }
}
