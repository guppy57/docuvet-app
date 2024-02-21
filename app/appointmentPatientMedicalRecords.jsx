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
    PencilLine
} from 'phosphor-react-native';
import { getAppointmentPatientRecords } from '../api/docuvet';
import { getItem } from '../utils/async-storage';
import { createIconImage } from '../utils/icons';
import _, { set } from 'lodash';

export default function AppointmentPatientMedicalRecords() {
    const [appointmentPatientMedicalRecords, setAppointmentPatientMedicalRecords] = useState([]);
    const [patient, setPatient] = useState({});
    const [loading, setLoading] = useState(true);
    const [copiedRecordIndex, setCopiedRecordIndex] = useState(-1);

    useEffect(() => {
        getItem('appointmentPatientMedicalRecordsProps').then(({appointmentId, patient}) => {
            getAppointmentPatientRecords(appointmentId, patient.id).then(({records}) => {
                setAppointmentPatientMedicalRecords(records);
                setLoading(false);
            });
            setPatient(patient);
        });
    }, []);

    const {
        fields,
        emptyFields
    } = useMemo(() => {
        const emptyFields = []
        const fields = [];
        
        appointmentPatientMedicalRecords.forEach(record => {
            const {
                value,
                field: {
                    title
                }
            } = record;
            const field = {
                title,
                value
            };

            if (value && value !== 'NA') {
                fields.push(field);
            } else {
                emptyFields.push(field);
            }
        });

        return {
            fields: _.sortBy(fields, 'title'),
            emptyFields: _.sortBy(emptyFields, 'title')
        };
    }, [appointmentPatientMedicalRecords]);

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
        <View style={{
            flex: 1
        }}>
            <ScrollView style={{
                padding: 16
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
                    fields.map((field, index) => {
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
                                    }}>{field.title}</Text>
                                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                        {copiedRecordIndex === index && <Text style={{
                                            fontSize: 16
                                        }}>
                                            Copied!
                                        </Text>}
                                    <   Pressable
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
                                <Text style={{
                                    fontSize: 16
                                }}>{field.value}</Text>
                            </View>
                        );
                    })
                }
                {
                    emptyFields.map((field, index) => {
                        return (
                            <View key={index} style={{
                                marginBottom: index === emptyFields.length - 1 ? 0 : 16,
                            }}>
                                <Text style={{
                                    fontSize: 20,
                                    fontWeight: 'bold',
                                }}>{field.title}</Text>
                                <Text style={{
                                    fontSize: 16
                                }}>{field.value}</Text>
                            </View>
                        );
                    })
                }
            </ScrollView>
        </View>
    );
}
