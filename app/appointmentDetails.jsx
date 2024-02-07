import {
    View,
    Text,
} from 'react-native';
import { getItem } from '../utils/async-storage';
import { useState, useEffect } from 'react';
import { FORREST, MEDICAL_BLUE } from '../constants/colors';
import { LinearGradient } from 'expo-linear-gradient';
import {
    NOT_STARTED,
    IN_PROGRESS,
    GENERATING,
    COMPLETED
} from '../constants/appointment-statuses';
import { setStatusBarStyle } from 'expo-status-bar';
import { Record } from 'phosphor-react-native';

const APPOINTMENT_STATUS_VERBS = {
    [NOT_STARTED]: 'has',
    [IN_PROGRESS]: 'is',
    [GENERATING]: 'is',
    [COMPLETED]: 'is'
};

export default function AppointmentDetails() {
    const [appointment, setAppointment] = useState({});

    useEffect(() => {
        setStatusBarStyle('light');
        getItem('appointmentDetail').then(setAppointment);
    }, []);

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
                <Text style={{ color: 'white', opacity: 0.6, fontSize: 16 }}>Your appointment with</Text>
                <Text style={{
                    color: 'white',
                    fontSize: 40,
                    marginVertical: 8,
                    fontWeight: 'medium'
                }}>
                    {`${appointment.customer?.first_name} ${appointment.customer?.last_name}`}
                </Text>
                <View style={{
                    flexDirection: 'row',
                    alignItems: 'center'
                }}>
                    <Text style={{ color: 'white', opacity: 0.5, fontSize: 16 }}>
                        {APPOINTMENT_STATUS_VERBS[appointment.status]}
                    </Text>
                    <Record size={16} color='white' style ={{opacity: 0.5, marginHorizontal: 4}} />
                    <Text style={{ color: 'white', opacity: 0.5, fontSize: 16 }}>
                        {appointment.status}
                    </Text>
                </View>
                
            </View>
            <View style={{
                flex: 7
            }}>
                <Text>Deets</Text>
            </View>
        </LinearGradient>
  );
}
