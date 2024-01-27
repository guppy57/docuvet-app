import { TextInput } from 'react-native-paper';
import { StyleSheet } from 'react-native';

export default function DocuvetTextInput(props) {
    return (
        <TextInput
            {...props}
            theme={{ roundness: 10 }}
        />
    );
}
