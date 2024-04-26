import { View } from 'react-native';
import { createIconImage } from '../../utils/icons';
import Text from '../SexyText';
import FontLoader from '../FontLoader';
import { SPECIES } from '../../constants/species';

export default function PatientTag({ name, species, theme = 'light' }) {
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
                                backgroundColor: theme === 'light' ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.17)',
                                borderRadius: 100,
                            }}
                        />
                    ) : (
                        createIconImage(
                            `patients/${species.toLowerCase()}/${species.toLowerCase()}_2.svg`,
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
