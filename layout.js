(function(root,f){if(typeof module==='object')module.exports=f;else root.StarfallLayout=f})(globalThis,(function(){
function layout(w,h,portrait,top=122,bottom=18){
w=Math.max(240,Math.floor(w));h=Math.max(220,Math.floor(h));const side=!portrait&&(w>=740||(w>=540&&h<540));let rail=side?Math.min(242,Math.max(170,Math.floor(w*.26))):0,space=w-(side?rail+12:0),maxH=Math.max(180,h-top-bottom);let bw=Math.floor(Math.min(space,side?680:620,maxH*.75));if(side&&bw<rail+18){rail=Math.max(140,Math.min(rail,bw-18));space=w-rail-12;bw=Math.floor(Math.min(space,680,maxH*.75));}if(!side)bw=Math.min(space,Math.max(Math.min(space,216),bw));return {side:side&&bw>rail,board:bw,rail,group:bw+(side&&bw>rail?rail+12:0),height:bw*4/3}
}
// V1.0.3: prefer symmetric side rails on genuinely wide portrait screens.
// Keep the V1.0.2 layout as a fallback; never reduce the old board to fit rails.
layout.plan=function(w,h,portrait){
 const widePortrait=portrait&&w>=540;
 let p=layout(w,h,portrait,widePortrait?124:portrait?160:110,widePortrait?38:18),
     inlineControls=widePortrait&&p.board>=320;
 if(widePortrait&&!inlineControls)p=layout(w,h,portrait,124,56);
 const abilityRail=widePortrait&&w-p.board>=230;
 if(!p.side&&!abilityRail){
   p=layout(w,h,portrait,(widePortrait?124:portrait?160:110)+28,widePortrait?(inlineControls?38:56):18);
   inlineControls=widePortrait&&p.board>=320;
   if(widePortrait&&!inlineControls)p=layout(w,h,portrait,152,56);
 }
 const fallback={...p,widePortrait,inlineControls,abilityRail,triple:false};
 if(!widePortrait)return fallback;
 const gap=10, minRail=100;
 const board=Math.floor(Math.min(620,w-2*(minRail+gap),Math.max(0,h-116)*.75));
 if(board<260||board<p.board)return fallback;
 const rail=Math.min(132,Math.floor((w-board-2*gap)/2));
 return {side:false,board,rail,group:board+2*(rail+gap),height:board*4/3,widePortrait:true,inlineControls:false,abilityRail:false,triple:true};
};
return layout;
})());
