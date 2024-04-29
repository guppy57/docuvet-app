import _ from 'lodash';
import { router } from 'expo-router';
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

export default function Email() {
    const [email, setEmail] = useState(null);
    const [patient, setPatient] = useState(null);
    const [clipboardText, setClipboardText] = useState('');
    const [showCopy, setShowCopy] = useState(true);

    useEffect(() => {
        async function fetchNotes() {
            const docuStream = await getDocustreamDetails();
            if (!docuStream) return;
            const _email = await getDSEmail(docuStream.id);
            setClipboardText(_email.email + '\n[Your name]');
            setEmail(_email.email);
            
            if (docuStream.patient) {
                setPatient({
                    name: docuStream.patient.name,
                    species: docuStream.patient.species.name,
                    icon_int: docuStream.patient.icon_int,
                });
            } else {
                setPatient({
                    name: docuStream.inferred_patient_name,
                    species: docuStream.inferred_patient_species,
                    icon_int: null,
                });
            }
        }
        fetchNotes();
    }, []);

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
                {!email && !patient && <TranscriptSkeleton />}
                {email && patient && (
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
                        <View
                            style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                marginBottom: 4,
                                marginTop: 12,
                            }}
                        >
                            {patient.name && (
                                <PatientTag name={patient.name} species={patient.species} icon_int={patient.icon_int} />
                            )}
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
                                    <Text style={{ fontSize: 16 }}>{email}</Text>
                                    <Text style={{ fontSize: 16 }}>[Your name]</Text>
                                </View>
                            </ScrollView>
                        </View>
                    </View>
                )}
            </LinearGradient>
        </FontLoader>
    );
}
