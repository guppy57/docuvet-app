import { StackActions } from '@react-navigation/native';
import { router, useNavigation } from 'expo-router';
import { FORREST } from '../constants/colors';
import { View, Pressable, Image, ScrollView } from 'react-native';
import Text from '../components/SexyText';
import FontLoader from '../components/FontLoader';
import Handlebar from '../components/Handlebar';
import { X, ArrowUpRight, SignOut } from 'phosphor-react-native';
import { getAccount } from '../api/id';
import { getCurrentUser } from '../api/docuvet';
import { useQuery } from '@tanstack/react-query';
import SectionedInfoCard from '../components/SectionedCard';
import { Linking } from 'react-native';
import { removeKreativeIdToken, removeAccount, getKreativeIdToken } from '../utils/async-storage';
import ProfileSkeleton from '../components/ProfileSkeleton';

export default function Profile() {
    const rootNavigation = useNavigation();

    const { data, isLoading } = useQuery({
        queryKey: ['account'],
        queryFn: getAccount,
    });

    const clinic = useQuery({
        queryKey: ['userDetails'],
        queryFn: getCurrentUser,
    });

    const goToLogin = () => {
        rootNavigation.dispatch(StackActions.popToTop());
        router.replace('/');
    };

    return (
        <FontLoader>
            <View
                style={{
                    flex: 1,
                    flexDirection: 'column',
                    paddingHorizontal: 20,
                    backgroundColor: 'white',
                }}
            >
                <Handlebar rgba={'rgba(0,0,0,0.2)'} />
                <View style={{ marginTop: 16 }}>
                    <View
                        style={{
                            flexDirection: 'row',
                            marginBottom: 16,
                        }}
                    >
                        <View style={{ flex: 1 }} />
                        <Text
                            type="Medium"
                            style={{
                                flex: 4,
                                letterSpacing: -0.3,
                                fontSize: 18,
                                textAlign: 'center',
                            }}
                        >
              Your profile
                        </Text>
                        <Pressable
                            style={{
                                flex: 1,
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                            onPress={() => {
                                router.back();
                            }}
                        >
                            <X
                                weight={'bold'}
                                size={18}
                                style={{
                                    marginRight: -20,
                                    marginBottom: -4,
                                    color: '#5B5A5B',
                                }}
                            />
                        </Pressable>
                    </View>
                    {(isLoading || clinic.isLoading) && <ProfileSkeleton />}
                    {data && clinic.data && (
                        <ScrollView
                            contentContainerStyle={{
                                paddingBottom: 96,
                            }}
                        >
                            <View
                                style={{
                                    marginTop: 24,
                                    flexDirection: 'column',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                }}
                            >
                                <Image
                                    source={{
                                        url: data.data.data.profilePicture,
                                    }}
                                    style={{
                                        width: 78,
                                        height: 78,
                                        borderRadius: 200,
                                        marginBottom: 16,
                                    }}
                                />
                                <Text
                                    type="Medium"
                                    style={{
                                        fontSize: 32,
                                        letterSpacing: -0.5,
                                        marginBottom: 6,
                                    }}
                                >
                                    {data.data.data.firstName} {data.data.data.lastName}
                                </Text>
                                <Text
                                    type="Medium"
                                    style={{
                                        fontSize: 20,
                                        color: '#6D6C6D',
                                    }}
                                >
                                    {clinic.data.veterinarian.title}
                                </Text>
                            </View>
                            <SectionedInfoCard
                                background={'rgba(0,0,0,0.04)'}
                                style={{ marginTop: 20 }}
                            >
                                <View
                                    style={{
                                        paddingVertical: 3,
                                        flexDirection: 'row',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                    }}
                                >
                                    <Text style={{ fontSize: 16, fontWeight: '500' }}>Email</Text>
                                    <Text style={{ fontSize: 17, fontWeight: '400' }}>
                                        {data.data.data.email}
                                    </Text>
                                </View>
                            </SectionedInfoCard>
                            <SectionedInfoCard
                                background={'rgba(0,0,0,0.04)'}
                                style={{ marginTop: 20 }}
                            >
                                <View style={{ paddingVertical: 3 }}>
                                    <Text
                                        style={{
                                            color: 'rgba(0, 0, 0, 0.60)',
                                            fontSize: 15,
                                            marginBottom: 4,
                                            letterSpacing: -0.4,
                                        }}
                                    >
                    Clinic name
                                    </Text>
                                    <Text type="Medium" style={{ color: 'black', fontSize: 18 }}>
                                        {clinic.data.clinic.name}
                                    </Text>
                                </View>
                                <View style={{ paddingVertical: 3 }}>
                                    <Text
                                        style={{
                                            color: 'rgba(0, 0, 0, 0.60)',
                                            fontSize: 15,
                                            marginBottom: 4,
                                            letterSpacing: -0.4,
                                        }}
                                    >
                    Clinic address
                                    </Text>
                                    <Text type="Medium" style={{ color: 'black', fontSize: 18 }}>
                                        {clinic.data.clinic.address_1}
                                    </Text>
                                    {clinic.data.clinic.address_2 && (
                                        <Text
                                            type="Medium"
                                            style={{
                                                color: 'black',
                                                fontSize: 18,
                                                marginTop: 3,
                                            }}
                                        >
                                            {clinic.data.clinic.address_2}
                                        </Text>
                                    )}
                                    <Text
                                        type="Medium"
                                        style={{
                                            color: 'black',
                                            fontSize: 18,
                                            marginTop: 3,
                                        }}
                                    >
                                        {clinic.data.clinic.city}, {clinic.data.clinic.state}{' '}
                                        {clinic.data.clinic.zip}
                                    </Text>
                                </View>
                            </SectionedInfoCard>
                            <SectionedInfoCard
                                background={'rgba(0,0,0,0.04)'}
                                style={{ marginVertical: 20 }}
                            >
                                <Pressable
                                    style={{
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        paddingVertical: 3,
                                    }}
                                    onPress={async () => {
                                        await Linking.openURL('https://my.kreativeusa.com/account');
                                    }}
                                >
                                    <Text
                                        type="Medium"
                                        style={{
                                            fontSize: 16,
                                            color: 'black',
                                            letterSpacing: -0.3,
                                        }}
                                    >
                    Manage profile on MyKreative
                                    </Text>
                                    <ArrowUpRight size={22} color="black" />
                                </Pressable>
                                <Pressable
                                    style={{
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        paddingVertical: 3,
                                    }}
                                    onPress={async () => {
                                        await Linking.openURL(
                                            'https://docuvet.kreativeusa.com/dash/settings?tab=clinic'
                                        );
                                    }}
                                >
                                    <Text
                                        type="Medium"
                                        style={{
                                            fontSize: 16,
                                            color: 'black',
                                            letterSpacing: -0.3,
                                        }}
                                    >
                    Manage clinic on the web
                                    </Text>
                                    <ArrowUpRight size={22} color="black" />
                                </Pressable>
                            </SectionedInfoCard>
                            <Pressable
                                style={{
                                    paddingVertical: 20,
                                    paddingHorizontal: 20,
                                    backgroundColor: 'rgb(232, 250, 244)',
                                    borderRadius: 18,
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                }}
                                onPress={async () => {
                                    await removeKreativeIdToken();
                                    const token = await getKreativeIdToken();
                                    await removeAccount();
                                    console.log('token', token);
                                    goToLogin();
                                }}
                            >
                                <Text
                                    type="Bold"
                                    style={{
                                        color: FORREST,
                                        fontSize: 16,
                                        letterSpacing: -0.3,
                                    }}
                                >
                  Logout
                                </Text>
                                <SignOut size={22} color={FORREST} />
                            </Pressable>
                        </ScrollView>
                    )}
                </View>
            </View>
        </FontLoader>
    );
}
