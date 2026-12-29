/* 2027 New Year Wish Beach
   Add Supabase project URL + anon/publishable key below after creating the SQL table.
   Never put a service_role key in a browser app.
*/
const SUPABASE_URL = 'YOUR_SUPABASE_PROJECT_URL';
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY';
const TABLE = 'new_year_wishes';
const configured = SUPABASE_URL.startsWith('https://') && !SUPABASE_URL.includes('YOUR_') && !SUPABASE_ANON_KEY.includes('YOUR_');
const db = configured && window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
const charactersEl = document.getElementById('characters');
const modal = document.getElementById('modal');
const form = document.getElementById('wish-form');
const nicknameEl = document.getElementById('nickname');
const wishEl = document.getElementById('wish');
const errorEl = document.getElementById('form-error');
const submitBtn = document.getElementById('submit-btn');
const toast = document.getElementById('toast');
let selectedId = null;
let wishes = new Map();
let localDemo = !db;

function renderCharacters(){
  charactersEl.innerHTML = '';
  for(let id=1;id<=30;id++){
    const wish = wishes.get(id);
    const button = document.createElement('button');
    button.className = 'character' + (wish ? ' taken' : '');
    button.type = 'button';
    button.dataset.id = id;
    button.setAttribute('aria-label', wish ? `캐릭터 ${id}번, ${wish.nickname}님의 소원: ${wish.wish}` : `캐릭터 ${id}번 선택하기`);
    const avatar = document.createElement('img'); avatar.className='avatar'; avatar.src=`assets/people/person-${String(id).padStart(2,'0')}.png`; avatar.alt=''; avatar.draggable=false;
    button.appendChild(avatar);
    const bubble = document.createElement('span'); bubble.className='bubble' + (wish ? '' : ' empty');
    if(wish){
      const name=document.createElement('span');name.className='bubble-name';name.textContent=wish.nickname;
      const message=document.createElement('span');message.textContent=wish.wish;
      bubble.append(name,message);
    }
    button.appendChild(bubble);
    button.addEventListener('click',()=>wish ? showWish(wish) : openModal(id));
    charactersEl.appendChild(button);
  }
  document.getElementById('count').textContent = wishes.size;
}
function openModal(id){
  selectedId=id; errorEl.textContent=''; form.reset(); document.getElementById('char-count').textContent='0 / 80';
  modal.hidden=false; nicknameEl.focus();
}
function closeModal(){modal.hidden=true;selectedId=null}
function showWish(wish){showToast(`${wish.nickname}님의 소원: ${wish.wish}`)}
function showToast(message){toast.textContent=message;toast.classList.add('show');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>toast.classList.remove('show'),3200)}
function normalise(row){return {id:Number(row.character_id),nickname:row.nickname,wish:row.wish}}
async function loadWishes(){
  if(!db){renderCharacters();return}
  const {data,error}=await db.from(TABLE).select('character_id,nickname,wish');
  if(error){showToast('소원 정보를 불러오지 못했어요. 잠시 후 새로고침해 주세요.');console.error(error);return}
  wishes=new Map((data||[]).map(row=>{const w=normalise(row);return [w.id,w]}));renderCharacters();
}
form.addEventListener('submit',async(e)=>{
  e.preventDefault();errorEl.textContent='';
  const nickname=nicknameEl.value.trim();const wish=wishEl.value.trim();
  if(!nickname||!wish){errorEl.textContent='닉네임과 소원을 모두 입력해 주세요.';return}
  if(!selectedId)return;
  if(wishes.has(selectedId)){errorEl.textContent='앗, 다른 분이 먼저 선택했어요. 다른 캐릭터를 골라주세요.';return}
  submitBtn.disabled=true;submitBtn.textContent='소원을 전하는 중…';
  const newWish={id:selectedId,nickname,wish};
  if(db){
    const {error}=await db.from(TABLE).insert({character_id:selectedId,nickname,wish});
    if(error){
      if(error.code==='23505') errorEl.textContent='앗, 방금 다른 분이 먼저 선택했어요. 다른 캐릭터를 골라주세요.';
      else errorEl.textContent='등록에 실패했어요. 잠시 후 다시 시도해 주세요.';
      await loadWishes();submitBtn.disabled=false;submitBtn.innerHTML='소원 남기기 <span>→</span>';return;
    }
  } else {
    // Preview mode only: this is saved in this browser and is not shared with other visitors.
    wishes.set(selectedId,newWish);
  }
  wishes.set(selectedId,newWish);renderCharacters();closeModal();
  showToast(localDemo?'미리보기로 소원을 남겼어요. 데이터베이스 연결 후 공개 등록돼요!':'새해 소원이 등록됐어요. ✨');
  submitBtn.disabled=false;submitBtn.innerHTML='소원 남기기 <span>→</span>';
});

wishEl.addEventListener('input',()=>document.getElementById('char-count').textContent=`${wishEl.value.length} / 80`);
document.getElementById('close-modal').addEventListener('click',closeModal);
modal.addEventListener('click',e=>{if(e.target===modal)closeModal()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.hidden)closeModal()});

renderCharacters();
loadWishes();
if(db){
  db.channel('public-wishes').on('postgres_changes',{event:'*',schema:'public',table:TABLE},()=>loadWishes()).subscribe();
}
