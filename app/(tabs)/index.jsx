import { View, Text } from 'react-native';
import { getCurrentVetAppointments } from '../../api/docuvet';
import { useEffect, useState } from 'react';
import {
    UserCircle,
    CircleNotch
} from 'phosphor-react-native';
import {
    SEAFOAM,
    FORREST
} from '../../constants/colors';
import { Button } from 'react-native-paper';


export default function Appointments() {
    const [appointments, setAppointments] = useState([]);
    const [startDate, setStartDate] = useState(() => {
        const start = new Date();
        start.setHours(0, 0, 0, 0);
        return start;
    
    });
    const [endDate, setEndDate] = useState(() => {
        const end = new Date();
        end.setHours(23, 59, 59, 999);
        return end;
    });

    useEffect(() => {
        const startDateISO = startDate.toISOString();
        const endDateISO = endDate.toISOString();

        getCurrentVetAppointments(startDateISO, endDateISO).then(res => {
            setAppointments(res.appointments);
        });
    }, [startDate, endDate]);
    
    return (
        <View
            style={{
                flex: 1,
                paddingTop: 44,
                flexDirection: 'column',
            }}
        >
            <View
                style={{
                    flex: 1,
                    paddingHorizontal: 16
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
                            fontSize: 30,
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
                        justifyContent: 'center'
                    }}
                >
                    <Button onPress={() => {
                        // set start time to one week ago
                        setStartDate(() => {
                            const start = new Date();
                            start.setDate(start.getDate() - 7);
                            start.setHours(0, 0, 0, 0);
                            return start;
                        })
                        // set end time to yesterday midnight
                        setEndDate(() => {
                            const end = new Date();
                            end.setDate(end.getDate() - 1);
                            end.setHours(23, 59, 59, 999);
                            return end;
                        })
                    }} >
                        Past
                    </Button>
                    <Button onPress={() => {
                        // set start time to today
                        setStartDate(() => {
                            const start = new Date();
                            start.setHours(0, 0, 0, 0);
                            return start;
                        })
                        // set end time to today midnight
                        setEndDate(() => {
                            const end = new Date();
                            end.setHours(23, 59, 59, 999);
                            return end;
                        })
                    }} >
                        Today
                    </Button>
                    <Button onPress={() => {
                        // set start time to midnight
                        setStartDate(() => {
                            const start = new Date();
                            start.setHours(23, 59, 59, 999);
                            return start;
                        })
                        // set end time to a week from now
                        setEndDate(() => {
                            const end = new Date();
                            end.setDate(end.getDate() + 7);
                            end.setHours(23, 59, 59, 999);
                            return end;
                        })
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
                <Text>{JSON.stringify(appointments)}</Text>
            </View>
        </View>
    );
}
