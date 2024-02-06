import { useLocalSearchParams } from 'expo-router';
import { Text } from 'react-native';

export default function AppointmentDetails() {
    const { appointmentId } = useLocalSearchParams();
  
    return <Text>Appointment {appointmentId}</Text>;
}
