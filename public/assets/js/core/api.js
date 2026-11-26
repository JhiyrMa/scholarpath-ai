/**
 * api.js - frontend-only demonstration data layer.
 * All data is local to this browser; no PHP, database, account or external AI service is used.
 */
import { rawScholarships } from '../data/scholarships.js';
import { DEFAULT_OPTIONS } from './defaults.js';

const STORE = {
  profile: 'sp-demo-profile-v1',
  tracker: 'sp-demo-tracker-v1',
  chat: 'sp-demo-chat-v1',
};
const labels = {
  funding: { full: 'Fully funded', partial: 'Partial funding', tuition_only: 'Tuition only', stipend_only: 'Living costs only' },
  category: {
    academic_merit:'Academic merit',need_based:'Need-based',stem:'STEM',arts_humanities:'Arts & humanities',
    leadership:'Leadership & service',government:'Government-funded',university:'University scholarship',
    exchange_program:'Exchange program',summer_program:'Summer program',sports:'Sports',research:'Research',
    language_culture:'Language & culture',diversity_inclusion:'Diversity & inclusion',entrepreneurship:'Entrepreneurship',
    vocational:'Vocational & technical',music_performing:'Music & performing arts'
  },
  study: { summer_program:'Summer / short program',secondary_school:'Secondary school',foundation:'Foundation / pre-university year',vocational_diploma:'Vocational diploma',undergraduate:'Undergraduate degree' },
  status: { interested:'Interested',preparing:'Preparing',ready_to_apply:'Ready to Apply',submitted:'Submitted',under_review:'Under Review',accepted:'Accepted',rejected:'Rejected' }
};
const profileDefault = {
  id: 1, name:'Demo Student', email:'preview@scholarpath.demo',
  education_level_id:4, level_rank:11, level_label:'Year 11', education_level:'Year 11',
  interests:['Computer Science','Engineering','Mathematics'], intended_major:'Computer Science',
  preferred_countries:['Japan','Germany','Singapore','United Kingdom'], academic_percent:86,
  language_test:'IELTS', language_score:7, funding_preference:'any', financial_need:'unsure',
  nationality:'Myanmar', current_country:'Myanmar', school_name:'Example Secondary School',
  extracurriculars:'Science club and peer tutoring (sample profile)', achievements:'School project showcase (sample entry)',
  goals:'Study computing and use technology to solve practical problems.',
  onboarding_complete:true, completeness:88
};
const demoUser = { id:1, name:'Demo Student', email:'preview@scholarpath.demo', role:'student' };
const today = () => new Date().toISOString().slice(0,10);
const addDays = (n) => { const d=new Date(); d.setDate(d.getDate()+n); return d.toISOString().slice(0,10); };
const clone = (value) => JSON.parse(JSON.stringify(value));
const getStore = (key, fallback) => { try { const v=localStorage.getItem(key); return v ? JSON.parse(v) : clone(fallback); } catch { return clone(fallback); } };
const setStore = (key, value) => { try { localStorage.setItem(key,JSON.stringify(value)); } catch {} };
let profile = getStore(STORE.profile, profileDefault);
const records = rawScholarships.map((r) => {
  const s={...r};
  s.deadline = s.deadline && typeof s.deadline==='object' ? addDays(s.deadline.daysFromToday) : s.deadline;
  s.min_language_score = s.min_language_score == null ? null : Number(s.min_language_score);
  s.is_active = true;
  return decorate(s);
});
function decorate(s) {
  const days = s.deadline ? Math.ceil((new Date(s.deadline+'T00:00:00')-new Date(today()+'T00:00:00'))/86400000) : null;
  const rank = s.min_rank===s.max_rank ? `Year ${s.min_rank}` : `Year ${s.min_rank}–${s.max_rank}`;
  return {
    ...s, levels_label: `${rank} (or equivalent)`,
    funding_label: labels.funding[s.funding_type] || s.funding_type,
    category_label: labels.category[s.category] || s.category,
    study_level_label: labels.study[s.study_level] || s.study_level,
    verification_label: s.verification_status==='verified'?'Verified':s.verification_status==='expired'?'Expired / outdated':'Unverified sample',
    days_left: days, urgency: days===null?'normal':days<0?'closed':days<=14?'urgent':days<=30?'soon':'normal',
    application_status: days===null?'open':days<0?'closed':days<=30?'closing_soon':'open',
    benefits_list: (s.benefits||'').split(';').map(x=>x.trim()).filter(Boolean),
    restrictions_list:(s.restrictions||'').split(';').map(x=>x.trim()).filter(Boolean),
    how_to_apply_list:(s.how_to_apply||'').split(';').map(x=>x.trim()).filter(Boolean)
  };
}
function profileGet(){ return {...profile, interests:[...(profile.interests||[])], preferred_countries:[...(profile.preferred_countries||[])]}; }
function saveProfile(p){
 const level=DEFAULT_OPTIONS.education_levels.find(x=>Number(x.id)===Number(p.education_level_id));
 profile={...profile,...p,level_rank:level?.equivalent_rank??profile.level_rank,level_label:level?.label??profile.level_label,education_level:level?.label??profile.level_label,onboarding_complete:true,completeness:92};
 setStore(STORE.profile,profile);
}
function defaultTracker(){
  return [makeTracker(records.find(s=>s.id===1),'preparing',1),makeTracker(records.find(s=>s.id===6),'interested',2)].filter(Boolean);
}
function tracker(){ return getStore(STORE.tracker, defaultTracker()); }
function setTracker(v){setStore(STORE.tracker,v);}
function makeTracker(s,status,id){
  if(!s)return null;
  const tasks=[{id:id*100+1,title:'Read the scholarship requirements',is_done:true,due_date:null},{id:id*100+2,title:'Prepare academic transcripts',is_done:false,due_date:null},{id:id*100+3,title:'Draft personal statement',is_done:false,due_date:null},{id:id*100+4,title:'Ask a teacher for a recommendation',is_done:false,due_date:null}];
  return {...s,id,tracker_id:id,scholarship_id:s.id,scholarship_name:s.name,scholarship_deadline:s.deadline,effective_deadline:s.deadline,deadline:null,status,status_label:labels.status[status],notes:'',tasks,tasks_done:1,tasks_total:tasks.length,stage_index:['interested','preparing','ready_to_apply','submitted','under_review','accepted'].indexOf(status),stages:['interested','preparing','ready_to_apply','submitted','under_review','accepted'].map(x=>({value:x,label:labels.status[x]})),progress_percent:20,urgency:s.urgency,days_left:s.days_left};
}
const options = {...DEFAULT_OPTIONS, guidance_types:[
 {value:'personal_statement',label:'Personal statement'},{value:'motivation_letter',label:'Motivation letter'},
 {value:'scholarship_essay',label:'Scholarship essay'},{value:'academic_cv',label:'Academic CV'},
 {value:'recommendation_request',label:'Recommendation letter request'},{value:'interview_prep',label:'Interview preparation'}
]};
function evaluate(s){
  const p=profileGet(), checks=[];
  const levelOk=p.level_rank>=s.min_rank && p.level_rank<=s.max_rank;
  checks.push({key:'education_level',label:'Education level',requirement:s.levels_label,status:levelOk?'pass':'fail',detail:levelOk?`Your education level (${p.level_label}) is within the required range.`:`This scholarship is for ${s.levels_label}. Your current level is ${p.level_label}.`});
  if(s.min_percent!=null) checks.push({key:'academic',label:'Academic performance',requirement:`Average of ${s.min_percent}% or higher`,status:p.academic_percent==null?'unknown':p.academic_percent>=s.min_percent?'pass':'fail',detail:p.academic_percent==null?'Add your average score to check this requirement.':`Your average is ${p.academic_percent}%; the minimum is ${s.min_percent}%.`});
  if(s.fields?.length && !s.fields.includes('Any')) checks.push({key:'field',label:'Field of study',requirement:s.fields.join(', '),status:(p.interests||[]).some(x=>s.fields.includes(x))?'pass':'unknown',detail:'Compare your intended field with the scholarship subject requirements.'});
  if(s.language_test && s.min_language_score!=null) checks.push({key:'language',label:'English language',requirement:`${s.language_test} ${s.min_language_score} or higher`,status:p.language_test===s.language_test&&Number(p.language_score)>=s.min_language_score?'pass':'unknown',detail:`The listed requirement is ${s.language_test} ${s.min_language_score} or higher.`});
  if(s.manual_criteria) checks.push({key:'manual',label:'Additional requirement',requirement:s.manual_criteria,status:'manual',detail:s.manual_criteria});
  const fails=checks.filter(c=>c.status==='fail'), unknown=checks.filter(c=>c.status==='unknown'||c.status==='manual');
  const status=fails.length?'not_eligible':unknown.length?'potentially_eligible':'eligible';
  const names={eligible:'Eligible',potentially_eligible:'Potentially Eligible',not_eligible:'Not Eligible',more_info_required:'More Information Required'};
  return {status,label:names[status],summary:fails.length?'One or more listed requirements are not currently met.':unknown.length?'Some details need checking before you can judge eligibility.':'Your sample profile meets the listed checks; confirm every rule with the official provider.',checks,satisfied:checks.filter(c=>c.status==='pass').map(c=>c.detail),unmet:fails.map(c=>c.detail),missing:unknown.filter(c=>c.status==='unknown').map(c=>c.label),improvements:[],warnings:['This is a demonstration assessment, not an official eligibility decision.']};
}
function search(query={}){
  let items=[...records];
  const q=(query.q||'').toLowerCase();
  if(q) items=items.filter(s=>[s.name,s.organization,s.country,s.description,...(s.fields||[])].join(' ').toLowerCase().includes(q));
  if(query.rank) items=items.filter(s=>Number(s.min_rank)<=Number(query.rank)&&Number(s.max_rank)>=Number(query.rank));
  for(const key of ['country','field','funding_type','category','study_level']) if(query[key]) items=items.filter(s=>key==='field'?(s.fields||[]).includes(query[key]):s[key]===query[key]);
  if(query.app_status) items=items.filter(s=>s.application_status===query.app_status);
  if(query.verification) items=items.filter(s=>s.verification_status===query.verification);
  if(query.featured==='1') items=items.filter(s=>s.featured);
  const sort=query.sort||'deadline';
  if(sort==='name') items.sort((a,b)=>a.name.localeCompare(b.name));
  else if(sort==='funding') items.sort((a,b)=>(a.funding_type==='full'?-1:1)-(b.funding_type==='full'?-1:1));
  else if(sort==='newest') items.sort((a,b)=>b.id-a.id);
  else items.sort((a,b)=>(a.days_left??9999)-(b.days_left??9999));
  const page=Math.max(1,Number(query.page||1)), per=Math.min(50,Math.max(1,Number(query.per_page||12)));
  const total=items.length;
  return {items:items.slice((page-1)*per,page*per).map(s=>({...s,tracker_status:tracker().find(t=>t.scholarship_id===s.id)?.status||null})),total,page,per_page:per,total_pages:Math.max(1,Math.ceil(total/per))};
}
function detail(id){const s=records.find(x=>x.id===Number(id)); if(!s)throw new ApiError('Scholarship not found.',404); return {...s,tracker_status:tracker().find(t=>t.scholarship_id===s.id)?.status||null,eligibility:evaluate(s),has_profile:true,is_guest:false};}
function counts(){
 const items=tracker(), out={interested:0,preparing:0,ready_to_apply:0,submitted:0,under_review:0,accepted:0,rejected:0};
 items.forEach(x=>out[x.status]=(out[x.status]||0)+1); return out;
}
function overview(){
 const categories={}; const countries={};
 records.forEach(s=>{categories[s.category]=(categories[s.category]||0)+1;if(s.country!=='Multiple countries')countries[s.country]=(countries[s.country]||0)+1;});
 return {stats:{scholarships:records.length,countries:Object.keys(countries).length,types:Object.keys(categories).length,fully_funded:records.filter(s=>s.funding_type==='full').length},categories:Object.entries(categories).map(([value,count])=>({value,label:labels.category[value]||value,count})),countries:Object.entries(countries).sort((a,b)=>b[1]-a[1]).slice(0,12).map(([country,count])=>({country,count})),featured:records.filter(s=>s.featured).slice(0,6),closing_soon:records.filter(s=>s.days_left>=0&&s.days_left<=30).slice(0,4)};
}
function trackerItem(item){
 const s=records.find(x=>x.id===item.scholarship_id)||{};
 const tasks=item.tasks||[];
 const done=tasks.filter(t=>t.is_done).length;
 const stage=['interested','preparing','ready_to_apply','submitted','under_review','accepted'];
 const deadline=item.deadline||s.deadline;
 const days=deadline?Math.ceil((new Date(deadline)-new Date(today()))/86400000):null;
 return {...s,...item,scholarship_id:s.id,scholarship_name:s.name,organization:s.organization,country:s.country,scholarship_deadline:s.deadline,effective_deadline:deadline,days_left:days,urgency:days==null?'normal':days<0?'closed':days<=14?'urgent':days<=30?'soon':'normal',status_label:labels.status[item.status]||item.status,tasks,tasks_done:done,tasks_total:tasks.length,stage_index:stage.indexOf(item.status),stages:stage.map(x=>({value:x,label:labels.status[x]})),progress_percent:Math.max(0,stage.indexOf(item.status))*20};
}
function dashboard(){
 const items=tracker(), c=counts(), saved=items.length, openTasks=items.reduce((a,x)=>a+x.tasks.filter(t=>!t.is_done).length,0);
 const top=records.filter(s=>s.application_status!=='closed').slice(0,4).map(s=>({...s,eligibility:evaluate(s)}));
 return {stats:{saved,in_progress:c.preparing+c.ready_to_apply,submitted:c.submitted+c.under_review,matches:records.filter(s=>s.application_status!=='closed').length,open_tasks:openTasks},reminders:[],top_matches:top.map(s=>({id:s.id,name:s.name,country:s.country,status:s.eligibility.status,label:s.eligibility.label})),tracker_counts:c,profile:{completeness:profile.completeness,onboarding_complete:true}};
}
function compare(ids){
 const items=ids.map(id=>records.find(s=>s.id===Number(id))).filter(Boolean);
 if(items.length<2)throw new ApiError('Choose at least two scholarships to compare.',422);
 const defs=[
 ['funding','Funding coverage',s=>[s.funding_label+': '+s.funding_summary]],
 ['levels','Eligible education levels',s=>[s.levels_label]],
 ['country','Destination',s=>[s.country]],
 ['academic','Academic requirements',s=>[s.min_percent!=null?`Average of ${s.min_percent}% or higher`:'No minimum average listed',s.language_test?`${s.language_test} ${s.min_language_score} or higher`:'No language test listed']],
 ['fields','Fields of study',s=>[s.fields.join(', ')]],
 ['deadline','Application deadline',s=>[s.deadline?`${s.deadline} (${s.days_left} days left)`:s.deadline_note||'No fixed deadline']],
 ['documents','Required documents',s=>s.documents.map(d=>d.name)],
 ['benefits','Benefits',s=>s.benefits_list],
 ['restrictions','Restrictions',s=>[...s.restrictions_list,...(s.manual_criteria?[s.manual_criteria]:[])]],
 ['verification','Verification',s=>[s.verification_label]]
 ];
 return {items:items.map(({id,name,organization,country,official_url,verification_status})=>({id,name,organization,country,official_url,verification_status})),rows:defs.map(([key,label,get])=>{const values=items.map(get);return {key,label,values,differs:new Set(values.map(v=>v.join('|'))).size>1};}),highlights:['All records shown here are fictional demonstration examples. Verify real eligibility and deadlines with official providers.']};
}
function events(query={}){
 const scope=query.scope||'all', month=query.month||null;
 let ev=records.filter(s=>s.deadline).map(s=>({type:'deadline',id:'sd-'+s.id,title:s.name,date:s.deadline,scholarship_id:s.id,country:s.country,saved:tracker().some(t=>t.scholarship_id===s.id),verification_status:s.verification_status}));
 if(scope==='saved') ev=ev.filter(e=>e.saved);
 const months={}; ev.forEach(e=>{const m=e.date.slice(0,7);months[m]=(months[m]||0)+1;});
 if(month) ev=ev.filter(e=>e.date.startsWith(month));
 ev.sort((a,b)=>a.date.localeCompare(b.date));
 return {events:ev,months:Object.entries(months).sort().map(([month,count])=>({month,count})),month,scope,today:today(),reminders:[]};
}
function get(path,q={}){
 switch(path){
  case 'meta/options': return options;
  case 'scholarships/list': return search(q);
  case 'scholarships/detail': return {scholarship:detail(q.id)};
  case 'scholarships/overview': return overview();
  case 'profile/get': return {profile:profileGet()};
  case 'dashboard/summary': return dashboard();
  case 'recommendations/generate': {const items=records.filter(s=>s.application_status!=='closed').slice(0,Number(q.limit||9)).map(s=>({...s,eligibility:evaluate(s),ai_summary:`This sample opportunity may suit students interested in ${s.fields.join(', ')}. Check the requirements carefully.`}));return {items,considered:records.length,tips:['This is a sample profile. Edit it to explore how recommendations change.'],ai_mode:'demo'};}
  case 'eligibility/check': return {scholarship:detail(q.scholarship_id)};
  case 'tracker/list': {const items=tracker().map(trackerItem);return {items,counts:counts(),total:items.length};}
  case 'compare/compare': return compare((q.ids||'').split(',').filter(Boolean));
  case 'calendar/events': return events(q);
  case 'assistant/history': return {messages:getStore(STORE.chat,[])};
  case 'admin/scholarships_list': return {items:records,total:records.length,page:1,total_pages:1};
  case 'admin/scholarship_get': return {scholarship:records.find(s=>s.id===Number(q.id))};
  default: throw new ApiError(`This demo action is not available (${path}).`,404);
 }
}
function post(path,b={}){
 switch(path){
  case 'profile/save': saveProfile(b); return {profile:profileGet()};
  case 'tracker/add': {
    const id=Number(b.scholarship_id), exists=tracker();
    if(exists.some(x=>x.scholarship_id===id)) throw new ApiError('This scholarship is already in your tracker.',409);
    const s=records.find(x=>x.id===id); if(!s)throw new ApiError('Scholarship not found.',404);
    const item=makeTracker(s,b.status||'interested',Math.max(0,...exists.map(x=>x.id))+1); exists.unshift(item);setTracker(exists);return {item:trackerItem(item)};
  }
  case 'tracker/update': {
    const items=tracker(), item=items.find(x=>x.id===Number(b.id)); if(!item)throw new ApiError('Application not found.',404);
    Object.assign(item,Object.fromEntries(Object.entries(b).filter(([k])=>['status','deadline','notes'].includes(k))));setTracker(items);return {item:trackerItem(item)};
  }
  case 'tracker/delete': {const items=tracker().filter(x=>x.id!==Number(b.id));setTracker(items);return {ok:true};}
  case 'tracker/task_add': {const items=tracker(),item=items.find(x=>x.id===Number(b.item_id));if(!item)throw new ApiError('Application not found.',404);item.tasks.push({id:Date.now(),title:b.title,is_done:false,due_date:b.due_date||null});setTracker(items);return {item:trackerItem(item)};}
  case 'tracker/task_update': {const items=tracker();let parent=null;for(const i of items){const t=i.tasks.find(t=>t.id===Number(b.id));if(t){Object.assign(t,b);parent=i;break;}}if(!parent)throw new ApiError('Task not found.',404);setTracker(items);return {item:trackerItem(parent)};}
  case 'tracker/task_delete': {const items=tracker();let parent=null;for(const i of items){if(i.tasks.some(t=>t.id===Number(b.id))){i.tasks=i.tasks.filter(t=>t.id!==Number(b.id));parent=i;break;}}if(!parent)throw new ApiError('Task not found.',404);setTracker(items);return {item:trackerItem(parent)};}
  case 'assistant/chat': {
    const msg=String(b.message||'');const lower=msg.toLowerCase();
    let reply='I can help you explore the sample scholarship records, compare requirements, and plan an application. Remember that these records are fictional examples and should not be treated as verified opportunities.';
    const match=records.find(s=>lower.includes(s.country.toLowerCase()));
    if(match) reply=`I found a sample opportunity connected with ${match.country}: **${match.name}**. It lists ${match.funding_label.toLowerCase()} support and is open to ${match.levels_label}. Its record is marked **Unverified sample**, so check the real provider before relying on any details.`;
    else if(lower.includes('document')) reply='Common application documents include academic transcripts, a personal statement, recommendation letters, proof of identity, and any language-test result required by the provider. Always follow the official checklist.';
    else if(lower.includes('deadline')) reply='The Calendar page shows sample deadlines from the demonstration records. These dates are generated for the demo and are not real application deadlines.';
    else if(lower.includes('year')) reply='Use the Scholarship Finder filters to select your current year. The records are examples only; always verify requirements on the provider’s official website.';
    const recordsUsed=match?[{id:match.id,name:match.name}]:[];
    const messages=getStore(STORE.chat,[]);messages.push({role:'user',content:msg,created_at:new Date().toISOString()},{role:'assistant',content:reply,created_at:new Date().toISOString()});setStore(STORE.chat,messages.slice(-40));
    return {reply,mode:'demo',records:recordsUsed};
  }
  case 'assistant/clear': setStore(STORE.chat,[]);return {ok:true};
  case 'guidance/review': {
    const type=options.guidance_types.find(x=>x.value===b.type)?.label||'Application document';
    const text=b.mode==='feedback'
      ? `## Demo feedback for your ${type.toLowerCase()}\n\n- **Clarity:** Make your main point clear in the opening.\n- **Specific examples:** Use genuine experiences and explain what you learned.\n- **Structure:** Keep each paragraph focused on one idea.\n- **Next step:** Check the scholarship's official prompt and word limit. This is automated demonstration guidance, not a professional review.`
      : `## A practical guide to your ${type.toLowerCase()}\n\n1. **Purpose:** Explain why you are applying and what the opportunity means to you.\n2. **Evidence:** Choose real examples from school, projects, activities, or responsibilities.\n3. **Reflection:** Describe what you learned and how it connects to your goals.\n4. **Structure:** Draft an introduction, two or three focused body paragraphs, and a concise conclusion.\n5. **Review:** Check accuracy, spelling, word count, and the provider's instructions.\n\nUse your own experiences. Do not invent achievements.`;
    return {text,mode:'demo',refused:false};
  }
  case 'account/update': profile.name=b.name||profile.name;setStore(STORE.profile,profile);return {ok:true};
  case 'admin/scholarship_save': case 'admin/scholarship_delete': return {ok:true};
  default: throw new ApiError(`This demo action is not available (${path}).`,404);
 }
}
export class ApiError extends Error { constructor(message,status=0,fields={}){super(message);this.name='ApiError';this.status=status;this.fields=fields||{};} }
export function setCsrf(){}
export async function loadCsrf(){return demoUser;}
export const api={get:async(path,query={})=>get(path,query||{}),post:async(path,body={})=>post(path,body||{})};
export const DEMO_USER=demoUser;
