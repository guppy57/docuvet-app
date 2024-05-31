import {
    View,
    Linking,
    Pressable,
    TextInput,
    ActivityIndicator,
    Dimensions,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import axios from 'axios';
import Text from '../components/SexyText';
import FontLoader from '../components/FontLoader';
import Handlebar from '../components/Handlebar';
import { X, SealWarning, ArrowLeft, Key } from 'phosphor-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { CHERRY, FORREST } from '../constants/colors';
import { useState } from 'react';
import { getAccount } from '../utils/async-storage';
import * as Sentry from '@sentry/react-native';
import * as Haptics from 'expo-haptics';

export default function Error() {
    const [level, setLevel] = useState('low');
    const [feedback, setFeedback] = useState('');
    const { referringPage, errorMessage } = useLocalSearchParams();
    const [loading, setLoading] = useState(false);
    const windowHeight = Dimensions.get('window').height;

    const handleSubmit = async () => {
        setLoading(true);
        const account = await getAccount();

        const body = {
            level,
            feedback,
            ksn: account.ksn,
            email: account.email,
            referringPage: referringPage || '',
            errorMessage: errorMessage || '',
        };

        try {
            await axios.post('https://kreativedocuvet.com/api/report-error', body);
        } catch (error) {
            Sentry.captureException(error);
        }

        setLoading(false);
        router.back();
    };

    return (
        <FontLoader>
            <LinearGradient
                colors={['#f0f0f0', '#f0f0f0']}
                style={{
                    flex: 1,
                    flexDirection: 'column',
                    paddingHorizontal: 20,
                }}
            >
                <Handlebar rgba={'rgba(0,0,0,0.2)'} />
                <View style={{ marginTop: 16 }}>
                    <View
                        style={{
                            flexDirection: 'row',
                            marginBottom: 16,
                            justifyContent: 'space-between',
                            alignItems: 'center',
                        }}
                    >
                        <View style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                        }}>
                            <SealWarning weight="bold" size={24} style={{ color: CHERRY, marginRight: 6 }} />
                            <Text
                                type='Medium'
                                style={{
                                    letterSpacing: -0.3,
                                    fontSize: 18,
                                    textAlign: 'center',
                                    color: CHERRY,
                                }}
                            >
                                Whoops
                            </Text>
                        </View>
                        <Pressable
                            onPress={async () => {
                                await Haptics.selectionAsync();
                                router.back();
                            }}
                        >
                            <X
                                weight={'bold'}
                                size={18}
                                style={{
                                    paddingRight: 30,
                                    marginBottom: -8,
                                    color: '#5B5A5B',
                                }}
                            />
                        </Pressable>
                    </View>
                </View>
                <KeyboardAwareScrollView behavior="padding" style={{ flex: 1 }}>
                    <View style={{ paddingTop: windowHeight < 900 ? 12 : 48 }}>
                        <Text type="Bold" style={{ fontSize: windowHeight < 900 ? 28 : 38, color: CHERRY, letterSpacing: -0.8, lineHeight: windowHeight < 900 ? 32 : 40 }}>
                            Something went {'\n'}wrong on our end.
                        </Text>
                        <Text type="Medium" style={{ fontSize: windowHeight < 900 ? 16 : 18, color: 'rgba(0,0,0,0.7)', letterSpacing: -0.4, marginTop: 12 }}>
                            We apologize for the hang up. Using the button below, you can report the issue to our team and get back to the app.
                        </Text>
                        <View style={{ paddingVertical: 16, flexDirection: 'row' }}>
                            <Pressable onPress={async () => {
                                await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                                setLevel('low');}
                            } style={{
                                flex: 1,
                                padding: windowHeight < 900 ? 14 : 16,
                                borderColor: '#1F9ED4',
                                borderWidth: 1,
                                marginRight: 2,
                                borderRadius: 12,
                                backgroundColor: '#DFF5FF',
                                opacity: level === 'low' ? 1 : 0.5,
                                shadowColor: '#1F9ED4',
                                shadowOffset: {
                                    width: 0,
                                    height: 3,
                                },
                                shadowOpacity: level === 'low' ? 0.50 : 0,
                                shadowRadius: 4.65,
                                elevation: 7,
                            }}>
                                <Text type="Bold" style={{ fontSize: 18, color: '#1F9ED4', letterSpacing: -0.4, paddingBottom: 6 }}>
                                    Low
                                </Text>
                                <Text type="Medium" style={{ fontSize: 16, color: '#1F9ED4', letterSpacing: -0.4 }}>
                                    Something is a little off.
                                </Text>
                            </Pressable>
                            <Pressable onPress={async () => {
                                await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                                setLevel('medium');
                            }} style={{
                                flex: 1,
                                padding: windowHeight < 900 ? 14 : 16,
                                borderColor: '#E98610',
                                borderWidth: 1,
                                marginHorizontal: 2,
                                borderRadius: 12,
                                backgroundColor: '#FFF6F6',
                                opacity: level === 'medium' ? 1 : 0.5,
                                shadowColor: '#E98610',
                                shadowOffset: {
                                    width: 0,
                                    height: 3,
                                },
                                shadowOpacity: level === 'medium' ? 0.50 : 0,
                                shadowRadius: 4.65,
                                elevation: 7,
                            }}>
                                <Text type="Bold" style={{ fontSize: 18, color: '#E98610', letterSpacing: -0.4, paddingBottom: 6 }}>
                                    Medium
                                </Text>
                                <Text type="Medium" style={{ fontSize: 16, color: '#E98610', letterSpacing: -0.4 }}>
                                    I&apos;m annoyed but I&apos;ll live.
                                </Text>
                            </Pressable>
                            <Pressable onPress={async () => {
                                await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                                setLevel('high');
                            }} style={{
                                flex: 1,
                                padding: windowHeight < 900 ? 14 : 16,
                                borderColor: '#DF1D1D',
                                borderWidth: 1,
                                marginLeft: 2,
                                borderRadius: 12,
                                backgroundColor: '#FFF6F6',
                                opacity: level === 'high' ? 1 : 0.5,
                                shadowColor: '#DF1D1D',
                                shadowOffset: {
                                    width: 0,
                                    height: 3,
                                },
                                shadowOpacity: level === 'high' ? 0.50 : 0,
                                shadowRadius: 4.65,
                                elevation: 7,
                            }}>
                                <Text type="Bold" style={{ fontSize: 18, color: '#DF1D1D', letterSpacing: -0.4, paddingBottom: 6 }}>
                                    High
                                </Text>
                                <Text type="Medium" style={{ fontSize: 16, color: '#DF1D1D', letterSpacing: -0.4 }}>
                                    I can&apos;t use DocuVet.
                                </Text>
                            </Pressable>
                        </View>
                        <TextInput
                            multiline={true}
                            numberOfLines={5}
                            placeholder='I just thought you should know...'
                            value={feedback}
                            onChangeText={setFeedback}
                            style={{
                                fontSize: windowHeight < 900 ? 16 : 18,
                                paddingTop: 16,
                                padding: 16,
                                borderColor: '#E7E7E7',
                                borderWidth: 1,
                                borderRadius: 8,
                                backgroundColor: 'white',
                                height: windowHeight < 900 ? 136 : 200,
                                textAlignVertical: 'top'
                            }}
                        />
                    </View>
                </KeyboardAwareScrollView>
                <View style={{
                    position: 'absolute',
                    bottom: windowHeight < 900 ? 24 : 42,
                    left: 20,
                    right: 20,
                }}>
                    {windowHeight >= 900 && (
                        <Pressable
                            onPress={async () => {
                                await await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Rigid);
                                Linking.openURL('https://support.kreativeusa.com/docuvet/');
                            }}
                            style={{
                                flex: 1,
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContent: 'center',
                                paddingHorizontal: 24,
                                paddingVertical: 21,
                                backgroundColor: 'white',
                                color: '#413F40',
                                borderRadius: 300,
                                borderColor: '#E7E7E7',
                                borderWidth: 1,
                            }}
                        >
                            <Text
                                type="Medium"
                                style={{
                                    fontSize: 17,
                                    marginLeft: 8,
                                    letterSpacing: -0.4,
                                    color: '#333333',
                                }}
                            >
                                Contact Kreative Support
                            </Text>
                        </Pressable>
                    )}
                    <Pressable
                        onPress={async () => {
                            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
                            await handleSubmit();
                        }}
                        style={{
                            flex: 1,
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginTop: 12,
                            paddingHorizontal: 24,
                            paddingVertical: 21,
                            backgroundColor: FORREST,
                            borderRadius: 300,
                            shadowColor: 'rgba(0,0,0,1)',
                            shadowOffset: {
                                width: 0,
                                height: 3,
                            },
                            shadowOpacity: 0.45,
                            shadowRadius: 4.65,
                            elevation: 7,
                        }}
                    >
                        {!loading && (
                            <View style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}>
                                <ArrowLeft weight="bold" style={{ color: 'white' }} />
                                <Text
                                    type="Bold"
                                    style={{
                                        fontSize: 17,
                                        marginLeft: 12,
                                        letterSpacing: -0.4,
                                        color: 'white',
                                    }}
                                >
                                    Report error and go back
                                </Text>
                            </View>
                        )}
                        {loading && (
                            <View style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}>
                                <ActivityIndicator color="white" />
                                <Text
                                    type="Bold"
                                    style={{
                                        fontSize: 17,
                                        marginLeft: 12,
                                        letterSpacing: -0.4,
                                        color: 'white',
                                    }}
                                >
                                    Reporting bug...
                                </Text>
                            </View>
                        )}
                    </Pressable>
                    {windowHeight < 900 && (
                        <Pressable
                            onPress={async () => {
                                await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Rigid);
                                Linking.openURL('https://support.kreativeusa.com/docuvet/');
                            }}
                            style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContent: 'center',
                                paddingTop: 20,
                                color: '#413F40',
                                marginTop: 12,
                                marginBottom: 12,
                            }}
                        >
                            <Text
                                type="Medium"
                                style={{
                                    fontSize: 17,
                                    marginLeft: 8,
                                    letterSpacing: -0.4,
                                    color: '#333333',
                                }}
                            >
                                Contact Kreative Support
                            </Text>
                        </Pressable>
                    )}
                </View>
            </LinearGradient>
        </FontLoader>
    );
}