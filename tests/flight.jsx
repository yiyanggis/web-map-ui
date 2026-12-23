import React, {useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import FlightLoader from '../src/components/FlightLoader.jsx'
import './flight.css'

function Flight(){
  const [p,setP]=useState(0)
  const [duration,replay]=useState(2000)
  const [run,restart]=useState(0)
  const [paused,pause]=useState(false)
  useEffect(()=>{
    if(paused || p===100) return
    const minFlightMs=2000
    const total=Math.max(minFlightMs,duration)
    const started=performance.now()-p*total/100
    let frame
    function tick(now) {
      const elapsed=Math.max(0,now-started)
      const progress=Math.min(100,elapsed*100/total)
      setP(progress)
      if(progress<100) frame=requestAnimationFrame(tick)
    }
    frame=requestAnimationFrame(tick)
    return ()=>cancelAnimationFrame(frame)
  },[duration,paused,p===100,run])
  const done=p===100
  return <main>
    <FlightLoader progress={p} label="YGIS / VIRTUAL ZOO"
      title={done?'Welcome to Savanna Valley!':'Flying to Savanna Valley'}
      message={done?'Your map is ready!':p<30?'Unfolding the map…':p<70?'Shaping the hills…':'Waking up the animals…'}/>
    <footer><button onClick={()=>{setP(0);pause(false);replay(2000);restart(run+1)}}>↻ Replay 2s</button>
      <button onClick={()=>{setP(0);pause(false);replay(8000);restart(run+1)}}>Slow load</button>
      <button disabled={done} onClick={()=>pause(!paused)}>{paused?'Resume':'Pause'}</button></footer>
  </main>
}
createRoot(document.getElementById('root')).render(<Flight/>)
