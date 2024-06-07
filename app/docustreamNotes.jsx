import { router, useLocalSearchParams } from 'expo-router';
import { View, Pressable, ScrollView } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useState, useMemo } from 'react';
import { getDocustreamDetails } from '../utils/async-storage';
import { getDSNotes } from '../api/docuvet';
import { X, Copy, Check } from 'phosphor-react-native';
import { FORREST, DEEPOCEAN } from '../constants/colors';
import Text from '../components/SexyText';
import FontLoader from '../components/FontLoader';
import PatientTag from '../components/docustreams/PatientTag';
import Handlebar from '../components/Handlebar';
import NotesSkeleton from '../components/docustreams/NotesSkeleton';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import _ from 'lodash';


function Field({ field, fieldsLength }) {
    return (
        <View style={{ paddingBottom: 6 }}>
            {field.field.format !== 'One Line' && (
                <View>
                    <Text
                        type="Bold"
                        style={{
                            letterSpacing: -0.05,
                            fontSize: 16,
                            color: DEEPOCEAN,
                            marginTop: 8,
                            display:
                                fieldsLength >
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
                        }}
                    >
                        {field.value.trim().replace(/\*/g, '-')}
                    </Text>
                </View>
            )}
            {field.field.format === 'One Line' && (
                <View style={{ marginTop: 8 }}>
                    <Text>
                        <Text type="Bold" style={{
                            fontSize: 16,
                            color: DEEPOCEAN,
                            display: fieldsLength > 1 ? 'flex' : 'none',
                        }}>
                            {`${field.field.title}:`}{' '}
                        </Text>
                        <Text style={{ color: '#413f40', fontSize: 15 }}>{field.value.trim().replace(/\*/g, '-')}</Text>
                    </Text>
                </View>
            )}
        </View>
    );
}

function Section({ section }) {
    if (section.fields.length === 0) return null;

    const alphabeticalFields = useMemo(() => {
        return _.sortBy(section.fields, ['field.title']);
    }, [section.fields]);

    return (
        <View style={{ marginBottom: 8 }}>
            <View style={{ borderBottomColor: '#c7c7c7', borderBottomWidth: 1.5 }}>
                <Text
                    type="Bold"
                    style={{
                        color: FORREST,
                        fontSize: 20,
                        letterSpacing: -0.1,
                    }}
                >
                    {section.name}
                </Text>
            </View>
            <View style={{ marginBottom: 12 }}>
                {alphabeticalFields.map(
                    (field, index) => {
                        return (
                            <Field key={index} field={field} fieldsLength={section.fields.length} />
                        );
                    }
                )}
            </View>
        </View>
    );
}

export default function Notes() {
    const { docustreamId } = useLocalSearchParams();
    const [clipboardText, setClipboardText] = useState('');
    const [showCopy, setShowCopy] = useState(true);

    const { data, isPending, isSuccess } = useQuery({
        queryKey: ['docustreamNotesAndDetails', docustreamId],
        queryFn: async () => {
            const docuStream = await getDocustreamDetails();
            const {
                note_sections: sections
            } = await getDSNotes(docuStream.id);

            const copyableText = sections.reduce((sectionText, section) => {
                sectionText += `# ${section.name}\n`;
                sectionText += section.fields.reduce((fieldText, field) => {
                    if (section.fields.length !== 1) {
                        fieldText += `${field.field.title}:`;
                    }

                    if (field.field.format === 'One Line') {
                        fieldText += ` ${field.value.trim().replace(/\*/g, '-')}\n`;
                    } else if (section.fields.length === 1) {
                        fieldText += `${field.value.trim().replace(/\*/g, '-')}\n`;
                    } else {
                        fieldText += `\n${field.value.trim().replace(/\*/g, '-')}\n`;
                    }

                    return fieldText;
                }, '');
                sectionText += '\n';

                return sectionText;
            }, '');

            setClipboardText(copyableText);

            return { sections, docuStream };
        },
    });

    return (
        <FontLoader>
            <View
                style={{
                    flex: 1,
                    flexDirection: 'column',
                    paddingHorizontal: 20,
                    backgroundColor: 'white'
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
                    {isPending && <NotesSkeleton />}
                    {isSuccess && data && (
                        <View>
                            <PatientTag
                                name={data.docuStream.patient ? data.docuStream.patient.name : data.docuStream.inferred_patient_name}
                                species={data.docuStream.patient ? data.docuStream.patient.species.name : data.docuStream.inferred_patient_species}
                                icon_int={data.docuStream.patient ? data.docuStream.patient.icon_int : null}
                            />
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
                                        {data.docuStream.appointment_type.title}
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
                                    <View style={{ flex: 1, paddingBottom: 300 }}>
                                        {data.sections.map((section, index) => {
                                            return (
                                                <Section
                                                    key={index}
                                                    section={section}
                                                />
                                            );
                                        })}
                                    </View>
                                </ScrollView>
                            </View>
                        </View>
                    )}
                </View>
            </View>
        </FontLoader>
    );
}
