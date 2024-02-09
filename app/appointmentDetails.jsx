import {
    View,
    Text,
    ScrollView
} from 'react-native';
import { getItem } from '../utils/async-storage';
import { useState, useEffect, useMemo } from 'react';
import { FORREST, MEDICAL_BLUE } from '../constants/colors';
import { LinearGradient } from 'expo-linear-gradient';
import {
    NOT_STARTED,
    IN_PROGRESS,
    GENERATING,
    COMPLETED
} from '../constants/appointment-statuses';
import { setStatusBarStyle } from 'expo-status-bar';
import {
    Plus,
    Trash,
    PencilLine,
    X
} from 'phosphor-react-native';
import SectionedCard from '../components/SectionedCard';
import { makeDateDisplay, makeTimeDisplay } from '../utils/dates';
import { APPOINTMENT_STATUS_ICONS } from '../utils/icons';
import { createIconImage } from '../utils/icons';

const APPOINTMENT_STATUS_VERBS = {
    [NOT_STARTED]: 'has',
    [IN_PROGRESS]: 'is',
    [GENERATING]: 'is',
    [COMPLETED]: 'is'
};

export default function AppointmentDetails() {
    const [appointment, setAppointment] = useState(null);

    useEffect(() => {
        setStatusBarStyle('light');
        getItem('appointmentDetail').then(setAppointment);
    }, []);

    const {
        dateDisplay,
        timeDisplay,
        customerName,
        status,
        // NOTE: This default is needed to prevent the first render from crashing.
        StatusIcon = Plus,
        customerPhone,
        customerEmail,
        patients = []
    } = useMemo(() => {
        if (!appointment) return {};

        const {
            start_time,
            end_time
        } = appointment;
        const startTime = new Date(start_time);
        const endTime = new Date(end_time);
        const {dateDisplay} = makeDateDisplay(startTime);

        // display appointment start_time and end_time as a range like the format "3:00 PM to 4:00 PM"
        const startTimeDisplay = makeTimeDisplay(startTime);
        const endTimeDisplay = makeTimeDisplay(endTime);
        const timeDisplay = `${startTimeDisplay} to ${endTimeDisplay}`;

        return {
            dateDisplay,
            timeDisplay,
            customerName: `${appointment.customer.first_name} ${appointment.customer.last_name}`,
            status: appointment.status,
            StatusIcon: APPOINTMENT_STATUS_ICONS[appointment.status].IconType,
            statusColor: APPOINTMENT_STATUS_ICONS[appointment.status].color,
            customerPhone: appointment.customer.phone,
            customerEmail: appointment.customer.email,
            patients: appointment.appointment_patients.map(({patient, appointment_type}) => ({patient, appointmentType: appointment_type}))
        };
    }, [appointment]);
    
    return (
        <LinearGradient
            colors={[FORREST, MEDICAL_BLUE]}
            style={{
                flex: 1,
                flexDirection: 'column',
                padding: 20
            }}
        >
            <View
                style={{
                    flex: 1,
                    paddingTop: 20,
                    flexDirection: 'column'
                }}
            >
                <Text style={{ color: 'white', opacity: 0.5, fontSize: 16 }}>Your appointment with</Text>
                <Text style={{
                    color: 'white',
                    fontSize: 40,
                    marginVertical: 8,
                    fontWeight: 'medium'
                }}>
                    {customerName}
                </Text>
                <View style={{
                    flexDirection: 'row',
                    alignItems: 'center'
                }}>
                    <Text style={{ color: 'white', opacity: 0.7, fontSize: 16 }}>
                        {APPOINTMENT_STATUS_VERBS[status]}
                    </Text>
                    <StatusIcon
                        size={16}
                        style={{ marginHorizontal: 4 }}
                        color={'white'}
                    />
                    <Text style={{ color: 'white', opacity: 0.7, fontSize: 16 }}>
                        {status}
                    </Text>
                </View>
            </View>
            <View style={{
                flex: 5
            }}>
                <ScrollView>
                    <SectionedCard style={{
                        marginBottom: 16,
                    }}>
                        {(customerPhone || customerEmail) && <View>
                            <Text style={{
                                color: 'white',
                                fontSize: 16,
                                marginBottom: 8
                            }}>Contact</Text>
                            {customerPhone && <Text style={{
                                color: 'white',
                                opacity: 0.7,
                                fontSize: 16,
                            }}>{customerPhone}</Text>}
                            {customerEmail && <Text style={{
                                color: 'white',
                                opacity: 0.7,
                                fontSize: 16,
                            }}>{customerEmail}</Text>}
                        </View>}
                        <View>
                            <Text style={{
                                color: 'white',
                                fontSize: 16,
                                marginBottom: 8
                            }}>{dateDisplay}</Text>
                            <Text style={{
                                color: 'white',
                                opacity: 0.7,
                                fontSize: 16,
                            }}>{timeDisplay}</Text>
                        </View>
                    </SectionedCard>
                    <SectionedCard style={{
                        marginBottom: 16,
                    }}>
                        <View style={{
                            flexDirection: 'row',
                            justifyContent: 'space-between',
                            alignContent: 'center'
                        }}>
                            <Text style={{
                                color: 'white',
                                opacity: 0.7,
                                fontSize: 16,
                            }}>Patients</Text>
                            <Plus size={20} color='white' />
                        </View>
                        <View>
                            {patients.map(({patient, appointmentType}, index) => (
                                <View key={patient.id} style={{
                                    flexDirection: 'row',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    marginBottom: index == patients.length - 1 ? 0 : 12
                                }}>
                                    {createIconImage(`patients/${patient.species.name.toLowerCase()}/${patient.species.name.toLowerCase()}_${patient.icon_int}.svg`, {
                                        marginRight: 4,
                                        width: 28,
                                        height: 28,
                                        flex: 1
                                    })}
                                    <Text style={{
                                        color: 'white',
                                        opacity: 0.7,
                                        fontSize: 20,
                                        flex: 8,
                                    }}>{appointmentType.title} w/ {patient.name}</Text>
                                    <X
                                        size={20}
                                        color='white'
                                        style={{
                                            marginLeft: 16,
                                            flex: 1
                                        }}
                                    />
                                </View>
                            ))}
                        </View>
                    </SectionedCard>
                    <SectionedCard>
                        <View style={{
                            flexDirection: 'row',
                            justifyContent: 'space-between',
                            alignContent: 'center'
                        }}>
                            <Text style={{
                                color: 'white',
                                opacity: 0.7,
                                fontSize: 16,
                            }}>Edit Appointment</Text>
                            <PencilLine size={20} color='white' />
                        </View>
                        <View style={{
                            flexDirection: 'row',
                            justifyContent: 'space-between',
                            alignContent: 'center'
                        }}>
                            <Text style={{
                                color: 'white',
                                opacity: 0.7,
                                fontSize: 16,
                            }}>Delete Appointment</Text>
                            <Trash size={20} color='white' />
                        </View>
                    </SectionedCard>
                </ScrollView>
            </View>
        </LinearGradient>
  );
}
