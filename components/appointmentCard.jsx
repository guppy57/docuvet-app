import { useMemo } from 'react';
import { View, Text, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { getKreativeCdnUrl } from '../api/kreative-cdn';
import Pill from './pill';
import {
    Clock,
    Record,
    Notepad,
    FlagCheckered
} from 'phosphor-react-native';
import {
    NOT_STARTED,
    IN_PROGRESS,
    GENERATING,
    COMPLETED
} from '../constants/appointment-statuses';
import {
    SEAFOAM
} from '../constants/colors';
import { router } from 'expo-router';
import { setItem } from '../utils/async-storage';

export const APPOINTMENT_STATUS_PILL_PROPS = {
    [NOT_STARTED]: {
        text: NOT_STARTED,
        textColor: '#6D6C6D',
        color: '#F2F1F2',
        IconType: Record,
    },
    [IN_PROGRESS]: {
        text: IN_PROGRESS,
        textColor: '#B58E04',
        color: '#E0B0081C',
        IconType: Clock,
    },
    [GENERATING]: {
        text: GENERATING,
        textColor: '#E8FAFB',
        color: '#108F97',
        IconType: Notepad,
    },
    [COMPLETED]: {
        text: COMPLETED,
        textColor: SEAFOAM,
        color: '#E8FAF4',
        IconType: FlagCheckered,
    }
};


function createIconImage(path, extraStyles = {}, key = null) {
    const iconUrl = getKreativeCdnUrl(path);

    return (
        <Image
            key={key}
            style={{
                width: 20,
                height: 20,
                marginHorizontal: 4,
                ...extraStyles
            }}
            contentFit='contain'
            source={iconUrl}
        />
      );
}


export default function Appointment({appointment}) {
    const {
        customer: {
            first_name: customer_first_name,
            last_name: customer_last_name,
            avatar_bg_int
        },
        appointment_patients,
        start_time,
        status
    } = appointment;

    const timeText = useMemo(() => {
        const startTime = new Date(start_time);
        const hours = startTime.getHours();
        const minutes = startTime.getMinutes();
        const ampm = hours >= 12 ? "pm" : "am";
        const hours12 = hours > 12 ? hours - 12 : hours;
        return `${hours12}:${minutes} ${ampm}`;
    }, [start_time]);

    const { patientsDisplay, appointmentTypeTitle } = useMemo(() => {
        const patients = appointment_patients.map(({patient}) => patient)
        const firstAppointmentTitle = appointment_patients[0].appointment_type.title;

        if (patients.length > 1) {
            return {
                patientsDisplay: (
                    <View style={{
                        flexDirection: 'row'
                    }}>
                        {
                            patients.map(({
                                id,
                                icon_int,
                                species: {
                                    name
                                }
                            }) => {
                                const species_name_lower = name.toLowerCase();
                                const patientIcon = createIconImage(`patients/${species_name_lower}/${species_name_lower}_${icon_int}.svg`, {
                                    marginRight: -8
                                }, id);
                                return patientIcon;
                            })
                        }
                    </View>
                ),
                appointmentTypeTitle: `${firstAppointmentTitle} & More`
            }
        }

        const {
            name,
            icon_int,
            species: {
                name: species_name
            }
        } = patients[0];
        const species_name_lower = species_name.toLowerCase();

        const patientIcon = createIconImage(`patients/${species_name_lower}/${species_name_lower}_${icon_int}.svg`);

        return {
            patientsDisplay: (
                <View style={{
                    flexDirection: 'row'
                }}>
                    {patientIcon}
                    <Text style={{
                        fontSize: 16
                    }}>{name}</Text>
                </View>
            ),
            appointmentTypeTitle: firstAppointmentTitle
        }
    }, [appointment_patients]);

    const customerIcon = useMemo(() => {
        return createIconImage(`customers/avatars/${avatar_bg_int}.png`);
    }, [customer_first_name, customer_last_name, avatar_bg_int])

    return (
        <Pressable
            style={{
                marginVertical: 16,
                padding: 20,
                backgroundColor: '#fff',
                borderRadius: 16,
                borderColor: '#F2F1F2',
                borderWidth: 4
            }}
            onPress={async () => {
                await setItem('appointmentDetail', appointment);
                router.push('../appointmentDetails');
            }}
        >
            <Text style={{
                fontSize: 24,
                marginBottom: 8,
                fontWeight: 'bold'
            }}>{appointmentTypeTitle}</Text>
            <View style={{
                flexDirection: 'row'
            }}>
                <Text style={{
                    fontSize: 16,
                    color: '#9A999A'
                }}>with</Text>
                {customerIcon}
                <Text style={{
                    fontSize: 16
                }}>{`${customer_first_name} ${customer_last_name}`}</Text>
            </View>
            <View style={{
                flexDirection: 'row',
                marginVertical: 8
            }}>
                <Text style={{
                    fontSize: 16,
                    color: '#9A999A'
                }}>for</Text>
                {patientsDisplay}
            </View>
            <View style={{
                flexDirection: 'row',
                marginTop: 8
            }}>
                <Pill text={timeText} color='#0B7E5B' textColor='white' IconType={Clock} />
                <Pill {...APPOINTMENT_STATUS_PILL_PROPS[status]} />
            </View>
        </Pressable>
    );
}
