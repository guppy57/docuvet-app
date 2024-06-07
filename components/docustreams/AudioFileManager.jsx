import { View, Image, Pressable, Alert, ActivityIndicator } from 'react-native';
import { useState } from 'react';
import SectionedInfoCard from '../SectionedCard';
import Text from '../SexyText';
import FontLoader from '../FontLoader';
import { deleteDocustreamAudio } from '../../api/docuvet';
import { TrashSimple } from 'phosphor-react-native';
import { useQueryClient } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';

export default function AudioFileManager({ docustreamId, patientName, length, isCurrentlyDeleted }) {
    const [loading, setLoading] = useState(false);
    const [isDeleted, setIsDeleted] = useState(isCurrentlyDeleted);
    const queryClient = useQueryClient();
    let _patientName = patientName;

    if (patientName === undefined || patientName === null || patientName === '') {
        _patientName = 'Unknown Patient';
    }

    return (
        <FontLoader>
            <SectionedInfoCard>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'}}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Image
                            style={{ height: 52, width: 52, marginRight: 6, marginLeft: -6 }}
                            source={require('../../assets/file-shadow-2x.png')}
                        />
                        <View>
                            <Text type="Bold" style={{ fontSize: 18, letterSpacing: -0.5, color: 'white'}}>
                                {`${_patientName.replace(' ', '_').toLowerCase()}.m4a`}
                            </Text>
                            {!isDeleted && (
                                <Text type="Medium" style={{ fontSize: 16, letterSpacing: -0.5, color: 'white', marginTop: 4}}>
                                    {`${Math.floor(length / 60)} minutes ${
                                        length % 60
                                    } seconds`}
                                </Text>
                            )}
                            {isDeleted && (
                                <Text type="Medium" style={{ fontSize: 16, letterSpacing: -0.5, color: 'white', marginTop: 4}}>
                                    {`${Math.floor(length / 60)} min ${
                                        length % 60
                                    } sec · File deleted`}
                                </Text>
                            )}
                        </View>
                    </View>
                    {!isDeleted && (
                        <Pressable
                            disabled={loading}
                            onPress={async () => {
                                await Haptics.selectionAsync();
                                Alert.alert(
                                    'Are you sure?',
                                    'Deleting this audio will permanently delete this file them for all users across your clinic. This action is irreversible and you will not be able to recover it.',
                                    [
                                        {
                                            text: 'Nevermind',
                                            style: 'cancel',
                                        },
                                        {
                                            text: 'Yes, delete',
                                            onPress: async () => {
                                                await Haptics.selectionAsync();
                                                setLoading(true);
                                                await deleteDocustreamAudio(docustreamId);
                                                await queryClient.invalidateQueries({
                                                    queryKey: ['docustreamsPipelineQuery'],
                                                });
                                                setIsDeleted(true);
                                                setLoading(false);
                                            },
                                        },
                                    ]
                                );
                            }}
                        >
                            <View style={{ width: 46, height: 46, flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-end'}}>
                                {loading ? (
                                    <ActivityIndicator size="small" color="white" />
                                ) : (
                                    <TrashSimple size={20} weight="bold" color="white" />
                                )}
                            </View>
                        </Pressable>
                    )}
                </View>
            </SectionedInfoCard>
        </FontLoader>
    );
}