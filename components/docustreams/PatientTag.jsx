import { View } from 'react-native';
import { createIconImage } from '../../utils/icons';
import Text from '../SexyText';
import FontLoader from '../FontLoader';
import { SPECIES } from '../../constants/species';
import { Seal, SealQuestion } from 'phosphor-react-native';

export default function PatientTag({ name, species, icon_int }) {
    const icon = icon_int ? icon_int : 2;

    return (
        <FontLoader>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                {!SPECIES.includes(
                    species.toLowerCase()
                ) ? (
                        <View
                            style={{
                                width: 26,
                                height: 26,
                                marginRight: 8,
                                backgroundColor: 'rgba(0,0,0,0.25)',
                                borderRadius: 100,
                                justifyContent: 'center',
                                alignItems: 'center',
                            }}
                        >
                            <SealQuestion size={20} weight='bold' color='white' />
                        </View>
                    ) : (
                        createIconImage(
                            `patients/${species.toLowerCase()}/${species.toLowerCase()}_${icon}.svg`,
                            {
                                width: 26,
                                height: 26,
                                marginRight: 8,
                            }
                        )
                    )}
                <Text
                    type='Bold'
                    style={{
                        color: 'black',
                        fontSize: 18,
                        letterSpacing: 0.2,
                    }}
                >
                    {name}
                </Text>
            </View>
        </FontLoader>
    );
}
