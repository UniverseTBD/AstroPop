'use strict';
// Add the meeting URL here. The Google Slides links live in index.html.
const links = { room: '' };

const $ = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const start = new Date('2026-12-17T17:30:00Z');
const split = new Date('2026-12-17T18:30:00Z');
const end = new Date('2026-12-17T19:00:00Z');
const pacific = 'America/Los_Angeles';
const local = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
const dateLabel = (d, timeZone) => new Intl.DateTimeFormat('en-GB',{timeZone,weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(d).replace(/^(\w+) (\d)/,'$1, $2');
function range(a, b, timeZone) {
  const format = new Intl.DateTimeFormat('en-US',{timeZone,hour:'numeric',minute:'2-digit',hour12:true});
  const print = d => format.format(d).replace(/[\u202f\u00a0]/g, ' ');
  let left=print(a),right=print(b);
  if(left.slice(-2)===right.slice(-2)) left=left.slice(0,-3);
  if(dateLabel(a,timeZone)!==dateLabel(b,timeZone)) right+=' (+1 day)';
  return left+'–'+right;
}
function showZone(zone) {
  const weekday=new Intl.DateTimeFormat('en-GB',{timeZone:zone,weekday:'long'});
  const day=weekday.format(start);
  const discussionDay=weekday.format(split);
  $('#program-title').textContent=day+'’s plan';
  $('#guest-day').textContent=day;
  $('#date-label').textContent=dateLabel(start,zone);
  $('#slot1').textContent=range(start,split,zone);
  const prefix=discussionDay===day?'':discussionDay+' · ';
  $('#slot2').textContent=prefix+range(split,end,zone);
}
const zoneControl=$('#zone');
if(![...zoneControl.options].some(o=>o.value===local)){
  const own=new Option('Local time · '+local.split('/').pop().replaceAll('_',' '),local);
  zoneControl.add(own,1);
} else {
  const own=[...zoneControl.options].find(o=>o.value===local);
  own.textContent+=' (local)';
}
showZone(zoneControl.value);
zoneControl.addEventListener('change',()=>showZone(zoneControl.value));
all('.local-time').forEach(el=>{
  const zone=local===pacific?'UTC':local;
  const day=dateLabel(start,zone)!==dateLabel(start,pacific)?dateLabel(start,zone)+' · ':'';
  el.textContent=day+range(start,end,zone)+' '+(zone==='UTC'?'UTC':'in '+zone.split('/').pop().replaceAll('_',' '));
});
const roomReady=links.room.startsWith('https://');
function enableLink(selector,link){
  const a=$(selector);a.href=link;a.hidden=false;
  const sibling=a.nextElementSibling;
  sibling.classList.replace('primary','outline');
}
if(roomReady){
  enableLink('[data-room]',links.room);
  all('[data-room-note]').forEach(e=>e.textContent='We’re meeting online. See you there!');
  $('[data-join-label]').textContent='Join AstroPop';
  $('[data-calendar-note]').textContent='The calendar event includes the meeting link.';
}
const pageURL=location.protocol==='https:' ? location.origin+location.pathname : '';
const details=['Join us at AstroPop for a conversation about discoveries made with AI. For the first hour, we’ll share what we found and how we found it. Bring one slide if you’d like to present. You’re also very welcome to listen in. We’ll spend the last half hour discussing how to organise ourselves across the AI, astronomy and citizen science communities.','Shared slides: '+$('[data-deck]').href,roomReady?'Join us at '+links.room:'Online. Meeting link to follow.',pageURL].filter(Boolean).join('\n');
const place=roomReady?links.room:'Online';
const calendarParams=new URLSearchParams({action:'TEMPLATE',text:'AstroPop by UniverseTBD',dates:'20261217T173000Z/20261217T190000Z',details,location:place});
$('#google').href='https://calendar.google.com/calendar/render?'+calendarParams;
function calendarFile(){
  const esc=s=>s.replaceAll('\\','\\\\').replaceAll('\n','\\n').replace(/[,;]/g,'\\$&');
  const folded=line=>{
    let lineOut='', count=0;
    for(const char of line){const bytes=new TextEncoder().encode(char).length;
      if(count+bytes>74){lineOut+='\r\n ';count=1}
      count+=bytes;lineOut+=char;
    }
    return lineOut;
  };
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//UniverseTBD//AstroPop//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:astropop-20261217@universetbd.org','DTSTAMP:20261212T221930Z','SEQUENCE:7','DTSTART:20261217T173000Z','DTEND:20261217T190000Z','SUMMARY:AstroPop by UniverseTBD','LOCATION:'+esc(place),'DESCRIPTION:'+esc(details),'END:VEVENT','END:VCALENDAR',''].map(folded).join('\r\n');
}
$('#ical').href='data:text/calendar;charset=utf-8,'+encodeURIComponent(calendarFile());

const menu=$('.menu'),nav=$('nav');
function toggleNav(open){
  nav.classList.toggle('visible',open);
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Close menu':'Open menu');
  menu.querySelector('use').setAttribute('href',open?'#close':'#menu');
}
menu.addEventListener('click',()=>{
  const open=!nav.classList.contains('visible');
  toggleNav(open);
  if(open) nav.querySelector('a').focus({preventScroll:true});
});
document.addEventListener('click',e=>{
  if(nav.classList.contains('visible')&&!menu.contains(e.target))toggleNav(false);
});
document.addEventListener('focusin',e=>{
  if(nav.classList.contains('visible')&&!nav.contains(e.target)&&!menu.contains(e.target))toggleNav(false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&nav.classList.contains('visible')){toggleNav(false);menu.focus()}
});
let lastFocus;
function openDialog(id) {
  const previous=$('dialog[open]'),next=document.getElementById(id);
  if(previous===next)return;
  if(previous) previous.close();
  else lastFocus=document.activeElement;
  next.showModal();
  next.scrollTop=0;
}
all('[data-dialog]').forEach(button=>button.addEventListener('click',()=>openDialog(button.dataset.dialog)));
all('dialog').forEach(dialog=>{
  dialog.querySelector('.close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{
    if(event.target!==dialog)return;
    const rect=dialog.getBoundingClientRect();
    if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();
  });
  dialog.addEventListener('close',()=>{if(!$('dialog[open]')&&lastFocus) lastFocus.focus({preventScroll:true})});
});
const contact=$('#contact'),email=$('#contact-email'),copyEmail=$('#copy-email');
copyEmail.hidden=false;
contact.addEventListener('toggle',()=>{
  copyEmail.textContent='Copy email';
  if(contact.open)contact.scrollIntoView({block:'nearest'});
});
copyEmail.addEventListener('click',async()=>{
  try{
    await navigator.clipboard.writeText(email.textContent);
    copyEmail.textContent='Copied!';
  }catch{
    if(!contact.open)return;
    window.getSelection()?.selectAllChildren(email);
    copyEmail.textContent='Use Copy on your device';
  }
});
document.addEventListener('click',event=>{
  if(contact.open&&!contact.contains(event.target))contact.open=false;
});
contact.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&contact.open){
    contact.open=false;
    contact.querySelector('summary').focus({preventScroll:true});
  }
});

