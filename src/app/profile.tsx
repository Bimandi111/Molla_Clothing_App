import { router } from 'expo-router';
import { Alert, Text, View } from 'react-native';
import { StoreScreen } from '@/components/store-layout';
import { InfoRow, PageTitle } from '@/components/store-ui';
import { useStore } from '@/state/store';
export default function ProfileScreen(){
  const {wishlistIds,user,isSignedIn,signOut}=useStore();
  const exit=async()=>{await signOut();Alert.alert('Signed out','You have been signed out of MOLLA.');};
  return <StoreScreen><PageTitle eyebrow="Your space" title="My account." />
    <View className="mb-6 flex-row items-center gap-3 px-[22px] py-1">
      <View className="h-[42px] w-[42px] items-center justify-center rounded-full bg-[#e9e9dc]"><Text className="text-base font-semibold text-ink">{(user?.name?.[0]||'M').toUpperCase()}</Text></View>
      <View><Text className="text-xs font-bold text-ink">{user?`Welcome, ${user.name}`:'Welcome to MOLLA'}</Text><Text className="mt-1 text-[10px] text-muted">{user?.email||'Discover your personal style'}</Text></View>
    </View>
    <View className="px-[22px]">
      <InfoRow title="My orders" onPress={()=>router.push('/orders')} trailing="›" />
      <InfoRow title={`My wishlist · ${wishlistIds.length}`} onPress={()=>router.push('/wishlist')} trailing="›" />
      {!isSignedIn&&<><InfoRow title="Sign in" onPress={()=>router.push('/sign-in')} trailing="›"/><InfoRow title="Create account" onPress={()=>router.push('/create-account')} trailing="›"/></>}
      {isSignedIn&&<InfoRow title="Sign out" onPress={()=>void exit()} trailing="↗"/>}
    </View>
  </StoreScreen>;
}
