import { View, Text } from 'react-native';
import { getCurrentVetAppointments } from '../../api/docuvet';
import { useEffect, useState, useMemo } from 'react';

export default function Appointments() {
    const [appointments, setAppointments] = useState([]);

    useEffect(() => {
        getCurrentVetAppointments().then(res => {
            if (res) {
                setAppointments(res.appointments);
            }
        });
        
    }, []);
    
    const appointmentsString = useMemo(() => {
        return JSON.stringify(appointments);
    }, [appointments]);

    return (
        <View>
            <Text>{appointmentsString}</Text>
        </View>
    );
}


