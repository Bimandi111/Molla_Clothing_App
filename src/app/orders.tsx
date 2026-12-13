import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { StoreScreen } from '@/components/store-layout';
import { PageTitle, PrimaryButton } from '@/components/store-ui';
import { ApiOrder, useStore } from '@/state/store';
export default function OrdersScreen(){
  const {isSignedIn,refreshOrders}=useStore();
  const [orders,setOrders]=useState<ApiOrder[]>([]);
  const [error,setError]=useState('');
  useEffect(()=>{if(!isSignedIn)return;let active=true;refreshOrders().then(result=>{if(active){setOrders(result);setError('');}}).catch(e=>{if(active)setError(e instanceof Error?e.message:'Could not load orders.');});return()=>{active=false;};},[isSignedIn,refreshOrders]);
  return <StoreScreen><PageTitle eyebrow="Your history" title="My orders."/>
    {!isSignedIn?<View className="min-h-[360px] items-center justify-center gap-3 px-6"><Text className="text-base font-bold text-ink">Sign in to see your orders</Text><PrimaryButton title="SIGN IN" dark onPress={()=>router.push('/sign-in')}/></View>:error?<View className="min-h-[280px] items-center justify-center px-6"><Text className="text-center text-xs text-muted">{error}</Text></View>:orders.length===0?<View className="min-h-[360px] items-center justify-center gap-3 px-6"><Text className="text-base font-bold text-ink">No orders yet</Text><Text className="text-center text-xs leading-5 text-muted">Your orders will appear here after you shop MOLLA.</Text><PrimaryButton title="EXPLORE COLLECTION" dark onPress={()=>router.replace('/search')}/></View>:<View className="px-[22px]">{orders.map(order=><View key={order.id} className="mb-3 gap-2 border border-line bg-white p-4"><View className="flex-row justify-between"><Text className="text-xs font-bold text-ink">{order.orderNumber}</Text><Text className="text-[10px] capitalize text-muted">{order.status}</Text></View><Text className="text-[10px] text-muted">{new Date(order.createdAt).toLocaleDateString()}</Text>{order.items?.map((item,index)=><Text key={`${order.id}-${index}`} className="text-[11px] text-ink">{item.quantity} × {item.name} · {item.color} / {item.size}</Text>)}<View className="mt-1 flex-row justify-between border-t border-line pt-2"><Text className="text-[11px] text-muted">Total</Text><Text className="text-xs font-bold text-ink">${Number(order.total).toFixed(2)}</Text></View></View>)}</View>}
  </StoreScreen>;
}


