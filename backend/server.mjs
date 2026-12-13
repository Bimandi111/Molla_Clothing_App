import dotenv from 'dotenv';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mysql from 'mysql2/promise';
import { randomBytes } from 'node:crypto';

dotenv.config({ path: resolve(dirname(fileURLToPath(import.meta.url)), '.env') });
const app = express();
const port = Number(process.env.API_PORT || 3000);
const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret || jwtSecret.length < 32 || jwtSecret.includes('replace_with')) throw new Error('Set JWT_SECRET to a random value of at least 32 characters in backend/.env');
const dbName = process.env.DB_NAME || 'molla_app';
const pool = mysql.createPool({host:process.env.DB_HOST||'127.0.0.1',port:Number(process.env.DB_PORT||3306),user:process.env.DB_USER||'root',password:process.env.DB_PASSWORD||'',database:dbName,waitForConnections:true,connectionLimit:10,queueLimit:0,decimalNumbers:true,charset:'utf8mb4'});
app.use(cors());
app.use(express.json({limit:'1mb'}));
const asyncRoute=handler=>(req,res,next)=>Promise.resolve(handler(req,res,next)).catch(next);
const publicUser=({user_id,full_name,email,created_at})=>({id:String(user_id),name:full_name,email,createdAt:created_at});
const signToken=user=>jwt.sign({sub:String(user.user_id)},jwtSecret,{expiresIn:'30d',issuer:'molla-api'});
const requireAuth=asyncRoute(async(req,res,next)=>{const token=req.headers.authorization?.match(/^Bearer\s+(.+)$/i)?.[1];if(!token)return res.status(401).json({error:'Sign in to continue.'});try{req.userId=String(jwt.verify(token,jwtSecret,{issuer:'molla-api'}).sub);}catch{return res.status(401).json({error:'Your session expired. Please sign in again.'});}next();});

async function activeCartId(userId,connection=pool){
  const [rows]=await connection.execute("SELECT cart_id FROM carts WHERE user_id=? AND status='active' ORDER BY cart_id DESC LIMIT 1",[userId]);
  if(rows.length)return rows[0].cart_id;
  const [created]=await connection.execute("INSERT INTO carts (user_id,status) VALUES (?,'active')",[userId]);
  return created.insertId;
}
async function findVariant(productSlug,color,size,connection=pool){
  const [[row]]=await connection.execute(`SELECT pv.variant_id,pv.stock_qty FROM product_variants pv
    JOIN products p ON p.product_id=pv.product_id JOIN colors co ON co.color_id=pv.color_id JOIN sizes s ON s.size_id=pv.size_id
    WHERE p.slug=? AND co.name=? AND s.name=? AND pv.is_active=1 LIMIT 1`,[productSlug,color,size]);
  return row;
}
async function catalogProduct(row){
  const [[imageRows],[variantRows]]=await Promise.all([
    pool.execute('SELECT image_url FROM product_images WHERE product_id=? ORDER BY is_primary DESC,display_order,image_id',[row.db_product_id]),
    pool.execute(`SELECT co.name AS color_name,co.hex_code AS color_hex,s.name AS size_name,pv.stock_qty
      FROM product_variants pv JOIN colors co ON co.color_id=pv.color_id JOIN sizes s ON s.size_id=pv.size_id
      WHERE pv.product_id=? AND pv.is_active=1 ORDER BY s.display_order,pv.variant_id`,[row.db_product_id]),
  ]);
  const colors=[...new Map(variantRows.map(v=>[v.color_name,{name:v.color_name,hex:v.color_hex}])).values()];
  const sizes=[...new Set(variantRows.map(v=>v.size_name))];
  return {id:row.slug,name:row.name,category:row.category_name,audience:row.audience||undefined,price:row.price,compareAt:row.compare_at_price??undefined,badge:row.badge||undefined,description:row.description,image:imageRows[0]?.image_url||'',images:imageRows.map(i=>i.image_url),colors,sizes,inStock:variantRows.some(v=>v.stock_qty>0)};
}

