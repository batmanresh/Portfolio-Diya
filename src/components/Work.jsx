import React,{useEffect,useMemo,useRef,useState} from 'react';
import {getContent} from '../content/content';
const isVideo=(src,type)=>type==='video'||(type!=='image'&&(/\.(mp4|webm|mov|ogg)(\?.*)?$/i.test(String(src||'').split('?')[0])||String(src||'').includes('/video/upload/')));
const srcOf=item=>item.src||item.preview||item.url||'';
const optimizedImage=(src,width=1400)=>{
 if(typeof src!=='string'||!src.includes('res.cloudinary.com'))return src;
 const marker='/image/upload/',markerIndex=src.indexOf(marker);
 if(markerIndex<0)return src;
 const tail=src.slice(markerIndex+marker.length).split('/');
 const versionIndex=tail.findIndex(part=>/^v[0-9]+$/.test(part));
 if(versionIndex<0)return src;
 return src.slice(0,markerIndex+marker.length)+'f_auto,q_auto:good,w_'+width+',c_limit/'+tail.slice(versionIndex).join('/');
};
const EMPTY_CATEGORY_OPTIONS=[];
function Media({item}){
 const src=srcOf(item),video=isVideo(src,item.type),videoRef=useRef(null);
 const [near,setNear]=useState(false),[visible,setVisible]=useState(false);
 useEffect(()=>{
  if(!video||!videoRef.current)return;
  const node=videoRef.current;
  const observer=new IntersectionObserver(([entry])=>{
   setNear(entry.isIntersecting||entry.boundingClientRect.top<window.innerHeight+900);
   setVisible(entry.isIntersecting&&entry.intersectionRatio>=0.15);
  },{rootMargin:'900px 0px',threshold:[0,0.15,0.5]});
  observer.observe(node);return()=>observer.disconnect();
 },[video]);
 useEffect(()=>{const node=videoRef.current;if(!node)return;if(visible){const play=node.play();if(play&&play.catch)play.catch(()=>{});}else node.pause();},[visible]);
 return <div className={'case-media '+(item.orientation==='portrait'?'portrait':item.orientation==='square'?'square':'landscape')}>
  {video?<video ref={videoRef} src={src} poster={item.thumbnail||undefined} controls muted loop playsInline preload={near?'auto':'metadata'}/>:<img src={optimizedImage(src,1400)} alt={item.caption||item.title||'Campaign creative'} decoding="async"/>}
  {video&&<span className="case-play-tag">VIDEO ↗</span>}
 </div>;
}
function ProjectPage({project,index,total,onClose,onNext,onPrevious}){
 const [filter,setFilter]=useState('All'),media=project.assets||[],tags=[...new Set(media.flatMap(x=>x.tags||[]).filter(Boolean))],shown=filter==='All'?media:media.filter(x=>(x.tags||[]).includes(filter)),number=String(index+1).padStart(2,'0');
 useEffect(()=>{const old=document.body.style.overflow;document.body.style.overflow='hidden';const key=e=>{if(e.key==='Escape')onClose();if(e.key==='ArrowRight')onNext();if(e.key==='ArrowLeft')onPrevious()};window.addEventListener('keydown',key);return()=>{document.body.style.overflow=old;window.removeEventListener('keydown',key)}},[onClose,onNext,onPrevious]);
 return <div className="case-page" role="dialog" aria-modal="true" aria-label={project.label+' case study'}>
 <style>{`
 .case-page{--hot:#b85f82;--ink:#30232b;position:fixed;z-index:1600;inset:0;overflow-y:auto;background:#fbf8f6;color:var(--ink);font-family:var(--sans)}
 .case-masthead{height:68px;position:sticky;top:0;z-index:8;display:flex;align-items:center;justify-content:space-between;padding:0 clamp(18px,5vw,76px);background:#fbf8f6ed;backdrop-filter:blur(14px);border-bottom:1px solid #e8dce0}
 .case-masthead button,.case-bottom-nav button{border:1px solid #d9cbd1;background:transparent;color:#30232b;border-radius:2px;padding:10px 15px;font:600 10px var(--sans);cursor:pointer;transition:background .2s,color .2s}
 .case-masthead button:hover,.case-bottom-nav button:hover{background:#30232b;color:white}
 .case-masthead-brand{font:500 20px var(--display);letter-spacing:-.5px}.case-masthead-brand span{color:#b85f82}
 .case-page-inner{max-width:1500px;margin:auto;padding:0 clamp(18px,5vw,76px) 90px}
 .case-topline{display:flex;justify-content:space-between;gap:14px;padding:17px 0;border-bottom:1px solid #e8dce0;font:600 9px var(--sans);letter-spacing:1.3px;text-transform:uppercase;color:#8b747f}
 .case-intro{display:grid;grid-template-columns:minmax(0,1fr) 220px;gap:28px;align-items:end;padding:clamp(50px,8vw,105px) 0 36px}
 .case-eyebrow,.case-section-label{font:600 10px var(--sans);letter-spacing:1.5px;text-transform:uppercase;color:#a75a78}
 .case-intro h1{font:500 clamp(46px,7vw,100px)/.98 var(--display);letter-spacing:-.045em;margin:18px 0 22px;max-width:1000px}
 .case-intro-deck{font:400 clamp(16px,1.8vw,21px)/1.55 var(--sans);color:#796a72;max-width:760px;margin:0}
 .case-facts{display:grid;gap:14px;padding-bottom:6px}.case-fact{border-top:1px solid #d9cbd1;padding-top:8px}.case-fact small{display:block;font:600 8px var(--sans);letter-spacing:1.3px;text-transform:uppercase;color:#8b747f;margin-bottom:5px}.case-fact strong{font:600 12px var(--sans);color:#432f3a}
 .case-hero-image{position:relative;min-height:280px;height:clamp(300px,55vw,700px);overflow:hidden;background:#eee5e8;border-radius:2px}.case-hero-image img{width:100%;height:100%;object-fit:cover;display:block}.case-hero-folio{position:absolute;right:18px;bottom:18px;background:#fbf8f6;color:#30232b;padding:10px 13px;border-radius:2px;font:600 9px var(--sans);letter-spacing:1px}
 .case-brief{display:grid;grid-template-columns:1fr 1.2fr;gap:50px;padding:clamp(55px,8vw,100px) 4%;border-bottom:1px solid #e8dce0}
 .case-brief h2,.case-process h2,.case-gallery-heading h2{font:500 clamp(34px,4.5vw,60px)/1.02 var(--display);letter-spacing:-.035em;margin:13px 0;color:#30232b}.case-brief h2 i,.case-process h2 i,.case-gallery-heading h2 i{color:#b85f82;font-style:italic}
 .case-brief-copy{font:400 14px/1.9 var(--sans);color:#796a72;max-width:650px;margin:0}.case-brief-pull{font:italic 500 clamp(21px,2.5vw,32px)/1.3 var(--display);color:#a75a78;margin:25px 0 0;max-width:680px}
 .case-process{padding:clamp(55px,8vw,100px) 4%;border-bottom:1px solid #e8dce0}.case-process-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:0;margin-top:32px;border-top:1px solid #d9cbd1;border-bottom:1px solid #d9cbd1}
 .case-process-step{padding:20px 16px;background:transparent;border-right:1px solid #d9cbd1;min-height:100px;transition:background .2s}.case-process-step:last-child{border-right:0}.case-process-step:hover{background:#f3e9ed}.case-process-step small{font:600 9px var(--sans);letter-spacing:1px;color:#a75a78}.case-process-step strong{display:block;font:500 18px var(--display);margin-top:16px}.case-process-note{font:400 13px/1.9 var(--sans);color:#796a72;max-width:780px;margin:22px 0 0}
 .case-gallery{padding:clamp(60px,8vw,105px) 0 25px}.case-gallery-heading{display:flex;justify-content:space-between;align-items:end;gap:20px;margin:0 2% 28px}.case-gallery-heading h2{margin-bottom:0}.case-gallery-count{font:600 9px var(--sans);letter-spacing:1.2px;color:#8b747f;white-space:nowrap}
 .case-filters{display:flex;gap:8px;flex-wrap:wrap;margin:0 2% 25px}.case-filters button{border:1px solid #d9cbd1;background:transparent;border-radius:2px;padding:8px 13px;color:#65545d;font:500 10px var(--sans);cursor:pointer;transition:.2s}.case-filters button.active,.case-filters button:hover{background:#30232b;color:white;border-color:#30232b}
 .case-gallery-grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:clamp(14px,2vw,26px);align-items:start}.case-gallery-item{min-width:0;animation:casePop .4s both;animation-delay:calc(var(--i)*40ms)}.case-gallery-item.portrait{grid-column:span 4}.case-gallery-item.landscape{grid-column:span 8}.case-gallery-item.square{grid-column:span 6}
 .case-media{position:relative;display:flex;align-items:center;justify-content:center;overflow:hidden;border-radius:2px;padding:0;background:#eee5e8;box-shadow:none}.case-media.portrait{aspect-ratio:3/4}.case-media.landscape{aspect-ratio:16/10}.case-media.square{aspect-ratio:1}.case-media img,.case-media video{display:block;width:100%;height:100%;object-fit:contain;background:#f1ecee;border-radius:0}
 .case-play-tag{position:absolute;right:14px;top:14px;background:#fbf8f6;color:#30232b;border-radius:2px;padding:8px 11px;font:600 8px var(--sans);letter-spacing:1px;pointer-events:none}
 .case-caption{display:flex;justify-content:space-between;gap:12px;padding:12px 2px 0;margin-top:9px;border-top:1px solid #e8dce0}.case-caption strong{font:600 12px/1.4 var(--sans);color:#432f3a}.case-caption span{font:600 8px var(--sans);letter-spacing:.8px;text-transform:uppercase;color:#8b747f;text-align:right}
 .case-empty{grid-column:1/-1;padding:65px 20px;text-align:center;background:#f3e9ed;font:500 16px var(--sans);color:#795f6b}
 .case-impact{display:grid;grid-template-columns:1fr 1fr;gap:28px;align-items:center;background:#f0e5e9;padding:clamp(35px,6vw,70px);margin-top:65px;border-radius:2px;box-shadow:none}.case-impact h2{font:500 clamp(32px,4vw,52px)/1.05 var(--display);margin:12px 0;color:#30232b}.case-impact p{font:400 14px/1.9 var(--sans);color:#62545b;margin:0}
 .case-bottom-nav{display:flex;justify-content:space-between;align-items:center;gap:15px;border-top:1px solid #e8dce0;margin-top:75px;padding-top:22px}
 @keyframes casePop{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
 @media(max-width:760px){.case-intro{grid-template-columns:1fr;gap:24px}.case-facts{grid-template-columns:repeat(2,1fr)}.case-brief{grid-template-columns:1fr;gap:20px}.case-process-grid{grid-template-columns:repeat(2,1fr)}.case-process-step:nth-child(2){border-right:0}.case-process-step:nth-child(-n+2){border-bottom:1px solid #d9cbd1}.case-gallery-item.portrait,.case-gallery-item.landscape,.case-gallery-item.square{grid-column:span 6}.case-impact{grid-template-columns:1fr}}
 @media(max-width:480px){.case-masthead{height:58px}.case-masthead button{padding:9px 12px;font-size:8px}.case-topline span:last-child{display:none}.case-facts{grid-template-columns:1fr 1fr}.case-gallery-item.portrait,.case-gallery-item.landscape,.case-gallery-item.square{grid-column:1/-1}.case-gallery-heading{align-items:start;flex-direction:column}.case-bottom-nav{align-items:flex-start;flex-direction:column}}
 @media(prefers-reduced-motion:reduce){.case-gallery-item{animation:none}}

 .case-page{--hot:#ec4f9b;--ink:#35152d;background:#fff3f8;color:var(--ink)}
 .case-masthead{background:rgba(255,243,248,.94);border-color:#f4c8dc}
 .case-masthead button,.case-bottom-nav button{border-color:#e8b8d0;color:#35152d;border-radius:7px}
 .case-masthead button:hover,.case-bottom-nav button:hover{background:#35152d;color:white}
 .case-masthead-brand span{color:#ec4f9b}
 .case-topline{border-color:#f1c5da;color:#a65a82}
 .case-intro{grid-template-columns:minmax(0,1fr) 240px;gap:clamp(28px,5vw,70px);padding:clamp(60px,9vw,118px) 0 44px;align-items:end}
 .case-eyebrow,.case-section-label{color:#d83e8a;letter-spacing:1.8px}
 .case-intro h1{font:500 clamp(44px,6.8vw,92px)/1.04 var(--display);letter-spacing:-.025em;margin:20px 0 24px}
 .case-intro-deck{font-size:clamp(16px,1.5vw,19px);line-height:1.7;color:#79536c}
 .case-facts{gap:18px}.case-fact{border-color:#edc6d8;padding-top:11px}.case-fact small{color:#a65a82}.case-fact strong{color:#35152d;font-size:13px}
 .case-hero-image{height:clamp(280px,54vw,720px);border-radius:10px;background:#f8dce9}
 .case-hero-image img{object-fit:cover}
 .case-hero-folio{background:#fff;color:#35152d;border-radius:6px}
 .case-gallery{padding:clamp(76px,10vw,130px) 0 35px}
 .case-gallery-heading{margin:0 0 36px;align-items:end}
 .case-gallery-heading h2{font:500 clamp(36px,5vw,64px)/1.08 var(--display);letter-spacing:-.02em;color:#35152d}
 .case-gallery-heading h2 i{color:#ec4f9b}
 .case-gallery-count{color:#a65a82}
 .case-filters{margin:0 0 30px;gap:10px}
 .case-filters button{border-color:#edc1d7;color:#8d4e70;border-radius:30px;padding:10px 16px}
 .case-filters button.active,.case-filters button:hover{background:#ec4f9b;color:white;border-color:#ec4f9b}
 .case-gallery-grid{gap:clamp(18px,2.4vw,34px);align-items:start}
 .case-gallery-item{animation:none}
 .case-gallery-item.portrait{grid-column:span 4}.case-gallery-item.landscape{grid-column:span 8}.case-gallery-item.square{grid-column:span 6}
 .case-media{border-radius:9px;background:#f7e3ed}
 .case-media.portrait{aspect-ratio:4/5}.case-media.landscape{aspect-ratio:16/10}.case-media.square{aspect-ratio:1}
 .case-media img,.case-media video{background:#f7e3ed}
 .case-play-tag{background:#fff;color:#35152d;border-radius:30px}
 .case-caption{border-color:#edc6d8;padding:13px 3px 0}.case-caption strong{color:#35152d}.case-caption span{color:#a65a82}
 .case-empty{background:#fce1ee;color:#8d4e70;border-radius:10px}
 .case-impact{background:#f7d9e8;border-radius:12px;color:#35152d}
 .case-impact h2{color:#35152d}
 .case-impact p{color:#79536c}
 .case-bottom-nav{border-color:#edc6d8}
 @media(max-width:760px){.case-intro{grid-template-columns:1fr;gap:28px}.case-facts{grid-template-columns:repeat(3,1fr)}.case-gallery-item.portrait,.case-gallery-item.landscape,.case-gallery-item.square{grid-column:span 6}}
 @media(max-width:480px){.case-facts{grid-template-columns:1fr 1fr}.case-gallery-item.portrait,.case-gallery-item.landscape,.case-gallery-item.square{grid-column:1/-1}}

 .work-heading h2{font:400 clamp(52px,8vw,108px)/1.08 var(--display);letter-spacing:-.012em}
 .work-heading h2 span{transform:none;color:#b85f82}
 .work-heading p{font-weight:400}
 .project-card-info h3{font:400 clamp(26px,3.2vw,40px)/1.12 var(--display);letter-spacing:0}
 .project-card-visual{border-radius:2px;box-shadow:none}
 .project-card-sticker{border-radius:2px;transform:none;background:#fbf8f6;color:#30232b;font-weight:600}
 .project-card:hover .project-card-sticker{transform:none;background:#b85f82;color:white}
 .project-card-spark{display:none}
 .project-card-index{border-radius:2px}
 .project-card-info{border-top:1px solid #e5d5dc}
 .work-filters button{border-radius:2px;box-shadow:none!important}
 .work-filters button.active{background:#b85f82;border-color:#b85f82;box-shadow:none}
 .case-intro h1{font:400 clamp(42px,6vw,82px)/1.06 var(--display);letter-spacing:0}
 .case-intro{padding:clamp(38px,6vw,72px) 0 28px}
 .case-hero-image{height:clamp(260px,48vw,620px)}
 .case-gallery{padding:clamp(42px,6vw,76px) 0 25px}
 .case-gallery-heading h2{font-weight:400;letter-spacing:0}
 .case-masthead-brand{font-weight:400;letter-spacing:.015em}
 .case-gallery-item{animation:none}
 .case-media{border-radius:2px}
 @media(max-width:760px){.case-gallery-item.portrait,.case-gallery-item.landscape,.case-gallery-item.square{grid-column:span 6}}
 /* Editorial project archive — applies inside an opened project only */
 .case-gallery{max-width:1320px;margin:0 auto}
 .case-gallery-heading{padding-bottom:22px;border-bottom:1px solid #edc6d8}
 .case-gallery-grid{grid-template-columns:repeat(12,minmax(0,1fr));column-gap:clamp(16px,2.2vw,32px);row-gap:clamp(42px,6vw,82px);align-items:start}
 .case-gallery-item{min-width:0;position:relative}
 .case-gallery-item.editorial-asset-0{grid-column:2/span 10;margin-bottom:clamp(4px,1vw,14px)}
 .case-gallery-item.editorial-asset-0 .case-media{aspect-ratio:16/9}
 .case-gallery-item.editorial-asset-1{grid-column:1/span 5;margin-top:clamp(12px,3vw,42px)}
 .case-gallery-item.editorial-asset-1 .case-media{aspect-ratio:4/5}
 .case-gallery-item.editorial-asset-2{grid-column:7/span 6;margin-top:clamp(70px,10vw,135px)}
 .case-gallery-item.editorial-asset-2 .case-media{aspect-ratio:5/4}
 .case-gallery-item.editorial-asset-3{grid-column:2/span 10}
 .case-gallery-item.editorial-asset-3 .case-media{aspect-ratio:16/9}
 .case-gallery-item.editorial-asset-4{grid-column:1/span 4;margin-top:clamp(20px,4vw,55px)}
 .case-gallery-item.editorial-asset-4 .case-media{aspect-ratio:4/5}
 .case-gallery-item.editorial-asset-5{grid-column:6/span 7}
 .case-gallery-item.editorial-asset-5 .case-media{aspect-ratio:5/4}
 .case-media{background:#f7e3ed;border-radius:2px}
 .case-media img,.case-media video{background:#f7e3ed;object-fit:contain}
 .case-caption{align-items:flex-start;padding:14px 2px 0;margin-top:12px;border-color:#edc6d8}
 .case-caption strong{font:500 14px/1.5 var(--sans);max-width:72%;color:#35152d}
 .case-caption span{font-size:8px;line-height:1.6;letter-spacing:1.2px;color:#a65a82}
 .case-gallery-item a{font-weight:600!important;letter-spacing:1.3px!important}
 @media(max-width:760px){
  .case-gallery-grid{column-gap:14px;row-gap:36px}
  .case-gallery-item.editorial-asset-0{grid-column:1/-1}
  .case-gallery-item.editorial-asset-1{grid-column:1/span 6;margin-top:0}
  .case-gallery-item.editorial-asset-2{grid-column:8/span 5;margin-top:50px}
  .case-gallery-item.editorial-asset-3{grid-column:1/-1}
  .case-gallery-item.editorial-asset-4{grid-column:1/span 5;margin-top:0}
  .case-gallery-item.editorial-asset-5{grid-column:7/span 6}
 }
 @media(max-width:480px){
  .case-gallery-grid{grid-template-columns:1fr;row-gap:34px}
  .case-gallery-item.editorial-asset-0,.case-gallery-item.editorial-asset-1,.case-gallery-item.editorial-asset-2,.case-gallery-item.editorial-asset-3,.case-gallery-item.editorial-asset-4,.case-gallery-item.editorial-asset-5{grid-column:1/-1;margin-top:0}
  .case-gallery-item.editorial-asset-0 .case-media,.case-gallery-item.editorial-asset-1 .case-media,.case-gallery-item.editorial-asset-2 .case-media,.case-gallery-item.editorial-asset-3 .case-media,.case-gallery-item.editorial-asset-4 .case-media,.case-gallery-item.editorial-asset-5 .case-media{aspect-ratio:4/3}
 }

 /* Playful art-direction layer for the opened case study */
 .case-page{background-color:#fff5fa;background-image:radial-gradient(#efb9d2 1px,transparent 1px),linear-gradient(115deg,transparent 0 48%,rgba(236,79,155,.035) 48% 48.2%,transparent 48.2%);background-size:22px 22px,100% 100%}
 .case-page-inner{position:relative}
 .case-page-inner:before{content:"";position:absolute;z-index:0;left:clamp(2px,1.5vw,22px);top:145px;bottom:160px;border-left:1px dashed #e8a9c8;opacity:.8;pointer-events:none}
 .case-page-inner:after{content:"✳";position:absolute;right:clamp(0px,2vw,28px);top:205px;color:#ec4f9b;font:400 clamp(28px,4vw,52px) var(--display);transform:rotate(16deg);pointer-events:none}
 .case-topline{position:relative}
 .case-topline:after{content:"";position:absolute;right:12%;bottom:-4px;width:7px;height:7px;border-radius:50%;background:#ec4f9b;box-shadow:0 0 0 5px #fff5fa}
 .case-intro{position:relative}
 .case-intro:before{content:"A CREATIVE CASE FILE";position:absolute;right:0;top:30px;border:1px solid #ec9fc2;border-radius:50px;padding:9px 14px;color:#b34e80;background:#fffafd;font:600 8px var(--sans);letter-spacing:1.6px;transform:rotate(5deg)}
 .case-intro:after{content:"✳";position:absolute;left:-2px;bottom:2px;color:#ec4f9b;font:400 25px var(--display);transform:rotate(-15deg)}
 .case-hero-image{overflow:visible;isolation:isolate}
 .case-hero-image:before{content:"";position:absolute;z-index:2;inset:13px;border:1px solid rgba(255,255,255,.78);border-radius:7px;pointer-events:none}
 .case-hero-image:after{content:"CAMPAIGN / VISUAL 01";position:absolute;z-index:3;left:-12px;bottom:24px;padding:10px 15px;background:#ec4f9b;color:white;border-radius:3px;font:600 8px var(--sans);letter-spacing:1.5px;transform:rotate(-3deg);box-shadow:4px 4px 0 #f6c5dc}
 .case-gallery{position:relative}
 .case-gallery:before{content:"";position:absolute;left:50%;top:175px;bottom:0;border-left:1px dashed rgba(218,111,162,.25);pointer-events:none}
 .case-gallery-heading{position:relative}
 .case-gallery-heading:after{content:"↗  SWIPE THROUGH THE STORY";position:absolute;right:0;top:10px;color:#c06a94;font:600 8px var(--sans);letter-spacing:1.3px}
 .case-gallery-grid{position:relative}
 .case-gallery-grid:before{content:"";position:absolute;z-index:0;inset:0;pointer-events:none;background:radial-gradient(circle at 8% 18%,#ec4f9b 0 3px,transparent 4px),radial-gradient(circle at 91% 35%,#d4a3ff 0 4px,transparent 5px),radial-gradient(circle at 48% 72%,#ec4f9b 0 3px,transparent 4px);opacity:.7}
 .case-gallery-item{z-index:1}
 .case-gallery-item:before{content:"✳  VISUAL NOTE";position:absolute;z-index:3;top:-15px;right:12px;padding:7px 10px;background:#fffafd;border:1px solid #edc1d7;border-radius:30px;color:#bd5a8a;font:600 7px var(--sans);letter-spacing:1.2px;transform:rotate(3deg)}
 .case-gallery-item:nth-child(3n+2):before{right:auto;left:-12px;top:18px;transform:rotate(-6deg);background:#f8d8e8}
 .case-gallery-item:nth-child(3n+3):before{content:"DETAIL / STUDY";right:-7px;top:auto;bottom:44px;transform:rotate(4deg)}
 .case-media{position:relative;isolation:isolate;overflow:visible}
 .case-media img,.case-media video{position:relative;z-index:1;border-radius:2px}
 .case-media:after{content:"";position:absolute;z-index:2;inset:10px;border:1px solid rgba(236,79,155,.34);pointer-events:none;border-radius:2px}
 .case-gallery-item:nth-child(3n+2) .case-media:after{inset:-7px 8px 8px -7px;border-color:rgba(191,139,225,.55)}
 .case-caption{position:relative}
 .case-caption:before{content:"";position:absolute;left:0;top:-1px;width:34px;border-top:2px solid #ec4f9b}
 .case-caption strong{padding-top:5px}
 .case-filters{position:relative}
 .case-filters:before{content:"PICK A CHAPTER";align-self:center;color:#bd5a8a;font:600 8px var(--sans);letter-spacing:1.3px;margin-right:5px}
 .case-impact{position:relative;overflow:hidden}
 .case-impact:after{content:"✳";position:absolute;right:5%;top:-20px;color:rgba(236,79,155,.18);font:400 150px var(--display);transform:rotate(15deg);pointer-events:none}
 .case-bottom-nav{position:relative}
 .case-bottom-nav:before{content:"END OF FILE  ✳";position:absolute;left:50%;top:-8px;transform:translateX(-50%);padding:0 12px;background:#fff5fa;color:#bd5a8a;font:600 7px var(--sans);letter-spacing:1.5px}
 @media(max-width:760px){
  .case-intro:before{position:relative;display:inline-block;top:auto;right:auto;margin:0 0 15px}
  .case-intro:after{left:auto;right:4px;bottom:-10px}
  .case-gallery-heading:after{position:static;display:block;margin-top:12px}
  .case-gallery:before{left:12px;top:210px}
  .case-gallery-item:before{font-size:6px}
  .case-hero-image:after{left:5px}
 }
 @media(max-width:480px){
  .case-page-inner:before{left:3px}
  .case-page-inner:after{right:3px;top:170px}
  .case-gallery-item:before{top:-10px;right:5px}
  .case-gallery-item:nth-child(3n+2):before{left:5px;top:10px}
  .case-gallery-item:nth-child(3n+3):before{right:4px;bottom:35px}
  .case-media:after{inset:7px}
 }
 @media(prefers-reduced-motion:reduce){.case-page *{scroll-behavior:auto}}

`}</style>
 <header className="case-masthead"><button onClick={onClose}>← All projects</button><div className="case-masthead-brand">diya<span>✳</span>studio</div><button onClick={onClose}>Close ×</button></header>
 <div className="case-page-inner"><div className="case-topline"><span>THE CREATIVE FILES / {number}</span><span>Strategy · Storytelling · Execution</span></div>
 <section className="case-intro"><div><div className="case-eyebrow">PROJECT {number} / {project.client||'Independent work'}</div><h1>{project.label}</h1><p className="case-intro-deck">{project.headline}</p></div><div className="case-facts"><div className="case-fact"><small>Brand</small><strong>{project.client||'Independent project'}</strong></div><div className="case-fact"><small>My role</small><strong>{project.role||'Strategy & creative'}</strong></div><div className="case-fact"><small>Focus</small><strong>{(project.subcats||[]).slice(0,2).join(' · ')||'Brand storytelling'}</strong></div></div></section>
 <div className="case-hero-image">{project.cover&&<img src={optimizedImage(project.cover,1600)} alt={project.label+' campaign cover'} decoding="async"/>}<span className="case-hero-folio">THE BIG IDEA {number}</span></div>
 
 <section className="case-gallery"><div className="case-gallery-heading"><div><div className="case-section-label">THE CAMPAIGN ARCHIVE</div><h2>The work. <i>In focus.</i></h2></div><span className="case-gallery-count">{String(shown.length).padStart(2,'0')} ASSETS</span></div>
 {tags.length>0&&<div className="case-filters"><button className={filter==='All'?'active':''} onClick={()=>setFilter('All')}>All work</button>{tags.map(tag=><button key={tag} className={filter===tag?'active':''} onClick={()=>setFilter(tag)}>{tag}</button>)}</div>}
 <div className="case-gallery-grid">{shown.length?shown.map((item,i)=><article key={item.id||i} className={'case-gallery-item editorial-asset editorial-asset-'+(i%6)+' '+(item.orientation==='portrait'?'portrait':item.orientation==='square'?'square':'landscape')} style={{'--i':i}}><Media item={item}/>{(item.caption||item.title)&&<div className="case-caption"><strong>{item.caption||item.title}</strong><span>{(item.tags||[]).slice(0,2).join(" / ")}</span></div>}{item.href&&<a href={item.href} target="_blank" rel="noreferrer" style={{display:'inline-block',marginTop:9,font:'800 9px var(--sans)',letterSpacing:1,textTransform:'uppercase',color:'#ff2993',textDecoration:'none'}}>See it in the wild ↗</a>}</article>):<div className="case-empty">Additional creative from this project will be added here.</div>}</div></section>
 {project.result&&<section className="case-impact"><div><div className="case-section-label">THE OUTCOME</div><h2>The result.</h2></div><p>{project.result}</p></section>}
 <nav className="case-bottom-nav"><button onClick={onPrevious}>← Previous project</button><span className="case-gallery-count">{number} / {String(total).padStart(2,'0')}</span><button onClick={onNext}>Next project →</button></nav></div></div>;
}
const assetTagAliases={
 'Ad Campaigns':'Campaign Creative',
 'Campaign Marketing':'Campaign Creative',
 'Content':'Social Content',
 'Content Marketing':'Social Content',
 'Brand Strategy':'Brand Storytelling',
 'Experiential Marketing':'Event & Experiential',
 'Entertainment Marketing':'Event & Experiential',
 'Engagement Strategy':'Community & Engagement',
 'Promotional Marketing':'Promotional Content',
 'Lead Generation':'Performance & Lead Generation',
 'Influencer Marketing':'Influencer Content',
};
const normalizeAssetTags=(tags,allowed)=>[...new Set((tags||[]).map(tag=>assetTagAliases[tag]||tag).filter(tag=>allowed.includes(tag)))];
function ProjectCard({project,index,onOpen,style}){const count=project.assets.length;return <button style={style} className={'project-card card-tone-'+index%5} onClick={onOpen} aria-label={'Open '+project.label+' case study'}><div className="project-card-visual">{project.cover?<img src={optimizedImage(project.cover,1200)} alt={project.label+' project'} loading="lazy" decoding="async"/>:<div className="project-card-placeholder">✳</div>}<span className="project-card-index">NO. {String(index+1).padStart(2,'0')}</span><span className="project-card-sticker">OPEN THE STORY ↗</span><span className="project-card-spark">✳</span></div><div className="project-card-info"><div><small>{project.client||'Selected project'} · {project.subcats?.[0]||'Creative direction'}</small><h3>{project.label}</h3><p>{project.headline}</p></div><span className="project-card-count">{String(count).padStart(2,'0')}<small>ASSETS</small></span></div></button>}
export default function Work(){
 const [filter,setFilter]=useState('All'),[active,setActive]=useState(null);
 const categorySettings=useMemo(()=>getContent('categories'),[]);
 const projectCategoryOptions=categorySettings.projectCategories||EMPTY_CATEGORY_OPTIONS;
 const assetCategoryOptions=categorySettings.assetCategories||EMPTY_CATEGORY_OPTIONS;
 const projects=useMemo(()=>(getContent('work').industries||[]).map((project,i)=>{
  const raw=Array.isArray(project.videos)?project.videos:(Array.isArray(project.media)?project.media:[]);
  const assets=raw.map((item,j)=>({...item,id:item.id||project.id+'-'+j,src:srcOf(item),type:item.type||'auto',thumbnail:item.thumbnail||'',tags:normalizeAssetTags(item.tags,assetCategoryOptions)}));
  const categories=[...new Set((project.subcats||[]).filter(category=>projectCategoryOptions.includes(category)))];
  return {...project,subcats:categories,index:i,assets};
 }),[projectCategoryOptions,assetCategoryOptions]);
 const categories=['All',...projectCategoryOptions.filter(category=>projects.some(project=>(project.subcats||[]).includes(category)))],visible=filter==='All'?projects:projects.filter(p=>(p.subcats||[]).includes(filter));
 const open=project=>{setActive(project);setFilter('All')},activeIndex=active?projects.findIndex(p=>p.id===active.id):-1;
 const move=direction=>{if(projects.length)setActive(projects[(activeIndex+direction+projects.length)%projects.length])};
 return <section id="work" className="work-playground"><style>{`
 .work-playground{--hot:#ff2993;--ink:#291522;background:#fff8fc;color:var(--ink);padding:clamp(76px,9vw,130px) clamp(18px,6vw,88px) clamp(90px,10vw,145px);position:relative;overflow:hidden}
 .work-playground:before{content:'WORK!';position:absolute;right:-.04em;top:55px;font:900 clamp(130px,25vw,360px)/.8 var(--display);letter-spacing:-.1em;color:#ffedf5;pointer-events:none;transform:rotate(-8deg)}
 .work-playground-inner{max-width:1440px;margin:auto;position:relative;z-index:1}.work-topline{display:flex;justify-content:space-between;gap:15px;border-bottom:2px solid #f4c4dc;padding-bottom:14px;font:800 9px var(--sans);letter-spacing:1.5px;text-transform:uppercase;color:#a66b8a}
 .work-heading{display:flex;justify-content:space-between;align-items:end;gap:30px;padding:45px 0 35px}.work-kicker{font:800 10px var(--sans);letter-spacing:2px;text-transform:uppercase;color:#ff2993}
 .work-heading h2{font:900 clamp(58px,10vw,140px)/.82 var(--display);letter-spacing:-.09em;margin:15px 0 0;max-width:900px}.work-heading h2 span{color:#ff2993;display:inline-block;transform:rotate(-5deg)}
 .work-heading p{font:600 14px/1.7 var(--sans);color:#886c7d;max-width:250px;margin:0 0 7px}
 .work-filters{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:17px 0 30px;border-top:1px solid #f4c4dc}.work-filters-label{font:800 8px var(--sans);letter-spacing:1.5px;text-transform:uppercase;color:#b27a98;margin-right:6px}
 .work-filters button{border:1px solid #f1c1da;background:white;border-radius:30px;padding:9px 15px;color:#9b5e7d;font:700 10px var(--sans);cursor:pointer;transition:transform .2s,background .2s,color .2s}.work-filters button:hover{transform:translateY(-3px) rotate(-2deg)}.work-filters button.active{background:#ff2993;border-color:#ff2993;color:white;box-shadow:0 5px 0 #f5b5d5}
 .work-grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:clamp(22px,3vw,42px);align-items:start}.project-card{grid-column:span 6;display:block;text-align:left;min-width:0;padding:0;border:0;background:transparent;color:inherit;cursor:pointer;animation:projectIn .65s both;animation-delay:calc(var(--i)*70ms)}
 .project-card:nth-child(3n+2){margin-top:clamp(45px,7vw,95px)}.project-card:nth-child(3n+3){grid-column:3/span 8}
 .project-card-visual{height:clamp(260px,39vw,550px);position:relative;overflow:hidden;border-radius:24px;background:#ffd4e8;isolation:isolate;box-shadow:9px 9px 0 var(--tone)}
 .card-tone-0{--tone:#ff2993}.card-tone-1{--tone:#c9a5ff}.card-tone-2{--tone:#ffc65c}.card-tone-3{--tone:#ff8dba}.card-tone-4{--tone:#9fd9d1}
 .project-card:nth-child(3n+2) .project-card-visual{height:clamp(250px,33vw,460px)}.project-card:nth-child(3n+3) .project-card-visual{height:clamp(260px,36vw,500px)}
 .project-card-visual:after{content:'';position:absolute;inset:45% 0 0;background:linear-gradient(transparent,#24152270);pointer-events:none}
 .project-card-visual img{width:100%;height:100%;display:block;object-fit:cover;transition:transform .8s cubic-bezier(.2,.7,.2,1),filter .6s;filter:saturate(1.12)}.project-card:hover .project-card-visual img{transform:scale(1.07) rotate(1deg);filter:saturate(1.35)}
 .project-card-placeholder{height:100%;display:grid;place-items:center;background:linear-gradient(135deg,#ffd2e8,#e6d8ff);font:900 100px var(--display);color:#ff2993}
 .project-card-index{position:absolute;z-index:2;top:16px;left:17px;background:#fff8fc;color:#291522;border-radius:30px;padding:9px 12px;font:800 9px var(--sans);letter-spacing:1px}
 .project-card-sticker{position:absolute;z-index:2;right:16px;bottom:16px;background:#ff2993;color:white;border-radius:30px;padding:12px 16px;font:800 9px var(--sans);letter-spacing:.8px;transform:rotate(-4deg);transition:transform .25s,background .25s}.project-card:hover .project-card-sticker{transform:rotate(2deg) scale(1.08);background:#291522}
 .project-card-spark{position:absolute;z-index:2;right:18px;top:14px;font-size:34px;color:#fff;opacity:.9;transition:transform .5s}.project-card:hover .project-card-spark{transform:rotate(90deg) scale(1.25)}
 .project-card-info{display:flex;justify-content:space-between;gap:16px;padding:15px 3px 0;margin-top:15px;border-top:2px solid #f2c6dc}.project-card-info small{font:800 8px var(--sans);letter-spacing:1.2px;text-transform:uppercase;color:#b27a98}
 .project-card-info h3{font:900 clamp(25px,3.4vw,43px)/.98 var(--display);letter-spacing:-.055em;margin:8px 0 7px}.project-card-info p{font:600 13px/1.5 var(--sans);color:#8b6e7e;margin:0}
 .project-card-count{font:900 17px var(--display);color:#ff2993;text-align:right;white-space:nowrap;padding-top:5px}.project-card-count small{display:block;margin-top:4px;font:800 8px var(--sans);letter-spacing:1px}
 .work-empty{grid-column:1/-1;padding:65px 20px;text-align:center;background:#ffe6f2;border-radius:22px;color:#995474;font:700 16px var(--sans)}
 @keyframes projectIn{from{opacity:0;transform:translateY(24px) rotate(1deg)}to{opacity:1;transform:none}}
 @media(max-width:760px){.work-heading{display:block}.work-heading p{margin-top:18px}.project-card,.project-card:nth-child(3n+3){grid-column:span 6}.project-card:nth-child(3n+2){margin-top:35px}.project-card:nth-child(3n+3){margin-top:0}.project-card-visual,.project-card:nth-child(3n+2) .project-card-visual,.project-card:nth-child(3n+3) .project-card-visual{height:clamp(220px,55vw,390px)}}
 @media(max-width:500px){.work-topline span:last-child{display:none}.work-grid{grid-template-columns:1fr;gap:36px}.project-card,.project-card:nth-child(3n+3){grid-column:1;margin:0}.project-card-visual,.project-card:nth-child(3n+2) .project-card-visual,.project-card:nth-child(3n+3) .project-card-visual{height:clamp(270px,90vw,420px)}.project-card-info h3{font-size:30px}}
 @media(prefers-reduced-motion:reduce){.project-card{animation:none}}

 .work-playground{background:#fff2f8;color:#35152d;padding:clamp(100px,12vw,170px) clamp(22px,7vw,100px) clamp(110px,13vw,175px)}
 .work-playground:before{content:'';right:-5vw;top:70px;color:#fbe0ec;transform:none;letter-spacing:-.06em}
 .work-topline{border-color:#edc1d7;color:#a65a82;padding-bottom:18px;letter-spacing:1.7px}
 .work-heading{padding:clamp(60px,8vw,110px) 0 clamp(50px,6vw,80px);gap:clamp(35px,7vw,100px)}
 .work-kicker{color:#d83e8a;letter-spacing:2.2px}
 .work-heading h2{font:500 clamp(56px,8.5vw,116px)/1.1 var(--display);letter-spacing:-.025em;margin:22px 0 0;max-width:950px}
 .work-heading h2 span{color:#ec4f9b;transform:none}
 .work-heading p{font:400 15px/1.85 var(--sans);color:#80566f;max-width:300px;margin:0 0 8px}
 .work-filters{padding:22px 0 38px;border-color:#edc1d7;gap:10px}
 .work-filters-label{color:#a65a82;letter-spacing:1.7px}
 .work-filters button{border:1px solid #edc1d7;background:#fffafd;border-radius:30px;padding:11px 17px;color:#8d4e70;font:600 11px var(--sans)}
 .work-filters button:hover{transform:translateY(-2px);background:#fce0ed}
 .work-filters button.active{background:#ec4f9b;border-color:#ec4f9b;color:#fff;box-shadow:none}
 .work-grid{column-gap:clamp(24px,4vw,58px);row-gap:clamp(55px,7vw,100px)}
 .project-card{animation:projectIn .55s both;animation-delay:calc(var(--i)*60ms)}
 .project-card:nth-child(3n+2){margin-top:clamp(45px,7vw,90px)}
 .project-card-visual{border-radius:10px;background:#f8dce9;box-shadow:none}
 .project-card-visual:after{inset:60% 0 0;background:linear-gradient(transparent,#28132980)}
 .project-card-visual img{filter:saturate(1.04)}
 .project-card:hover .project-card-visual img{transform:scale(1.035);filter:saturate(1.12)}
 .project-card-index{background:#fff8fb;color:#35152d;border-radius:30px;font-weight:600}
 .project-card-sticker{background:#fff8fb;color:#35152d;border-radius:30px;font-weight:600;padding:11px 16px}
 .project-card:hover .project-card-sticker{background:#ec4f9b;color:#fff}
 .project-card-info{border-color:#edc1d7;padding:20px 3px 0;margin-top:17px}
 .project-card-info small{color:#a65a82;letter-spacing:1.35px}
 .project-card-info h3{font:500 clamp(27px,3.3vw,43px)/1.12 var(--display);letter-spacing:-.015em;color:#35152d;margin:12px 0 9px}
 .project-card-info p{font:400 13px/1.7 var(--sans);color:#80566f}
 .project-card-count{font:600 18px var(--display);color:#ec4f9b}
 .work-empty{background:#fce1ee;border-radius:10px;color:#8d4e70}
 @media(max-width:760px){.work-heading{padding:54px 0 45px}.work-heading p{margin-top:25px}.work-grid{row-gap:48px}}
 @media(max-width:500px){.work-playground{padding-top:85px}.work-grid{gap:42px}.project-card-info{padding-top:15px}}

 `}</style>
 <div className="work-playground-inner"><div className="work-topline"><span>02 / THE PORTFOLIO PLAYGROUND</span><span>{String(visible.length).padStart(2,'0')} STORIES · CLICK TO EXPLORE ↘</span></div>
 <div className="work-heading"><div><div className="work-kicker">A little strategy. A lot of imagination.</div><h2>Made to <span>move.</span></h2></div><p>Campaigns, content worlds and brand moments — each one with a thought behind the pretty.</p></div>
 {categories.length>1&&<div className="work-filters"><span className="work-filters-label">Find your flavour</span>{categories.map(c=><button key={c} className={filter===c?'active':''} onClick={()=>setFilter(c)}>{c==='All'?'Everything ✳':c}</button>)}</div>}
 <div className="work-grid">{visible.length?visible.map((p,i)=><ProjectCard key={p.id} style={{'--i':i}} project={p} index={projects.indexOf(p)} onOpen={()=>open(p)}/>):<div className="work-empty">More selected work will be added soon.</div>}</div></div>
 {active&&<ProjectPage project={active} index={activeIndex} total={projects.length} onClose={()=>setActive(null)} onNext={()=>move(1)} onPrevious={()=>move(-1)}/>}
 </section>;
}
