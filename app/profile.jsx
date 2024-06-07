import { StackActions } from '@react-navigation/native';
import { router, useNavigation } from 'expo-router';
import { CHERRY, FORREST } from '../constants/colors';
import { View, Pressable, Image, ScrollView } from 'react-native';
import Text from '../components/SexyText';
import FontLoader from '../components/FontLoader';
import Handlebar from '../components/Handlebar';
import { X, ArrowUpRight, SignOut } from 'phosphor-react-native';
import { getAccount } from '../api/id';
import { getCurrentUser } from '../api/docuvet';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import SectionedInfoCard from '../components/SectionedCard';
import { Linking } from 'react-native';
import {
    removeKreativeIdToken,
    removeAccount,
    removeCurrentUser,
    removeClinic,
    getAccount as getStoredAccount,
    getCurrentUser as getStoredCurrentUser,
    getClinic as getStoredClinic,
    setAccount as setStoredAccount,
    setCurrentUser as setStoredCurrentUser,
    setClinic as setStoredClinic,
} from '../utils/async-storage';
import { fetch as fetchNetInfo } from '@react-native-community/netinfo';
import ProfileSkeleton from '../components/ProfileSkeleton';
import * as Haptics from 'expo-haptics';

async function profileQuery() {
    const { isConnected } = await fetchNetInfo();

    if (isConnected) {
        const {
            clinic,
            veterinarian: currentUser
        } = await getCurrentUser();

        const {
            data: {
                data: account
            }
        } = await getAccount();

        await setStoredAccount(account);
        await setStoredCurrentUser(currentUser);
        await setStoredClinic(clinic);

        return {
            account,
            currentUser,
            clinic,
        };
    }

    return {
        account: await getStoredAccount(),
        currentUser: await getStoredCurrentUser(),
        clinic: await getStoredClinic(),
    };
}

export default function Profile() {
    const queryClient = useQueryClient();
    const { data, isPending } = useQuery({
        queryKey: ['profileQuery'],
        queryFn: profileQuery,
    });

    const rootNavigation = useNavigation();
    const goToLogin = () => {
        rootNavigation.dispatch(StackActions.popToTop());
        router.replace('/');
        queryClient.invalidateQueries({ queryKey: ['profileQuery'] });
    };

    const {
        account,
        currentUser,
        clinic
    } = isPending ? {} : data;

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
                            onPress={async () => {
                                await Haptics.selectionAsync();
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
                    {isPending && <ProfileSkeleton />}
                    {!isPending && (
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
                                        url: account.profilePicture,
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
                                    {account.firstName} {account.lastName}
                                </Text>
                                <Text
                                    type="Medium"
                                    style={{
                                        fontSize: 20,
                                        color: '#6D6C6D',
                                    }}
                                >
                                    {currentUser.title}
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
                                    <Text style={{ fontSize: 16 }}>Email</Text>
                                    <Text style={{ fontSize: 17 }} type='Medium'>
                                        {account.email}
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
                                        {clinic.name}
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
                                        {clinic.address_1}
                                    </Text>
                                    {clinic.address_2 && (
                                        <Text
                                            type="Medium"
                                            style={{
                                                color: 'black',
                                                fontSize: 18,
                                                marginTop: 3,
                                            }}
                                        >
                                            {clinic.address_2}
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
                                        {clinic.city}, {clinic.state}{' '}
                                        {clinic.zip}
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
                                        await Haptics.selectionAsync();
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
                                        await Haptics.selectionAsync();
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
                                    await Haptics.selectionAsync();
                                    await removeKreativeIdToken();
                                    await removeAccount();
                                    await removeCurrentUser();
                                    await removeClinic();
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
                            {process.env.EXPO_PUBLIC_ENV === 'development' && (
                                <View style={{ paddingTop: 24 }}>
                                    <Text type="MediumItalic" style={{ paddingBottom: 16 }}>Developer Options</Text>
                                    <Pressable
                                        style={{
                                            paddingVertical: 20,
                                            paddingHorizontal: 20,
                                            backgroundColor: 'rgba(255, 102, 102, 0.2)',
                                            borderRadius: 18,
                                            flexDirection: 'row',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            marginBottom: 12,
                                        }}
                                        onPress={async () => {
                                            await Haptics.selectionAsync();
                                            router.replace('/forbidden');
                                        }}
                                    >
                                        <Text
                                            type="Bold"
                                            style={{
                                                color: CHERRY,
                                                fontSize: 16,
                                                letterSpacing: -0.3,
                                            }}
                                        >
                                            Open Forbidden
                                        </Text>
                                    </Pressable>
                                    <Pressable
                                        style={{
                                            paddingVertical: 20,
                                            paddingHorizontal: 20,
                                            backgroundColor: 'rgba(255, 102, 102, 0.2)',
                                            borderRadius: 18,
                                            flexDirection: 'row',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                        }}
                                        onPress={async () => {
                                            await Haptics.selectionAsync();
                                            router.push('/error');
                                            router.setParams({ errorMessage: 'Test error message', referringPage: '/page/test/2' });
                                        }}
                                    >
                                        <Text
                                            type="Bold"
                                            style={{
                                                color: CHERRY,
                                                fontSize: 16,
                                                letterSpacing: -0.3,
                                            }}
                                        >
                                            Open Error
                                        </Text>
                                    </Pressable>
                                </View>
                            )}
                        </ScrollView>
                    )}
                </View>
            </View>
        </FontLoader>
    );
}
