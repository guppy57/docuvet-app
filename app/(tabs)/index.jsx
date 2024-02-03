import { View, Text } from 'react-native';
import { getCurrentVetAppointments } from '../../api/docuvet';
import Appointment from '../../components/appointment';
import { useEffect, useState, useMemo } from 'react';
import { UserCircle } from 'phosphor-react-native';
import { Button } from 'react-native-paper';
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

export default function Appointments() {
    const [appointments, setAppointments] = useState([]);
    const [startDate, setStartDate] = useState(getStartOfDay);
    const [endDate, setEndDate] = useState(getEOD);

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
                        alignItems: 'center'
                    }}
                >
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
                <View style={{
                        flex: 1,
                        flexDirection: 'row',
                        alignItems: 'bottom',
                        justifyContent: 'center',
                    }}
                >
                    <Button onPress={() => {
                        setStartDate(getDateOneWeekAgo);
                        setEndDate(getStartOfDay);
                    }} >
                        Past
                    </Button>
                    <Button onPress={() => {
                        setStartDate(getStartOfDay)
                        setEndDate(getEOD)
                    }} >
                        Today
                    </Button>
                    <Button onPress={() => {
                        // set start time to midnight
                        setStartDate(getEOD)
                        // set end time to a week from now
                        setEndDate(getDateOneWeekLater)
                    }} >
                        Upcoming
                    </Button>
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