app.get('/api/health',asyncRoute(async(_req,res)=>{await pool.query('SELECT 1');res.json({status:'ok',database:dbName});}));
app.post('/api/auth/register',asyncRoute(async(req,res)=>{
  const name=String(req.body.name||'').trim(),email=String(req.body.email||'').trim().toLowerCase(),password=String(req.body.password||'');
  if(name.length<2||name.length>120)return res.status(400).json({error:'Enter your full name.'});
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254)return res.status(400).json({error:'Enter a valid email address.'});
  if(password.length<8||password.length>72)return res.status(400).json({error:'Use a password between 8 and 72 characters.'});
  try{const [result]=await pool.execute('INSERT INTO users (full_name,email,password_hash) VALUES (?,?,?)',[name,email,await bcrypt.hash(password,12)]);const [[user]]=await pool.execute('SELECT user_id,full_name,email,created_at FROM users WHERE user_id=?',[result.insertId]);res.status(201).json({user:publicUser(user),token:signToken(user)});}
  catch(error){if(error.code==='ER_DUP_ENTRY')return res.status(409).json({error:'An account with this email already exists.'});throw error;}
}));
app.post('/api/auth/login',asyncRoute(async(req,res)=>{const email=String(req.body.email||'').trim().toLowerCase(),password=String(req.body.password||'');const [[user]]=await pool.execute('SELECT user_id,full_name,email,password_hash,created_at FROM users WHERE email=? LIMIT 1',[email]);if(!user||!(await bcrypt.compare(password,user.password_hash)))return res.status(401).json({error:'Email or password is incorrect.'});res.json({user:publicUser(user),token:signToken(user)});}));
app.get('/api/auth/me',requireAuth,asyncRoute(async(req,res)=>{const [[user]]=await pool.execute('SELECT user_id,full_name,email,created_at FROM users WHERE user_id=?',[req.userId]);if(!user)return res.status(401).json({error:'Account not found.'});res.json({user:publicUser(user)});}));

app.get('/api/categories',asyncRoute(async(_req,res)=>{const [rows]=await pool.execute('SELECT name,slug,image_url AS image,display_order AS sortOrder FROM categories WHERE is_active=1 ORDER BY display_order,name');res.json({categories:rows});}));
app.get('/api/products',asyncRoute(async(req,res)=>{
  const where=['p.is_active=1'],values=[];
  if(req.query.category){const category=String(req.query.category);const lower=category.toLowerCase();if(lower==='women'||lower==="women's clothing")where.push("p.audience='Women'");else if(lower==='men'||lower==="men's clothing")where.push("p.audience='Men'");else{where.push('(LOWER(c.name)=LOWER(?) OR LOWER(c.slug)=LOWER(?))');values.push(category,category);}}
  if(req.query.audience){where.push('(p.audience=? OR p.audience IS NULL)');values.push(String(req.query.audience));}
  if(req.query.q){where.push('(p.name LIKE ? OR p.description LIKE ? OR c.name LIKE ?)');const q=`%${String(req.query.q).slice(0,100)}%`;values.push(q,q,q);}
  if(req.query.sale==='true')where.push('p.compare_at_price IS NOT NULL');
  const [rows]=await pool.execute(`SELECT p.*,p.product_id AS db_product_id,c.name AS category_name FROM products p JOIN categories c ON c.category_id=p.category_id WHERE ${where.join(' AND ')} ORDER BY p.is_featured DESC,p.created_at DESC,p.product_id`,values);
  res.json({products:await Promise.all(rows.map(catalogProduct))});
}));
app.get('/api/products/:id',asyncRoute(async(req,res)=>{const [[row]]=await pool.execute('SELECT p.*,p.product_id AS db_product_id,c.name AS category_name FROM products p JOIN categories c ON c.category_id=p.category_id WHERE p.slug=? AND p.is_active=1',[req.params.id]);if(!row)return res.status(404).json({error:'Product not found.'});res.json({product:await catalogProduct(row)});}));

app.get('/api/wishlist',requireAuth,asyncRoute(async(req,res)=>{const [rows]=await pool.execute('SELECT p.slug AS product_id FROM wishlists w JOIN products p ON p.product_id=w.product_id WHERE w.user_id=? ORDER BY w.created_at DESC',[req.userId]);res.json({productIds:rows.map(r=>r.product_id)});}));
app.post('/api/wishlist/:productId',requireAuth,asyncRoute(async(req,res)=>{const [[product]]=await pool.execute('SELECT product_id FROM products WHERE slug=?',[req.params.productId]);if(!product)return res.status(404).json({error:'Product not found.'});await pool.execute('INSERT IGNORE INTO wishlists (user_id,product_id) VALUES (?,?)',[req.userId,product.product_id]);res.status(204).end();}));
app.delete('/api/wishlist/:productId',requireAuth,asyncRoute(async(req,res)=>{await pool.execute('DELETE w FROM wishlists w JOIN products p ON p.product_id=w.product_id WHERE w.user_id=? AND p.slug=?',[req.userId,req.params.productId]);res.status(204).end();}));

