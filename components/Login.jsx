import {
    StyleSheet,
    View,
    Keyboard,
    TouchableWithoutFeedback,
    Linking,
    Image,
} from 'react-native';
import Text from './SexyText';
import FontLoader from './FontLoader';
import TextInput from './form/TextInput';
// TODO: remove and replace uses with native react-native components
import Button from './form/Button';
import { useState } from 'react';
import { signin } from '../api/id';
import { getCurrentUser as getCurrentUser } from '../api/docuvet';
import {
    setKreativeIdToken,
    setAccount,
    setCurrentUser,
    setClinic
} from '../utils/async-storage';
import { router } from 'expo-router';
import { ArrowLineUpRight } from 'phosphor-react-native';
import { useQueryClient } from '@tanstack/react-query';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const queryClient = useQueryClient();

    const handleSignin = async () => {
        if (!email || !password) {
            setLoading(false);
            return setErrorMessage('Please enter a valid email and password');
        }

        const signinData = await signin(email.toLowerCase(), password);
        const { error } = signinData;

        if (error) {
            return setErrorMessage(
                'We weren\'t able to sign you in. Please check your email and password and try again.'
            );
        }

        await queryClient.resetQueries();

        const {
            account,
            keychain: { key },
        } = signinData;

        // FAQ: why not just use Promise.all? React Native is single threaded
        await setAccount(account);
        await setKreativeIdToken(key);

        const {
            veterinarian: currentuser,
            clinic
        } = await getCurrentUser();

        await setCurrentUser(currentuser);
        await setClinic(clinic);
        setLoading(false);

        router.replace('(tabs)');
    };

    return (
        <FontLoader>
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <View style={styles.container}>
                    <View style={{ height: 100, width: 250 }}>
                        <Image
                            source={require('../assets/kdv-hybrid.png')}
                            style={{
                                flex: 1,
                                width: null,
                                height: null,
                                resizeMode: 'contain',
                            }}
                        />
                    </View>
                    <Text type="Bold" style={{ fontSize: 32, letterSpacing: -0.5 }}>
                        Sign in to your account
                    </Text>
                    <Text
                        type="Medium"
                        style={{
                            fontSize: 18,
                            color: 'rgba(0,0,0,0.6)',
                            letterSpacing: -0.2,
                            marginTop: 8,
                            marginBottom: 12,
                        }}
                    >
                        and continue to Kreative DocuVet
                    </Text>
                    <TextInput
                        label="Email"
                        value={email}
                        onChangeText={(text) => setEmail(text)}
                        style={styles.signInField}
                        mode="outlined"
                    />
                    <TextInput
                        label="Password"
                        value={password}
                        secureTextEntry={true}
                        onChangeText={(text) => setPassword(text)}
                        style={[styles.signInField, styles.verticalMargin]}
                        mode="outlined"
                    />
                    <Button
                        mode="contained"
                        buttonColor="black"
                        textColor="white"
                        onPress={async () => {
                            setLoading(true);
                            await handleSignin();
                            setLoading(false);
                        }}
                        contentStyle={{
                            width: 350,
                            height: 60,
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                        style={{ marginVertical: 8, borderRadius: 200, paddingVertical: 4 }}
                        disabled={loading}
                    >
                        <Text type="Medium" style={{ fontSize: 20, letterSpacing: -0.3 }}>
                            Sign in and continue
                        </Text>
                    </Button>
                    <Text
                        style={{
                            color: 'red',
                            textAlign: 'center',
                            paddingHorizontal: 20,
                        }}
                    >
                        {errorMessage}
                    </Text>
                    <Text
                        type="Medium"
                        style={{
                            fontSize: 18,
                            color: 'rgba(0,0,0,0.6)',
                            letterSpacing: -0.2,
                            marginTop: 8,
                            marginBottom: 12,
                        }}
                    >
                        Forgot your password?&nbsp;
                        <Text
                            type="Bold"
                            onPress={() => {
                                Linking.openURL(
                                    'https://id.kreativeusa.com/forgot_password?aidn=289473'
                                );
                            }}
                        >
                            Reset it here <ArrowLineUpRight size={16} />
                        </Text>
                    </Text>
                </View>
            </TouchableWithoutFeedback>
        </FontLoader>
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
        fontSize: 20,
    },
    verticalMargin: {
        marginVertical: '2%',
    },
    bigAndBold: {
        fontSize: 30,
        fontWeight: 'bold',
    },
    greyText: {
        color: '#5B5A5B',
    },
});
