import { createContext, PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { Product, products as sampleProducts } from '@/data/catalog';
import { ApiCartItem, ApiProduct, ApiUser, apiRequest, setApiToken } from '@/services/api';

export type CartLine = { productId: string; size: string; color: string; quantity: number; variantId?: number };
type ShippingAddress = { name: string; phone: string; address: string; city: string; postalCode?: string };
type StoreContextValue = {
  products: Product[]; wishlistIds: string[]; cartLines: CartLine[]; bagCount: number;
  user: ApiUser | null; isSignedIn: boolean; isReady: boolean;
  toggleWishlist: (productId: string) => Promise<void>;
  addToBag: (productId: string, size?: string, color?: string) => Promise<void>;
  removeFromBag: (productId: string, size: string, color: string) => Promise<void>;
  setQuantity: (productId: string, size: string, color: string, quantity: number) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  checkout: (shippingAddress: ShippingAddress, paymentMethod?: 'cash_on_delivery'|'card') => Promise<{ orderNumber: string }>;
  refreshOrders: () => Promise<ApiOrder[]>;
};
export type ApiOrder = { id:string; orderNumber:string; status:string; paymentMethod:string; paymentStatus:string; subtotal:number; shippingFee:number; total:number; createdAt:string; items?:{name:string;color:string;size:string;unitPrice:number;quantity:number;lineTotal:number}[] };
const StoreContext=createContext<StoreContextValue|null>(null);
const TOKEN_KEY='molla_session_token';
const LOCAL_STATE_KEY='molla_guest_state_v1';
const readToken=()=>Platform.OS==='web'?Promise.resolve(typeof localStorage==='undefined'?null:localStorage.getItem(TOKEN_KEY)):SecureStore.getItemAsync(TOKEN_KEY);
const saveToken=(value:string)=>Platform.OS==='web'?Promise.resolve(typeof localStorage!=='undefined'&&localStorage.setItem(TOKEN_KEY,value)):SecureStore.setItemAsync(TOKEN_KEY,value);
const clearToken=()=>Platform.OS==='web'?Promise.resolve(typeof localStorage!=='undefined'&&localStorage.removeItem(TOKEN_KEY)):SecureStore.deleteItemAsync(TOKEN_KEY);
const toProduct=(p:ApiProduct):Product=>({...p,colors:p.colors||[],sizes:p.sizes||[]});

export function StoreProvider({children}:PropsWithChildren){
  const [wishlistIds,setWishlistIds]=useState<string[]>([]);
  const [cartLines,setCartLines]=useState<CartLine[]>([]);
  const [catalog,setCatalog]=useState<Product[]>(sampleProducts);
  const [token,setToken]=useState<string|null>(null);
  const [user,setUser]=useState<ApiUser|null>(null);
  const [isReady,setIsReady]=useState(false);

  useEffect(()=>{let active=true;Promise.all([readToken(),AsyncStorage.getItem(LOCAL_STATE_KEY)]).then(([saved,stored])=>{if(!active)return;if(!saved&&stored){try{const local=JSON.parse(stored) as {wishlistIds?:string[];cartLines?:CartLine[]};setWishlistIds(Array.isArray(local.wishlistIds)?local.wishlistIds:[]);setCartLines(Array.isArray(local.cartLines)?local.cartLines:[]);}catch{void AsyncStorage.removeItem(LOCAL_STATE_KEY);}}setApiToken(saved);setToken(saved);if(!saved)setIsReady(true);}).catch(()=>{if(active)setIsReady(true);});return()=>{active=false;};},[]);
  useEffect(()=>{if(!isReady||token)return;void AsyncStorage.setItem(LOCAL_STATE_KEY,JSON.stringify({wishlistIds,cartLines})).catch(()=>{});},[wishlistIds,cartLines,token,isReady]);
  useEffect(()=>{
    if(!token)return;
    setApiToken(token);
    let active=true;
    Promise.all([apiRequest<{user:ApiUser}>('/auth/me'),apiRequest<{productIds:string[]}>('/wishlist'),apiRequest<{items:ApiCartItem[]}>('/cart')])
      .then(([me,wishlist,cart])=>{if(active){setUser(me.user);setWishlistIds(wishlist.productIds);setCartLines(cart.items.map(i=>({productId:i.product_id,size:i.size,color:i.color,quantity:i.quantity,variantId:i.variantId})));}})
      .catch(async()=>{if(active){await clearToken().catch(()=>{});setToken(null);setApiToken(null);setUser(null);setWishlistIds([]);setCartLines([]);}})
      .finally(()=>{if(active)setIsReady(true);});
    return()=>{active=false;};
  },[token]);
  useEffect(()=>{apiRequest<{products:ApiProduct[]}>('/products',{auth:false}).then(result=>{if(result.products.length)setCatalog(result.products.map(toProduct));}).catch(()=>{});},[]);

  const syncCart=useCallback(async()=>{const result=await apiRequest<{items:ApiCartItem[]}>('/cart');setCartLines(result.items.map(i=>({productId:i.product_id,size:i.size,color:i.color,quantity:i.quantity,variantId:i.variantId})));},[]);
  const adoptSession=useCallback(async(result:{token:string;user:ApiUser})=>{setApiToken(result.token);for(const productId of wishlistIds)await apiRequest(`/wishlist/${encodeURIComponent(productId)}`,{method:'POST'});for(const line of cartLines)await apiRequest('/cart/items',{method:'PUT',body:{productId:line.productId,size:line.size,color:line.color,quantity:line.quantity}});await AsyncStorage.removeItem(LOCAL_STATE_KEY);await saveToken(result.token);setUser(result.user);setToken(result.token);},[cartLines,wishlistIds]);
  const signIn=useCallback(async(email:string,password:string)=>{const result=await apiRequest<{token:string;user:ApiUser}>('/auth/login',{method:'POST',body:{email,password},auth:false});await adoptSession(result);},[adoptSession]);
  const register=useCallback(async(name:string,email:string,password:string)=>{const result=await apiRequest<{token:string;user:ApiUser}>('/auth/register',{method:'POST',body:{name,email,password},auth:false});await adoptSession(result);},[adoptSession]);
  const signOut=useCallback(async()=>{await clearToken();await AsyncStorage.removeItem(LOCAL_STATE_KEY);setApiToken(null);setToken(null);setUser(null);setWishlistIds([]);setCartLines([]);},[]);
  const toggleWishlist=useCallback(async(productId:string)=>{const wasSaved=wishlistIds.includes(productId);setWishlistIds(c=>wasSaved?c.filter(id=>id!==productId):[...c,productId]);if(!token)return;try{await apiRequest(`/wishlist/${encodeURIComponent(productId)}`,{method:wasSaved?'DELETE':'POST'});}catch(error){setWishlistIds(c=>wasSaved?[...c,productId]:c.filter(id=>id!==productId));throw error;}},[token,wishlistIds]);
  const addToBag=useCallback(async(productId:string,size='M',color='Black')=>{if(!token){setCartLines(c=>{const found=c.find(i=>i.productId===productId&&i.size===size&&i.color===color);return found?c.map(i=>i===found?{...i,quantity:i.quantity+1}:i):[...c,{productId,size,color,quantity:1}];});return;}await apiRequest('/cart/items',{method:'POST',body:{productId,size,color,quantity:1}});await syncCart();},[syncCart,token]);
  const removeFromBag=useCallback(async(productId:string,size:string,color:string)=>{const line=cartLines.find(i=>i.productId===productId&&i.size===size&&i.color===color);if(token&&line?.variantId)await apiRequest(`/cart/items/${line.variantId}`,{method:'DELETE'});setCartLines(c=>c.filter(i=>!(i.productId===productId&&i.size===size&&i.color===color)));},[cartLines,token]);
  const setQuantity=useCallback(async(productId:string,size:string,color:string,quantity:number)=>{const line=cartLines.find(i=>i.productId===productId&&i.size===size&&i.color===color);if(token&&line?.variantId)await apiRequest(`/cart/items/${line.variantId}`,{method:'PATCH',body:{quantity:Math.max(0,quantity)}});setCartLines(c=>quantity<=0?c.filter(i=>!(i.productId===productId&&i.size===size&&i.color===color)):c.map(i=>i.productId===productId&&i.size===size&&i.color===color?{...i,quantity}:i));},[cartLines,token]);
  const checkout=useCallback(async(shippingAddress:ShippingAddress,paymentMethod:'cash_on_delivery'|'card'='cash_on_delivery')=>{if(!token)throw new Error('Sign in before placing an order.');const result=await apiRequest<{order:{orderNumber:string}}>('/orders',{method:'POST',body:{shippingAddress,paymentMethod}});await syncCart();return result.order;},[syncCart,token]);
  const refreshOrders=useCallback(async()=>{if(!token)return[];const result=await apiRequest<{orders:ApiOrder[]}>('/orders');return result.orders;},[token]);
  const value=useMemo<StoreContextValue>(()=>({products:catalog,wishlistIds,cartLines,bagCount:cartLines.reduce((sum,line)=>sum+line.quantity,0),user,isSignedIn:Boolean(token),isReady,toggleWishlist,addToBag,removeFromBag,setQuantity,signIn,register,signOut,checkout,refreshOrders}),[catalog,wishlistIds,cartLines,user,token,isReady,toggleWishlist,addToBag,removeFromBag,setQuantity,signIn,register,signOut,checkout,refreshOrders]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}
export function useStore(){const context=useContext(StoreContext);if(!context)throw new Error('useStore must be used within StoreProvider');return context;}





