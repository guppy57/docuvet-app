import { StyleSheet, View, Text, Keyboard, TouchableWithoutFeedback } from 'react-native';
import { TextInput, Button } from 'react-native-paper';
import { useState } from 'react';
import { signin } from '../api/id';
import { setItem } from '../utils/async-storage';
import { router } from 'expo-router';
import { centerItems } from '../styles/layout';
import { LinearGradient } from 'expo-linear-gradient';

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

        router.replace('(tabs)');
    };

    return (
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <LinearGradient
                style={styles.container}
                colors={['#0B7E5B', '#09EAEA']}
            >
                <TextInput
                    label='Email'
                    value={email}
                    onChangeText={text => setEmail(text)}
                    style={styles.loginInput}
                />
                <TextInput
                    label='Password'
                    value={password}
                    secureTextEntry={true}
                    onChangeText={text => setPassword(text)}
                    style={styles.loginInput}
                />
                <Button
                    mode='elevated'
                    onPress={handleSignin}
                    style={styles.loginInput}
                >
                    <Text>Let me in!</Text>
                </Button>
            </LinearGradient>
        </TouchableWithoutFeedback>
    );
}

const styles = StyleSheet.create({
    container: {
        ...centerItems,
        height: '66%',
    },
    loginInput: {
        width: '80%',
        marginVertical: '2%',
    },
});
