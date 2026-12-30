import { createContext, useContext, useState, type ReactNode } from "react"
import type { Mood } from "../types/mood"
const KEY = "lifekpi-free-mood-v1"
const C = createContext<any>(null)
export function MoodLocalProvider({ children }: { children: ReactNode }) {
 const [moods,setMoods]=useState<Mood[]>(()=>{try { const v=JSON.parse(localStorage.getItem(KEY)||"[]"); return Array.isArray(v)?v:[] } catch {return []}})
 const save=(next:Mood[])=>{localStorage.setItem(KEY,JSON.stringify(next));setMoods(next)}
 const addMood=async (data:any)=>{const now=new Date().toISOString();save([...moods,{...data,id:crypto.randomUUID(),userId:"local-only",createdAt:now,updatedAt:now}])}
 const updateMood=async(id:string,data:any)=>save(moods.map(m=>m.id===id?{...m,...data,updatedAt:new Date().toISOString()}:m))
 const deleteMood=async(id:string)=>save(moods.filter(m=>m.id!==id))
 return <C.Provider value={{moods,addMood,updateMood,deleteMood,contacts:[]}}>{children}</C.Provider>
}
export const useApp=()=>useContext(C)
