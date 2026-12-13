import { Alert, Pressable, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { useState } from 'react';
import { Image } from 'expo-image';
import { StoreScreen } from '@/components/store-layout';
import { Icon, PageTitle, PrimaryButton, palette } from '@/components/store-ui';
import { useStore } from '@/state/store';

export default function BagScreen(){
  const {cartLines,products,setQuantity,removeFromBag,isSignedIn,user,checkout}=useStore();
  const [checkoutVisible,setCheckoutVisible]=useState(false);
  const [name,setName]=useState(user?.name||'');
  const [phone,setPhone]=useState('');
  const [address,setAddress]=useState('');
  const [city,setCity]=useState('');
  const [postalCode,setPostalCode]=useState('');
  const [busy,setBusy]=useState(false);
  const subtotal=cartLines.reduce((sum,line)=>sum+(products.find(item=>item.id===line.productId)?.price||0)*line.quantity,0);
  const placeOrder=async()=>{
    if(busy)return;
    setBusy(true);
    try{const order=await checkout({name,phone,address,city,postalCode});Alert.alert('Order placed',`Your order ${order.orderNumber} has been received.`,[{text:'View order',onPress:()=>router.push('/orders')}]);setCheckoutVisible(false);}
    catch(error){Alert.alert('Could not place order',error instanceof Error?error.message:'Please try again.');}
    finally{setBusy(false);}
  };
  return <StoreScreen back headerActions={false} backFallback="/search">
    <PageTitle eyebrow="Your selection" title="Shopping bag." subtitle={`${cartLines.reduce((sum,line)=>sum+line.quantity,0)} pieces`} />
    {cartLines.length===0?<View className="min-h-[430px] items-center justify-center gap-3 px-6"><Icon name={{ios:'bag',android:'shopping_bag',web:'shopping_bag'}} size={32} color={palette.ink}/><Text className="text-base font-bold text-ink">Your bag is taking a break.</Text><Text className="mb-1 text-center text-[11px] text-muted">Add something considered to your everyday.</Text><PrimaryButton title="EXPLORE COLLECTION" dark onPress={()=>router.replace('/search')}/></View>:<>
      <View className="px-[22px]">{cartLines.map(line=>{const product=products.find(item=>item.id===line.productId);if(!product)return null;return <View className="flex-row gap-3.5 border-b border-line py-3.5" key={`${line.productId}-${line.size}-${line.color}`}>
        <Image source={{uri:product.image}} style={{width:96,height:122,backgroundColor:'#e9e8e3'}} contentFit="cover"/>
        <View className="flex-1 justify-center"><Text className="text-xs font-bold text-ink">{product.name}</Text><Text className="mt-1.5 text-[10px] text-muted">{line.color} · {line.size}</Text><Text className="mt-2 text-[11px] font-semibold text-ink">${product.price.toFixed(2)} each</Text>
          <View className="mt-3 flex-row items-center gap-3"><Pressable onPress={()=>void setQuantity(line.productId,line.size,line.color,line.quantity-1).catch(showError)} className="h-[30px] w-[30px] items-center justify-center border border-line"><Text className="text-ink">−</Text></Pressable><Text className="text-[11px] text-ink">{line.quantity}</Text><Pressable onPress={()=>void setQuantity(line.productId,line.size,line.color,line.quantity+1).catch(showError)} className="h-[30px] w-[30px] items-center justify-center border border-line"><Text className="text-ink">+</Text></Pressable><Pressable onPress={()=>void removeFromBag(line.productId,line.size,line.color).catch(showError)} className="ml-auto"><Text className="text-[10px] text-muted">Remove</Text></Pressable></View>
        </View></View>;})}</View>
      <View className="gap-4 p-[22px]"><View className="flex-row justify-between"><Text className="text-[13px] font-semibold text-ink">Subtotal</Text><Text className="text-[13px] font-bold text-ink">${subtotal.toFixed(2)}</Text></View><Text className="text-[10px] text-muted">Shipping and taxes are calculated at checkout.</Text>
        {!checkoutVisible?<PrimaryButton title="CONTINUE TO CHECKOUT" dark onPress={()=>{if(!isSignedIn){router.push('/sign-in');return;}setCheckoutVisible(true);}}/>:<View className="gap-3"><Text className="text-base font-bold text-ink">Delivery details</Text>
          <TextInput value={name} onChangeText={setName} placeholder="Full name" className="h-12 border border-line bg-white px-3 text-xs text-ink"/><TextInput value={phone} onChangeText={setPhone} placeholder="Phone number" keyboardType="phone-pad" className="h-12 border border-line bg-white px-3 text-xs text-ink"/><TextInput value={address} onChangeText={setAddress} placeholder="Street address" className="h-12 border border-line bg-white px-3 text-xs text-ink"/><TextInput value={city} onChangeText={setCity} placeholder="City" className="h-12 border border-line bg-white px-3 text-xs text-ink"/><TextInput value={postalCode} onChangeText={setPostalCode} placeholder="Postal code (optional)" className="h-12 border border-line bg-white px-3 text-xs text-ink"/>
          <Text className="text-[10px] text-muted">Payment: Cash on delivery</Text><PrimaryButton title={busy?'PLACING ORDER…':'PLACE ORDER'} dark onPress={()=>void placeOrder()}/><Pressable onPress={()=>setCheckoutVisible(false)} className="items-center py-2"><Text className="text-[11px] text-muted underline">Back to bag</Text></Pressable></View>}
      </View>
    </>}
  </StoreScreen>;
}
function showError(error:unknown){Alert.alert('Bag update failed',error instanceof Error?error.message:'Please try again.');}
