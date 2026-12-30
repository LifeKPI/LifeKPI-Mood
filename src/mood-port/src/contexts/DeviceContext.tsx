import { useState,useEffect } from "react"
export function useDevice(){const [deviceType,setType]=useState(()=>window.innerWidth<640?"mobile":"desktop");useEffect(()=>{const f=()=>setType(window.innerWidth<640?"mobile":"desktop");window.addEventListener("resize",f);return()=>window.removeEventListener("resize",f)},[]);return {deviceType}}
