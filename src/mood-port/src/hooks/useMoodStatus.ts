import { useApp } from "../contexts/AppContext"
export function useMoodStatus(){const {moods}=useApp();const d=new Date();const today=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;return {needsMoodToday:moods.length>0&&!moods.some((m:any)=>m.date.slice(0,10)===today)}}
