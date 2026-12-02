import { useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { studios } from '../data/studios';
import StudioIcon from './StudioIcon';

export default function Navbar() {
    const [open,setOpen] = useState(false), trigger = useRef(null);
    const {pathname} = useLocation();
    const itemClass = ({isActive}) => `block rounded-lg px-3 py-2 text-sm font-semibold ${isActive ? 'bg-teal-100 text-teal-900' : 'hover:bg-slate-100'}`;
    return <nav aria-label="Main navigation" onBlur={e=>{if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);}} onKeyDown={e=>{if (e.key==='Escape' && open){setOpen(false); trigger.current.focus();}}} className="fixed inset-x-0 top-0 z-50 bg-white border-b border-slate-200">
        <div className="relative max-w-7xl px-3 sm:px-6 mx-auto h-16 flex items-center gap-2">
            <NavLink to="/" aria-label="VisualWave home" className="mr-auto" onClick={()=>setOpen(false)}><img src="/anurag-logo.svg" alt="Anurag University" className="h-9 max-w-[30vw]"/></NavLink>
            <NavLink className={itemClass} to="/programming" onClick={()=>setOpen(false)}>Programming</NavLink><NavLink to="/dsa-visualiser" className={p=>'hidden sm:block '+itemClass(p)} onClick={()=>setOpen(false)}>Algorithms</NavLink>
            <button aria-expanded={open} aria-controls="studio-menu" ref={trigger} onClick={()=>setOpen(!open)} className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold">Studios <ChevronDown size={15}/></button>
            <div hidden={!open} id="studio-menu" className="absolute top-14 right-3 bg-white p-2 rounded-xl border shadow-xl w-64 max-h-[75dvh] overflow-auto">{[['/','Home'],...studios].map(([to,label])=><NavLink key={to} to={to} className={itemClass} onClick={()=>setOpen(false)} aria-current={pathname===to ? 'page' : undefined}><span className="flex items-center gap-3"><StudioIcon name={to.slice(1)||'lesson'} size={17}/>{label}</span></NavLink>)}</div>
        </div></nav>;
}
