import _ from 'lodash';
import { router, useLocalSearchParams } from 'expo-router';
import { View, Pressable, ScrollView } from 'react-native';
import Text from '../components/SexyText';
import FontLoader from '../components/FontLoader';
import { useState, useEffect } from 'react';
import { getDocustreamDetails } from '../utils/async-storage';
import { getDSEmail } from '../api/docuvet';
import { X, Copy, Check } from 'phosphor-react-native';
import Handlebar from '../components/Handlebar';
import TranscriptSkeleton from '../components/docustreams/TranscriptSkeleton';
import PatientTag from '../components/docustreams/PatientTag';
import { LinearGradient } from 'expo-linear-gradient';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { useQuery } from '@tanstack/react-query';

export default function Email() {
    const { docustreamId } = useLocalSearchParams();
    const [clipboardText, setClipboardText] = useState('');
    const [showCopy, setShowCopy] = useState(true);

    const { data, isLoading, isSuccess } = useQuery({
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
            <LinearGradient
                colors={['#f0f0f0', '#f0f0f0']}
                style={{
                    flex: 1,
                    flexDirection: 'column',
                    paddingHorizontal: 20,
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
                            onPress={() => {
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
                    {isLoading && <TranscriptSkeleton />}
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
                            <View style={{ marginTop: 24, marginBottom: 100 }}>
                                <ScrollView>
                                    <View style={{ flex: 1, paddingBottom: 200 }}>
                                        <Text style={{ fontSize: 16 }}>{data?.email}</Text>
                                    </View>
                                </ScrollView>
                            </View>
                        </View>
                    )}
                </View>
            </LinearGradient>
        </FontLoader>
    );
}
