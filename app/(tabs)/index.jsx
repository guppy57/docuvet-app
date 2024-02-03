import { View, Text, Pressable } from 'react-native';
import { getCurrentVetAppointments } from '../../api/docuvet';
import Appointment from '../../components/appointment';
import { useEffect, useState, useMemo } from 'react';
import { UserCircle, Gear } from 'phosphor-react-native';
import TopTab from '../../components/TopTab';
import { FORREST } from '../../constants/colors';
import { router } from 'expo-router';
import { setItem } from '../../utils/async-storage';
import _, { set } from 'lodash';

function getDateOneWeekAgo() {
    const date = new Date();
    date.setDate(date.getDate() - 7);
    date.setHours(0, 0, 0, 0);
    return date;
}

function getDateOneWeekLater() {
    const date = new Date();
    date.setDate(date.getDate() + 7);
    date.setHours(23, 59, 59, 999);
    return date;
}

function getEOD() {
    const date = new Date();
    date.setHours(23, 59, 59, 999);
    return date;
}

function getStartOfDay() {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    return date;
}

export default function Appointments() {
    const [appointments, setAppointments] = useState([]);
    const [startDate, setStartDate] = useState(getStartOfDay);
    const [endDate, setEndDate] = useState(getEOD);
    const [activeTab, setActiveTab] = useState('Upcoming');

    useEffect(() => {
        getCurrentVetAppointments(getDateOneWeekAgo().toISOString(), getDateOneWeekLater().toISOString()).then(res => {
            const sortedAppointments = _.sortBy(res.appointments, (appointment) => {
                appointment.start_time = new Date(appointment.start_time);
                appointment.end_time = new Date(appointment.end_time);

                return appointment.start_time;
            });

            setAppointments(sortedAppointments);
        });
    }, []);

    const filteredAppointments = useMemo(() => {
        return appointments.filter(appointment => {
            return appointment.start_time >= startDate && appointment.end_time <= endDate;
        });;
    }, [appointments, startDate, endDate]);
    
    return (
        <View
            style={{
                flex: 1,
                paddingTop: 68,
                flexDirection: 'column'
            }}
        >
            <View
                style={{
                    flex: 1,
                    paddingHorizontal: 16,
                    borderBottomWidth: 1,
                    borderBottomColor: '#EDEDED'
                }}
            >
                <View style={{
                        flex: 1,
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                    }}
                >
                    <View style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                    }}>
                        <UserCircle size={36} />
                        <Text
                            style={{
                                fontSize: 28,
                                marginLeft: 8,
                            }}
                        >
                            Appointments
                        </Text>
                    </View>
                    <Pressable onPress={() => {
                        // TODO: menu with logout
                        console.log('gear pressed')
                        Promise.all([
                            setItem('token', null),
                            setItem('account', null)
                        ]).then(() => {
                            router.replace('index');
                        });
                    }}>
                        <Gear
                            color={FORREST}
                            size={24}
                        />
                    </Pressable>
                </View>
                <View style={{
                        flex: 1,
                        flexDirection: 'row',
                        alignItems: 'bottom',
                        justifyContent: 'center',
                    }}
                >
                    <TopTab
                        onPress={() => {
                            setStartDate(getDateOneWeekAgo);
                            setEndDate(getStartOfDay);
                            setActiveTab('Past');
                        }}
                        active={activeTab === 'Past'}
                    >
                        Past
                    </TopTab>
                    <TopTab
                        onPress={() => {
                            setStartDate(getStartOfDay)
                            setEndDate(getEOD)
                            setActiveTab('Upcoming');
                        }}
                        active={activeTab === 'Upcoming'}
                    >
                        Upcoming
                    </TopTab>
                </View>
            </View>
            <View
                style={{
                    flex: 7,
                    flexDirection: 'column',
                }}
            >
                {filteredAppointments.map(appointment => <Appointment key={appointment.id} appointment={appointment} />)}
            </View>
        </View>
    );
}
