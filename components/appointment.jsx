import { useMemo } from "react";
import { View, Text } from "react-native";
import { Image } from "expo-image";
import { Card } from "react-native-paper";
import { getKreativeCdnUrl } from "../api/kreative-cdn";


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
        appointment_type: {
            title: appointment_type_name
        },
        customer: {
            first_name: customer_first_name,
            last_name: customer_last_name,
            avatar_bg_int
        },
        patients,
        start_time,
    } = appointment;

    const patientsDisplay = useMemo(() => {
        if (patients.length > 1) {
            return (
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
            )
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

        return (
            <View style={{
                flexDirection: 'row'
            }}>
                {patientIcon}
                <Text style={{
                    fontSize: 20
                }}>{name}</Text>
            </View>
        )
    }, [patients]);

    const customerIcon = useMemo(() => {
        return createIconImage(`customers/avatars/${avatar_bg_int}.png`);
    }, [customer_first_name, customer_last_name, avatar_bg_int])

    return (
        <View style={{
            margin: 16,
            padding: 24,
            backgroundColor: '#fff',
            borderRadius: 16,
            borderColor: '#F2F1F2',
            borderWidth: 4
        }}>
            <Text style={{
                fontSize: 28,
                marginBottom: 8,
                fontWeight: 'bold'
            }}>{appointment_type_name}</Text>
            <View style={{
                flexDirection: 'row'
            }}>
                <Text style={{
                    fontSize: 20,
                    color: '#9A999A'
                }}>with</Text>
                {customerIcon}
                <Text style={{
                    fontSize: 20
                }}>{`${customer_first_name} ${customer_last_name}`}</Text>
                <Text style={{
                    fontSize: 20,
                    color: '#9A999A'
                }}> for</Text>
                {patientsDisplay}
            </View>
            <Text>{start_time.toString()}</Text>
        </View>
    );
}