const facts=[
  [
    "A pair of stars with tree rings",
    "Every eight years or so, the two stars in Wolf–Rayet 140 swing close enough for their winds to collide and make a fresh shell of dust. Webb caught at least 17 rings in a single image.",
    "See the rings on NASA Science",
    "photojournal/dust-rings-in-the-wolf-rayet-140-system/"
  ],
  [
    "2.5 million years to get here",
    "On a dark, clear night you can see the Andromeda galaxy with the naked eye. The light that reaches your eyes has been travelling for about 2.5 million years.",
    "See Andromeda over the Sahara",
    "image-article/apod-2022-july-11-andromeda-over-the-sahara-desert/"
  ],
  [
    "You’d get two sunsets",
    "Kepler-16 b orbits a pair of stars. From there you could watch one sun slip below the horizon and still have another sunset to look forward to.",
    "Meet Kepler-16 b on NASA Science",
    "exoplanet-catalog/kepler-16b/"
  ],
  [
    "One star exploded. Webb saw it three times.",
    "A cluster of galaxies bent the light from supernova H0pe along three different paths. The light took a different time to travel each one, so a single Webb image shows three moments in the same explosion.",
    "See the three images on NASA Science",
    "blogs/webb/2024/10/01/webb-researchers-discover-lensed-supernova-confirm-hubble-tension/"
  ],
  [
    "Venus takes its time",
    "Venus gets all the way around the Sun in about 225 Earth days. It needs another 18 Earth days to finish a single turn on its axis.",
    "More about Venus on NASA Science",
    "venus/venus-facts/"
  ],
  [
    "It rains on Titan",
    "Saturn’s largest moon has rivers that flow into lakes and seas. It’s so cold there that liquid methane falls as rain.",
    "Explore Titan on NASA Science",
    "saturn/moons/titan/facts/"
  ],
  [
    "Blue sunsets on the Red Planet",
    "On Mars, the sky close to the setting Sun can glow blue. Fine dust in the air scatters blue light mostly in the direction the sunlight was already travelling.",
    "Watch a Martian sunset on NASA Science",
    "solar-system/planets/mars/what-does-a-sunrise-sunset-look-like-on-mars/"
  ],
  [
    "The oldest light we can see",
    "The Universe was about 380,000 years old when it became transparent enough for light to travel freely. We can still pick up that light today as the cosmic microwave background.",
    "More about Planck on NASA Science",
    "resource/planck/"
  ]
];
let factIndex=0;
const seenFacts=new Set();
function popStar(startAt){
  if(seenFacts.size===facts.length){
    seenFacts.clear();
    if(startAt%facts.length===factIndex)startAt++;
  }
  factIndex=startAt%facts.length;
  while(seenFacts.has(factIndex))factIndex=(factIndex+1)%facts.length;
  seenFacts.add(factIndex);
  const [title,body,label,path]=facts[factIndex];
  $('#fact-title').textContent=title;
  $('#fact-text').textContent=body;
  $('#fact-source').textContent=label;
  $('#fact-source').href='https://science.nasa.gov/'+path;
  $('#copy-status').textContent='';
  openDialog('triviaModal');
}
all('.star').forEach(el=>el.addEventListener('click',()=>popStar(Number(el.dataset.index))));
$('#next-fact').addEventListener('click',()=>popStar(factIndex+1));
$('#copy').addEventListener('click',async()=>{
  const index=factIndex;
  try{
    await navigator.clipboard.writeText(facts[index][1]+'\n'+$('#fact-source').href);
    if(index===factIndex)$('#copy-status').textContent='Fact and source copied.';
  }catch{
    if(index!==factIndex)return;
    const range=document.createRange();
    range.selectNodeContents($('#fact-text'));
    const selected=window.getSelection();
    selected.removeAllRanges();selected.addRange(range);
    $('#copy-status').textContent='The fact is selected. Use Copy on your device.';
  }
});

