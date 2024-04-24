import Text from './SexyText';
import FontLoader from './FontLoader';
import { DARK_GREY } from '../constants/colors';
import { View, TouchableOpacity } from 'react-native';
import { WifiSlash, ArrowClockwise } from 'phosphor-react-native';

export default function NoNetwork({ message, onTryAgain }) {
    const shadowStyle = {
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

    return (
        <FontLoader>
            <View style={{ flexDirection: 'column', justifyContent: 'center', alignItems: 'center', width: '90%' }}>
                <WifiSlash weight="bold" size={112} color={'rgba(14, 143, 104, 1)'} style={{ paddingBottom: 12 }} />
                <Text type="Black" style={{ fontSize: 52, letterSpacing: -0.08, color: 'rgba(14, 143, 104, 1)', paddingBottom: 12 }}>Oops!</Text>
                <Text type="Medium" style={{ fontSize: 20, letterSpacing: -0.03, color: 'rgba(65, 63, 64, 1)', textAlign: 'center' }}>{message}</Text>
                {onTryAgain && <TouchableOpacity
                    onPress={onTryAgain}
                    activeOpacity={0.7}
                    style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        paddingVertical: 12,
                        paddingHorizontal: 16,
                        backgroundColor: DARK_GREY,
                        borderRadius: 8,
                        marginTop: 24,
                        ...shadowStyle,
                    }}
                >
                    <ArrowClockwise size={24} color='white' weight="bold" />
                    <Text
                        type='Bold'
                        style={{
                            color: 'white',
                            letterSpacing: -0.02,
                            marginLeft: 8,
                            fontSize: 16,
                        }}
                    >
                        Try again
                    </Text>
                </TouchableOpacity>}
            </View>
        </FontLoader>
    );
}
