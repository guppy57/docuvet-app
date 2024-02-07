import {
    View,
    Text,
    Pressable,
    FlatList
} from 'react-native';
import { getCurrentVetAppointments } from '../../api/docuvet';
import AppointmentCard from '../../components/appointmentCard';
import { useEffect, useState, useMemo } from 'react';
import {
    UserCircle,
    Gear,
    Circle
} from 'phosphor-react-native';
import TopTab from '../../components/TopTab';
import { FORREST, SEAFOAM } from '../../constants/colors';
import { router } from 'expo-router';
import { setItem } from '../../utils/async-storage';
import _ from 'lodash';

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

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function Appointments() {
    const [appointments, setAppointments] = useState([]);
    const [startDate, setStartDate] = useState(getStartOfDay);
    const [endDate, setEndDate] = useState(getEOD);
    const [activeTab, setActiveTab] = useState('Upcoming');

    useEffect(() => {
        getCurrentVetAppointments(getDateOneWeekAgo().toISOString(), getDateOneWeekLater().toISOString()).then(res => {
            res.appointments.forEach((appointment) => {
                appointment.start_time = new Date(appointment.start_time);
                appointment.end_time = new Date(appointment.end_time);
            });

            setAppointments(res.appointments);
        });
    }, []);

    const filteredAppointments = useMemo(() => {
        return appointments.filter(appointment => {
            return appointment.start_time >= startDate && appointment.end_time <= endDate;
        });;
    }, [appointments, startDate, endDate]);

    const groupedAppointments = useMemo(() => {
        const grouped = _.groupBy(filteredAppointments, (appointment) => {
            const startDate = new Date(appointment.start_time);
            
            startDate.setHours(0, 0, 0, 0);
            return startDate;
        });
        const groupsArray = Object.keys(grouped).map(key => {
            return {
                date: key,
                appointments: _.orderBy(grouped[key], ({start_time}) => {
                    const dateObj = new Date(start_time);
        
                    return dateObj.getTime();
                }, 'asc')
            };
        });

        return _.orderBy(groupsArray, ({date}) => {
            const dateObj = new Date(date);

            return dateObj.getTime();
        }, activeTab === 'Past' ? 'desc' : 'asc');
    }, [filteredAppointments, activeTab]);

    const today = new Date();
    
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
                    flexDirection: 'column',
                    paddingHorizontal: 16,
                    borderBottomWidth: 1,
                    borderBottomColor: '#EDEDED',

                }}
            >
                <View style={{
                        flex: 2,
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
                        justifyContent: 'center'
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
                    marginTop: 16,
                    flex: 5,
                }}
            >
                <FlatList
                    data={groupedAppointments}
                    renderItem={({item: day}) => {
                        const {
                            date: dateString,
                            appointments: appointmentsForDay
                        } = day;
                        const date = new Date(dateString);
                        const isToday = date.getDate() === today.getDate() && date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();
                        const isTomorrow = date.getDate() === today.getDate() + 1 && date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();
                        
                        const title = isToday ? 'Today' : isTomorrow ? 'Tomorrow' : `${date.getMonth() + 1}/${date.getDate()}`;

                        return (
                            <View>
                                <View
                                    style={{
                                        flexDirection: 'row',
                                        paddingHorizontal: 16,
                                        alignItems: 'center',
                                    }}
                                >
                                    <Circle
                                        size={16}
                                        color={isToday ? SEAFOAM : '#7F7A7A'}
                                        weight='bold'
                                    />
                                    <View style={{
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        marginLeft: 8,
                                    }}>
                                        <Text
                                            style={{
                                                fontSize: 24,
                                                fontWeight: 'bold',
                                                marginRight: 8
                                            }}
                                        >
                                            {title}
                                        </Text>
                                        <Text
                                            style={{
                                                fontSize: 22,
                                                color: '#B1ABA7'
                                            }}
                                        >
                                            {DAYS[date.getDay()]}
                                        </Text>
                                    </View>
                                </View>
                                <View
                                    style={{
                                        paddingHorizontal: 32,
                                    }}
                                >
                                    <FlatList
                                        data={appointmentsForDay}
                                        renderItem={({item: appointment}) => {
                                            return (
                                                <AppointmentCard appointment={appointment} />
                                            );
                                        }}
                                        keyExtractor={item => item.id}
                                    />
                                </View>
                            </View>
                        )
                    }}
                    keyExtractor={item => item.date}
                />
            </View>
        </View>
    );
}
