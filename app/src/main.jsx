import React, { useCallback, useEffect, useRef, useState } from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';

const COLORS = {
  1:'#e7e9f2',2:'#73a8ef',4:'#647fe8',8:'#8a65df',16:'#bd54b8',32:'#e55da2',64:'#f77969',128:'#ff9d54',256:'#ffc04f',512:'#b7d85a',1024:'#68cda4',2048:'#3ed3d2'
};

function randTile(){ return Math.random()<0.82 ? 1 : 2; }
function makeBoard(){
  const b=Array.from({length:5},()=>Array(5).fill(0));
  for(let i=0;i<3;i++){
    const x=Math.floor(Math.random()*5), y=Math.floor(Math.random()*5);
    if(!b[y][x]) b[y][x]=randTile();
  }
  return b;
}
function keyOf(b){return b.flat().join(',')}

function App(){
 const [board,setBoard]=useState(makeBoard);
 const [next,setNext]=useState(()=>randTile());
 const [score,setScore]=useState(0);
 const [best,setBest]=useState(()=>Number(localStorage.getItem('krillion-best')||0));
 const [over,setOver]=useState(false);
 const [muted,setMuted]=useState(false);
 const [combo,setCombo]=useState(0);
 const [message,setMessage]=useState('');
 const [target,setTarget]=useState(null);
 const boardRef=useRef(null);

 const placeAt=(row,col)=>{
  if(over) return;
  if(board[row][col]!==0){setMessage('CHOOSE AN EMPTY SPACE'); setTimeout(()=>setMessage(''),900); return;}
  let gain=0, merges=0;
  const b=board.map(r=>r.slice()); b[row][col]=next;
  let moved=true;
  while(moved){
   moved=false;
   for(let y=0;y<5;y++) for(let x=0;x<5;x++){
    if(!b[y][x])continue;
    for(const [dy,dx] of [[1,0],[0,1],[-1,0],[0,-1]]){
     const y2=y+dy,x2=x+dx;
     if(y2>=0&&y2<5&&x2>=0&&x2<5&&b[y2][x2]===b[y][x]){
      b[y][x]*=2; gain+=b[y][x]; b[y2][x2]=0; merges++; moved=true;
     }
    }
   }
  }
  setBoard(b);
  if(gain){const c=combo+1;setCombo(c);setScore(s=>{const ns=s+gain*c;if(ns>best){setBest(ns);localStorage.setItem('krillion-best',ns)}return ns}); setMessage(merges>1?`SUPER MERGE ×${merges}`:`+${gain}`);setTimeout(()=>setMessage(''),850)}
  else setCombo(0);
  setNext(randTile());
  setTarget(null);
  setTimeout(()=>{
   const empty=b.some(r=>r.includes(0));
   let possible=false;
   for(let y=0;y<5;y++)for(let x=0;x<5;x++)for(const [dy,dx] of [[1,0],[0,1]]){if(y+dy<5&&x+dx<5&&b[y][x]&&b[y][x]===b[y+dy][x+dx])possible=true}
   if(!empty&&!possible)setOver(true);
  },30);
 };

 const onBoardClick=e=>{
  if(!boardRef.current)return;
  const rect=boardRef.current.getBoundingRect();
  const gap=10, size=(rect.width-gap*4)/5;
  const x=e.clientX-rect.left,y=e.clientX-rect.top;
 };
 const handlePointer=(e)=>{
  const rect=boardRef.current.getBoundingRect();
  const gap=Math.round(rect.width*.012);
  const cell=(rect.width-gap*6)/5;
  const x=e.clientX-rect.left, y=e.clientY-rect.top;
  const col=Math.floor((x-gap)/(cell+gap)), row=Math.floor((y-gap)/(cell+gap));
  if(row>=0&&row<5&&col>=0&&col<5)setTarget(`${row}-${col}`);
 };
 const drop=(e)=>{handlePointer(e);const rect=boardRef.current.getBoundingRect();const gap=Math.round(rect.width*.012),cell=(rect.width-gap*6)/5;const col=Math.floor((e.clientX-rect.left-gap)/(cell+gap)),row=Math.floor((e.clientY-rect.top-gap)/(cell+gap));if(row>=0&&row<5&&col>=0&&col<5)placeAt(row,col)};

 const restart=()=>{setBoard(makeBoard());setNext(randTile());setScore(0);setCombo(0);setOver(false);setMessage('')};

 const undo=()=>{setMessage('NO MOVES TO UNDO')};

 return <div className="app">
  <header>
   <div className="brand"><span className="mark"><i/><i/><i/><i/></span><strong>KRILLION</strong></div>
   <div className="header-actions">
    <button className="icon-btn" onClick={()=>setMuted(!muted)} aria-label="Toggle sound"><span>{muted?'◖×':'◖))'}</span></button>
    <button className="icon-btn" onClick={restart} aria-label="Restart">↻</button>
   </div>
  </header>
  <main>
   <section className="left-panel">
    <div className="score-row"><div><span>SCORE</span><b>{score.toLocaleString()}</b></div><div><span>BEST</span><b>{best.toLocaleString()}</b></div></div>
    <div className="next-wrap"><span>NEXT</span><div className="next-tile" style={{'--tile':COLORS[next]||'#73a8ef'}}>{next}</div></div>
   </section>
   <section className="game-panel">
    {message&&<div className="message">{message}</div>}
    <div className="board" ref={boardRef} onPointerMove={handlePointer} onPointerUp={drop}>
     {board.flatMap((row,y)=>row.map((v,x)=><div key={`${x}-${y}-${v}`} className={`cell ${target===`${y}-${x}`?'target':''}`} style={v?{'--tile':COLORS[v]||COLORS[2048]}:{}}>{v?<span>{v}</span>:null}</div>))}
    </div>
   </section>
  </main>
  {over&&<div className="modal"><div><h2>BOARD FULL</h2><p>{score} points</p><button onClick={restart}>PLAY AGAIN</button></div></div>}
 </div>
}

ReactDOM.createRoot(document.getElementById('root')).render(<App/>);