// Each toy star has a different baseline but the same disturbance.
const svgNS='http://www.w3.org/2000/svg';
function drawExample(compare){
  const group=$('#samples');group.replaceChildren();
  const colors=['#ffd27f','#9ee7d9','#c3acff'];
  for(let row=0;row<(compare?3:1);row++){
    const dots=[];
    for(let i=0;i<43;i++){
      const x=43+i*8.7;
      const noise=2.2*Math.sin(i*2.47+row)+1.35*Math.cos(4.2*i+row*4.1);
      const dip=Math.max(0,Math.min(1,3.5-Math.abs(i-22)));
      const y=(compare?25+row*50:52)+noise+dip*(compare?32:68);
      dots.push([x,y]);
    }
    const poly=document.createElementNS(svgNS,'polyline');
    poly.setAttribute('points',dots.map(d=>d.join(',')).join(' '));
    poly.setAttribute('fill','none');poly.setAttribute('stroke',colors[row]);poly.setAttribute('opacity','.65');
    group.append(poly);
    for(const [x,y] of dots){
      const circle=document.createElementNS(svgNS,'circle');
      circle.setAttribute('cx',x);circle.setAttribute('cy',y);circle.setAttribute('r',compare?'2.3':'3.25');
      circle.setAttribute('fill',colors[row]);group.append(circle);
    }
  }
  $('#curve').setAttribute('aria-label',compare?'Simulated brightness of three stars, all dipping at the same time.':'Simulated brightness of one star, dipping briefly before recovering.');
  $('#clue').textContent=compare?"All three stars dim at once. We’d go back to the original images to see what else changed.":"A planet passing in front of the star could explain this dip.";
}
drawExample(false);
$('#comparison').addEventListener('click',e=>{
  const flag=e.currentTarget.getAttribute('aria-checked')!=='true';
  e.currentTarget.setAttribute('aria-checked',String(flag));drawExample(flag);
});
const sky=$('#sky');
for(let i=0;i<58;i++){
  const b=document.createElement('b'),x=Math.random()*100,y=Math.random()*86;
  if(x>23&&x<77&&y>22&&y<62) continue;
  const size=(.85+Math.random()*1.1).toFixed(1);
  b.style.cssText='width:'+size+'px;height:'+size+'px;left:'+x+'%;top:'+y+'%;--t:'+(2+Math.random()*5)+'s;--d:-'+Math.random()*8+'s';
  sky.append(b);
}
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
function motion(stopped){
  document.documentElement.classList.toggle('still',stopped);
  const label=stopped?'Play sky':'Pause sky';
  $('#motion').title=label;$('#motion').setAttribute('aria-label',label);
  $('#motion use').setAttribute('href',stopped?'#play':'#pause');
}
motion(reduced.matches);
reduced.addEventListener?.('change',e=>motion(e.matches));
$('#motion').addEventListener('click',()=>motion(!document.documentElement.classList.contains('still')));
