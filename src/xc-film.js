// A deterministic timeline shared by the interactive canvas and the local film export.
const clamp=n=>Math.min(1,Math.max(0,n));
const land=n=>1-(1-clamp(n))**4;
const blue='#9ec2ff', mint='#79ffe0', white='#f3f7ff';
export const scenes=[
 ['Paid social.','Creative production and reporting across two Meta accounts.','View all evidence','selected-artifacts'],
 ['Creative','I adapted the same idea for feed, Stories and Reels.','Open creative','evidence-3'],
 ['Copy','I organised copy options by market, language and placement.','Open build sheets','evidence-1'],
 ['Spend','I sorted the campaigns by spend and checked cost per result.','Open Meta Ads','evidence-0'],
 ['Reporting','I checked the client dashboard against the publisher report.','Open reports','evidence-2']
];

export function frame(canvas,images,seconds,mobile=false){
 const c=canvas.getContext('2d',{alpha:false}), W=mobile?900:1600,H=mobile?1140:900;
 const t=Math.max(0,Math.min(19.999,seconds)), k=Math.floor(t/4), u=t-4*k;
 const pivot=mobile?450:1120, cy=mobile?718:446;
 const text=(str,x,y,size,color=white,weight=600,align='left',font='Manrope')=>{
   c.font=weight+' '+size+'px '+font;c.textAlign=align;c.fillStyle=color;c.fillText(str,x,y);
 };
 const line=(x,y,X,Y,color,width=1)=>{
   c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=width;c.strokeStyle=color;c.stroke();
 };
 const dot=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
 const box=(x,y,w,h,r,color)=>{
   c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
 };
 const artwork=(i,x,y,w,angle=0,delay=0)=>{
   const img=images[i];if(!img.naturalWidth)return;
   const height=w*img.naturalHeight/img.naturalWidth;
   const p=land((u-delay)/.85);
   c.save();c.translate(x,y+(1-p)*140);c.rotate(angle+(1-p)*.15);
   c.globalAlpha=p;
   box(-w/2-6,-height/2-6,w+12,height+12,17,'#5774a7');
   c.beginPath();c.roundRect(-w/2,-height/2,w,height,12);c.clip();
   c.drawImage(img,-w/2,-height/2,w,height);c.restore();
 };
 const tag=(str,x,y,accent=blue)=>{
   c.save();c.font='600 27px Manrope';const width=c.measureText(str).width+56;
   box(x-width/2,y-29,width,60,30,accent);text(str,x,y+9,27,'#061528',600,'center');c.restore();
 };
 c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
 c.fillStyle='#050918';c.fillRect(0,0,W,H);
 const backdrop=c.createRadialGradient(pivot,cy,10,pivot,cy,840);
 backdrop.addColorStop(0,k===4?'#11495e':'#1c439e');backdrop.addColorStop(.5,'#102454');backdrop.addColorStop(1,'#050918');
 c.fillStyle=backdrop;c.fillRect(0,0,W,H);
 // Fine registration grid and curved signal paths behind the source material.
 for(let x=24;x<W;x+=64)for(let y=32;y<H;y+=64)dot(x,y,1.45,'#b0d7ff47');
 for(let j=0;j<16;j++){
   c.beginPath();c.moveTo(-10,H*.87+j*5);
   c.bezierCurveTo(W*.56,H*.8+120*Math.cos(t+j*.07),W*.48,H*.13+j*18,W+20,H*.35+j*14+50*Math.sin(t));
   c.strokeStyle='#759fff24';c.lineWidth=1.5;c.stroke();
 }
 const inset=mobile?50:74;
 c.save();
 c.translate(0,-80*clamp((u-3.63)/.37)**3*(k===4?0:1));
 c.globalAlpha=k===0?1:land(u/.52);
 const drift=Math.sin(Math.PI*u/4);
 if(k===0){
   // Isometric X built from two banks of independently lit fibre paths.
   c.save();c.translate(pivot,cy);c.rotate(-.13+.12*Math.sin(u*1.2));
   const z=(mobile?.81:1)*(.79+.21*land(u/1.25));c.scale(z,z);
   for(let n=0;n<3;n++){
     c.beginPath();c.arc(0,0,348+n*32,-2+u*.45+n,1.66+u*.45+n);c.strokeStyle=['#659aff50','#96bfff55','#e3ffff2e'][n];c.lineWidth=1.6;c.stroke();
     dot(Math.cos(-2+u*.45+n)*(348+n*32),Math.sin(-2+u*.45+n)*(348+n*32),5,n?blue:mint);
   }
   for(const side of [-1,1]){
     for(let j=0;j<50;j++){
       const f=j/49, phase=t*1.7+f*2;
       const begin=side*(f*136-345),end=side*(345-(1-f)*136);
       c.beginPath();
       for(let q=0;q<=68;q++){
         const a=q/68, h=Math.sin(a*Math.PI);
         const x=begin+(end-begin)*a+side*h*(Math.sin(phase+a*4)*58+90*(.5-f));
         const y=-280+560*a+13*Math.cos(phase)*h;
         if(!q)c.moveTo(x,y);else c.lineTo(x,y);
       }
       const g=c.createLinearGradient(0,-280,0,280);
       g.addColorStop(0,side===1?'#82dfff':'#386fff');g.addColorStop(.45,side===1?'#385fff':'#e3ffff');g.addColorStop(.75,'#6593ff');g.addColorStop(1,side===1?'#eaffff':'#7bffe6');
       c.strokeStyle=g;c.lineWidth=j%8===0?4.8:2.1;c.stroke();
     }
   }
   c.restore();
 } else if(k===1){
   artwork(1,pivot+155-23*drift,cy-35-26*drift,365,-.07+.045*drift,.1);
   artwork(0,pivot-36+18*drift,cy+125,690,.035-.06*drift,.32);
   if(u>.69)tag('9:16    /    1:1',pivot-184,cy-70,mint);
 } else if(k===2){
   artwork(2,pivot,cy+16,712,-.038+.014*Math.sin(u),.15);
   ['EN','FR','ES'].forEach((label,i)=>{
     const z=land((u-.45-i*.15)/.55);
     c.save();c.translate(pivot-150+150*i,cy-211+(1-z)*72);c.globalAlpha=z;tag(label,0,0,i===1?mint:blue);c.restore();
   });
   const progress=clamp((u-.77)/2.8);
   line(pivot-330,cy+265,pivot-330+655*progress,cy+265,mint,4);
   dot(pivot-330+655*progress,cy+265,8,mint);
 } else if(k===3){
   const w=mobile?780:824;
   artwork(3,pivot-14,cy,w,0,.03);
   const z=land((u-.52)/1.1);
   if(z>0){
     c.save();c.globalAlpha=z;
     const x=pivot-14-w*.071;
     box(x-5,cy-142,w*.081+12,288,5,'#286dff25');
     c.strokeStyle='#1751fa';c.lineWidth=4;c.strokeRect(x-5,cy-142,w*.081+12,288);
     line(x+30,cy-144,x+30,cy-219,mint,3);dot(x+30,cy-146,7,'#1742ef');
     tag('Amount spent',x+30,cy-233,mint);
     const focus=cy-101+225*clamp((u-1.1)/2.35);
     box(pivot-14-w/2,focus-8,w,16,4,'#3369ff29');
     dot(x-15,focus,5,'#003cb7');c.restore();
   }
 } else {
   // Sweep over the original chart pixels. No interpolated results or invented values.
   const w=mobile?790:845,x=pivot-w/2-12;
   c.save();c.beginPath();c.rect(x-10,cy-304,(w+20)*land(u/3.3),265);c.clip();
   artwork(4,pivot-12,cy-151,w,0,0);c.restore();
   const scan=x+w*land(u/3.3);
   if(u<3.18)line(scan,cy-246,scan,cy-55,mint,3);
   artwork(5,pivot-20,cy+128,620,0,.62);
 }
 c.restore();
 const tx=inset+(1-land(u/.68))*(k===0?0:60);
 const baseline=mobile?212:390;
 const titles=['Xcentric','Creative','Copy','Spend','Reporting'];
 const labels=['META ADS   /   02 ACCOUNTS','PLACEMENT VARIANTS','GOOGLE SHEETS','META ADS   /   1–23 JUL 2026','DASHBOARD   /   24 JUN–24 JUL 2026'];
 const sub=[['Paid social','in practice.'],['One idea.','Two formats.'],['Three languages.','One build sheet.'],['Campaigns,','row by row.'],['Cross-checking','the numbers.']][k];
 c.save();c.globalAlpha=k===0?1:land(u/.38);
 text(labels[k],tx,baseline-(mobile?112:147),mobile?25:22,blue);
 text(titles[k],tx,baseline,mobile?99:k===4?115:132,white,700);
 if(mobile)text(sub.join(' '),tx,baseline+65,40,blue,500);
 else {text(sub[0],tx,baseline+91,57,blue,500);text(sub[1],tx,baseline+159,57,blue,500);}
 c.restore();
 if(!mobile){dot(inset+5,60,6,mint);text('XCENTRIC  /  PAID SOCIAL',inset+24,69,23,white);}
 const y=H-74;
 text('0'+(k+1)+'    /    05',inset,y,25,mint);
 text(k===4?'Publisher report  ·  23 Jul 2026':'Muhammad Imran',W-inset,y,25,white,500,'right');
 line(inset,y+30,W-inset,y+30,'#6389bb70',3);
 line(inset,y+30,inset+(W-2*inset)*t/20,y+30,mint,4);
 if(k<4 && u>3.68){
   const n=(u-3.68)/.32;
   c.fillStyle='#457aff';c.fillRect(W*(1-2*n),0,W,H);
   c.fillStyle=mint;c.fillRect(W*(1-2*n),0,14,H);
 }
}