app.get('/api/cart',requireAuth,asyncRoute(async(req,res)=>{const cartId=await activeCartId(req.userId);const [rows]=await pool.execute(`SELECT p.slug AS product_id,p.name,
    (SELECT pi.image_url FROM product_images pi WHERE pi.product_id=p.product_id ORDER BY pi.is_primary DESC,pi.display_order,pi.image_id LIMIT 1) AS image,
    p.price,ci.quantity,co.name AS color,co.hex_code AS colorHex,s.name AS size,pv.variant_id AS variantId
    FROM cart_items ci JOIN product_variants pv ON pv.variant_id=ci.variant_id JOIN products p ON p.product_id=pv.product_id
    JOIN colors co ON co.color_id=pv.color_id JOIN sizes s ON s.size_id=pv.size_id WHERE ci.cart_id=? ORDER BY ci.added_at`,[cartId]);res.json({items:rows});}));
async function updateCartItem(req,res,absolute){
  const {productId,color,size}=req.body,quantity=Number(req.body.quantity??1);
  if(!productId||!color||!size||!Number.isInteger(quantity)||quantity<1||quantity>20)return res.status(400).json({error:'Choose a valid product, colour, size, and quantity.'});
  const variant=await findVariant(productId,color,size);if(!variant)return res.status(404).json({error:'That size and colour are unavailable.'});if(variant.stock_qty<quantity)return res.status(409).json({error:'There is not enough stock for that quantity.'});
  const cartId=await activeCartId(req.userId);
  if(absolute)await pool.execute('INSERT INTO cart_items (cart_id,variant_id,quantity) VALUES (?,?,?) ON DUPLICATE KEY UPDATE quantity=VALUES(quantity)',[cartId,variant.variant_id,quantity]);
  else await pool.execute('INSERT INTO cart_items (cart_id,variant_id,quantity) VALUES (?,?,?) ON DUPLICATE KEY UPDATE quantity=LEAST(quantity+VALUES(quantity),?)',[cartId,variant.variant_id,quantity,variant.stock_qty]);
  res.status(absolute?200:201).json({message:absolute?'Bag item synchronized.':'Added to your bag.'});
}
app.post('/api/cart/items',requireAuth,asyncRoute((req,res)=>updateCartItem(req,res,false)));
app.put('/api/cart/items',requireAuth,asyncRoute((req,res)=>updateCartItem(req,res,true)));
app.patch('/api/cart/items/:variantId',requireAuth,asyncRoute(async(req,res)=>{const quantity=Number(req.body.quantity);if(!Number.isInteger(quantity)||quantity<0||quantity>20)return res.status(400).json({error:'Quantity must be between 0 and 20.'});const cartId=await activeCartId(req.userId);if(quantity===0)await pool.execute('DELETE FROM cart_items WHERE cart_id=? AND variant_id=?',[cartId,req.params.variantId]);else{const [[stock]]=await pool.execute('SELECT stock_qty FROM product_variants WHERE variant_id=? AND is_active=1',[req.params.variantId]);if(!stock||stock.stock_qty<quantity)return res.status(409).json({error:'There is not enough stock for that quantity.'});await pool.execute('UPDATE cart_items SET quantity=? WHERE cart_id=? AND variant_id=?',[quantity,cartId,req.params.variantId]);}res.json({message:'Bag updated.'});}));
app.delete('/api/cart/items/:variantId',requireAuth,asyncRoute(async(req,res)=>{const cartId=await activeCartId(req.userId);await pool.execute('DELETE FROM cart_items WHERE cart_id=? AND variant_id=?',[cartId,req.params.variantId]);res.status(204).end();}));

