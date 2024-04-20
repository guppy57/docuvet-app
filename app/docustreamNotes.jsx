import _ from 'lodash';
import { router } from 'expo-router';
import { View, Pressable, ScrollView } from 'react-native';
import Text from '../components/SexyText';
import FontLoader from '../components/FontLoader';
import { useState, useEffect } from 'react';
import { getDocustreamDetails } from '../utils/async-storage';
import { getDSNotes } from '../api/docuvet';
import { X, Copy, Check } from 'phosphor-react-native';
import Handlebar from '../components/Handlebar';
import TranscriptSkeleton from '../components/docustreams/TranscriptSkeleton';
import { FORREST, DEEPOCEAN } from '../constants/colors';
import PatientTag from '../components/docustreams/PatientTag';
import { LinearGradient } from 'expo-linear-gradient';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';

export default function Notes() {
    const [notesAndSections, setNotesAndSections] = useState(null);
    const [patient, setPatient] = useState(null);
    const [apptType, setApptType] = useState(null);
    const [clipboardText, setClipboardText] = useState('');
    const [showCopy, setShowCopy] = useState(true);

    useEffect(() => {
        async function fetchNotes() {
            const docuStream = await getDocustreamDetails();
            if (!docuStream) return;
            const dsNotesAndSections = await getDSNotes(docuStream.id);

            let textToCopy = '';

            dsNotesAndSections.sections.forEach((section) => {
                textToCopy += `\n\n# ${section.title}`;
                dsNotesAndSections.notes.forEach((note) => {
                    if (note.field.section_id === section.id) {
                        textToCopy += `\n\n${note.field.title}:\n${
                            note.value.includes('NA') || note.value.includes('N/A')
                                ? 'Not mentioned'
                                : note.value.trim().replace(/\*/g, '-')
                        }`;
                    }
                });
            });

            setClipboardText(textToCopy);

            setNotesAndSections(dsNotesAndSections);
            setApptType(docuStream.appointment_type.title);
            setPatient({
                name: docuStream.inferred_patient_name,
                species: docuStream.inferred_patient_species,
            });
        }
        fetchNotes();
    }, []);

    function getGroupedRecords() {
        const groupedRecords = _.groupBy(
            notesAndSections.notes,
            'field.section_id'
        );
        return groupedRecords;
    }

    function getSortedSections() {
        const sortedSections = _.sortBy(notesAndSections.sections, (item) =>
            item.title.toLowerCase()
        );
        return sortedSections;
    }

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
                {!notesAndSections && !patient && !apptType && <TranscriptSkeleton />}
                {notesAndSections && patient && apptType && (
                    <View style={{ marginTop: 16, flexDirection: 'column' }}>
                        <View
                            style={{
                                flexDirection: 'row',
                                marginBottom: 16,
                            }}
                        >
                            <View style={{ flex: 1 }} />
                            <Text
                                type="Medium"
                                style={{
                                    flex: 4,
                                    letterSpacing: -0.3,
                                    fontSize: 18,
                                    textAlign: 'center',
                                }}
                            >
                AI Notes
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
                        {patient.name && (
                            <PatientTag name={patient.name} species={patient.species} />
                        )}
                        <View style={{ marginTop: 24, marginBottom: 100 }}>
                            <View
                                style={{
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    marginBottom: 16,
                                }}
                            >
                                <Text type="Bold" style={{ fontSize: 24 }}>
                                    {apptType}
                                </Text>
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
                            <ScrollView>
                                <View style={{ flex: 1, paddingBottom: 200 }}>
                                    {getSortedSections().map((section, index) => {
                                        return (
                                            <View key={index} style={{ marginBottom: 8 }}>
                                                <View style={{ borderBottomColor: '#c7c7c7', borderBottomWidth: 1.5 }}>
                                                    <Text
                                                        type="Bold"
                                                        style={{
                                                            color: FORREST,
                                                            fontSize: 20,
                                                            letterSpacing: 0.1,
                                                        
                                                        }}
                                                    >
                                                        {section.title}
                                                    </Text>
                                                </View>
                                                <View style={{ marginBottom: 12 }}>
                                                    {getGroupedRecords()[section.id].map(
                                                        (field, index) => {
                                                            return (
                                                                <View key={index} style={{ paddingBottom: 6 }}>
                                                                    <Text
                                                                        type="Bold"
                                                                        style={{
                                                                            fontSize: 16,
                                                                            color: DEEPOCEAN,
                                                                            marginTop: 8,
                                                                            display:
                                        getGroupedRecords()[section.id].length >
                                        1
                                            ? 'flex'
                                            : 'none',
                                                                        }}
                                                                    >
                                                                        {field.field.title}
                                                                    </Text>
                                                                    <Text
                                                                        style={{
                                                                            marginTop: 6,
                                                                            color: '#413f40',
                                                                            fontSize: 15,
                                                                            // whitespace-pre-line??
                                                                        }}
                                                                    >
                                                                        {field.value.includes('NA') ||
                                    field.value.includes('N/A') ? (
                                                                                <Text
                                                                                    style={{
                                                                                        fontStyle: 'italic',
                                                                                        color: '#6d6c6d',
                                                                                    }}
                                                                                >
                                        Not mentioned
                                                                                </Text>
                                                                            ) : (
                                                                                <Text>
                                                                                    {field.value.trim().replace(/\*/g, '-')}
                                                                                </Text>
                                                                            )}
                                                                    </Text>
                                                                </View>
                                                            );
                                                        }
                                                    )}
                                                </View>
                                            </View>
                                        );
                                    })}
                                </View>
                            </ScrollView>
                        </View>
                    </View>
                )}
            </LinearGradient>
        </FontLoader>
    );
}
