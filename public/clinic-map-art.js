// A fold-out clinic plan. The viewBox and artwork always stop at explored rooms.
window.ClinicMapArt=(()=>{
 const defs=`<defs>
 <pattern id="cm-boards" width="84" height="44" patternUnits="userSpaceOnUse">
  <path fill="#e9c397" d="M0 0H84V44H0Z"/><path d="M0 0H84M0 22H84M18 0V22M61 22V44" fill="none" stroke="#bb8059" opacity=".46" stroke-width="1.8"/>
  <path d="M5 29h28m-18 7h32M47 7h26" fill="none" stroke="#fff0c9" opacity=".54" stroke-width="2"/>
 </pattern>
 <g id="cm-cupboard" stroke="#805335" stroke-width="3">
  <rect width="46" height="126" rx="5" fill="#a56341"/><rect x="3" y="-4" width="40" height="121" rx="3" fill="#bb7f4b"/>
  ${[3,40,77].map(y=>'<g transform="translate(7 '+y+')"><rect width="32" height="32" rx="2" fill="#da9e63"/><path d="M27 11V21" stroke="#ffde97" stroke-width="4"/></g>').join('')}
 </g>
 <g id="cm-chair"><rect y="6" width="58" height="47" rx="13" fill="#743f31" opacity=".35"/><rect width="58" height="46" rx="13" fill="#b65c44" stroke="#804833" stroke-width="3"/><rect x="8" y="10" width="42" height="30" rx="9" fill="#f3af83"/><path d="M4 23V11Q4 5 11 5H47Q54 5 54 11V23" fill="none" stroke="#d47955" stroke-width="6" stroke-linecap="round"/></g>
 <g id="cm-table">
  <rect y="6" width="150" height="73" rx="5" fill="#8e5736"/>
  <rect width="150" height="71" rx="5" fill="#ca8556" stroke="#814d35" stroke-width="3"/>
  <path d="M4 5H145" stroke="#f5bd81" stroke-width="3"/>
  <path fill="#ffeac0" stroke="#a6794d" stroke-width="2" d="M71 18l27 -4 6 37-27 4Z"/>
  <path d="M78 26l16 -2m-15 8l16 -2m-15 8l12 -2" stroke="#b97553" stroke-width="2"/>
  <circle cx="125" cy="25" r="10" fill="#f5dfa9" stroke="#7a4634" stroke-width="2"/>
  <circle cx="125" cy="25" r="6" fill="#7d4c33"/>
 </g>
 <g id="cm-monitor" stroke="#704632" stroke-width="2.5"><rect width="46" height="33" rx="6" fill="#ffe3b0"/><rect x="6" y="4" width="34" height="22" rx="3" fill="#486273"/><path d="M8 39H38L42 48H4Z" fill="#ffdead"/></g>
 <g id="cm-carpet"><rect width="198" height="234" rx="10" fill="#709594"/><rect x="7" y="7" width="184" height="220" rx="7" stroke="#f4e4b7" fill="none" stroke-width="4"/><rect x="14" y="14" width="170" height="206" rx="3" stroke="#aac0a6" fill="none" stroke-width="2"/></g>
 <g id="cm-frame"><rect width="45" height="44" rx="3" fill="#af724c" stroke="#794931" stroke-width="3"/><rect x="5" y="5" width="35" height="34" fill="#ffe3b8"/><circle cx="15" cy="14" r="5" fill="#d88950"/><path d="M7 34L20 21L24 25L32 16L38 23V34Z" fill="#598080"/></g>
 <g id="cm-flask" stroke="#f5e4bf" stroke-width="3"><path d="M7 0H25V13Q25 17 31 21V42Q31 45 28 45H4Q1 45 1 42V21Q7 17 7 13Z" fill="#c0c8b5"/><path d="M3 25H29V42H3Z" stroke="none" fill="#497680"/><path d="M6 0H26" stroke="#754731" stroke-width="7"/></g>
 </defs>`;
 const use=(id,x,y,s=1)=>`<use href="#cm-${id}" transform="translate(${x} ${y}) scale(${s})"/>`;
 function room(x,y,w,h,name,furniture){
  const cw=Math.min(w-20,Math.max(150,name.length*33+32));
  return `<g transform="translate(${x} ${y})">
   <rect width="${w}" y="8" height="${h}" rx="9" fill="#a7795f"/>
   <rect class="map-room-floor" width="${w}" height="${h}" rx="9" fill="url(#cm-boards)"/>
   <rect class="room-outline" width="${w}" height="${h}" rx="9" stroke="#704530" stroke-width="9" fill="none"/>
   <path d="M7 10H${w-7}V${h-8}" stroke="#a6714a" fill="none" stroke-width="5"/>
   ${furniture}
   <g class="map-plaque" transform="translate(${w/2} ${h-38})">
    <path d="M${-cw/2} -22H${cw/2}V22H${-cw/2}Z" stroke="#f5d299" stroke-width="3" fill="#3c5b63" stroke-linejoin="round"/>
    <text text-anchor="middle" y="10">${name}</text>
   </g></g>`;
 }
 const rooms={
  clinic:room(38,40,336,348,'诊疗室',use('carpet',69,34)+use('cupboard',16,44)+use('cupboard',278,92)+
   use('chair',139,54)+use('table',93,128)+use('monitor',105,140)+use('chair',143,217,.85)+use('flask',24,211)),
  gallery:room(654,40,336,348,'隔壁房间','<g transform="translate(5 294) rotate(-90) scale(.87 1)">'+[40,95,208,263].map(x=>use('frame',x,21)).join('')+
   use('cupboard',20,115)+use('cupboard',270,115)+use('table',93,111)+use('flask',111,125)+
   use('chair',96,218,.86)+use('chair',190,218,.86)+'</g>'),
  lab:room(374,40,208,348,'隐藏研究室',use('table',29,50)+use('monitor',42,59)+use('flask',43,165)+use('flask',91,165)+use('flask',139,165)),
  basement:room(188,516,652,192,'地下室',use('cupboard',22,38)+use('cupboard',82,38)+use('table',251,30)+use('monitor',265,42)+
   use('cupboard',520,38)+use('cupboard',580,38))
 };
 function stairs(){return '<g aria-label="已发现的入口"><rect x="446" y="274" width="64" height="40" rx="3" fill="#75533d" stroke="#513927" stroke-width="4"/><path d="M459 282h38m-38 10h38m-38 10h38" stroke="#e2b178" stroke-width="4"/></g>'}
 const door=x=>`<path d="M${x-30} 389h60" stroke="#eac798" stroke-width="19"/><path d="M${x-31} 380v20m62-20v20" stroke="#73452e" stroke-width="6"/>`;
 const corridor=seen=>seen.gallery?'<path d="M206 396V452H822V396" fill="none" stroke="#805737" stroke-width="29" stroke-linejoin="round"/><path d="M206 396V452H822V396" fill="none" stroke="#e8bd86" stroke-width="21" stroke-linejoin="round"/>':'';
 // Open both facing walls at the gap between the two pairs of paintings.
 const passage=`<g pointer-events="none">
  <path d="M576 169H661V237H576Z" fill="#815338"/>
  <path d="M575 176H662V230H575Z" fill="#e8bd86"/>
  <path d="M590 177V229M608 177V229M628 177V229M646 177V229" stroke="#bd895b" stroke-width="2"/>
  <path d="M579 180H658" stroke="#ffdda3" stroke-width="4"/>
  <path d="M582 168V184M582 222V238M654 168V184M654 222V238" stroke="#694532" stroke-width="7"/>
 </g>`;
 const connection=()=>'<path d="M478 393V510" stroke="#f6e7c9" stroke-width="16"/><path d="M478 399V508" stroke="#973e34" stroke-width="6" stroke-dasharray="8 7"/><path d="M463 492l15 16 15-16" stroke="#973e34" stroke-width="6" fill="none"/>';
 function marker(room){
  const [x,y]={clinic:[206,414],gallery:[822,414],lab:[478,414],basement:[154,623]}[room];
  return `<g class="map-position" transform="translate(${x} ${y})" pointer-events="none"><path d="M0 20 Q-23 -2 -23 -14a23 23 0 1 1 46 0 Q23 -2 0 20" fill="#ac4339" stroke="#fff1c9" stroke-width="5"/><path d="M-12 -14H12M0 -26V-2" stroke="#fff0cf" stroke-width="6"/></g>`;
 }
 return {defs,rooms,stairs,door,corridor,passage,connection,marker};
})();
