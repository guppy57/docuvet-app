import {
    View,
    Text,
    Pressable,
    ScrollView
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import {
    useState,
    useEffect,
    useMemo
} from 'react';
import { router } from 'expo-router';
import {
    Clipboard as ClipboardIcon,
    ArrowRight
} from 'phosphor-react-native';
import { getAppointmentPatientRecords } from '../api/docuvet';
import {
    getAppointmentPatientRecordsProps,
    setTranscriptProps
} from '../utils/async-storage';
import { createIconImage } from '../utils/icons';
import { sortBy } from 'lodash';
import Loading from '../components/Loading';


function separateEmptyFields(records) {
    const emptyFields = []
    const fields = [];

    records.forEach(record => {
        const {
            value,
            field: {
                title,
                section_id
            }
        } = record;
        const field = {
            title,
            section_id,
            // remove first occurence of "- " in value
            value: value.replace(/- /, '')
        };

        if (value && value !== 'NA') {
            fields.push(field);
        } else {
            emptyFields.push(field);
        }
    });

    return {
        fields: sortBy(fields, 'title'),
        emptyFields: sortBy(emptyFields, 'title')
    };
}

function makeFieldDisplayText(field) {
    const {
        title: field_title,
        value
    } = field;

    return `- ${field_title}: ${value}`;
}

export default function appointmentPatientRecords() {
    const [appointmentPatientRecords, setappointmentPatientRecords] = useState([]);
    const [sections, setSections] = useState([]);
    const [patient, setPatient] = useState({});
    const [appointmentId, setAppointmentId] = useState();
    const [loading, setLoading] = useState(true);
    const [copiedSectionIndex, setCopiedSectionIndex] = useState(-1);

    useEffect(() => {
        getAppointmentPatientRecordsProps().then(({ appointmentId, patient }) => {
            setPatient(patient);
            setAppointmentId(appointmentId);
            getAppointmentPatientRecords(appointmentId, patient.id).then(({ records, sections }) => {
                setappointmentPatientRecords(records);
                setSections(sections);
                setLoading(false);
            });
        });
    }, []);

    const sectionRecordsMap = useMemo(() => {
        if (sections.length === 0) {
            return {};
        }

        const sectionRecordsMap = sections.reduce((acc, section) => {
            acc[section.id] = [];
            return acc;
        }, {});

        const {
            fields,
            emptyFields
        } = separateEmptyFields(appointmentPatientRecords);

        [...fields, ...emptyFields].forEach(field => {
            const sectionId = field.section_id;
            sectionRecordsMap[sectionId].push(field);
        });

        return sectionRecordsMap;
    }, [appointmentPatientRecords, sections]);

    if (loading) {
        return <Loading />;
    }

    return (
        <ScrollView style={{
            paddingHorizontal: 16,
            paddingTop: 16,
            paddingBottom: 128
        }}>
            <Text style={{
                fontSize: 36,
                fontWeight: 'bold',
                marginBottom: 16,
            }}>
                Your medical record is ready for review 🥳
            </Text>
            <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginBottom: 16,
            }}>
                <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                }}>
                    {createIconImage(`patients/${patient.species.name.toLowerCase()}/${patient.species.name.toLowerCase()}_${patient.icon_int}.svg`, {
                        marginRight: 8,
                        width: 28,
                        height: 28,
                    })}
                    <Text style={{
                        color: 'black',
                        fontSize: 20,
                    }}>{patient.name}</Text>
                </View>
            </View>
            <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'flex-end',
                marginBottom: 16,
            }}>
                <Pressable
                    onPress={async () => {
                        await setTranscriptProps({ appointmentId: appointmentId, patientId: patient.id });
                        router.push('/appointmentPatientTranscript');
                    }}
                    style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'flex-end'
                    }}
                >
                    <Text style={{
                        color: '#9A999A',
                        fontSize: 16,
                    }}>Transcript </Text>
                    <ArrowRight size={16} color='#9A999A' />
                </Pressable>
            </View>
            {
                sections.map(({ title: sectionTitle, id: sectionId }, sectionIndex) => {
                    const sectionRecords = sectionRecordsMap[sectionId]
                    const copyableSectionRecordFields = sectionRecords.reduce((acc, field) => {
                        return `${acc}${makeFieldDisplayText(field)}\n`;
                    }, '');
                    const copyableSectionRecord = `${sectionTitle}\n${copyableSectionRecordFields}`;

                    return (
                        <View key={sectionId} style={{
                            marginBottom: 16,
                        }}>
                            <View style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContent: 'space-between'
                            }}>
                                <Text style={{
                                    fontSize: 20,
                                    fontWeight: 'bold',
                                }}>{sectionTitle}</Text>
                                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                    {copiedSectionIndex === sectionIndex && <Text style={{
                                        fontSize: 16
                                    }}>
                                        Copied!
                                    </Text>}
                                    <Pressable
                                        onPress={async () => {
                                            await Clipboard.setStringAsync(copyableSectionRecord);
                                            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                                            setCopiedSectionIndex(sectionIndex);
                                        }}
                                        style={{ padding: 4 }}
                                    >
                                        <ClipboardIcon size={20} weight='bold' />
                                    </Pressable>
                                </View>
                            </View>
                            {sectionRecordsMap[sectionId].map((field, fieldIndex) => {
                                return (
                                    <View key={fieldIndex} style={{
                                        marginVertical: 8,
                                    }}>
                                        <Text style={{
                                            fontSize: 16
                                        }}>{makeFieldDisplayText(field)}</Text>
                                    </View>
                                );
                            })}
                            {/* <Text style={{
                                fontSize: 16
                            }}>{field.value}</Text> */}
                        </View>
                    );
                })
            }
        </ScrollView>
    );
}
