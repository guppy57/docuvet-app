import { View, Text } from 'react-native';
import { TextInput, Button } from 'react-native-paper';
import { useState } from 'react';
import { signin } from '../api/id';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleSignin = async () => {
        console.log(`Signing in with ${email} and ${password}`);

        const result = await signin(email, password);

        console.log(JSON.stringify(result));
    };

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
            <Button onPress={handleSignin}>
                <Text>Let me in!</Text>
            </Button>
        </View>
    );
}