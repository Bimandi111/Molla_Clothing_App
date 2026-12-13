import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';

import { StoreScreen } from '@/components/store-layout';
import { Eyebrow, PrimaryButton, palette } from '@/components/store-ui';
import { useStore } from '@/state/store';

export function AccountPreview({ create = false }: { create?: boolean }) {
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [name,setName]=useState('');
  const [busy,setBusy]=useState(false);
  const {signIn,register}=useStore();
  const submit=async()=>{
    if(busy)return;
    setBusy(true);
    try{
      if(create)await register(name,email,password);else await signIn(email,password);
      router.back();
    }catch(error){Alert.alert(create?'Could not create account':'Could not sign in',error instanceof Error?error.message:'Please try again.');}
    finally{setBusy(false);}
  };
  return (
    <StoreScreen back headerActions={false} backFallback={create?'/sign-in':'/profile'}>
      <View className="gap-3.5 px-[22px] pt-9">
        <Eyebrow>YOUR SPACE</Eyebrow>
        <Text className="text-[30px] font-bold tracking-[-1.2px] text-ink">{create?'Create account.':'Welcome back.'}</Text>
        <Text className="mb-1 text-xs leading-[18px] text-muted">{create?'Join MOLLA for a more considered wardrobe.':'Sign in to your MOLLA account.'}</Text>
        {create&&<TextInput value={name} onChangeText={setName} placeholder="Full name" placeholderTextColor={palette.muted} autoComplete="name" className="h-[49px] border border-line bg-white px-3.5 text-xs text-ink" />}
        <TextInput value={email} onChangeText={setEmail} placeholder="Email address" placeholderTextColor={palette.muted} keyboardType="email-address" autoCapitalize="none" autoComplete="email" className="h-[49px] border border-line bg-white px-3.5 text-xs text-ink" />
        <TextInput value={password} onChangeText={setPassword} placeholder="Password" placeholderTextColor={palette.muted} secureTextEntry autoComplete={create?'new-password':'current-password'} className="h-[49px] border border-line bg-white px-3.5 text-xs text-ink" />
        <PrimaryButton title={busy?'PLEASE WAIT…':create?'CREATE ACCOUNT':'SIGN IN'} dark onPress={()=>void submit()} />
        <View className="flex-row flex-wrap items-center justify-center py-3">
          <Text className="text-center text-[11px] text-ink">{create?'Already have an account? ':'New to MOLLA? '}</Text>
          <Pressable onPress={()=>router.replace(create?'/sign-in':'/create-account')} accessibilityRole="link">
            <Text className="text-[11px] font-semibold text-ink underline">{create?'Sign In':'Create Account'}</Text>
          </Pressable>
        </View>
      </View>
    </StoreScreen>
  );
}
