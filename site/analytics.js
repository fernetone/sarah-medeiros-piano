/* Google Analytics: carregamento somente apos consentimento. */
(function analytics(w,d){
  'use strict';
  const id='G-MMWM006NF7',key='sm_analytics_consent_v1',ttl=180*86400000;
  if(!['sarahmedeiros.live','www.sarahmedeiros.live'].includes(w.location.hostname))return;
  const panel=d.getElementById('analytics-consent'),manage=d.getElementById('analytics-preferences'),accept=d.getElementById('analytics-accept'),reject=d.getElementById('analytics-reject');
  if(!panel||!manage||!accept||!reject)return;
  let active=false,choice=null;
  try{const saved=JSON.parse(w.localStorage.getItem(key));if(saved&&['yes','no'].includes(saved.value)&&saved.expires>Date.now())choice=saved.value;}catch{}
  function persist(value){choice=value;try{w.localStorage.setItem(key,JSON.stringify({value,expires:Date.now()+ttl}));}catch{}}
  function clearCookies(){for(const name of ['_ga','_ga_MMWM006NF7'])for(const domain of ['', '; Domain='+w.location.hostname,'; Domain=sarahmedeiros.live'])d.cookie=name+'=; Max-Age=0; Path=/; SameSite=Lax; Secure'+domain;}
  function start(){
    if(active)return;
    w['ga-disable-'+id]=false;w.dataLayer=w.dataLayer||[];w.gtag=function(){w.dataLayer.push(arguments);};
    w.gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    w.gtag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    w.gtag('js',new Date());
    let ref='';try{const u=new w.URL(d.referrer);if(['http:','https:'].includes(u.protocol))ref=u.origin+'/';}catch{}
    w.gtag('config',id,{allow_google_signals:false,allow_ad_personalization_signals:false,page_location:w.location.origin+w.location.pathname,page_referrer:ref,cookie_expires:15552000,cookie_update:false});
    const tag=d.createElement('script');tag.async=true;tag.src='https://www.googletagmanager.com/gtag/js?id='+id;d.head.appendChild(tag);active=true;
  }
  function event(name,params){if(active&&choice==='yes')w.gtag('event',name,{...params,send_to:id});}
  function close(){panel.hidden=true;manage.setAttribute('aria-expanded','false');}
  function open(){panel.hidden=false;manage.setAttribute('aria-expanded','true');}
  manage.hidden=false;
  manage.addEventListener('click',()=>{if(panel.hidden){open();accept.focus();}else close();});
  accept.addEventListener('click',()=>{persist('yes');start();close();manage.focus({preventScroll:true});});
  reject.addEventListener('click',()=>{persist('no');w['ga-disable-'+id]=true;clearCookies();close();if(active){active=false;w.location.reload();}else manage.focus({preventScroll:true});});
  panel.addEventListener('keydown',e=>{if(e.key==='Escape'){close();manage.focus({preventScroll:true});}});
  d.addEventListener('click',e=>{
    if(!active||choice!=='yes'||!e.target||typeof e.target.closest!=='function')return;
    const link=e.target.closest('a[href]');
    if(link&&link.protocol==='https:'&&link.hostname==='wa.me'){const section=link.closest('section');event('whatsapp_click',{contact_location:section&&['aulas','sarah'].includes(section.id)?section.id:'cabecalho'});}
    const button=e.target.closest('button[id]');
    if(button&&button.id==='play-phrase')event('piano_demo_click',{});
    if(button&&['tab-inicio','tab-volta','tab-interpretacao'].includes(button.id))event('lesson_tab_click',{lesson_tab:button.id});
  });
  if(choice==='yes'){start();close();}else{w['ga-disable-'+id]=true;clearCookies();if(choice==='no')close();else open();}
})(window,document);
