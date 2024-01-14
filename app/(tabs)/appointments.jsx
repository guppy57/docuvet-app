import { View, Text } from 'react-native';
import { getCurrentVetAppointments } from '../../api/docuvet';
import { useEffect, useState } from 'react';

export default function Appointments() {
    const [appointments, setAppointments] = useState([]);

    useEffect(async () => {
        const res = await getCurrentVetAppointments();
        
        setAppointments(res.appointments);
    }, []);
    

    return (
        <View>
            <Text>Appointments</Text>
        </View>
    );
}
