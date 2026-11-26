/**
 * layout.js - shared navigation for the public ScholarPath demonstration.
 * Authentication and administrator access are disabled in this frontend-only build.
 */
import { getOptions } from './options.js';
import { themeToggleButton } from './theme.js';
import { h, icon, mount, badge } from './ui.js';
import { DEMO_USER } from './api.js';

const NAV = [
 {label:'Explore',items:[
  {href:'index.html',label:'Home',icon:'house',page:'home'},
  {href:'dashboard.html',label:'Dashboard',icon:'layout-dashboard',page:'dashboard'},
  {href:'finder.html',label:'Find scholarships',icon:'search',page:'finder'},
  {href:'recommendations.html',label:'For you',icon:'sparkles',page:'recommendations'},
  {href:'eligibility.html',label:'Eligibility check',icon:'badge-check',page:'eligibility'},
 ]},
 {label:'Plan',items:[
  {href:'tracker.html',label:'Application tracker',icon:'list-checks',page:'tracker'},
  {href:'calendar.html',label:'Calendar',icon:'calendar-days',page:'calendar'},
  {href:'compare.html',label:'Compare',icon:'columns-3',page:'compare'},
 ]},
 {label:'Get help',items:[
  {href:'assistant.html',label:'AI assistant',icon:'message-circle',page:'assistant'},
  {href:'guidance.html',label:'Application guidance',icon:'pen-line',page:'guidance'},
  {href:'resources.html',label:'Resources',icon:'book-open',page:'resources'},
 ]},
 {label:'Demo profile',items:[
  {href:'onboarding.html',label:'Edit sample profile',icon:'user-round',page:'profile'}
 ]}
];

export async function initApp(){
 const user={...DEMO_USER};
 document.documentElement.dataset.guest='';
 document.documentElement.dataset.demo='1';
 const page=document.body.dataset.page;
 const sidebar=document.getElementById('sidebar');
 const topbar=document.getElementById('topbar');
 if(sidebar){
  const nav=h('nav',{class:'nav','aria-label':'Main'});
  NAV.forEach(group=>{
   nav.append(h('div',{class:'nav-label'},group.label));
   group.items.forEach(item=>nav.append(h('a',{href:item.href,'aria-current':item.page===page?'page':null},icon(item.icon),item.label)));
  });
  mount(sidebar,
   h('a',{class:'brand',href:'index.html'},h('span',{class:'brand-mark'},icon('graduation-cap')),h('span',{},'ScholarPath ',h('small',{},'AI'))),
   nav,
   h('div',{class:'sidebar-foot'},badge('DEMO PREVIEW','warn','flask-conical'),h('p',{class:'small muted',style:'margin:.6rem 0 0'},'Explore the features using sample data. No account is required.'))
  );
 }
 if(topbar){
  const menuButton=h('button',{class:'icon-btn menu-btn',type:'button','aria-label':'Open menu','aria-controls':'sidebar','aria-expanded':'false'},icon('menu'));
  const search=h('form',{class:'topbar-search input-group',role:'search',action:'finder.html',method:'get'},icon('search'),h('input',{class:'input',type:'search',name:'q',placeholder:'Search scholarships, countries, subjects','aria-label':'Search scholarships',maxlength:'100'}));
  const modeSlot=h('span',{},badge('Demo Mode','warn','flask-conical'));
  mount(topbar,menuButton,search,h('div',{class:'topbar-right'},modeSlot,themeToggleButton()));
  const setNav=open=>{document.body.classList.toggle('nav-open',open);menuButton.setAttribute('aria-expanded',String(open));};
  menuButton.addEventListener('click',()=>setNav(!document.body.classList.contains('nav-open')));
  document.getElementById('nav-scrim')?.addEventListener('click',()=>setNav(false));
  document.addEventListener('keydown',e=>e.key==='Escape'&&setNav(false));
 }
 const pageRoot=document.getElementById('page');
 if(pageRoot){
  pageRoot.prepend(h('div',{class:'alert alert-warn demo-notice',role:'note',style:'margin-bottom:1.25rem'},icon('flask-conical'),h('div',{},h('strong',{},'Demonstration mode. '),'Scholarship listings, organizations and deadlines are fictional sample data. They are not verified opportunities. No account or server is used; changes stay in this browser.')));
 }
 const options=await getOptions();
 return {user,options};
}
