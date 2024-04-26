import { router } from 'expo-router';
import { View, Pressable, ScrollView } from 'react-native';
import Text from '../components/SexyText';
import FontLoader from '../components/FontLoader';
import { useState, useEffect } from 'react';
import { getDocustreamDetails } from '../utils/async-storage';
import { getDSTranscript } from '../api/docuvet';
import { X } from 'phosphor-react-native';
import Handlebar from '../components/Handlebar';
import TranscriptSkeleton from '../components/docustreams/TranscriptSkeleton';
import { FORREST } from '../constants/colors';
import PatientTag from '../components/docustreams/PatientTag';
import { LinearGradient } from 'expo-linear-gradient';

function FormattedText({ text }) {
    const newText = text.split('\n').map((str, index) => {
        if (str.length === 12) return null;
        return (
            <Text key={index} style={{ marginBottom: 8, fontSize: 17 }}>
                <Text type='Bold' style={{ color: FORREST }}>
                    {str.slice(0, 13).replace('_', ' ')}
                </Text>
                {str.slice(13, str.length)}
            </Text>
        );
    });

    return newText;
}

export default function Transcript() {
    const [transcript, setTranscript] = useState(null);
    const [patient, setPatient] = useState(null);

    useEffect(() => {
        async function fetchTranscript() {
            const docuStream = await getDocustreamDetails();
            if (!docuStream) return;
            const dsTranscript = await getDSTranscript(docuStream.id);
            setTranscript(dsTranscript.transcript);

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
        fetchTranscript();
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
                {!transcript && !patient && <TranscriptSkeleton />}
                {transcript && patient && (
                    <View style={{ marginTop: 16 }}>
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
                Transcript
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
                                        marginRight: -20,
                                        marginBottom: -4,
                                        color: '#5B5A5B',
                                    }}
                                />
                            </Pressable>
                        </View>
                        {patient.name && <PatientTag name={patient.name} species={patient.species} icon_int={patient.icon_int} />}
                        <ScrollView style={{ marginTop: 24 }}>
                            <View style={{ paddingBottom: 200 }}>
                                <FormattedText text={transcript} />
                            </View>
                        </ScrollView>
                    </View>
                )}
            </LinearGradient>
        </FontLoader>
    );
}
