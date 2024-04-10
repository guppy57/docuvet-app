import { TextInput } from 'react-native-paper';

export default function DocuvetTextInput(props) {
    return (
        <TextInput
            {...props}
            theme={{ roundness: 10 }}
        />
    );
}
