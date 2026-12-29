function play(volume:number){
 if(typeof window==="undefined")return;
 const sound=new Audio("/audio/shutter.wav");sound.volume=volume;void sound.play().catch(()=>{});
}
export function unlockAudio(){if(typeof window!=="undefined"){const sound=new Audio("/audio/shutter.wav");sound.preload="auto";sound.load();}}
export function playShutterSound(enabled=true){if(enabled)play(.55);}
export function speakCountdownNumber(_num:number,enabled=true){if(enabled)play(.16);}
export function playGestureTriggerSound(enabled=true){if(enabled)play(.25);}
