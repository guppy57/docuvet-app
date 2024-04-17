import {
    View,
    Text,
    Linking
} from 'react-native';

export default function Forbidden() {
    return (
        <View style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
        }}>
            <Text style={{
                fontSize: 24,
            }}>You aren&apos;t allowed to do that! 😅</Text>
            <Text
                style={{
                    color: '#5B5A5B'
                }}
                onPress={() => {
                    Linking.openURL('https://support.kreativeusa.com/docuvet/');
                }}
            >
                Something wrong? Contact Support
            </Text>
        </View>
    );
}