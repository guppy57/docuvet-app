import {
    View,
    Text,
    Linking
} from 'react-native';

export default function Error() {
    return (
        <View style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
        }}>
            <Text style={{
                fontSize: 24,
            }}>Something went wrong 😅</Text>
            <Text
                style={{
                    color: '#5B5A5B'
                }}
                onPress={() => {
                    Linking.openURL('https://support.kreativeusa.com/docuvet/');
                }}
            >
                Contact Support
            </Text>
        </View>
    );
}