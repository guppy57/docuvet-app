import {
    View,
    Linking,
    Pressable,
    Dimensions,
} from 'react-native';
import { ArrowLineLeft } from 'phosphor-react-native';
import Text from '../components/SexyText';
import FontLoader from '../components/FontLoader';
import { Prohibit } from 'phosphor-react-native';
import { FORREST } from '../constants/colors';
import { removeKreativeIdToken, removeAccount, removeCurrentUser, removeClinic } from '../utils/async-storage';
import { router, useNavigation } from 'expo-router';
import { StackActions } from '@react-navigation/native';
import { useQueryClient } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';

export default function Forbidden() {
    const queryClient = useQueryClient();
    const rootNavigation = useNavigation();
    const windowHeight = Dimensions.get('window').height;

    const goToLogin = () => {
        rootNavigation.dispatch(StackActions.popToTop());
        router.replace('/');
        queryClient.invalidateQueries({ queryKey: ['profileQuery'] });
    };

    return (
        <FontLoader>
            <View style={{
                flex: 1,
                flexDirection: 'column',
                paddingHorizontal: 24,
                paddingTop: windowHeight < 700 ? 36 : 64,
            }}>
                <View
                    style={{
                        flexDirection: 'row',
                        marginBottom: 16,
                    }}
                >
                    <Text
                        type='Medium'
                        style={{
                            flex: 4,
                            letterSpacing: -0.3,
                            fontSize: 18,
                            textAlign: 'center',
                        }}
                    >
                Unauthorized Access
                    </Text>
                </View>
                <View style={{
                    flex: windowHeight < 900 ? 0.6 : 0.75,
                    justifyContent: 'center',
                    alignItems: 'center',
                }}>
                    <Prohibit weight="bold" size={windowHeight < 900 ? 112 : 164} style={{ color: FORREST }} />
                    <Text type="Bold" style={{ fontSize: windowHeight < 900 ? 30 : 36, color: FORREST, textAlign: 'center', letterSpacing: -0.8, marginBottom: 16 }}>
                      You don&apos;t have access to Kreative DocuVet
                    </Text>
                    <Text type="Medium" style={{ fontSize: windowHeight < 900 ? 18 : 20, color: 'rgba(0,0,0,0.7)', textAlign: 'center', letterSpacing: -0.5 }}>
                      Your account currently doesn&apos;t have access to the mobile app. If you believe this is an error, please send us a message or contact your administrator.
                    </Text>
                </View>
                <View style={{
                    position: 'absolute',
                    bottom: 42,
                    left: 20,
                    right: 20,
                }}>
                    <Pressable
                        onPress={async () => {
                            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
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
                    <Pressable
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
                        onPress={async () => {
                            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
                            await removeKreativeIdToken();
                            await removeAccount();
                            await removeCurrentUser();
                            await removeClinic();
                            goToLogin();
                        }}
                    >
                        <ArrowLineLeft weight="bold" style={{ color: 'white' }} />
                        <Text
                            type="Bold"
                            style={{
                                fontSize: 17,
                                marginLeft: 12,
                                letterSpacing: -0.4,
                                color: 'white',
                            }}
                        >                            
                            Logout of Kreative DocuVet
                        </Text>
                    </Pressable>
                </View>
            </View>
        </FontLoader>
    );
}