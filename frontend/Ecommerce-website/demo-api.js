// Hosted portfolio demo: no server requests, no real authentication or payment.
const SHOP_DEMO = !['localhost','127.0.0.1','[::1]'].includes(location.hostname);
const demoRead = (key, fallback) => { try { return JSON.parse(localStorage.getItem('shopease-demo-'+key)) ?? fallback; } catch { return fallback; } };
const demoWrite = (key,value) => localStorage.setItem('shopease-demo-'+key, JSON.stringify(value));
const demoSeed = [
 [1,'Wireless Headphones Pro','Electronics',1799,12], [2,'Running Shoes','Shoes',2499,8], [3,'Smart Watch','Electronics',3999,6], [4,'Everyday Backpack','Accessories',1299,15], [5,'Premium Laptop','Electronics',45999,3], [6,'Classic Sneakers','Shoes',3499,0]
].map(([id,name,category,price,stockQuantity])=>({id,name,category,price,stockQuantity,description:'Sample portfolio product',imageUrl:'demo-product.svg'}));
function demoResponse(data,status=200){return new Response(status===204?null:JSON.stringify(data),{status,headers:{'Content-Type':'application/json'}});}
async function shopFetch(url,options={}) {
 if(!SHOP_DEMO) return fetch(url,options);
 const path=new URL(url,location.href).pathname, method=options.method||'GET', body=options.body?JSON.parse(options.body):{};
 const products=demoRead('products',demoSeed), cart=demoRead('cart',[]), orders=demoRead('orders',[]);
 const fail=(message,status=400)=>demoResponse({message},status);
 const total=items=>items.reduce((sum,i)=>sum+i.subtotal,0);
 const auth=new Headers(options.headers||{}).get('Authorization');
 if(path==='/api/customers/register') return fail('Registration is disabled in the demo. Use the demo login button.');
 if(path==='/api/customers/login') return fail('Use the demo login button.');
 if(path==='/api/admin/profile') return auth==='Basic '+btoa('demo:demo')?demoResponse({username:'demo'}):fail('Use demo access.',401);
 if(path==='/api/contact') return demoResponse({message:'Demo only'},201);
 if(path==='/api/products' && method==='GET') return demoResponse(products);
 if(path.startsWith('/api/products') && method!=='GET') {
  if(auth!=='Basic '+btoa('demo:demo')) return fail('Demo admin access required',401);
  const id=Number(path.split('/').pop()), index=products.findIndex(p=>p.id===id);
  if(method==='DELETE'){if(index<0)return fail('Product not found',404); products.splice(index,1);}
  else {if(!body.name||!body.category||!Number.isFinite(body.price)||body.price<0||!Number.isInteger(body.stockQuantity)||body.stockQuantity<0)return fail('Invalid product details'); if(method==='PUT'&&index<0)return fail('Product not found',404); const item={...body,id:method==='POST'?Date.now():id}; if(method==='POST')products.push(item);else products[index]=item;}
  demoWrite('products',products);return demoResponse({},method==='DELETE'?204:200);
 }
 if(path.startsWith('/api/cart')) {
  if(method==='GET')return demoResponse({items:cart,total:total(cart)});
  if(method==='POST'){const p=products.find(p=>p.id===Number(body.productId));const old=cart.find(i=>i.productId===Number(body.productId));const q=(old?.quantity||0)+Number(body.quantity);if(!p||!Number.isInteger(q)||q<1||q>p.stockQuantity)return fail('Not enough stock');const item={id:p.id,productId:p.id,name:p.name,price:p.price,quantity:q,subtotal:p.price*q};if(old)Object.assign(old,item);else cart.push(item);demoWrite('cart',cart);return demoResponse(item);}
  const match=path.match(/\/items\/(\d+)$/);const index=match?cart.findIndex(i=>i.id===Number(match[1])):-1;
  if(method==='DELETE'){if(match&&index<0)return fail('Item not found',404);if(match)cart.splice(index,1);else cart.length=0;}
  else if(method==='PUT'){if(index<0)return fail('Item not found',404);const item=cart[index],p=products.find(p=>p.id===item.productId),q=Number(new URL(url,location.href).searchParams.get('quantity') ?? body.quantity);if(!p||!Number.isInteger(q)||q<1||q>p.stockQuantity)return fail('Invalid quantity or insufficient stock');item.quantity=q;item.subtotal=item.price*q;}
  else return fail('Unsupported demo action');demoWrite('cart',cart);return demoResponse({},204);
 }
 if(path==='/api/orders/checkout'&&method==='POST'){
  if(auth!=='Bearer portfolio-demo')return fail('Please use demo login first',401);if(!cart.length)return fail('Cart is empty');
  if(cart.some(i=>!products.some(p=>p.id===i.productId&&p.stockQuantity>=i.quantity)))return fail('Stock changed. Update your cart.');
  const items=cart.map(i=>{const p=products.find(p=>p.id===i.productId);p.stockQuantity-=i.quantity;return {productName:p.name,quantity:i.quantity,unitPrice:p.price,subtotal:p.price*i.quantity};});
  const order={id:Date.now(),status:'DEMO — PENDING',orderDate:new Date().toISOString(),totalAmount:total(items),items};orders.push(order);demoWrite('orders',orders);demoWrite('products',products);demoWrite('cart',[]);return demoResponse(order,201);
 }
 const match=path.match(/^\/api\/orders\/(\d+)\/(summary|items)$/);if(match){if(auth!=='Bearer portfolio-demo')return fail('Demo login required',401);const order=orders.find(o=>o.id===Number(match[1]));return order?demoResponse(match[2]==='items'?order.items:order):fail('Order not found',404);}
 return fail('Not available in portfolio demo',404);
}
if(SHOP_DEMO) document.addEventListener('DOMContentLoaded',()=>{
 const banner=document.createElement('div');banner.style.cssText='padding:12px;background:#fff4d6;color:#392c10;text-align:center;font:14px system-ui';banner.textContent='Portfolio demo — sample data stored in this browser. No real accounts, orders or payments. ';const reset=document.createElement('button');reset.textContent='Reset demo';reset.onclick=()=>{Object.keys(localStorage).filter(k=>k.startsWith('shopease-demo-')||['customerToken','customerId','customerName','customerEmail'].includes(k)).forEach(k=>localStorage.removeItem(k));location.reload();};banner.append(reset);document.body.prepend(banner);
 const form=document.getElementById('login-form');if(form){const admin=!!document.getElementById('login-screen');form.querySelectorAll('input,button').forEach(el=>el.disabled=true);const button=document.createElement('button');button.type='button';button.textContent=admin?'Open demo admin':'Continue as demo customer';button.onclick=()=>{if(admin){document.getElementById('username').value='demo';document.getElementById('password').value='demo';form.dispatchEvent(new Event('submit',{cancelable:true}));}else{localStorage.setItem('customerToken','portfolio-demo');localStorage.setItem('customerName','Demo Customer');location.href='index.html';}};form.append(button);const register=document.getElementById('register-form');if(register)register.hidden=true;const show=document.getElementById('show-register');if(show)show.hidden=true;}
 const contact=document.querySelector('.contact-form');if(contact){contact.querySelectorAll('input,textarea,button').forEach(el=>el.disabled=true);const note=document.createElement('p');note.textContent='Contact submission is disabled in this portfolio demo. Please do not enter personal information.';contact.prepend(note);}
});
