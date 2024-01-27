import { StyleSheet, View, Text, Keyboard, TouchableWithoutFeedback } from 'react-native';
import TextInput from './form/TextInput'
import Button from './form/Button'
import { useState } from 'react';
import { signin } from '../api/id';
import { setItem } from '../utils/async-storage';
import { router } from 'expo-router';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleSignin = async () => {
        const signinData = await signin(email.toLowerCase(), password);

        // TODO: handle sign in errors

        const {
            account,
            keychain: {
                key
            }
        } = signinData;

        await Promise.all(
            setItem('account', account),
            setItem('token', key)
        );

        router.replace('(tabs)');
    };

    return (
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View
                style={styles.container}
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
                    mode='contained'
                    buttonColor='black'
                    textColor='white'
                    onPress={handleSignin}
                    contentStyle={{
                        width: 350,
                        height: 64,
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    <Text>Sign in and continue</Text>
                </Button>
            </View>
        </TouchableWithoutFeedback>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        height: '66%',
    },
    loginInput: {
        width: 350,
        height: 48,
        marginVertical: '2%',
    },
});
