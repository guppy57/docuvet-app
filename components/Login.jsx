import {
    StyleSheet,
    View,
    Text,
    Keyboard,
    TouchableWithoutFeedback,
    Linking
} from 'react-native';
import TextInput from './form/TextInput'
// TODO: remove and replace uses with native react-native components
import Button from './form/Button'
import { useState } from 'react';
import { signin } from '../api/id';
import {
    setKreativeIdToken,
    setAccount
} from '../utils/async-storage';
import { router } from 'expo-router';
import { ArrowLineUpRight } from 'phosphor-react-native';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSignin = async () => {
        if (!email || !password) {
            setLoading(false);
            return setErrorMessage('Please enter a valid email and password');
        }

        const signinData = await signin(email.toLowerCase(), password);
        const { error } = signinData;

        if (error) {
            return setErrorMessage('We weren\'t able to sign you in. Please check your email and password and try again.');
        }

        const {
            account,
            keychain: {
                key
            }
        } = signinData;

        // FAQ: why not just use Promise.all? React Native is single threaded
        await setAccount(account);
        await setKreativeIdToken(key);
        setLoading(false);

        router.replace('(tabs)');
    };

    return (
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View
                style={styles.container}
            >
                <Text style={styles.bigAndBold}>Sign in to your account</Text>
                <Text style={styles.greyText} >and continue to Kreative DocuVet</Text>
                <TextInput
                    label='Email'
                    value={email}
                    onChangeText={text => setEmail(text)}
                    style={styles.signInField}
                    mode='outlined'
                />
                <TextInput
                    label='Password'
                    value={password}
                    secureTextEntry={true}
                    onChangeText={text => setPassword(text)}
                    style={[styles.signInField, styles.verticalMargin]}
                    mode='outlined'
                />
                <Button
                    mode='contained'
                    buttonColor='black'
                    textColor='white'
                    onPress={async () => {
                        setLoading(true);
                        await handleSignin();
                        setLoading(false);
                    }}
                    contentStyle={{
                        width: 350,
                        height: 60,
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}
                    style={styles.verticalMargin}
                    disabled={loading}
                >
                    <Text style={styles.signInButtonText}>Sign in and continue</Text>
                </Button>
                <Text style={{
                    color: 'red',
                    textAlign: 'center',
                    paddingHorizontal: 20,
                }}>
                    {errorMessage}
                </Text>
                <Text>Forgot your password?&nbsp;
                    <Text
                        style={styles.greyText}
                        onPress={() => {
                            Linking.openURL('https://id.kreativeusa.com/forgot_password?aidn=289473');
                        }}
                    >
                        Reset it here <ArrowLineUpRight size={16} />
                    </Text>
                </Text>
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
    signInField: {
        width: 350,
        height: 48,
    },
    signInButtonText: {
        fontSize: 20
    },
    verticalMargin: {
        marginVertical: '2%',
    },
    bigAndBold: {
        fontSize: 30,
        fontWeight: 'bold'
    },
    greyText: {
        color: '#5B5A5B'
    }
});
