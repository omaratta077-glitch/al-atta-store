
const products = [
{id:1,name:'ساعة ذهبية فاخرة',category:'Watches',price:400,image:'watch.png'},
{id:2,name:'ساعة ذهبية مرصعة',category:'Watches',price:650,image:'watch-new.png'},
{id:3,name:'ساعة ذهبية أنيقة',category:'Watches',price:350,image:'watch-angle.png'},
{id:4,name:'ساعة كلاسيكية',category:'Watches',price:450,image:'watch-classic.png'},
{id:5,name:'ساعة سوداء فاخرة',category:'Watches',price:550,image:'watch-black.png'},
{id:6,name:'سلسلة ذهبية عريضة',category:'Necklace',price:800,image:'chain-new.png'},
{id:7,name:'قلادة ذهبية مرصعة',category:'Necklace',price:750,image:'necklace-new.png'},
{id:8,name:'عقد ذهبي أنيق',category:'Necklace',price:900,image:'necklace.png'},
{id:9,name:'قلادة فاخرة',category:'Necklace',price:850,image:'necklace-black.png'},
{id:10,name:'كردان ذهبي فاخر',category:'Kordan',price:1500,image:'kordan.png'},
{id:11,name:'طقم كردان ملكي',category:'Kordan',price:2500,image:'kordan-set.png'},
{id:12,name:'خاتم ذهبي',category:'Rings',price:580,image:'ring.png'},
{id:13,name:'خاتم رجالي فاخر',category:'Rings',price:650,image:'signet-ring.png'},
{id:14,name:'خاتم مرصع بحجر',category:'Rings',price:700,image:'ring-black.png'},
{id:15,name:'طقم دبل ذهبية',category:'Wedding',price:1200,image:'wedding-bands.png'},
{id:16,name:'محبس خطوبة فاخر',category:'Wedding',price:1500,image:'engagement-ring.png'},
{id:17,name:'طقم غوايش ذهبية',category:'Bracelet',price:1100,image:'bracelet-new.png'},
{id:18,name:'أسورة ذهبية',category:'Bracelet',price:500,image:'bracelet.png'},
{id:19,name:'أسورة سوداء فاخرة',category:'Bracelet',price:350,image:'bracelet-black.png'},
{id:20,name:'أزرار ذهبية رجالية',category:'Accessories',price:300,image:'cufflinks.png'},
{id:21,name:'علبة هدايا فاخرة',category:'Accessories',price:150,image:'gift-box.png'}
];

const $ = id => document.getElementById(id);

function read(key){
  try{
    const value=JSON.parse(localStorage.getItem(key));
    return Array.isArray(value)?value:[];
  }catch{return [];}
}

let cart=read('atta_cart_v10');
let favorites=read('atta_favorites_v10');
let onlyFavorites=false;

function money(value){
  return value.toLocaleString('ar-SA')+' ر.س';
}

function save(){
  localStorage.setItem('atta_cart_v10',JSON.stringify(cart));
  localStorage.setItem('atta_favorites_v10',JSON.stringify(favorites));
  updateCart();
}

function render(){
  const q=$('searchBox').value.trim().toLowerCase();
  const cat=$('categoryFilter').value;
  const list=products.filter(p=>
    (cat==='all'||p.category===cat)&&
    p.name.toLowerCase().replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').includes(q.replace(/[أإآ]/g,'ا').replace(/ة/g,'ه'))&&
    (!onlyFavorites||favorites.includes(p.id))
  );

  $('resultCount').textContent=list.length+' منتج';

  $('productsRow').innerHTML=list.map(p=>`
    <article class="product">
      <img loading="lazy" src="images/${p.image}" alt="${p.name}">
      <div class="product-info">
        <h3>${p.name}</h3>
        <div class="price">${money(p.price)}</div>
        <div class="actions">
          <button class="add-btn" onclick="addCart(${p.id})">أضف للسلة</button>
          <button class="favorite ${favorites.includes(p.id)?'active':''}" onclick="toggleFavorite(${p.id})">♥</button>
        </div>
      </div>
    </article>
  `).join('')||'<p>لا توجد منتجات مطابقة.</p>';

  updateCart();
}