app.post('/api/orders',requireAuth,asyncRoute(async(req,res)=>{
  const input=req.body.shippingAddress||{};const address={name:String(input.name||'').trim(),phone:String(input.phone||'').trim(),line1:String(input.address||'').trim(),city:String(input.city||'').trim(),postalCode:String(input.postalCode||'').trim(),countryCode:String(input.countryCode||'LK').trim().toUpperCase().slice(0,2)};
  if(!address.name||!address.phone||!address.line1||!address.city)return res.status(400).json({error:'Name, phone, street address, and city are required.'});
  const paymentMethod=req.body.paymentMethod==='card'?'card':'cash_on_delivery',connection=await pool.getConnection();
  try{
    await connection.beginTransaction();const cartId=await activeCartId(req.userId,connection);
    const [items]=await connection.execute(`SELECT ci.quantity,pv.variant_id,pv.stock_qty,pv.sku,co.name AS color_name,s.name AS size_name,p.product_id,p.name,p.price
      FROM cart_items ci JOIN product_variants pv ON pv.variant_id=ci.variant_id JOIN products p ON p.product_id=pv.product_id
      JOIN colors co ON co.color_id=pv.color_id JOIN sizes s ON s.size_id=pv.size_id WHERE ci.cart_id=? FOR UPDATE`,[cartId]);
    if(!items.length){await connection.rollback();return res.status(400).json({error:'Your bag is empty.'});}
    for(const item of items)if(item.quantity>item.stock_qty){await connection.rollback();return res.status(409).json({error:`Not enough stock for ${item.name} (${item.color_name}, ${item.size_name}).`});}
    const subtotal=items.reduce((sum,item)=>sum+item.price*item.quantity,0),shippingFee=0;
    const [addressResult]=await connection.execute(`INSERT INTO addresses (user_id,label,recipient_name,phone,address_line1,city,postal_code,country_code)
      VALUES (?,'Checkout',?,?,?,?,?,?)`,[req.userId,address.name,address.phone,address.line1,address.city,address.postalCode||null,address.countryCode]);
    const orderNumber=`ML-${Date.now().toString(36).toUpperCase()}-${randomBytes(2).toString('hex').toUpperCase()}`;
    const [order]=await connection.execute(`INSERT INTO orders (user_id,address_id,order_number,status,subtotal,shipping_fee,discount_amount,total,currency)
      VALUES (?,?,?,'pending',?,?,0,?,'USD')`,[req.userId,addressResult.insertId,orderNumber,subtotal,shippingFee,subtotal+shippingFee]);
    await connection.execute("INSERT INTO payments (order_id,method,status,amount) VALUES (?,?,'pending',?)",[order.insertId,paymentMethod,subtotal+shippingFee]);
    for(const item of items){
      await connection.execute(`INSERT INTO order_items (order_id,variant_id,product_name,sku,size_name,color_name,unit_price,quantity,line_total)
        VALUES (?,?,?,?,?,?,?,?,?)`,[order.insertId,item.variant_id,item.name,item.sku,item.size_name,item.color_name,item.price,item.quantity,item.price*item.quantity]);
      await connection.execute('UPDATE product_variants SET stock_qty=stock_qty-? WHERE variant_id=?',[item.quantity,item.variant_id]);
    }
    await connection.execute('DELETE FROM cart_items WHERE cart_id=?',[cartId]);await connection.execute("UPDATE carts SET status='converted' WHERE cart_id=?",[cartId]);await connection.commit();
    res.status(201).json({order:{id:String(order.insertId),orderNumber,status:'pending',subtotal,total:subtotal+shippingFee}});
  }catch(error){await connection.rollback();throw error;}finally{connection.release();}
}));
app.get('/api/orders',requireAuth,asyncRoute(async(req,res)=>{
  const [orders]=await pool.execute(`SELECT o.order_id AS id,o.order_number AS orderNumber,o.status,p.method AS paymentMethod,p.status AS paymentStatus,
    o.subtotal,o.shipping_fee AS shippingFee,o.total,o.created_at AS createdAt FROM orders o LEFT JOIN payments p ON p.order_id=o.order_id
    WHERE o.user_id=? ORDER BY o.created_at DESC,o.order_id DESC`,[req.userId]);
  if(!orders.length)return res.json({orders:[]});const ids=orders.map(o=>o.id);
  const [items]=await pool.query(`SELECT order_id AS orderId,product_name AS name,color_name AS color,size_name AS size,unit_price AS unitPrice,quantity,line_total AS lineTotal FROM order_items WHERE order_id IN (?) ORDER BY order_item_id`,[ids]);
  res.json({orders:orders.map(order=>({...order,id:String(order.id),items:items.filter(item=>item.orderId===order.id)}))});
}));

app.use((error,_req,res,_next)=>{console.error(error);if(error.code==='ER_NO_SUCH_TABLE'||error.code==='ER_BAD_DB_ERROR')return res.status(503).json({error:'Database setup is incomplete. Check molla_app and import its schema in HeidiSQL.'});res.status(500).json({error:'Something went wrong. Please try again.'});});
const server=app.listen(port,'0.0.0.0',()=>console.log(`MOLLA API listening on http://0.0.0.0:${port}`));
process.on('SIGINT',async()=>{server.close();await pool.end();process.exit(0);});
