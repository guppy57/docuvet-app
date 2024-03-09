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
import {
    Clipboard as ClipboardIcon,
} from 'phosphor-react-native';
import { getAppointmentPatientRecords } from '../api/docuvet';
import { getAppointmentPatientMedicalRecordsProps } from '../utils/async-storage';
import { createIconImage } from '../utils/icons';
import { sortBy } from 'lodash';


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
            value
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

export default function AppointmentPatientMedicalRecords() {
    const [appointmentPatientMedicalRecords, setAppointmentPatientMedicalRecords] = useState([]);
    const [sections, setSections] = useState([]);
    const [patient, setPatient] = useState({});
    const [loading, setLoading] = useState(true);
    const [copiedRecordIndex, setCopiedRecordIndex] = useState(-1);

    useEffect(() => {
        getAppointmentPatientMedicalRecordsProps().then(({ appointmentId, patient }) => {
            setPatient(patient);
            getAppointmentPatientRecords(appointmentId, patient.id).then(({ records, sections }) => {
                setAppointmentPatientMedicalRecords(records);
                setSections(sections);
                setLoading(false);
            });
        });
    }, []);

    const sectionRecordsMap = useMemo(() => {
        const sectionRecordsMap = sections.reduce((acc, section) => {
            acc[section.id] = [];
            return acc;
        }, {});

        const {
            fields,
            emptyFields
        } = separateEmptyFields(appointmentPatientMedicalRecords);

        [...fields, ...emptyFields].forEach(field => {
            const sectionId = field.field.section_id;
            sectionRecordsMap[sectionId].push(field);
        });

        return sectionRecordsMap;
    }, [appointmentPatientMedicalRecords, sections]);

    if (loading) {
        return (
            <View style={{
                flex: 1,
                justifyContent: 'center',
                alignItems: 'center',
            }}>
                <Text style={{
                    fontSize: 24,
                }}>Loading...</Text>
            </View>
        )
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
            <View key={patient.id} style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginBottom: 16,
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
            {
                sections.map(({ title: sectionTitle, id: sectionId }, index) => {
                    return (
                        <View key={index} style={{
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
                                    {copiedRecordIndex === index && <Text style={{
                                        fontSize: 16
                                    }}>
                                        Copied!
                                    </Text>}
                                    <Pressable
                                        onPress={async () => {
                                            await Clipboard.setStringAsync(field.value);
                                            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                                            setCopiedRecordIndex(index);
                                        }}
                                        style={{ padding: 4 }}
                                    >
                                        <ClipboardIcon size={20} weight='bold' />
                                    </Pressable>
                                </View>
                            </View>
                            {sectionRecordsMap[sectionId].map((field, index) => {
                                const {
                                    field_title,
                                    value
                                } = field;

                                return (
                                    <View key={index} style={{
                                        marginVertical: 8,
                                    }}>
                                        <Text style={{
                                            fontSize: 16
                                        }}>{field_title}: {value}</Text>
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
