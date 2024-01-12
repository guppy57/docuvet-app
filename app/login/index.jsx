import {View, Text} from 'react-native';
import { TextInput } from 'react-native-paper';
import {useState} from 'react';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    return (
        <View>
            <Text>Login</Text>
            <TextInput
                label='Email'
                value={email}
                onChangeText={text => setEmail(text)}
            />
            <TextInput
                label='Password'
                value={password}
                onChangeText={text => setPassword(text)}
            />
        </View>
    );
}