function toggleFavorite(id){
  favorites=favorites.includes(id)
    ?favorites.filter(x=>x!==id)
    :[...favorites,id];
  save();
  render();
}

function addCart(id){
  const item=cart.find(x=>x.id===id);
  if(item)item.qty++;
  else cart.push({id,qty:1});
  save();
  openDrawer();
}

function changeQty(id,delta){
  const item=cart.find(x=>x.id===id);
  if(!item)return;
  item.qty+=delta;
  cart=cart.filter(x=>x.qty>0);
  save();
  renderCart();
}

function updateCart(){
  $('cartCount').textContent=cart.reduce((sum,x)=>sum+x.qty,0);
}

function renderCart(){
  let total=0;
  $('cartItems').innerHTML=cart.map(c=>{
    const p=products.find(x=>x.id===c.id);
    if(!p)return '';
    total+=p.price*c.qty;
    return `
      <div class="cart-line">
        <img src="images/${p.image}" alt="${p.name}">
        <div>
          <h4>${p.name}</h4>
          <span class="price">${money(p.price*c.qty)}</span>
          <div class="qty">
            <button onclick="changeQty(${p.id},-1)">−</button>
            <span>${c.qty}</span>
            <button onclick="changeQty(${p.id},1)">+</button>
          </div>
        </div>
      </div>`;
  }).join('')||'<p>السلة فارغة حاليًا</p>';
  $('totalPrice').textContent=money(total);
}

function openDrawer(){
  $('cartDrawer').classList.add('open');
  $('overlay').classList.add('show');
  renderCart();
}

function closeDrawer(){
  $('cartDrawer').classList.remove('open');
  $('overlay').classList.remove('show');
}

$('openCart').onclick=openDrawer;
$('closeCart').onclick=closeDrawer;
$('overlay').onclick=closeDrawer;
$('searchBox').oninput=render;
$('categoryFilter').onchange=render;

$('showFavorites').onclick=()=>{
  onlyFavorites=!onlyFavorites;
  $('categoryFilter').value='all';
  $('searchBox').value='';
  $('showFavorites').setAttribute('aria-pressed',onlyFavorites);
  render();
  $('products').scrollIntoView();
};

document.querySelectorAll('[data-category]').forEach(btn=>{
  btn.onclick=()=>{
    onlyFavorites=false;
    $('categoryFilter').value=btn.dataset.category;
    $('searchBox').value='';
    render();
    $('products').scrollIntoView();
  };
});

$('year').textContent=new Date().getFullYear();
render();

const searchInput=$('searchBox');
const searchResults=$('searchResults');
if(searchResults){
 const normalize=s=>s.toLowerCase().replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/[\u064b-\u065f]/g,'');
 function hideSearch(){searchResults.hidden=true;searchInput.setAttribute('aria-expanded','false');}
 function showSearch(){
  const q=normalize(searchInput.value.trim());
  if(!q){hideSearch();return;}
  const matches=products.filter(p=>normalize(p.name).includes(q));
  searchResults.innerHTML=matches.map(p=>'<button type="button" class="search-result" data-product="'+p.id+'"><img src="images/'+p.image+'" alt=""><span>'+p.name+'<strong>'+money(p.price)+'</strong></span></button>').join('')||'<p class="search-empty">لا توجد منتجات مطابقة</p>';
  searchResults.hidden=false;searchInput.setAttribute('aria-expanded','true');
 }
 searchInput.oninput=()=>{onlyFavorites=false;$('categoryFilter').value='all';render();showSearch();};
 searchInput.addEventListener('focus',showSearch);
 searchResults.addEventListener('click',e=>{const b=e.target.closest('[data-product]');if(!b)return;const p=products.find(x=>x.id===Number(b.dataset.product));if(!p)return;searchInput.value=p.name;render();hideSearch();$('products').scrollIntoView();});
 searchInput.addEventListener('keydown',e=>{if(e.key==='Escape')hideSearch();if(e.key==='Enter'){hideSearch();$('products').scrollIntoView();}});
 document.addEventListener('click',e=>{if(!e.target.closest('.search-wrap'))hideSearch();});
}
