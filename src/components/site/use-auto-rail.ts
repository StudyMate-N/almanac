"use client";
import {useCallback,useEffect,useRef,useState} from "react";

/** Native scrolling, default automatic advance, no duplicated focusable slides. */
export function useAutoRail(interval=4500){
 const rail=useRef<HTMLUListElement>(null);
 const [active,setActive]=useState(0);
 const [atStart,setStart]=useState(true);
 const [atEnd,setEnd]=useState(false);
 const [paused,setPaused]=useState(false);
 const [reduced,setReduced]=useState(true);
 const [visible,setVisible]=useState(false);
 const [hidden,setHidden]=useState(true);
 const [hovered,setHovered]=useState(false);
 const [focused,setFocused]=useState(false);
 const sync=useCallback(()=>{
  const el=rail.current;if(!el||!el.children.length)return;
  setStart(el.scrollLeft<=2);setEnd(el.scrollLeft+el.clientWidth>=el.scrollWidth-2);
  const first=(el.children[0] as HTMLElement).offsetLeft;
  let best=0,dist=Infinity;
  Array.from(el.children).forEach((n,i)=>{const d=Math.abs((n as HTMLElement).offsetLeft-first-el.scrollLeft);if(d<dist){best=i;dist=d}});
  setActive(best);
 },[]);
 useEffect(()=>{
  const el=rail.current;if(!el)return;
  const media=matchMedia("(prefers-reduced-motion: reduce)");
  const motion=()=>setReduced(media.matches);const vis=()=>setHidden(document.hidden);
  motion();vis();sync();
  media.addEventListener("change",motion);document.addEventListener("visibilitychange",vis);
  const io=new IntersectionObserver(([e])=>setVisible(e.isIntersecting),{threshold:.2});io.observe(el);
  const ro=new ResizeObserver(sync);ro.observe(el);
  return()=>{media.removeEventListener("change",motion);document.removeEventListener("visibilitychange",vis);io.disconnect();ro.disconnect()};
 },[sync]);
 const go=useCallback((index:number,manual=false)=>{
  const el=rail.current;if(!el||!el.children.length)return;
  if(manual)setPaused(true);
  const i=Math.max(0,Math.min(el.children.length-1,index));
  const target=(el.children[i] as HTMLElement).offsetLeft-(el.children[0] as HTMLElement).offsetLeft;
  el.scrollTo({left:target,behavior:reduced?"instant":"smooth"});
 },[reduced]);
 const running=!paused&&!reduced&&visible&&!hidden&&!hovered&&!focused;
 useEffect(()=>{
  if(!running)return;
  const timer=window.setTimeout(()=>{if(atEnd)rail.current?.scrollTo({left:0,behavior:"instant"});else go(active+1)},interval);
  return()=>window.clearTimeout(timer);
 },[running,active,atEnd,go,interval]);
 return {rail,active,atStart,atEnd,paused,reduced,running,sync,go,setPaused,setHovered,setFocused};
}
