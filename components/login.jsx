import { View, Text } from 'react-native';
import { TextInput, Button } from 'react-native-paper';
import { useState } from 'react';
import { signin } from '../api/id';
import { setItem } from '../utils/async-storage';
import { router } from 'expo-router';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleSignin = async () => {
        const {
            account,
            keychain: {
                key
            }
        } = await signin(email, password);

        await Promise.all(
            setItem('account', account),
            setItem('token', key)
        );

        router.replace('onboard');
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