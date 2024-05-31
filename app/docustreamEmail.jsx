import { router, useLocalSearchParams } from 'expo-router';
import { View, Pressable, ScrollView, Dimensions } from 'react-native';
import Text from '../components/SexyText';
import FontLoader from '../components/FontLoader';
import { useState } from 'react';
import { getDocustreamDetails } from '../utils/async-storage';
import { getDSEmail } from '../api/docuvet';
import { X, Copy, Check, PaperPlaneTilt } from 'phosphor-react-native';
import Handlebar from '../components/Handlebar';
import EmailSkeleton from '../components/docustreams/EmailSkeleton';
import PatientTag from '../components/docustreams/PatientTag';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { FORREST } from '../constants/colors';
import { Linking } from 'react-native';

export default function Email() {
    const { docustreamId } = useLocalSearchParams();
    const [clipboardText, setClipboardText] = useState('');
    const [showCopy, setShowCopy] = useState(true);
    const windowHeight = Dimensions.get('window').height;

    const shadowStyle = {
        shadowColor: 'black',
        shadowOffset: {
            width: 0,
            height: 3,
        },
        shadowOpacity: 0.45,
        shadowRadius: 4.65,
        elevation: 7,
    };

    const { data, isPending, isSuccess } = useQuery({
        queryKey: ['docustreamEmailAndDetails', docustreamId],
        queryFn: async () => {
            const docuStream = await getDocustreamDetails();
            const email = await getDSEmail(docuStream.id);
            setClipboardText(email.email);

            return { email: email.email, docuStream };
        },
    });

    return (
        <FontLoader>
            <View
                style={{
                    flex: 1,
                    flexDirection: 'column',
                    paddingHorizontal: 20,
                    backgroundColor: 'white',
                }}
            >
                <Handlebar rgba={'rgba(0,0,0,0.2)'} />
                <View style={{ marginTop: 16, flexDirection: 'column' }}>
                    <View
                        style={{
                            flexDirection: 'row',
                            marginBottom: 16,
                        }}
                    >
                        <View style={{ flex: 1 }} />
                        <Text
                            type='Medium'
                            style={{
                                flex: 4,
                                letterSpacing: -0.3,
                                fontSize: 18,
                                textAlign: 'center',
                            }}
                        >
                Email
                        </Text>
                        <Pressable
                            style={{
                                flex: 1,
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                            onPress={async () => {
                                await Haptics.selectionAsync();
                                router.back();
                            }}
                        >
                            <X
                                weight={'bold'}
                                size={18}
                                style={{
                                    marginRight: -36,
                                    marginBottom: -4,
                                    color: '#5B5A5B',
                                }}
                            />
                        </Pressable>
                    </View>
                    {isPending && <EmailSkeleton />}
                    {isSuccess && data && (
                        <View>
                            <View
                                style={{
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    marginBottom: 4,
                                    marginTop: 12,
                                }}
                            >
                                <PatientTag
                                    name={data.docuStream.patient ? data.docuStream.patient.name : data.docuStream.inferred_patient_name}
                                    species={data.docuStream.patient ? data.docuStream.patient.species.name : data.docuStream.inferred_patient_species}
                                    icon_int={data.docuStream.patient ? data.docuStream.patient.icon_int : null}
                                />
                                {showCopy ? (
                                    <Pressable
                                        onPress={async () => {
                                            await Clipboard.setStringAsync(clipboardText);
                                            await Haptics.notificationAsync(
                                                Haptics.NotificationFeedbackType.Success
                                            );
                                            setShowCopy(false);
                                        }}
                                        style={{ padding: 4 }}
                                    >
                                        <Copy
                                            size={22}
                                            color={'#5B5A5B'}
                                            style={{ marginRight: 4 }}
                                        />
                                    </Pressable>
                                ) : (
                                    <View style={{ padding: 4 }}>
                                        <Check
                                            size={22}
                                            color={'#5B5A5B'}
                                            style={{ marginRight: 4 }}
                                        />
                                    </View>
                                )}
                            </View>
                            <View style={{ marginBottom: 200 }}>
                                <ScrollView contentContainerStyle={{ marginBottom: 100, marginTop: 24 }}>
                                    <View style={{ paddingBottom: 200 }}>
                                        <Text style={{ fontSize: 16 }}>{data?.email}</Text>
                                    </View>
                                </ScrollView>
                            </View>
                        </View>
                    )}
                </View>
                <LinearGradient
                    colors={['rgba(255,255,255,0)', 'rgba(255,255,255,1)']}
                    style={{
                        backgroundColor: 'transparent',
                        position: 'absolute',
                        bottom: 0,
                        right: 0,
                        left: 0,
                        paddingBottom: windowHeight ? 28 : 42,
                        paddingHorizontal: 20,
                        paddingTop: 48,
                    }}
                >
                    <Pressable
                        style={{
                            flex: 1,
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'center',
                            paddingHorizontal: 24,
                            paddingVertical: 21,
                            backgroundColor: FORREST,
                            color: 'black',
                            borderRadius: 300,
                            ...shadowStyle,
                        }}
                        onPress={async () => {
                            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
                            const body = data?.email
                                .split('\n')
                                .map((parts) => encodeURIComponent(parts))
                                .join('%0D%0A');

                            Linking.openURL(
                                `mailto:customer@example.com?body=${body}`
                            );
                        }}
                    >
                        <PaperPlaneTilt
                            weight={'bold'}
                            size={22}
                            color="white"
                        />
                        <Text
                            type="Bold"
                            style={{
                                fontSize: 17,
                                marginLeft: 8,
                                letterSpacing: -0.4,
                                color: 'white',
                            }}
                        >
                                    Open in your email app
                        </Text>
                    </Pressable>
                </LinearGradient>
            </View>
        </FontLoader>
    );
}
