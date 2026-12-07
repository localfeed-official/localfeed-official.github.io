/* 로컬피드 카드뉴스 디자인 9종. cards.js 다음에 불러온다.
 * lfCards.render(pages, o) 에 o.design 이 SKINS 의 이름이면 그 디자인으로 그린다. 없으면 예전 기본 디자인.
 * 매장 사진은 o.pics(여러 장) 또는 o.cover / o.last 를 돌려 쓴다. 사진이 없으면 그 자리를 무늬로 채운다. */
(function(){
  if(!window.lfCards) return;
  var W=1080,H=1350,M=72;
  // 움직이는 카드뉴스: AT 가 숫자(ms)면 그 순간의 장면을 그린다. null 이면 멈춘 카드 그대로
  var AT=null;
  function ease(p){ p=Math.max(0,Math.min(1,p)); var c=1.5; return 1+(c+1)*Math.pow(p-1,3)+c*Math.pow(p-1,2); }
  function ap(ctx,st,fn,kind,cx,cy){ if(AT==null) return fn(); var p=(AT-st)/450, e=ease(p); ctx.save(); ctx.globalAlpha*=Math.max(0,Math.min(1,p*1.8));
    if(kind==='pop'&&cx!=null){ var sc=.55+.45*e; ctx.translate(cx,cy); ctx.scale(sc,sc); ctx.translate(-cx,-cy); }
    else if(kind==='left') ctx.translate(-(1-e)*70,0); else if(kind!=='fade') ctx.translate(0,(1-e)*56);
    var r=fn(); ctx.restore(); return r; }
  function grow(st,dur){ return AT==null?1:Math.max(0,Math.min(1,ease((AT-st)/(dur||600)))); }
  var FF={g:"'Gothic A1','Noto Sans KR',sans-serif",s:"'Noto Serif KR','Gothic A1',serif",b:"'Black Han Sans','Gothic A1',sans-serif",j:"'Jua','Gothic A1',sans-serif",p:"'Nanum Pen Script','Gothic A1',cursive",d:"'Do Hyeon','Gothic A1',sans-serif"};
  function wrap(ctx,text,maxW){ var out=[]; String(text).split(/\n/).forEach(function(par){ var words=par.split(/\s+/).filter(Boolean), line='';
      words.forEach(function(w){ var t=line?line+' '+w:w; if(ctx.measureText(t).width<=maxW){ line=t; return; } if(line){ out.push(line); line=''; }
        if(ctx.measureText(w).width<=maxW){ line=w; return; } var cur=''; w.split('').forEach(function(ch){ if(ctx.measureText(cur+ch).width>maxW){ out.push(cur); cur=ch; } else cur+=ch; }); line=cur; });
      if(line) out.push(line); }); return out; }
  function balance(ctx,text,maxW){ var L=wrap(ctx,text,maxW), n=L.length; if(n<2) return L;
    if(n===2){ var m=text.match(/^(.+?[,?!]) (.+)$/); if(m&&ctx.measureText(m[1]).width<=maxW&&ctx.measureText(m[2]).width<=maxW) return [m[1],m[2]]; }
    var words=String(text).split(/\s+/), lo=maxW*0.45, hi=maxW, best=L; for(var k=0;k<14;k++){ var mid=(lo+hi)/2, T=wrap(ctx,text,mid), ok=words.every(function(w){ return ctx.measureText(w).width<=mid; }); if(T.length<=n&&ok){ best=T; hi=mid; } else lo=mid; } return best; }
  function fit(ctx,text,maxW,maxLines,sizes,wt,fam){ for(var i=0;i<sizes.length;i++){ ctx.font=wt+' '+sizes[i]+'px '+fam; if(wrap(ctx,text,maxW).length<=maxLines&&String(text).split(/\s+/).every(function(w){ return ctx.measureText(w).width<=maxW; })) return {size:sizes[i],lines:balance(ctx,text,maxW)}; }
    var s=sizes[sizes.length-1]; ctx.font=wt+' '+s+'px '+fam; return {size:s,lines:wrap(ctx,text,maxW).slice(0,maxLines)}; }
  // 글 쓰기: 아랫줄 y 를 돌려준다. al = 'left' | 'center' | 'right'
  function T(ctx,text,x,y,maxW,maxLines,sizes,wt,fam,color,lh,al){ if(!text) return y; var f=fit(ctx,text,maxW,maxLines,sizes,wt,fam), h=Math.round(f.size*(lh||1.3));
    var LN=f.lines.slice(0,maxLines); if(f.lines.length>maxLines) LN[maxLines-1]=LN[maxLines-1].replace(/.{0,1}$/,'…');
    ctx.fillStyle=color; ctx.textAlign=al||'left'; ctx.textBaseline='top'; LN.forEach(function(t,i){ ctx.fillText(t,x,y+i*h); }); ctx.textAlign='left'; return y+h*LN.length; }
  function one(ctx,text,x,y,size,wt,fam,color,al,ls){ ctx.font=wt+' '+size+'px '+fam; ctx.fillStyle=color; ctx.textAlign=al||'left'; ctx.textBaseline='top'; if(ls&&'letterSpacing' in ctx) ctx.letterSpacing=ls+'px'; ctx.fillText(text,x,y); if('letterSpacing' in ctx) ctx.letterSpacing='0px'; ctx.textAlign='left'; return ctx.measureText(text).width; }
  function rr(ctx,x,y,w,h,r){ r=Math.min(r,w/2,h/2); ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
  function arch(ctx,x,y,w,h){ var r=w/2; ctx.beginPath(); ctx.moveTo(x,y+h); ctx.lineTo(x,y+r); ctx.arc(x+r,y+r,r,Math.PI,0); ctx.lineTo(x+w,y+h); ctx.closePath(); }
  function circ(ctx,x,y,d){ ctx.beginPath(); ctx.arc(x+d/2,y+d/2,d/2,0,Math.PI*2); ctx.closePath(); }
  function box(ctx,x,y,w,h,r,fill){ rr(ctx,x,y,w,h,r); ctx.fillStyle=fill; ctx.fill(); }
  // 사진 넣기: path 로 자른 칸에 꽉 차게. 사진이 없으면 색 칸에 빗금
  function pic(ctx,img,x,y,w,h,path,ph,fy){ ctx.save(); path(); ctx.clip();
    if(img&&AT!=null){ var z=img.videoWidth?1.04-0.04*Math.min(1,AT/4200):1.1-0.1*Math.min(1,AT/4200); ctx.translate(x+w/2,y+h/2); ctx.scale(z,z); ctx.translate(-(x+w/2),-(y+h/2)); }
    if(img){ var w0=img.videoWidth||img.naturalWidth||img.width, h0=img.videoHeight||img.naturalHeight||img.height, s=Math.max(w/w0,h/h0), iw=w0*s, ihh=h0*s; ctx.filter='contrast(1.06) saturate(1.05) brightness(1.02)'; ctx.drawImage(img,x+(w-iw)/2,y+(h-ihh)*(fy==null?.5:fy),iw,ihh); ctx.filter='none'; }
    else { ctx.fillStyle=ph||'#ddd'; ctx.fillRect(x,y,w,h); ctx.strokeStyle='rgba(255,255,255,.22)'; ctx.lineWidth=14; for(var k=-h;k<w;k+=48){ ctx.beginPath(); ctx.moveTo(x+k,y+h); ctx.lineTo(x+k+h,y); ctx.stroke(); } }
    ctx.restore(); }
  function shadow(ctx,on,b,yy,c){ if(on){ ctx.shadowColor=c||'rgba(40,20,10,.22)'; ctx.shadowBlur=b||30; ctx.shadowOffsetY=yy||12; } else { ctx.shadowColor='transparent'; ctx.shadowBlur=0; ctx.shadowOffsetY=0; } }
  function chip(ctx,text,x,y,size,wt,fam,bg,fg,padX,padY,al){ ctx.font=wt+' '+size+'px '+fam; var w=ctx.measureText(text).width+padX*2, h=size+padY*2, xx=al==='right'?x-w:al==='center'?x-w/2:x; box(ctx,xx,y,w,h,h/2,bg); one(ctx,text,xx+padX,y+padY+1,size,wt,fam,fg); return w; }
  function paw(ctx,x,y,s,c){ ctx.fillStyle=c; ctx.beginPath(); ctx.ellipse(x,y+s*.25,s*.42,s*.34,0,0,7); ctx.fill(); [[-.42,-.2],[-.15,-.45],[.15,-.45],[.42,-.2]].forEach(function(p){ ctx.beginPath(); ctx.ellipse(x+p[0]*s,y+p[1]*s,s*.15,s*.19,0,0,7); ctx.fill(); }); }
  function star(ctx,x,y,r,c){ ctx.fillStyle=c; ctx.beginPath(); for(var i=0;i<8;i++){ var a=i*Math.PI/4-Math.PI/2, rr2=i%2?r*.38:r; ctx.lineTo(x+Math.cos(a)*rr2,y+Math.sin(a)*rr2); } ctx.closePath(); ctx.fill(); }
  function split(t){ var p=String(t||'').replace(/\|\s*화면\s*[:：][^|]*/,'').split(/\s*\|\s*/), it=p.length>2?p.slice(2).join(' ; ').split(/\s*;\s*/).map(function(x){return x.trim();}).filter(Boolean).slice(0,3):[]; return {big:unstar(p[0]||'').trim(),small:unstar(p[1]||'').trim(),items:it.map(unstar)}; }
  function handle(o){ return o.insta?'@'+String(o.insta).replace(/^@/,''):''; }

  // ---------- 9가지 디자인 ----------
  var S={};
  // 1 잡지 (오트밀·에스프레소·카라멜, 명조)
  S.magazine={name:'잡지',bg:'#EFE7DC',ink:'#3B2A20',acc:'#B08355',
    cover:function(ctx,c,o,P){ var t=this; ctx.fillStyle=t.bg; ctx.fillRect(0,0,W,H);
      ctx.fillStyle=t.ink; ctx.fillRect(M,54,W-M*2,3); T(ctx,o.name||'NOTE',W/2,74,W-M*2,1,[120,104,90,76],'900',FF.s,t.ink,1.1,'center'); ctx.fillRect(M,214,W-M*2,3);
      one(ctx,(o.kicker||'')+'  ·  WINTER NOTE',W/2,232,26,'700',FF.g,t.acc,'center',4);
      pic(ctx,P(0),M,290,W-M*2,600,function(){ rr(ctx,M,290,W-M*2,600,6); },'#C9B49B');
      var y=T(ctx,c.big,M,930,W-M*2,3,[92,82,72,64],'900',FF.s,t.ink,1.22); T(ctx,c.small,M,y+18,W-M*2,2,[38,34],'500',FF.g,'#6E5A4C',1.45);
      one(ctx,'옆으로 넘겨 보세요 →',M,H-96,30,'700',FF.g,t.acc); },
    mid:function(ctx,m,k,cnt,o,P){ var t=this, dk=k%2===1, bg=dk?t.ink:t.bg, fg=dk?'#F3EBDD':t.ink; ctx.fillStyle=bg; ctx.fillRect(0,0,W,H);
      one(ctx,(m.label||'NOTE').toUpperCase(),M,64,26,'800',FF.g,t.acc,'left',3); one(ctx,'0'+(k+1)+' / 0'+cnt,W-M,64,26,'700',FF.g,dk?'#BFA88E':'#9A8574','right');
      ctx.font='italic 900 250px '+FF.s; ctx.fillStyle=t.acc; ctx.textBaseline='top'; ctx.fillText('0'+(k+1),M-8,100);
      var y=T(ctx,m.big,M,400,W-M*2,3,[96,86,76,66],'800',FF.s,fg,1.25); y=T(ctx,m.small,M,y+20,W-M*2,3,[42,38,34],'500',FF.g,dk?'#D9CBB8':'#6E5A4C',1.5);
      var ph=Math.max(360,H-70-(y+50)); pic(ctx,P(k+1),M,H-70-ph,W-M*2,ph,function(){ rr(ctx,M,H-70-ph,W-M*2,ph,6); },'#C9B49B'); },
    last:function(ctx,l,o,P){ var t=this; ctx.fillStyle=t.ink; ctx.fillRect(0,0,W,H);
      pic(ctx,P(9),0,0,W,560,function(){ ctx.beginPath(); ctx.rect(0,0,W,560); },'#5A4636'); ctx.fillStyle='rgba(59,42,32,.35)'; ctx.fillRect(0,0,W,560);
      one(ctx,o.kicker||'',M,620,28,'700',FF.g,t.acc,'left',3); var y=T(ctx,o.name,M,664,W-M*2,1,[120,104,90],'900',FF.s,'#F3EBDD',1.15);
      y=T(ctx,l.big,M,y+30,W-M*2,2,[60,54,48],'800',FF.g,'#F3EBDD',1.3); T(ctx,l.small,M,y+16,W-M*2,2,[36,32],'500',FF.g,'#CDBCA8',1.45);
      box(ctx,M,H-200,W-M*2,104,52,t.acc); one(ctx,l.small?'예약은 '+(handle(o)||'프로필 링크')+'에서':'프로필 링크로 예약하세요',W/2,H-200+34,36,'800',FF.g,'#fff','center'); } };
  // 2 스티커 다이어리 (와인·로즈밀크·샴페인)
  S.diary={name:'스티커 다이어리',bg:'#F6E4E4',ink:'#7A2E45',acc:'#E9D3B4',
    tape:function(ctx,x,y,a){ ctx.save(); ctx.translate(x,y); ctx.rotate(a); ctx.fillStyle='rgba(233,211,180,.85)'; ctx.fillRect(-80,-22,160,44); ctx.restore(); },
    polaroid:function(ctx,img,x,y,w,h,a){ ctx.save(); ctx.translate(x+w/2,y+h/2); ctx.rotate(a); shadow(ctx,true,30,14,'rgba(90,30,50,.25)'); ctx.fillStyle='#fff'; ctx.fillRect(-w/2,-h/2,w,h); shadow(ctx,false);
      var px=-w/2+22, py=-h/2+22, pw=w-44, phh=h-110; pic(ctx,img,px,py,pw,phh,function(){ ctx.beginPath(); ctx.rect(px,py,pw,phh); },'#D9A9B5'); ctx.restore(); },
    cover:function(ctx,c,o,P){ var t=this; ctx.fillStyle=t.bg; ctx.fillRect(0,0,W,H);
      chip(ctx,(o.name||'')+' · '+(o.kicker||''),M,70,30,'800',FF.g,t.ink,'#fff',26,14);
      t.polaroid(ctx,P(0),190,190,700,720,-0.05); t.tape(ctx,540,200,0.06);
      star(ctx,150,330,46,t.ink); star(ctx,960,860,34,'#C77A8E'); star(ctx,930,240,22,t.ink);
      var y=T(ctx,c.big,M,960,W-M*2,2,[112,100,88,76],'900',FF.j,t.ink,1.2); T(ctx,c.small||'저장해 두고 보세요',M,y+16,W-M*2,2,[38,34],'700',FF.g,'#9B5A6C',1.4); },
    mid:function(ctx,m,k,cnt,o,P){ var t=this; ctx.fillStyle=k%2?'#FBEFEA':t.bg; ctx.fillRect(0,0,W,H);
      box(ctx,M,64,0,0,0,t.ink); chip(ctx,m.label||('TIP '+(k+1)),M,64,30,'800',FF.g,t.ink,'#fff',24,12); one(ctx,(k+1)+' / '+cnt,W-M,74,28,'700',FF.g,'#9B5A6C','right');
      t.polaroid(ctx,P(k+1),k%2?330:110,150,640,640,k%2?0.05:-0.05); t.tape(ctx,k%2?650:430,160,k%2?-0.1:0.1);
      star(ctx,k%2?160:920,300,36,t.ink);
      var bx=M, by=880, bw=W-M*2; var f=fit(ctx,m.big,bw-100,2,[92,82,72,62],'900',FF.j), lh=Math.round(f.size*1.22), sf=m.small?fit(ctx,m.small,bw-100,3,[38,34,31],'600',FF.g):{lines:[],size:0}, bh=60+lh*f.lines.length+(sf.lines.length?24+sf.lines.length*Math.round(sf.size*1.45):0)+50;
      shadow(ctx,true,24,10,'rgba(90,30,50,.18)'); box(ctx,bx,by,bw,bh,40,'#fff'); shadow(ctx,false);
      ctx.fillStyle='#fff'; ctx.beginPath(); ctx.moveTo(bx+120,by); ctx.lineTo(bx+170,by-46); ctx.lineTo(bx+210,by); ctx.fill();
      var y=T(ctx,m.big,bx+50,by+56,bw-100,2,[92,82,72,62],'900',FF.j,t.ink,1.22); T(ctx,m.small,bx+50,y+24,bw-100,3,[40,36,32],'600',FF.g,'#6B4954',1.45); },
    last:function(ctx,l,o,P){ var t=this; ctx.fillStyle=t.ink; ctx.fillRect(0,0,W,H);
      t.polaroid(ctx,P(9),600,90,400,420,0.07); star(ctx,150,170,50,t.acc); star(ctx,260,420,26,'#F6E4E4');
      var x=M, y=560; box(ctx,x,y,W-M*2,H-y-70,44,'#FFF8F4');
      ctx.strokeStyle=t.ink; ctx.setLineDash([14,12]); ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(x+40,y+300); ctx.lineTo(W-M-40,y+300); ctx.stroke(); ctx.setLineDash([]);
      [y+300].forEach(function(cy){ ctx.fillStyle=t.ink; ctx.beginPath(); ctx.arc(x,cy,26,0,7); ctx.arc(W-M,cy,26,0,7); ctx.fill(); });
      one(ctx,'TICKET',x+50,y+44,28,'800',FF.g,'#C77A8E','left',6); var yy=T(ctx,o.name,x+50,y+90,W-M*2-100,1,[96,84,72],'900',FF.j,t.ink,1.15); T(ctx,l.big,x+50,yy+18,W-M*2-100,2,[46,40,36],'800',FF.g,t.ink,1.3);
      T(ctx,l.small,x+50,y+340,W-M*2-100,2,[38,34],'600',FF.g,'#6B4954',1.45); box(ctx,x+50,H-210,W-M*2-100,96,48,t.ink); one(ctx,handle(o)||'프로필 링크로 예약',W/2,H-210+30,36,'800',FF.g,'#fff','center'); } };
  // 3 그라데이션 에디토리얼 (세이지·샌드·짙은 녹색)
  S.editorial={name:'에디토리얼',ink:'#2F4A3A',acc:'#DDE8A6',
    bg:function(ctx,a,b){ var g=ctx.createLinearGradient(0,0,W*.4,H); g.addColorStop(0,a||'#A9B8A0'); g.addColorStop(1,b||'#E8DFCF'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H); },
    vert:function(ctx,text,x,y){ ctx.save(); ctx.translate(x,y); ctx.rotate(Math.PI/2); ctx.font='900 120px '+FF.g; ctx.lineWidth=2.5; ctx.strokeStyle='rgba(47,74,58,.45)'; ctx.textBaseline='top'; ctx.strokeText(text,0,0); ctx.restore(); },
    cover:function(ctx,c,o,P){ var t=this; t.bg(ctx); t.vert(ctx,(o.kicker||'STUDIO').toUpperCase(),W-40,60);
      pic(ctx,P(0),M,120,760,760,function(){ circ(ctx,M,120,760); },'#8FA287');
      ctx.strokeStyle=t.ink; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(M+380,500,410,Math.PI*.9,Math.PI*1.6); ctx.stroke();
      chip(ctx,o.name||'',M,930,30,'800',FF.g,t.ink,'#fff',24,12); var y=T(ctx,c.big,M,1010,W-M*2,2,[104,92,82,72],'900',FF.g,t.ink,1.2); T(ctx,c.small,M,y+14,W-M*2,1,[34,30],'600',FF.g,'#4B6655',1.4); },
    mid:function(ctx,m,k,cnt,o,P){ var t=this; t.bg(ctx,k%2?'#E8DFCF':'#C3CFB5',k%2?'#BCCBB0':'#F1EBDF');
      chip(ctx,m.label||('STEP '+(k+1)),M,70,30,'800',FF.g,t.ink,t.acc,24,12); one(ctx,(k+1)+' / '+cnt,W-M,80,28,'700',FF.g,t.ink,'right');
      pic(ctx,P(k+1),M,170,W-M*2,680,function(){ rr(ctx,M,170,W-M*2,680,340); },'#8FA287');
      ctx.font='900 200px '+FF.g; ctx.fillStyle='rgba(47,74,58,.12)'; ctx.textBaseline='top'; ctx.fillText('0'+(k+1),W-M-260,830);
      var y=T(ctx,m.big,M,920,W-M*2,2,[96,86,76,66],'900',FF.g,t.ink,1.22); y=T(ctx,m.small,M,y+22,W-M*2,3,[42,38,34],'600',FF.g,'#3F5A49',1.5); },
    last:function(ctx,l,o,P){ var t=this; ctx.fillStyle=t.ink; ctx.fillRect(0,0,W,H); pic(ctx,P(9),W-460,90,380,380,function(){ circ(ctx,W-460,90,380); },'#4B6655');
      chip(ctx,o.kicker||'',M,110,28,'800',FF.g,t.acc,t.ink,22,10); var y=T(ctx,o.name,M,190,500,3,[96,84,72,62],'900',FF.g,'#fff',1.15);
      y=T(ctx,l.big,M,560,W-M*2,2,[64,56,50],'900',FF.g,'#fff',1.25); y=T(ctx,l.small,M,y+18,W-M*2,2,[38,34],'500',FF.g,'#C9D6C4',1.45);
      box(ctx,M,H-220,W-M*2,110,55,t.acc); one(ctx,handle(o)||'프로필 링크로 신청하세요',W/2,H-220+36,38,'800',FF.g,t.ink,'center'); } };
  // 4 유리 카드 (아이보리·누드 로즈·에스프레소, 명조 기울임)
  S.glass={name:'유리 카드',bg:'#F4EEE6',ink:'#4A3530',acc:'#D9A6A0',
    spark:function(ctx,x,y,r){ star(ctx,x,y,r,'rgba(255,255,255,.9)'); },
    card:function(ctx,x,y,w,h){ shadow(ctx,true,40,16,'rgba(74,53,48,.18)'); box(ctx,x,y,w,h,44,'rgba(255,255,255,.78)'); shadow(ctx,false); ctx.strokeStyle='rgba(255,255,255,.9)'; ctx.lineWidth=2; rr(ctx,x,y,w,h,44); ctx.stroke(); },
    cover:function(ctx,c,o,P){ var t=this; pic(ctx,P(0),0,0,W,H,function(){ ctx.beginPath(); ctx.rect(0,0,W,H); },t.acc); ctx.fillStyle='rgba(244,238,230,.18)'; ctx.fillRect(0,0,W,H);
      t.spark(ctx,880,170,40); t.spark(ctx,960,260,20); t.card(ctx,M,800,W-M*2,470);
      one(ctx,o.name||'',M+50,846,30,'700',FF.g,t.acc); var y=T(ctx,c.big,M+50,900,W-M*2-100,3,[96,86,76,66],'700',FF.s,t.ink,1.25); T(ctx,c.small,M+50,y+16,W-M*2-100,1,[34,30],'500',FF.g,'#7A635B',1.4); },
    mid:function(ctx,m,k,cnt,o,P){ var t=this; ctx.fillStyle=t.bg; ctx.fillRect(0,0,W,H); var g=ctx.createRadialGradient(W*.8,200,20,W*.8,200,700); g.addColorStop(0,'rgba(217,166,160,.55)'); g.addColorStop(1,'rgba(217,166,160,0)'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
      pic(ctx,P(k+1),M,M,W-M*2,760,function(){ rr(ctx,M,M,W-M*2,760,44); },t.acc); t.spark(ctx,W-140,150,30);
      chip(ctx,'STEP '+(k+1),M+40,M+40,28,'800',FF.g,'rgba(255,255,255,.85)',t.ink,22,10);
      t.card(ctx,M,720,W-M*2,H-720-M); one(ctx,m.label||'',M+50,770,32,'700',FF.g,t.acc);
      var y=T(ctx,m.big,M+50,826,W-M*2-100,2,[92,82,72,64],'700',FF.s,t.ink,1.25); y=T(ctx,m.small,M+50,y+22,W-M*2-100,3,[44,40,36],'500',FF.g,'#7A635B',1.5);
      ctx.font='italic 700 34px '+FF.s; ctx.fillStyle=t.acc; ctx.textAlign='right'; ctx.fillText((k+1)+' / '+cnt,W-M-50,H-M-70); ctx.textAlign='left'; },
    last:function(ctx,l,o,P){ var t=this; ctx.fillStyle=t.bg; ctx.fillRect(0,0,W,H); pic(ctx,P(9),0,0,W,620,function(){ ctx.beginPath(); ctx.rect(0,0,W,620); },t.acc);
      t.card(ctx,M,480,W-M*2,H-480-M); one(ctx,o.kicker||'',M+50,530,28,'700',FF.g,t.acc); var y=T(ctx,o.name,M+50,580,W-M*2-100,1,[100,88,76],'700',FF.s,t.ink,1.15);
      y=T(ctx,l.big,M+50,y+24,W-M*2-100,2,[52,46,40],'700',FF.g,t.ink,1.3); T(ctx,l.small,M+50,y+16,W-M*2-100,2,[36,32],'500',FF.g,'#7A635B',1.45);
      box(ctx,M+50,H-M-150,W-M*2-100,96,48,t.ink); one(ctx,handle(o)||'프로필 링크로 예약하세요',W/2,H-M-150+30,36,'700',FF.g,'#fff','center'); } };
  // 5 굵은 글씨 (검정·형광 노랑, 사선 무늬)
  S.bold={name:'굵은 글씨',bg:'#121212',ink:'#fff',acc:'#E4FF3A',
    stripes:function(ctx,x,y,w,h){ ctx.save(); ctx.beginPath(); ctx.rect(x,y,w,h); ctx.clip(); ctx.strokeStyle='rgba(255,255,255,.05)'; ctx.lineWidth=18; for(var k=-h;k<w;k+=46){ ctx.beginPath(); ctx.moveTo(x+k,y+h); ctx.lineTo(x+k+h,y); ctx.stroke(); } ctx.restore(); },
    cover:function(ctx,c,o,P){ var t=this; pic(ctx,P(0),0,0,W,H,function(){ ctx.beginPath(); ctx.rect(0,0,W,H); },'#333'); var g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,'rgba(0,0,0,.25)'); g.addColorStop(.45,'rgba(0,0,0,.1)'); g.addColorStop(1,'rgba(0,0,0,.92)'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
      box(ctx,M,M,0,0,0,t.acc); chip(ctx,(o.kicker||'TIP').toUpperCase(),M,M,30,'900',FF.g,t.acc,'#111',22,10); one(ctx,o.name||'',W-M,M+8,30,'800',FF.g,'#fff','right');
      ctx.save(); ctx.translate(W-170,560); ctx.rotate(-0.2); box(ctx,-110,-110,220,220,110,t.acc); one(ctx,'TIP',0,-60,40,'900',FF.b,'#111','center'); one(ctx,'3',0,-20,100,'900',FF.b,'#111','center'); ctx.restore();
      var y=T(ctx,c.big,M,880,W-M*2,3,[112,98,86,76],'400',FF.b,'#fff',1.12); box(ctx,M,y+20,140,12,6,t.acc); T(ctx,c.small,M,y+54,W-M*2,1,[34,30],'600',FF.g,'#ddd',1.4); },
    mid:function(ctx,m,k,cnt,o,P){ var t=this, L=k%2===0; ctx.fillStyle=t.bg; ctx.fillRect(0,0,W,H); var px=L?0:W/2-20;
      pic(ctx,P(k+1),px,0,W/2+20,H,function(){ ctx.beginPath(); ctx.rect(px,0,W/2+20,H); },'#2a2a2a'); var tx=L?W/2+20:0; t.stripes(ctx,tx,0,W/2-20,H);
      var x=tx+50, w=W/2-120; one(ctx,(m.label||'TIP').toUpperCase(),x,290,28,'900',FF.g,t.acc,'left',4); one(ctx,String(k+1),x,330,200,'400',FF.b,t.acc);
      var y=T(ctx,m.big,x,560,w,4,[84,74,64,56],'400',FF.b,'#fff',1.2); y=T(ctx,m.small,x,y+28,w,4,[40,36,32],'500',FF.g,'#BDBDBD',1.5);
      if(m.small){ } one(ctx,(k+1)+'/'+cnt,x,H-110,28,'800',FF.g,'#666'); },
    last:function(ctx,l,o,P){ var t=this; ctx.fillStyle=t.bg; ctx.fillRect(0,0,W,H); t.stripes(ctx,0,0,W,H); pic(ctx,P(9),0,0,W,430,function(){ ctx.beginPath(); ctx.rect(0,0,W,430); },'#2a2a2a');
      one(ctx,o.kicker||'',M,480,28,'800',FF.g,t.acc,'left',3); var y=T(ctx,o.name,M,526,W-M*2,1,[110,96,84],'400',FF.b,'#fff',1.1);
      y=T(ctx,l.big,M,y+20,W-M*2,2,[52,46,40],'800',FF.g,'#fff',1.3); y=T(ctx,l.small,M,y+14,W-M*2,2,[36,32],'500',FF.g,'#BDBDBD',1.45);
      box(ctx,M,H-330,W-M*2,100,8,t.acc); one(ctx,l.big?'이번 달 혜택은 DM으로':'체험 문의는 DM으로',M+36,H-330+30,38,'900',FF.g,'#111');
      box(ctx,M,H-200,W-M*2,100,8,'#fff'); one(ctx,handle(o)||'프로필 링크로 예약',M+36,H-200+30,38,'900',FF.g,'#111'); one(ctx,'→',W-M-40,H-200+26,44,'900',FF.g,'#111','right'); } };
  // 6 동글동글 (크림·살구·초코, 둥근 글씨)
  S.round={name:'동글동글',bg:'#FFF4E3',ink:'#5A3A28',acc:'#F2A46B',mint:'#DDEBDD',
    cover:function(ctx,c,o,P){ var t=this; ctx.fillStyle=t.bg; ctx.fillRect(0,0,W,H); ctx.fillStyle='#FBDCC0'; ctx.beginPath(); ctx.arc(160,520,520,0,7); ctx.fill();
      chip(ctx,(o.kicker||'')+' · '+(o.name||''),M,64,30,'700',FF.j,t.ink,'#fff',24,12); paw(ctx,W-140,130,90,t.acc);
      shadow(ctx,true,30,12,'rgba(90,58,40,.2)'); ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(W/2,560,380,0,7); ctx.fill(); shadow(ctx,false); pic(ctx,P(0),W/2-360,200,720,720,function(){ circ(ctx,W/2-360,200,720); },'#F6C9A2');
      paw(ctx,130,880,70,t.ink); paw(ctx,950,950,50,t.acc);
      var y=T(ctx,c.big,M,990,W-M*2,2,[108,96,86,76],'400',FF.j,t.ink,1.18); T(ctx,c.small,M,y+12,W-M*2,1,[36,32],'600',FF.g,'#8A6A55',1.4); },
    mid:function(ctx,m,k,cnt,o,P){ var t=this; ctx.fillStyle=k%2?t.mint:'#FDE7D6'; ctx.fillRect(0,0,W,H);
      var L=k%2===0, d=680, x=L?W-d+80:-80; shadow(ctx,true,30,12,'rgba(90,58,40,.18)'); ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(x+d/2,60+d/2,d/2+16,0,7); ctx.fill(); shadow(ctx,false); pic(ctx,P(k+1),x,60,d,d,function(){ circ(ctx,x,60,d); },'#F6C9A2');
      var bx=L?M:W-M-210; box(ctx,bx,80,210,210,105,t.acc); one(ctx,m.label||'팁',bx+105,118,32,'400',FF.j,'#fff','center'); one(ctx,String(k+1),bx+105,150,110,'400',FF.j,'#fff','center');
      paw(ctx,L?170:910,560,60,'rgba(90,58,40,.18)');
      shadow(ctx,true,30,12,'rgba(90,58,40,.14)'); box(ctx,M,800,W-M*2,H-800-70,56,'#fff'); shadow(ctx,false);
      var y=T(ctx,m.big,M+56,860,W-M*2-112,2,[100,90,80,70],'400',FF.j,t.ink,1.18); if(m.small){ var sf=fit(ctx,m.small,W-M*2-152,2,[42,38,34],'600',FF.g); box(ctx,M+56,y+30,W-M*2-112,Math.round(sf.size*1.45)*sf.lines.length+52,26,'#FDEBDC'); T(ctx,m.small,M+80,y+56,W-M*2-160,2,[42,38,34],'600',FF.g,t.ink,1.45); } },
    last:function(ctx,l,o,P){ var t=this; ctx.fillStyle=t.acc; ctx.fillRect(0,0,W,H); paw(ctx,150,140,90,'rgba(255,255,255,.35)'); paw(ctx,290,90,50,'rgba(255,255,255,.35)');
      shadow(ctx,true,30,12,'rgba(90,58,40,.2)'); box(ctx,M,260,W-M*2,H-260-M,56,'#fff'); shadow(ctx,false);
      ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(W-260,250,170,0,7); ctx.fill(); pic(ctx,P(9),W-414,96,308,308,function(){ circ(ctx,W-414,96,308); },'#F6C9A2');
      chip(ctx,o.kicker||'',M+56,330,28,'700',FF.g,t.ink,'#fff',20,10); var y=T(ctx,o.name,M+56,400,560,2,[110,96,84],'400',FF.j,t.ink,1.1);
      y=T(ctx,l.big,M+56,y+30,W-M*2-112,2,[54,48,42],'400',FF.j,t.ink,1.3); y=T(ctx,l.small,M+56,y+16,W-M*2-112,2,[36,32],'600',FF.g,'#8A6A55',1.45);
      box(ctx,M+56,H-M-170,W-M*2-112,100,50,t.ink); one(ctx,handle(o)||'DM으로 예약하기',W/2,H-M-170+32,38,'400',FF.j,'#fff','center'); } };
  // 7 채팅 Q&A (흰 모눈·네이비·파랑)
  S.chat={name:'채팅 Q&A',bg:'#F4F8FC',ink:'#17304F',acc:'#2F7CD3',
    grid:function(ctx,c){ ctx.fillStyle=c||this.bg; ctx.fillRect(0,0,W,H); ctx.strokeStyle='rgba(23,48,79,.06)'; ctx.lineWidth=2; for(var x=0;x<W;x+=54){ ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke(); } for(var y=0;y<H;y+=54){ ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); } },
    cover:function(ctx,c,o,P){ var t=this; t.grid(ctx); box(ctx,M,70,44,44,10,t.acc); one(ctx,'+',M+22,68,40,'800',FF.g,'#fff','center'); one(ctx,(o.name||'')+' · '+(o.kicker||''),M+60,76,28,'700',FF.g,t.ink);
      var y=T(ctx,c.big,M,170,W-M*2,3,[104,92,80,70],'900',FF.g,t.ink,1.18);
      var top=Math.max(y+50,520); pic(ctx,P(0),M,top,W-M*2,H-top-M,function(){ rr(ctx,M,top,W-M*2,H-top-M,40); },'#AFC6E2');
      ctx.fillStyle=t.acc; ctx.beginPath(); ctx.arc(W-M-110,top+10,110,0,7); ctx.fill(); ctx.strokeStyle='#fff'; ctx.lineWidth=8; ctx.stroke(); one(ctx,'자주 받는 질문',W-M-110,top-40,24,'700',FF.g,'#fff','center'); one(ctx,'Q&A',W-M-110,top-6,64,'900',FF.g,'#fff','center');
      box(ctx,M+30,H-M-110,250,70,35,'#fff'); one(ctx,'넘겨서 보기 →',M+155,H-M-90,28,'800',FF.g,t.ink,'center'); },
    mid:function(ctx,m,k,cnt,o,P){ var t=this; t.grid(ctx); one(ctx,'자주 받는 질문 '+(k+1)+' / '+cnt,M,70,26,'800',FF.g,t.acc,'left',3);
      var q='Q. '+(m.label&&!/^(하나|둘|셋|넷|다섯|이유|왜|팁|답|방법)$/.test(m.label)?m.label+', 어떻게 해요?':['왜 그럴까요?','어떻게 하면 돼요?','또 뭐가 있어요?','그래도 안 되면요?','더 알아 둘 건요?'][k%5]); ctx.font='800 40px '+FF.g; var f=fit(ctx,q,W-M*2-120,2,[40,36],'800',FF.g), qh=Math.round(f.size*1.35)*f.lines.length+56, qw=Math.min(W-M*2,Math.max.apply(null,f.lines.map(function(s){ ctx.font='800 '+f.size+'px '+FF.g; return ctx.measureText(s).width; }))+80);
      box(ctx,W-M-qw,120,qw,qh,30,t.ink); T(ctx,q,W-M-qw+40,148,qw-80,2,[f.size],'800',FF.g,'#fff',1.35);
      var py=120+qh+40; pic(ctx,P(k+1),M,py,W-M*2,600,function(){ rr(ctx,M,py,W-M*2,600,36); },'#AFC6E2');
      var ay=py+560; shadow(ctx,true,30,10,'rgba(23,48,79,.12)'); box(ctx,M+60,ay,W-M*2-60,H-ay-110,36,'#fff'); shadow(ctx,false);
      ctx.fillStyle=t.acc; ctx.beginPath(); ctx.arc(M+30,ay+30,32,0,7); ctx.fill(); one(ctx,'A',M+30,ay+10,36,'900',FF.g,'#fff','center');
      var y=T(ctx,m.big,M+110,ay+50,W-M*2-170,2,[84,74,64,56],'900',FF.g,t.ink,1.22); if(m.small){ box(ctx,M+110,y+24,W-M*2-170,104,22,'#E3EEFA'); ctx.fillStyle=t.acc; ctx.beginPath(); ctx.arc(M+156,y+76,22,0,7); ctx.fill(); one(ctx,'✓',M+156,y+56,30,'900',FF.g,'#fff','center'); T(ctx,m.small,M+196,y+52,W-M*2-290,1,[40,36,32,28],'700',FF.g,t.ink,1.4); }
      one(ctx,o.name||'',M,H-80,24,'600',FF.g,'#8A9BB0'); },
    last:function(ctx,l,o,P){ var t=this; t.grid(ctx); pic(ctx,P(9),M,M,W-M*2,380,function(){ rr(ctx,M,M,W-M*2,380,36); },'#AFC6E2');
      one(ctx,o.kicker||'',M,500,28,'800',FF.g,t.acc,'left',3); var y=T(ctx,o.name,M,544,W-M*2,1,[108,94,82],'900',FF.g,t.ink,1.15);
      y=T(ctx,l.big,M,y+20,W-M*2,2,[46,40,36],'700',FF.g,t.ink,1.3); shadow(ctx,true,30,10,'rgba(23,48,79,.1)'); box(ctx,M,y+30,W-M*2,200,30,'#fff'); shadow(ctx,false);
      T(ctx,l.small||'궁금한 점은 편하게 물어보세요',M+40,y+70,W-M*2-80,3,[36,32],'600',FF.g,t.ink,1.5);
      box(ctx,M,H-200,W-M*2,100,50,t.acc); one(ctx,(handle(o)||'채팅으로 예약 문의')+'  →',W/2,H-200+32,36,'800',FF.g,'#fff','center'); } };
  // 8 노트 (머스터드·네이비·빨강, 건반 띠)
  S.note={name:'노트',bg:'#FBF3E2',ink:'#22304A',acc:'#F1B93A',red:'#E05A3F',
    keys:function(ctx,y,h){ ctx.fillStyle='#fff'; ctx.fillRect(0,y,W,h); ctx.fillStyle=this.ink; ctx.fillRect(0,y,W,6); ctx.fillRect(0,y+h-6,W,6); var kw=W/14; for(var i=1;i<14;i++) ctx.fillRect(i*kw-2,y,4,h);
      [0,1,3,4,5,7,8,10,11,12].forEach(function(i){ ctx.fillRect((i+1)*kw-kw*.3,y,kw*.6,h*.6); }); },
    holes:function(ctx,x,y,w){ for(var i=0;i<9;i++){ var cx=x+30+i*(w-60)/8; ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(cx,y,17,0,7); ctx.fill(); ctx.lineWidth=5; ctx.strokeStyle=this.ink; ctx.stroke(); } },
    cover:function(ctx,c,o,P){ var t=this; ctx.fillStyle=t.acc; ctx.fillRect(0,0,W,H); ctx.strokeStyle='rgba(34,48,74,.25)'; ctx.lineWidth=3; for(var i=0;i<5;i++){ ctx.beginPath(); ctx.moveTo(0,190+i*22); ctx.lineTo(W,190+i*22); ctx.stroke(); }
      one(ctx,(o.kicker||'LESSON')+' · '+(o.name||''),M,64,28,'800',FF.g,t.ink,'left',2);
      ctx.save(); ctx.translate(W/2,480); ctx.rotate(-0.03); shadow(ctx,true,30,14,'rgba(0,0,0,.2)'); box(ctx,-420,-280,840,560,28,'#fff'); shadow(ctx,false); pic(ctx,P(0),-396,-256,792,512,function(){ rr(ctx,-396,-256,792,512,18); },'#D9A93A'); ctx.restore();
      var y=T(ctx,c.big,M,820,W-M*2,2,[104,94,84,74],'400',FF.d,t.ink,1.16); T(ctx,c.small||'집에서 하는 세 가지 →',M,y+14,W-M*2,1,[34,30],'700',FF.g,t.ink,1.4); t.keys(ctx,H-170,170); },
    mid:function(ctx,m,k,cnt,o,P){ var t=this, top=[t.acc,t.red,t.ink][k%3]; ctx.fillStyle=t.bg; ctx.fillRect(0,0,W,H); ctx.fillStyle=top; ctx.fillRect(0,0,W,150);
      one(ctx,'오늘의 '+(m.label||'연습')+' '+(k+1),M,48,40,'400',FF.d,top===t.acc?t.ink:'#fff'); one(ctx,o.name||'',W-M,58,26,'700',FF.g,top===t.acc?t.ink:'#fff','right');
      shadow(ctx,true,30,12,'rgba(0,0,0,.12)'); box(ctx,40,120,W-80,H-120-200,30,'#fff'); shadow(ctx,false); t.holes(ctx,40,124,W-80);
      ctx.strokeStyle='rgba(34,48,74,.08)'; ctx.lineWidth=2; for(var yy=740;yy<H-220;yy+=56){ ctx.beginPath(); ctx.moveTo(60,yy); ctx.lineTo(W-60,yy); ctx.stroke(); }
      ctx.save(); ctx.translate(W/2,470); ctx.rotate(k%2?0.02:-0.02); pic(ctx,P(k+1),-460,-290,920,580,function(){ rr(ctx,-460,-290,920,580,20); },'#D9A93A'); ctx.restore();
      var y=T(ctx,m.big,M+20,800,W-M*2-40,2,[100,90,80,70],'400',FF.d,t.ink,1.18); if(m.small){ ctx.strokeStyle=t.red; ctx.lineWidth=6; rr(ctx,M+20,y+30,52,52,10); ctx.stroke(); ctx.beginPath(); ctx.moveTo(M+32,y+56); ctx.lineTo(M+46,y+70); ctx.lineTo(M+66,y+40); ctx.stroke(); T(ctx,m.small,M+96,y+32,W-M*2-140,2,[42,38,34],'800',FF.g,t.ink,1.4); }
      t.keys(ctx,H-130,130); },
    last:function(ctx,l,o,P){ var t=this; ctx.fillStyle=t.bg; ctx.fillRect(0,0,W,H); t.keys(ctx,0,110);
      ctx.save(); ctx.translate(W-260,330); ctx.rotate(0.04); shadow(ctx,true,20,10,'rgba(0,0,0,.18)'); box(ctx,-190,-170,380,340,24,'#fff'); shadow(ctx,false); pic(ctx,P(9),-170,-150,340,300,function(){ rr(ctx,-170,-150,340,300,14); },'#D9A93A'); ctx.restore();
      one(ctx,o.kicker||'',M,180,28,'800',FF.g,t.red,'left',2); T(ctx,o.name,M,226,560,2,[120,104,90],'400',FF.d,t.ink,1.1);
      shadow(ctx,true,20,8,'rgba(0,0,0,.08)'); box(ctx,M,560,W-M*2,300,30,'#fff'); shadow(ctx,false);
      var y=T(ctx,l.big,M+40,600,W-M*2-80,2,[52,46,40],'800',FF.g,t.ink,1.3); T(ctx,l.small,M+40,y+16,W-M*2-80,2,[36,32],'600',FF.g,'#5A6478',1.45);
      box(ctx,M,920,W-M*2,100,50,t.acc); one(ctx,'첫 상담은 편하게 물어보세요',W/2,952,36,'800',FF.g,t.ink,'center');
      box(ctx,M,1050,W-M*2,100,50,t.ink); one(ctx,(handle(o)||'프로필 링크로 상담')+'  →',W/2,1082,36,'800',FF.g,'#fff','center'); } };
  // 9 빵집 영수증 (크림·크래프트·브라운, 아치 창·도장·손글씨)
  S.receipt={name:'영수증',bg:'#FBF1E3',ink:'#3A2615',acc:'#A0622A',kraft:'#E7D8BD',band:'#6B4425',
    stamp:function(ctx,x,y,r,txt){ ctx.save(); ctx.translate(x,y); ctx.rotate(-0.25); ctx.fillStyle='#F0C36A'; ctx.beginPath(); ctx.arc(0,0,r,0,7); ctx.fill(); ctx.strokeStyle=this.band; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(0,0,r*.62,0,7); ctx.stroke(); one(ctx,txt,0,-r*.22,r*.36,'400',FF.p,this.band,'center'); ctx.restore(); },
    cover:function(ctx,c,o,P){ var t=this; ctx.fillStyle=t.bg; ctx.fillRect(0,0,W,H); ctx.strokeStyle=t.acc; ctx.lineWidth=3; ctx.strokeRect(36,36,W-72,H-72);
      one(ctx,(o.name||'').toUpperCase(),W/2,70,28,'800',FF.g,t.acc,'center',8); pic(ctx,P(0),170,140,740,760,function(){ arch(ctx,170,140,740,760); },t.kraft); ctx.strokeStyle=t.acc; ctx.lineWidth=3; arch(ctx,156,126,768,788); ctx.stroke();
      t.stamp(ctx,880,820,110,'저장!'); var y=T(ctx,c.big,W/2,960,W-200,2,[84,76,68,60],'900',FF.s,t.ink,1.25,'center'); T(ctx,c.small||'맛있게 보관하는 세 가지 →',W/2,y+20,W-200,1,[46,40],'400',FF.p,t.acc,1.3,'center'); },
    mid:function(ctx,m,k,cnt,o,P){ var t=this; ctx.fillStyle=t.bg; ctx.fillRect(0,0,W,H); ctx.fillStyle=t.band; ctx.fillRect(0,0,110,H);
      ctx.save(); ctx.translate(40,60); ctx.rotate(Math.PI/2); one(ctx,((o.kicker||'')+' · NOTE').toUpperCase(),0,0,30,'800',FF.s,'#F0C36A','left',8); ctx.restore();
      pic(ctx,P(k+1),110,0,W-110,690,function(){ ctx.beginPath(); ctx.rect(110,0,W-110,690); },t.kraft);
      chip(ctx,'No. '+(k+1)+' / '+cnt,170,650,30,'700',FF.s,t.bg,t.acc,24,12); ctx.strokeStyle=t.acc; ctx.lineWidth=2; rr(ctx,170,650,ctx.measureText('No. '+(k+1)+' / '+cnt).width+48,54,27); ctx.stroke();
      var y=T(ctx,m.big,170,770,W-260,2,[96,86,76,66],'900',FF.s,t.ink,1.25); y=T(ctx,m.small,170,y+18,W-260,2,[40,36,32],'500',FF.g,'#6E5640',1.45);
      ctx.strokeStyle=t.acc; ctx.setLineDash([8,8]); ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(170,y+30); ctx.lineTo(W-90,y+30); ctx.stroke(); ctx.setLineDash([]);
      if(m.label) one(ctx,'→  '+m.label,170,y+56,64,'400',FF.p,t.acc);
      ctx.fillStyle='#F0C36A'; ctx.beginPath(); ctx.arc(55,H-110,38,0,7); ctx.fill(); one(ctx,String(k+1),55,H-134,40,'700',FF.s,t.band,'center'); },
    last:function(ctx,l,o,P){ var t=this; ctx.fillStyle=t.band; ctx.fillRect(0,0,W,H); pic(ctx,P(9),0,0,W,360,function(){ ctx.beginPath(); ctx.rect(0,0,W,360); },t.kraft);
      var x=130, w=W-260, y0=150, h=H-y0-110; shadow(ctx,true,40,16,'rgba(0,0,0,.35)'); ctx.fillStyle=t.bg; ctx.beginPath(); ctx.moveTo(x,y0); ctx.lineTo(x+w,y0); ctx.lineTo(x+w,y0+h); for(var i=0;i<=24;i++){ ctx.lineTo(x+w-i*w/24,y0+h+(i%2?-14:0)); } ctx.closePath(); ctx.fill(); shadow(ctx,false);
      one(ctx,(o.kicker||'').toUpperCase(),W/2,y0+44,26,'800',FF.g,t.acc,'center',6); var y=T(ctx,o.name,W/2,y0+90,w-80,1,[100,88,76],'900',FF.s,t.ink,1.15,'center');
      ctx.strokeStyle=t.acc; ctx.setLineDash([6,8]); ctx.lineWidth=2; [y+30].forEach(function(yy){ ctx.beginPath(); ctx.moveTo(x+40,yy); ctx.lineTo(x+w-40,yy); ctx.stroke(); }); ctx.setLineDash([]);
      y=T(ctx,l.big,W/2,y+60,w-80,3,[60,54,48],'800',FF.g,t.ink,1.35,'center'); y=T(ctx,l.small,W/2,y+30,w-80,2,[66,58,52],'400',FF.p,t.acc,1.3,'center');
      box(ctx,x+40,H-330,w-80,96,6,t.ink); one(ctx,(handle(o)||'단골 맺고 소식 받기')+'  →',W/2,H-330+30,34,'800',FF.g,'#fff','center');
      for(var b=0;b<46;b++){ ctx.fillStyle=t.ink; ctx.fillRect(W/2-180+b*8,H-200,(b*7%3)+2,64); } one(ctx,handle(o)||'',W/2,H-128,22,'700',FF.g,t.ink,'center',4); } };

  // ---------- 10~12: 정보형 · 포스터 · 파스텔 팝 ----------
  function hexmix(h,t,a){ var c=String(h||'#2B64F5').replace('#',''); if(c.length===3) c=c.split('').map(function(x){return x+x;}).join(''); var n=parseInt(c,16), r=n>>16&255, g=n>>8&255, b=n&255, T=t==='w'?255:0; return 'rgb('+Math.round(r+(T-r)*a)+','+Math.round(g+(T-g)*a)+','+Math.round(b+(T-b)*a)+')'; }
  function tone(ctx,text,x,y,maxW,maxLines,sizes,wt,fam,c1,c2,lh,al){ if(!text) return y; var f=fit(ctx,text,maxW,maxLines,sizes,wt,fam), L=balance(ctx,text,maxW), h=Math.round(f.size*(lh||1.22));
    L.forEach(function(ln,i){ one(ctx,ln,x,y+i*h,f.size,wt,fam,(L.length>1&&i===L.length-1)?c2:c1,al); }); return y+L.length*h; }
  function outl(ctx,text,x,y,maxW,maxLines,sizes,fam,fill,stroke,al){ if(!text) return y; var f=fit(ctx,text,maxW,maxLines,sizes,'400',fam), L=balance(ctx,text,maxW), h=Math.round(f.size*1.12), lw=Math.max(8,f.size*.13);
    ctx.save(); ctx.font='400 '+f.size+'px '+fam; ctx.textAlign=al||'left'; ctx.textBaseline='top'; ctx.lineJoin='round';
    L.forEach(function(ln,i){ var yy=y+i*h; ctx.fillStyle=stroke; ctx.strokeStyle=stroke; ctx.lineWidth=lw; ctx.strokeText(ln,x+9,yy+10); ctx.fillText(ln,x+9,yy+10); ctx.lineWidth=lw; ctx.strokeText(ln,x,yy); ctx.fillStyle=fill; ctx.fillText(ln,x,yy); }); ctx.restore(); return y+L.length*h; }
  function spaced(ctx,text,cx,y,maxW,size,fam,color){ var ch=String(text).split(''); ctx.font='900 '+size+'px '+fam; var gap=size*.28, w=ch.reduce(function(a,c){ return a+ctx.measureText(c).width; },0)+gap*(ch.length-1); if(w>maxW){ size=Math.floor(size*maxW/w); return spaced(ctx,text,cx,y,maxW,size,fam,color); }
    var x=cx-w/2; ch.forEach(function(c){ one(ctx,c,x,y,size,'900',fam,color); x+=ctx.measureText(c).width+gap; }); return size; }
  function keyword(t){ var k=String(t||'').split(/[,，·:]/)[0].replace(/\s+/g,'').trim(); return k.length>=2&&k.length<=5?k:''; }
  function logoDot(ctx,x,y,col){ box(ctx,x,y,34,34,10,col); one(ctx,'L',x+17,y+4,24,'900',FF.g,'#fff','center'); }

  // 10 정보형 (사진 표지 + 흰 바탕 정보 정리, 두 색 제목)
  S.info={name:'정보형',
    c:function(o){ var a=o.color||'#2B64F5'; return {acc:a,deep:hexmix(a,'k',.62),soft:hexmix(a,'w',.88),lite:hexmix(a,'w',.55)}; },
    head:function(ctx,o,k,cnt,c){ logoDot(ctx,M,M,c.acc); one(ctx,o.name||'',M+48,M+4,28,'800',FF.g,'#191F28'); one(ctx,(k<10?'0':'')+k+' / '+(cnt<10?'0':'')+cnt,W-M,M+4,28,'800',FF.g,c.acc,'right'); },
    cover:function(ctx,c0,o,P){ var c=this.c(o); pic(ctx,P(0),0,0,W,H,function(){ ctx.beginPath(); ctx.rect(0,0,W,H); },c.deep);
      var g=ctx.createLinearGradient(0,H*.3,0,H); g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(.55,c.deep.replace('rgb','rgba').replace(')',',.88)')); g.addColorStop(1,c.deep); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
      ctx.font='800 30px '+FF.g; var nw=ctx.measureText(o.name||'').width; ap(ctx,150,function(){ box(ctx,M,M,nw+96,64,32,'#fff'); logoDot(ctx,M+16,M+15,c.acc); one(ctx,o.name||'',M+62,M+16,30,'800',FF.g,'#191F28'); });
      if(o.kicker) ap(ctx,250,function(){ chip(ctx,o.kicker,W-M,M+10,26,'700',FF.g,'rgba(255,255,255,.22)','#fff',22,10,'right'); });
      if(c0.small) ap(ctx,500,function(){ chip(ctx,c0.small,M,H-560,32,'700',FF.g,c.soft,c.deep,24,12); },'left');
      var ty=ap(ctx,750,function(){ return tone(ctx,c0.big,M,H-470,W-M*2,2,[96,86,76,68],'900',FF.g,'#fff',c.lite,1.22); });
      if(AT!=null){ ctx.fillStyle=c.lite; ctx.fillRect(M,ty+18,220*grow(1100,700),10); }
      ap(ctx,1400,function(){ one(ctx,handle(o)||'저장해 두고 보세요',M,H-M-40,28,'600',FF.g,'rgba(255,255,255,.8)'); one(ctx,'넘겨보기 →',W-M,H-M-40,28,'700',FF.g,'#fff','right'); },'fade'); },
    mid:function(ctx,m,k,cnt,o,P){ var c=this.c(o); ctx.fillStyle='#fff'; ctx.fillRect(0,0,W,H); var self=this; ap(ctx,0,function(){ self.head(ctx,o,k+2,cnt+2,c); },'fade');
      if(AT!=null){ ctx.fillStyle=c.soft; ctx.fillRect(0,0,W,8); ctx.fillStyle=c.acc; ctx.fillRect(0,0,W*((k+1)/(cnt+2))+W/(cnt+2)*grow(200,900),8); }
      var y=170; ctx.font='800 28px '+FF.g; ap(ctx,150,function(){ chip(ctx,'STEP '+(k+1)+(m.label?'  ·  '+m.label:''),M,y,28,'800',FF.g,c.soft,c.acc,22,11); },'left');
      y=ap(ctx,350,function(){ return tone(ctx,m.big,M,y+86,W-M*2,2,[84,76,68,60],'900',FF.g,'#191F28',c.acc,1.24); })+40;
      if(m.items&&m.items.length){ if(m.small){ y=ap(ctx,650,function(){ return T(ctx,m.small,M,y-14,W-M*2,2,[38,35,32],'600',FF.g,'#4E5968',1.45); })+34; }
        var n2=m.items.length, room=H-M-110-y, gap=20, rh=Math.min(n2>2?215:250,Math.floor((room-(n2-1)*gap)/n2)), tot=n2*rh+(n2-1)*gap, cw=W-M*2-400-24, px=M+cw+24;
        m.items.forEach(function(it,j){ var yy=y+j*(rh+gap); ap(ctx,900+j*320,function(){ box(ctx,M,yy,cw,rh,24,j===0?c.soft:'#F4F6F9'); box(ctx,M+26,yy+rh/2-32,64,64,32,j===0?c.acc:c.lite); one(ctx,String(j+1),M+58,yy+rh/2-21,34,'900',FF.g,'#fff','center');
          var fi=fit(ctx,it,cw-136,2,[40,36,33,30],'700',FF.g), nl=Math.min(2,fi.lines.length); T(ctx,it,M+110,yy+rh/2-Math.round(nl*fi.size*1.3/2),cw-136,2,[40,36,33,30],'700',FF.g,'#191F28',1.3); },'pop',M+cw/2,yy+rh/2); });
        ap(ctx,600,function(){ pic(ctx,P(k+1),px,y,400,tot,function(){ rr(ctx,px,y,400,tot,28); },c.soft); },'fade');
        ap(ctx,1900,function(){ ctx.fillStyle='#E5E8EB'; ctx.fillRect(M,H-M-70,W-M*2,2); one(ctx,'넘겨보기 →',W-M,H-M-44,26,'700',FF.g,'#8B95A1','right'); },'fade'); return; }
      var ph=Math.min(560,H-y-300), y0=y; ap(ctx,600,function(){ box(ctx,M,y0,W-M*2,ph,32,'#F2F4F6'); pic(ctx,P(k+1),M,y0,W-M*2,ph,function(){ rr(ctx,M,y0,W-M*2,ph,32); },c.soft); },'fade');
      ap(ctx,900,function(){ box(ctx,M+28,y0+28,76,76,38,c.acc); one(ctx,(k<9?'0':'')+(k+1),M+66,y0+46,34,'900',FF.g,'#fff','center'); },'pop',M+66,y0+66); y+=ph+30; var y1=y;
      if(m.small) ap(ctx,1150,function(){ box(ctx,M,y1,W-M*2,140,24,c.soft); box(ctx,M,y1,10,140,5,c.acc); T(ctx,m.small,M+44,y1+(m.small.length>28?30:50),W-M*2-80,2,[38,34,30],'600',FF.g,'#333D4B',1.4); });
      ctx.fillStyle='#E5E8EB'; ctx.fillRect(M,H-M-70,W-M*2,2); one(ctx,'넘겨보기 →',W-M,H-M-44,26,'700',FF.g,'#8B95A1','right'); },
    last:function(ctx,l,o,P){ var c=this.c(o); ctx.fillStyle=c.deep; ctx.fillRect(0,0,W,H); ap(ctx,200,function(){ pic(ctx,P(9),W-M-300,M+60,300,300,function(){ circ(ctx,W-M-300,M+60,300); },c.acc); },'pop',W-M-150,M+210);
      ctx.strokeStyle=c.lite; ctx.lineWidth=6; if(AT==null){ circ(ctx,W-M-310,M+50,320); ctx.stroke(); } else { ctx.beginPath(); ctx.arc(W-M-150,M+210,160,-Math.PI/2,-Math.PI/2+Math.PI*2*grow(500,900)); ctx.stroke(); }
      ap(ctx,0,function(){ logoDot(ctx,M,M,c.acc); one(ctx,o.name||'',M+48,M+4,28,'800',FF.g,'#fff'); },'fade');
      if(o.kicker) ap(ctx,450,function(){ chip(ctx,o.kicker,M,520,28,'700',FF.g,c.soft,c.deep,22,11); },'left');
      var y=ap(ctx,650,function(){ return tone(ctx,l.big||o.name,M,600,W-M*2,3,[88,78,70,62],'900',FF.g,'#fff',c.lite,1.24); }); ap(ctx,950,function(){ T(ctx,l.small,M,y+24,W-M*2,2,[38,34],'500',FF.g,'rgba(255,255,255,.8)',1.45); });
      ap(ctx,1300,function(){ box(ctx,M,H-M-150,W-M*2,110,24,'#fff'); one(ctx,handle(o)||'프로필 링크로 예약하세요',W/2,H-M-150+34,38,'800',FF.g,c.deep,'center'); },'pop',W/2,H-M-95); } };

  // 11 포스터 (사진 한 장 꽉, 큰 자간 글자, 아래 작은 영문 줄)
  S.poster={name:'포스터',
    full:function(ctx,img,dark){ pic(ctx,img,0,0,W,H,function(){ ctx.beginPath(); ctx.rect(0,0,W,H); },'#33405A'); var g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,'rgba(0,0,0,'+(dark||.35)+')'); g.addColorStop(.35,'rgba(0,0,0,.05)'); g.addColorStop(.62,'rgba(0,0,0,.1)'); g.addColorStop(1,'rgba(0,0,0,.72)'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H); },
    tag:function(ctx,o){ one(ctx,o.name||'',W-M,M,28,'800',FF.g,'#fff','right'); var t=String(o.insta?('@'+String(o.insta).replace(/^@/,'')):(o.name||'')).toUpperCase().split('').join(' '); one(ctx,t,W/2,H-M-34,24,'700',FF.g,'rgba(255,255,255,.85)','center'); },
    cover:function(ctx,c,o,P){ this.full(ctx,P(0),.45); this.tag(ctx,o); var kw=keyword(c.big), y=200;
      if(kw){ ctx.save(); ctx.shadowColor='rgba(0,0,0,.35)'; ctx.shadowBlur=30; spaced(ctx,kw,W/2,y,W-M*2,230,FF.b,'#fff'); ctx.restore(); y+=290; T(ctx,c.big,W/2,y,W-M*2,2,[52,46,40],'800',FF.g,'#fff',1.3,'center'); }
      else T(ctx,c.big,W/2,y,W-M*2,3,[110,96,84],'400',FF.b,'#fff',1.15,'center');
      if(c.small) T(ctx,c.small,W/2,H-260,W-M*2,1,[36,32],'600',FF.g,'#fff',1.3,'center'); },
    mid:function(ctx,m,k,cnt,o,P){ this.full(ctx,P(k+1),.5); this.tag(ctx,o); one(ctx,(k+2)+' / '+(cnt+2),M,M,28,'800',FF.g,'#fff');
      ctx.save(); ctx.shadowColor='rgba(0,0,0,.35)'; ctx.shadowBlur=24; one(ctx,(k<9?'0':'')+(k+1),M-6,H-640,190,'400',FF.b,'rgba(255,255,255,.95)'); ctx.restore(); if(m.label) one(ctx,String(m.label).toUpperCase(),M+260,H-540,36,'800',FF.g,'#fff');
      var y=T(ctx,m.big,M,H-420,W-M*2,2,[76,68,60],'400',FF.b,'#fff',1.18); T(ctx,m.small,M,y+18,W-M*2,2,[36,32],'500',FF.g,'rgba(255,255,255,.9)',1.45); },
    last:function(ctx,l,o,P){ this.full(ctx,P(9),.5); ctx.fillStyle='rgba(0,0,0,.25)'; ctx.fillRect(0,0,W,H); this.tag(ctx,o);
      spaced(ctx,keyword(o.name)||String(o.name||'').slice(0,5),W/2,300,W-M*2,170,FF.b,'#fff'); var y=T(ctx,l.big,W/2,560,W-M*2,2,[54,48,42],'800',FF.g,'#fff',1.3,'center'); T(ctx,l.small,W/2,y+16,W-M*2,2,[36,32],'500',FF.g,'rgba(255,255,255,.85)',1.4,'center');
      ctx.strokeStyle='#fff'; ctx.lineWidth=3; rr(ctx,W/2-280,H-330,560,100,50); ctx.stroke(); one(ctx,handle(o)||'프로필 링크로 예약',W/2,H-330+30,36,'800',FF.g,'#fff','center'); } };

  // 12 파스텔 팝 (장마다 파스텔 색, 테두리 굵은 글씨, 반짝이, 스티커 사진)
  var POP=[['#FFE58F','#3B2A00','#FF8A3D'],['#FFD1E8','#4A1035','#FF5FA2'],['#BDE3FF','#0E2F55','#2F7CF6'],['#D9CCFF','#2B1A5E','#7B5CFF'],['#C8F2DC','#0F3D2A','#19B36B']];
  S.pop={name:'파스텔 팝',
    bg:function(ctx,i){ var p=POP[i%POP.length]; ctx.fillStyle=p[0]; ctx.fillRect(0,0,W,H); ctx.strokeStyle='rgba(255,255,255,.55)'; ctx.lineWidth=6; for(var r=0;r<3;r++){ ctx.beginPath(); for(var x=0;x<=W;x+=20){ var yy=110+r*30+Math.sin(x/40)*8; if(x===0) ctx.moveTo(x,yy); else ctx.lineTo(x,yy); } ctx.globalAlpha=r?0.35:0.7; ctx.stroke(); } ctx.globalAlpha=1;
      star(ctx,W-140,200,34,'#fff'); star(ctx,110,H*.45,24,'#fff'); star(ctx,W-110,H*.62,18,p[2]); return p; },
    sticker:function(ctx,img,x,y,w,h,rot,p){ ctx.save(); ctx.translate(x+w/2,y+h/2); ctx.rotate(rot); shadow(ctx,true,0,14,'rgba(0,0,0,.18)'); box(ctx,-w/2-16,-h/2-16,w+32,h+32,48,'#fff'); shadow(ctx,false); pic(ctx,img,-w/2,-h/2,w,h,function(){ rr(ctx,-w/2,-h/2,w,h,36); },p[2]); ctx.restore(); },
    cover:function(ctx,c,o,P){ var p=this.bg(ctx,0); chip(ctx,o.name||'',W/2,150,30,'800',FF.g,p[1],'#fff',26,12,'center');
      var y=outl(ctx,c.big,W/2,250,W-M*2,3,[120,108,96,86],FF.b,'#fff',p[1],'center'); if(c.small) T(ctx,c.small,W/2,y+20,W-M*2,1,[46,40],'400',FF.p,p[1],1.2,'center');
      var sy=Math.max(y+90,560); this.sticker(ctx,P(0),W/2-400,sy,800,Math.min(600,H-sy-90),-0.03,p); },
    mid:function(ctx,m,k,cnt,o,P){ var p=this.bg(ctx,k+1); chip(ctx,'#'+(k+1)+(m.label?' '+m.label:''),M,150,32,'900',FF.g,p[2],'#fff',24,12);
      one(ctx,(k+1)+' / '+cnt,W-M,160,30,'800',FF.g,p[1],'right'); var y=outl(ctx,m.big,M,250,W-M*2,2,[104,94,84,76],FF.b,'#fff',p[1],'left');
      if(m.small) y=T(ctx,m.small,M+6,y+16,W-M*2,2,[52,46,42],'400',FF.p,p[1],1.15); this.sticker(ctx,P(k+1),M+40,Math.max(y+60,640),W-M*2-80,520,k%2?0.025:-0.025,p); },
    last:function(ctx,l,o,P){ var p=this.bg(ctx,4); this.sticker(ctx,P(9),W/2-210,170,420,420,0.03,p); var y=outl(ctx,o.name||'',W/2,680,W-M*2,1,[110,96,84],FF.b,'#fff',p[1],'center');
      y=T(ctx,l.big,W/2,y+24,W-M*2,2,[52,46,40],'800',FF.g,p[1],1.3,'center'); T(ctx,l.small,W/2,y+10,W-M*2,2,[48,42],'400',FF.p,p[1],1.2,'center');
      box(ctx,W/2-300,H-260,600,110,55,p[1]); one(ctx,handle(o)||'프로필 링크로 예약',W/2,H-260+34,38,'800',FF.g,'#fff','center'); } };
  // ---------- 시리즈형 (2026-12): 기획 유형별로 장마다 모양이 바뀌는 디자인. 어두운/밝은 두 가지 ----------
  // 장 이름표(라벨)로 모양을 고른다: 표지 / 결론 / 목록·팁 / 단계 / 비교 / 표 / 숫자 / 이야기 / 사진·사례 / 정리 / 홍보
  // 글 안에서 *별표*로 감싼 말은 강조색. 결론 장에서는 형광펜처럼 칠한다.
  function rgba(c,a){ var m=String(c).match(/\d+/g); if(String(c)[0]==='#'){ var h=c.replace('#',''); if(h.length===3) h=h.split('').map(function(x){return x+x;}).join(''); var n=parseInt(h,16); m=[n>>16&255,n>>8&255,n&255]; } return 'rgba('+m[0]+','+m[1]+','+m[2]+','+a+')'; }
  function lum(c){ var m=String(hexmix(c,'w',0)).match(/\d+/g).map(Number); return (0.299*m[0]+0.587*m[1]+0.114*m[2])/255; }
  function rsplit(t){ var p=String(t||'').replace(/\|\s*화면\s*[:：][^|]*/,'').split(/\s*\|\s*/), it=p.length>2?p.slice(2).join(' ; ').split(/\s*;\s*/).map(function(x){return x.trim();}).filter(Boolean).slice(0,6):[]; return {big:(p[0]||'').trim(),small:(p[1]||'').trim(),items:it}; }
  function unstar(t){ return String(t||'').replace(/\*/g,''); }
  function rich(ctx,raw,x,y,maxW,maxLines,sizes,wt,fam,col,acc,lh,mode,hlInk){ raw=String(raw||'').replace(/\s+/g,' ').trim(); if(!raw) return y;
    var plain='',flag=[],on=false; for(var q=0;q<raw.length;q++){ var ch=raw[q]; if(ch==='*'){ on=!on; continue; } plain+=ch; flag.push(on); }
    var f=fit(ctx,plain,maxW,maxLines,sizes,wt,fam), L=f.lines.slice(0,maxLines), h=Math.round(f.size*(lh||1.24)), pos=0; ctx.font=wt+' '+f.size+'px '+fam; ctx.textBaseline='top'; ctx.textAlign='left';
    L.forEach(function(ln,i){ var at=plain.indexOf(ln,pos); if(at<0) at=pos; var cx=x, j=0;
      while(j<ln.length){ var a=!!flag[at+j], k=j; while(k<ln.length&&!!flag[at+k]===a) k++; var seg=ln.slice(j,k), w=ctx.measureText(seg).width;
        if(a&&mode==='hl'){ box(ctx,cx-8,y+i*h-f.size*0.04,w+16,f.size*1.24,8,acc); }
        if(a&&mode==='mark'){ ctx.fillStyle=acc; ctx.fillRect(cx-4,y+i*h+f.size*0.56,w+8,f.size*0.42); }
        ctx.fillStyle=a?(mode==='hl'?(hlInk||'#fff'):mode==='mark'?col:acc):col; ctx.fillText(seg,cx,y+i*h); cx+=w; j=k; }
      pos=at+ln.length; });
    return y+L.length*h; }
  function SER(cool){ var MS=84;
    function cl(v,a,b){ return Math.max(a,Math.min(b,v)); }
    // 사진을 칸에 꽉 차게(가운데 기준). 칸 모양을 사진 비율에 맞춰 잡아서 잘리는 부분을 줄인다
    function cov(ctx,img,x,y,w,h,r,fy,ph){ ctx.save(); rr(ctx,x,y,w,h,r||0); ctx.clip();
      if(!img){ ctx.fillStyle=ph||'#20232b'; ctx.fillRect(x,y,w,h); ctx.restore(); return; }
      var w0=img.videoWidth||img.naturalWidth||img.width, h0=img.videoHeight||img.naturalHeight||img.height, s=Math.max(w/w0,h/h0); if(AT!=null) s*=1.06-0.06*Math.min(1,AT/4200);
      var iw=w0*s, ih=h0*s; ctx.drawImage(img,x+(w-iw)/2,y+(h-ih)*(fy==null?.5:fy),iw,ih); ctx.restore(); }
    function dims(img){ return img?{w:img.videoWidth||img.naturalWidth||img.width,h:img.videoHeight||img.naturalHeight||img.height}:null; }
    function glow(ctx,c){ var g=ctx.createRadialGradient(240,200,0,240,200,820); g.addColorStop(0,rgba(c.acc,.17)); g.addColorStop(1,rgba(c.acc,0)); ctx.fillStyle=g; ctx.fillRect(0,0,W,H); }
    // 글 장의 바탕: 사진을 어둡게 깔아 비어 보이지 않게 한다
    function bgPhoto(ctx,c,img,a){ ctx.fillStyle=c.bg; ctx.fillRect(0,0,W,H);
      if(img){ ctx.filter='blur(6px)'; cov(ctx,img,-24,-24,W+48,H+48,0,.4); ctx.filter='none'; ctx.fillStyle=rgba(c.bg,a); ctx.fillRect(0,0,W,H); }
      glow(ctx,c); }
    function hl(ctx,text,x,y,maxW,maxLines,sizes,wt,col,acc,lh,ls){ if('letterSpacing' in ctx) ctx.letterSpacing=(ls==null?-2:ls)+'px'; var r=rich(ctx,text,x,y,maxW,maxLines,sizes,wt,FF.g,col,acc,lh); if('letterSpacing' in ctx) ctx.letterSpacing='0px'; return r; }
    function mh(ctx,text,maxW,maxLines,sizes,wt,lh){ if(!text) return 0; var f=fit(ctx,unstar(text).replace(/\s+/g,' ').trim(),maxW,maxLines,sizes,wt,FF.g); return Math.min(maxLines,f.lines.length)*Math.round(f.size*(lh||1.24)); }
    var self={name:cool?'시리즈 (어두운)':'시리즈 (따뜻한 어두운)',
    c:function(o){ var a=o.color||'#8FA0FF', l=lum(a); if(l<0.58) a=hexmix(a,'w',cl(.62-l+.2,.2,.7));
      return {bg:cool?'#0B0D12':'#13100D',ink:'#FFFFFF',sub:'rgba(255,255,255,.80)',faint:'rgba(255,255,255,.46)',line:'rgba(255,255,255,.15)',card:'rgba(255,255,255,.07)',acc:a,bad:'#FF8589',onAcc:'#111'}; },
    title:function(o){ var t=unstar(o._cover||'').replace(/\s+/g,' ').trim(); return t.length>20?t.slice(0,19)+'…':t; },
    foot:function(ctx,c,o,n){ ap(ctx,150,function(){ one(ctx,String(n),MS,H-MS-8,24,'800',FF.g,'#fff'); one(ctx,self.title(o),MS+(n>9?46:32),H-MS-8,23,'600',FF.g,c.faint);
        one(ctx,handle(o)||o.name||'',W-MS,H-MS-8,23,'700',FF.g,c.acc,'right'); },'fade'); },
    lab:function(ctx,c,text,x,y){ ap(ctx,100,function(){ if('letterSpacing' in ctx) ctx.letterSpacing='3px'; one(ctx,text,x,y,26,'800',FF.g,c.acc); if('letterSpacing' in ctx) ctx.letterSpacing='0px'; },'left'); return y+58; },
    rows:function(ctx,c,list,y,opt){ opt=opt||{}; var rh=opt.rh||104; list.forEach(function(it,j){ var yy=y+j*rh; ap(ctx,(opt.st||500)+j*170,function(){ ctx.fillStyle=c.line; ctx.fillRect(MS,yy,W-MS*2,2);
        if(opt.num){ one(ctx,(j<9?'0':'')+(j+1),MS,yy+rh/2-18,30,'800',FF.g,c.acc); }
        var kv=opt.kv?unstar(it).split(/\s*[:：]\s*/):[unstar(it)], tx=MS+(opt.num?84:0);
        if(opt.kv&&kv.length>1){ T(ctx,kv[0],tx,yy+rh/2-22,opt.c1||330,1,[38,34,30],'800',FF.g,j===0?c.acc:'#fff',1.2); T(ctx,kv.slice(1).join(': '),MS+(opt.c1||330)+30,yy+rh/2-(kv.slice(1).join('').length>17?36:20),W-MS*2-(opt.c1||330)-30,2,[33,31,28],'600',FF.g,c.sub,1.3); }
        else T(ctx,kv[0],tx,yy+rh/2-(kv[0].length>24?36:21),W-MS*2-(tx-MS),2,[38,34,31],'700',FF.g,'#fff',1.3); },'left'); });
      ctx.fillStyle=c.line; ctx.fillRect(MS,y+list.length*rh,W-MS*2,2); return y+list.length*rh; },
    cover:function(ctx,s,o,P){ var c=this.c(o), R=rsplit(s.raw||s.big);
      ctx.fillStyle=c.bg; ctx.fillRect(0,0,W,H); cov(ctx,P(0),0,0,W,H,0,.5,'#20232b');
      var g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,'rgba(8,9,12,.42)'); g.addColorStop(.3,'rgba(8,9,12,.12)'); g.addColorStop(.62,'rgba(8,9,12,.72)'); g.addColorStop(1,'rgba(8,9,12,.94)'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
      ap(ctx,100,function(){ one(ctx,o.name||'',MS,MS-10,28,'800',FF.g,'#fff'); },'fade');
      var hh=mh(ctx,R.big,W-MS*2,3,[92,84,76,68],'800',1.22), sh=R.small?mh(ctx,R.small,W-MS*2-70,2,[38,35],'600',1.4)+40:0, y0=H-MS-120-sh-hh;
      var y=ap(ctx,300,function(){ return hl(ctx,R.big,MS,y0,W-MS*2,3,[92,84,76,68],'800','#fff',c.acc,1.22,-3); });
      if(R.small) ap(ctx,650,function(){ var bh=mh(ctx,R.small,W-MS*2-70,2,[38,35],'600',1.4); ctx.fillStyle='#fff'; ctx.fillRect(MS,y+42,6,bh-8); T(ctx,unstar(R.small),MS+30,y+36,W-MS*2-70,2,[38,35],'600',FF.g,'rgba(255,255,255,.92)',1.4); },'left');
      ap(ctx,1000,function(){ one(ctx,handle(o)||'',MS,H-MS-8,23,'700',FF.g,'rgba(255,255,255,.75)'); one(ctx,'넘겨서 보기  →',W-MS,H-MS-8,23,'700',FF.g,'rgba(255,255,255,.85)','right'); },'fade'); },
    kind:function(lb){ lb=String(lb||''); return /결론|핵심|답|정답/.test(lb)?'ans':/비교|vs|VS|A\/B|오해|잘못/.test(lb)?'cmp':/표|시간표|요약표|가격/.test(lb)?'tbl':/숫자|결과|성과/.test(lb)?'num':/이야기|대표님|사연|경험/.test(lb)?'story':/예시|화면/.test(lb)?'ex':/사진|사례|현장/.test(lb)?'photo':/정리|요약|한눈/.test(lb)?'sum':/단계|과정|순서|STEP|step/.test(lb)?'step':'item'; },
    mid:function(ctx,s,k,cnt,o,P){ var c=this.c(o), R=rsplit(s.raw||s.big), kd=this.kind(s.label), LB=(s.labels||[]), n=k+2, me=this, img=P(k+1);
      var same=LB.filter(function(l,i){ return i<k&&me.kind(l)===kd; }).length+1, tot=LB.filter(function(l){ return me.kind(l)===kd; }).length;
      var lab=s.label?unstar(s.label).replace(/\s*\d+$/,'').trim():''; if(/^(결론|핵심|답|정답|목록|항목|팁|포인트|단계|과정|순서|비교|표|숫자|결과|이야기|사진|사례|예시|화면|정리|요약)$/.test(lab)) lab='';
      var mid=function(h){ return Math.max(MS+80,Math.round((H-h)/2)-10); };
      if(kd==='ans'){ bgPhoto(ctx,c,P(0),.80); var y=MS+70;
        y=this.lab(ctx,c,lab||'먼저 결론부터',MS,y)+10;
        y=ap(ctx,250,function(){ return hl(ctx,R.big,MS,y,W-MS*2,4,[84,76,68,62],'800','#fff',c.acc,1.28); });
        if(R.small) y=ap(ctx,650,function(){ return T(ctx,unstar(R.small),MS,y+70,W-MS*2-30,4,[40,37,34],'500',FF.g,c.sub,1.65); });
        if(R.items.length){ y+=50; R.items.slice(0,4).forEach(function(it,j){ ap(ctx,900+j*180,function(){ T(ctx,unstar(it),MS,y+j*64,W-MS*2,1,[38,34],'700',FF.g,'#fff',1.3); },'left'); }); }
        this.foot(ctx,c,o,n); return; }
      if(kd==='story'){ bgPhoto(ctx,c,img,.74); var hs=mh(ctx,R.big,W-MS*2,5,[64,58,54,50],'700',1.5), y=mid(hs+200);
        ap(ctx,150,function(){ one(ctx,'“',MS-4,y,150,'800',FF.s,c.acc); },'fade'); y+=130;
        y=ap(ctx,350,function(){ return hl(ctx,R.big,MS,y,W-MS*2,5,[64,58,54,50],'700','#fff',c.acc,1.5,-1); });
        if(R.small) ap(ctx,750,function(){ one(ctx,'— '+unstar(R.small),MS,y+40,30,'600',FF.g,c.sub); },'fade');
        this.foot(ctx,c,o,n); return; }
      if(kd==='cmp'){ bgPhoto(ctx,c,img,.86); var th=mh(ctx,R.big,W-MS*2,2,[70,64,58],'800',1.25), ph=262, y=mid(58+th+56+ph*2+24);
        y=this.lab(ctx,c,lab||'이렇게 다르게',MS,y); y=ap(ctx,200,function(){ return hl(ctx,R.big,MS,y,W-MS*2,2,[70,64,58],'800','#fff',c.acc,1.25); })+56;
        [[R.items[0]||'',false],[R.items[1]||'',true]].forEach(function(sv,j){ var yy=y+j*(ph+24), good=sv[1], t=unstar(sv[0]).split(/\s*[:：]\s*/);
          ap(ctx,450+j*350,function(){ box(ctx,MS,yy,W-MS*2,ph,22,good?rgba(c.acc,.14):c.card); if(good){ ctx.strokeStyle=rgba(c.acc,.8); ctx.lineWidth=2.5; rr(ctx,MS+1,yy+1,W-MS*2-2,ph-2,21); ctx.stroke(); }
            one(ctx,good?'○  이렇게 하세요':'✕  이렇게 하면 안 돼요',MS+36,yy+34,26,'800',FF.g,good?c.acc:c.bad);
            var y2=T(ctx,t[0],MS+36,yy+88,W-MS*2-72,2,[46,42,38],'700',FF.g,'#fff',1.3); if(t.length>1) T(ctx,t.slice(1).join(': '),MS+36,y2+10,W-MS*2-72,1,[30,28],'500',FF.g,c.faint,1.4); },j?'pop':'left',W/2,yy+ph/2); });
        this.foot(ctx,c,o,n); return; }
      if(kd==='tbl'||kd==='num'||kd==='sum'){ bgPhoto(ctx,c,img,.87); var list=R.items.length?R.items:[unstar(R.small)], isN=kd==='num', rh=isN?150:(list.length>4?102:120);
        var th2=mh(ctx,R.big,W-MS*2,2,[70,64,58],'800',1.25), sh2=(R.small&&kd!=='sum')?mh(ctx,R.small,W-MS*2,2,[34,31],'500',1.45)+22:0, y=mid(58+th2+sh2+50+list.length*rh);
        y=this.lab(ctx,c,lab||(kd==='tbl'?'한눈에 보는 표':kd==='sum'?'한눈에 정리':'숫자로 보면'),MS,y);
        y=ap(ctx,200,function(){ return hl(ctx,R.big,MS,y,W-MS*2,2,[70,64,58],'800','#fff',c.acc,1.25); });
        if(sh2) y=T(ctx,unstar(R.small),MS,y+22,W-MS*2,2,[34,31],'500',FF.g,c.sub,1.45); y+=50;
        if(isN){ list.slice(0,4).forEach(function(it,j){ var kv=unstar(it).split(/\s*[:：]\s*/), yy=y+j*rh; ap(ctx,450+j*220,function(){ ctx.fillStyle=c.line; ctx.fillRect(MS,yy,W-MS*2,2); if('letterSpacing' in ctx) ctx.letterSpacing='-3px'; one(ctx,kv[0],MS,yy+28,90,'800',FF.g,c.acc); if('letterSpacing' in ctx) ctx.letterSpacing='0px'; if(kv[1]) T(ctx,kv[1],MS+470,yy+56,W-MS*2-470,2,[34,31],'600',FF.g,'#fff',1.3); },'left'); }); }
        else this.rows(ctx,c,list,y,{rh:rh,kv:kd==='tbl',num:kd==='sum',st:450});
        this.foot(ctx,c,o,n); return; }
      // 목록·단계·사진·예시: 글 옆(또는 아래)에 사진 카드. 카드 모양은 사진 비율을 따른다
      if(kd==='ex'){ var shot=exShot(o.ex||img,s.raw||s.big,o); if(shot) img=shot; }
      var isStep=kd==='step', exact=kd==='ex', num=(same<10?'0':'')+same, d=dims(img);
      var labT=kd==='photo'?(lab||'실제로 보면'):exact?(lab||'예시로 보면'):((lab||(isStep?'STEP':'POINT'))+' '+num+(isStep&&tot>1?' / '+(tot<10?'0':'')+tot:''));
      if(!d||(R.items.length&&!exact&&kd!=='photo')){ bgPhoto(ctx,c,img,.86); var lh0=R.items.length?Math.min(5,R.items.length)*96+40:0, th3=mh(ctx,R.big,W-MS*2,3,[78,72,66],'800',1.24), sh3=R.small?mh(ctx,R.small,W-MS*2,3,[38,35,32],'500',1.55)+30:0, y3=mid(58+th3+sh3+lh0);
        y3=this.lab(ctx,c,labT,MS,y3); y3=ap(ctx,300,function(){ return hl(ctx,R.big,MS,y3,W-MS*2,3,[78,72,66],'800','#fff',c.acc,1.24); });
        if(R.small) y3=ap(ctx,600,function(){ return T(ctx,unstar(R.small),MS,y3+30,W-MS*2,3,[38,35,32],'500',FF.g,c.sub,1.55); });
        if(R.items.length) this.rows(ctx,c,R.items.slice(0,5),y3+40,{rh:96,st:800});
        this.foot(ctx,c,o,n); return; }
      ctx.fillStyle=c.bg; ctx.fillRect(0,0,W,H); glow(ctx,c); var ar=d.w/d.h, cap=(exact||kd==='photo')&&R.items[0]?unstar(R.items[0]):'';
      var card=function(x,y,w,h){ ap(ctx,350,function(){ shadow(ctx,true,60,24,'rgba(0,0,0,.55)'); box(ctx,x,y,w,h,24,'#000'); shadow(ctx,false); cov(ctx,img,x,y,w,h,24,.35); ctx.strokeStyle='rgba(255,255,255,.16)'; ctx.lineWidth=2; rr(ctx,x+1,y+1,w-2,h-2,23); ctx.stroke(); },'pop',x+w/2,y+h/2);
        if(cap) ap(ctx,800,function(){ one(ctx,'↑ '+cap,x+w/2,y+h+22,22,'600',FF.g,c.faint,'center'); },'fade'); };
      if(ar<0.95){ var CW=420, CH=Math.round(CW/ar); if(exact){ if(CH>740){ CH=740; CW=Math.round(CH*ar); } } else CH=cl(CH,500,660);
        var cx=W-MS-CW, cy=Math.round((H-CH)/2)-16, LW=cx-MS-46, y4=cy+6; card(cx,cy,CW,CH);
        y4=this.lab(ctx,c,labT,MS,y4)+6; y4=ap(ctx,250,function(){ return hl(ctx,R.big,MS,y4,LW,4,[66,60,54,48],'800','#fff',c.acc,1.28); });
        if(R.small) ap(ctx,600,function(){ T(ctx,unstar(R.small),MS,y4+34,LW,6,[34,32,30],'500',FF.g,c.sub,1.65); },'fade'); }
      else { var CW2=W-MS*2, CH2=Math.round(CW2/ar); CH2=exact?Math.min(CH2,640):cl(CH2,400,580); var cy2=H-MS-90-CH2-(cap?30:0);
        var tH=58+mh(ctx,R.big,W-MS*2,2,[70,64,58],'800',1.25)+(R.small?mh(ctx,R.small,W-MS*2,2,[36,33],'500',1.5)+26:0), y5=Math.max(MS+40,Math.round((cy2-tH)/2)+10); card(MS,cy2,CW2,CH2);
        y5=this.lab(ctx,c,labT,MS,y5); y5=ap(ctx,250,function(){ return hl(ctx,R.big,MS,y5,W-MS*2,2,[70,64,58],'800','#fff',c.acc,1.25); });
        if(R.small) ap(ctx,600,function(){ T(ctx,unstar(R.small),MS,y5+26,W-MS*2,2,[36,33],'500',FF.g,c.sub,1.5); },'fade'); }
      this.foot(ctx,c,o,n); },
    last:function(ctx,s,o,P){ var c=this.c(o), R=rsplit(s.raw||s.big);
      ctx.fillStyle=c.bg; ctx.fillRect(0,0,W,H); cov(ctx,P(9),0,0,W,H,0,.4,'#20232b');
      var g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,'rgba(8,9,12,.5)'); g.addColorStop(.35,'rgba(8,9,12,.45)'); g.addColorStop(.7,'rgba(8,9,12,.86)'); g.addColorStop(1,'rgba(8,9,12,.95)'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
      ap(ctx,100,function(){ one(ctx,o.name||'',MS,MS-10,28,'800',FF.g,'#fff'); },'fade');
      var cta=unstar(R.items[0]||'')||(handle(o)?'프로필 링크에서 확인하세요':'저장해 두고 필요할 때 보세요');
      var hh=mh(ctx,R.big||o.name,W-MS*2,3,[84,76,68],'800',1.24), sh=R.small?mh(ctx,R.small,W-MS*2,2,[38,35],'500',1.5)+30:0, y=H-MS-90-110-sh-hh-50;
      y=ap(ctx,300,function(){ return hl(ctx,R.big||o.name,MS,y,W-MS*2,3,[84,76,68],'800','#fff',c.acc,1.24); });
      if(R.small) y=ap(ctx,650,function(){ return T(ctx,unstar(R.small),MS,y+30,W-MS*2,2,[38,35],'500',FF.g,c.sub,1.5); });
      ap(ctx,950,function(){ ctx.font='800 34px '+FF.g; var w=ctx.measureText(cta).width+84, yb=y+50; box(ctx,MS,yb,w,92,46,c.acc); one(ctx,cta,MS+42,yb+28,34,'800',FF.g,c.onAcc); },'pop',MS+200,y+96);
      this.foot(ctx,c,o,o._n||''); } };
    return self; }
  function LB_N(o){ return o._n||''; }
  S.series=SER(true); S.seriesL=SER(false);
  var KEYS=['series','seriesL','magazine','diary','editorial','glass','bold','round','chat','note','receipt','info','poster','pop'];
  // 업종으로 처음 디자인을 고른다(매장 설정에서 바꿀 수 있다)
  function guess(ind,name){ if(/로컬피드|localfeed/i.test(String(name||''))) return 'series'; ind=String(ind||''); return /네일|속눈썹|왁싱|뷰티|피부|에스테|빵|베이커리|카페|디저트|꽃|플라워|애견|반려|펫|키즈|학원|교습|피아노/.test(ind)?'seriesL':'series'; return /미용|헤어|바버|머리/.test(ind)?'magazine':/네일|속눈썹|왁싱|뷰티/.test(ind)?'diary':/필라테스|요가|명상/.test(ind)?'editorial':/피부|에스테|스킨|마사지/.test(ind)?'glass':/PT|헬스|짐|크로스핏|운동|주짓수|복싱/.test(ind)?'bold':/애견|반려|펫|고양이|동물/.test(ind)?'round':/치과|병원|의원|약국|한의원|클리닉/.test(ind)?'chat':/학원|교습|피아노|음악|미술|공부|과외/.test(ind)?'note':/빵|베이커리|카페|디저트|떡|식당|음식|커피/.test(ind)?'receipt':/꽃|플라워|공방|키즈|문구|소품/.test(ind)?'pop':/사진|스튜디오|인테리어|여행|숙소|펜션/.test(ind)?'poster':'info'; }

  // 예시 장: 실제 예시를 보여 준다. 왼쪽은 대표님이 찍은 휴대폰 사진, 오른쪽은 그 사진으로 이 프로그램이 실제로 그린 카드 표지.
  // 장 글의 "화면: 예시 가게 이름 · 표지 큰 글 · 표지 작은 글" 칸을 쓰고, 없으면 설명 안 따옴표 문구나 큰 글을 쓴다
  function exSpec(raw){ var t=String(raw||''), m=t.match(/화면\s*[:：]\s*([^|]+)/), R=rsplit(t.replace(/\|\s*화면\s*[:：][^|]*/,''));
    var f=m?m[1].split(/\s*[·;]\s*/).map(function(x){return unstar(x).trim();}).filter(Boolean):[];
    var rows=f.filter(function(x){ return /[:：]/.test(x); }).map(function(x){ return x.split(/\s*[:：]\s*/); }); f=f.filter(function(x){ return !/[:：]/.test(x); });
    var q=(unstar(R.small).match(/['"‘“]([^'"’”]{4,32})['"’”]/)||[])[1];
    var kind=/네일/.test(t)?'nail':/빵|베이커리/.test(t)?'bake':/카페|커피/.test(t)?'cafe':/헤어|미용/.test(t)?'hair':/꽃|플라워/.test(t)?'flower':'';
    var who=f.length>=2?f[0]:({nail:'예시 네일',bake:'예시 베이커리',cafe:'예시 카페',hair:'예시 헤어',flower:'예시 꽃집'}[kind]||'예시 가게');
    var price=rows.length||/가격|메뉴판|요금/.test(unstar(R.big)+' '+unstar(R.small)+' '+(f[1]||''));
    // 가격 장인데 줄이 안 적혀 있으면 업종별 예시 가격표(예시 가게 화면이라는 표시와 함께만 쓴다)
    if(price&&!rows.length) rows=({nail:[['기본 젤 원컬러','40,000원'],['그라데이션','50,000원'],['아트 추가','10,000원부터'],['젤 제거','10,000원']],
      bake:[['소금빵','3,500원'],['크루아상','4,200원'],['식빵(한 덩이)','6,500원'],['오늘의 스콘','3,800원']],
      cafe:[['아메리카노','4,000원'],['카페라떼','4,800원'],['바닐라라떼','5,300원'],['오늘의 디저트','5,500원']],
      hair:[['여성 커트','25,000원'],['남성 커트','18,000원'],['펌','80,000원부터'],['염색','70,000원부터']],
      flower:[['한 송이 포장','8,000원'],['미니 꽃다발','25,000원'],['꽃다발','45,000원부터'],['꽃바구니','60,000원부터']]}[kind]||[['대표 메뉴','15,000원'],['인기 메뉴','18,000원'],['세트','25,000원'],['추가','3,000원']]);
    return {who:who,big:f.length>=2?f[1]:(f[0]||q||unstar(R.big)),small:f.length>=3?f[2]:'',rows:price?rows.slice(0,5):[]}; }
  // 가격 안내 카드: 위에는 가게 실물 사진, 아래에는 가격표
  function priceCard(img,sp){ var cv=document.createElement('canvas'); cv.width=W; cv.height=H; var ctx=cv.getContext('2d'); ctx.textBaseline='top'; var acc='#E9B872', ph=700;
    ctx.fillStyle='#13100D'; ctx.fillRect(0,0,W,H); pic(ctx,img,0,0,W,ph,function(){ ctx.beginPath(); ctx.rect(0,0,W,ph); },'#13100D');
    var g=ctx.createLinearGradient(0,ph-300,0,ph); g.addColorStop(0,'rgba(19,16,13,0)'); g.addColorStop(1,'rgba(19,16,13,1)'); ctx.fillStyle=g; ctx.fillRect(0,ph-300,W,302);
    var g2=ctx.createLinearGradient(0,0,0,220); g2.addColorStop(0,'rgba(0,0,0,.45)'); g2.addColorStop(1,'rgba(0,0,0,0)'); ctx.fillStyle=g2; ctx.fillRect(0,0,W,220);
    one(ctx,sp.who,72,62,30,'800',FF.g,'#fff');
    var y=T(ctx,sp.big,72,ph-60,W-144,2,[70,62,56],'900',FF.g,'#fff',1.2); box(ctx,72,y+22,120,10,5,acc); y+=70;
    var rh=Math.min(104,Math.floor((H-110-y)/Math.max(1,sp.rows.length)));
    sp.rows.forEach(function(r,k){ var yy=y+k*rh; ctx.fillStyle='rgba(255,255,255,.12)'; ctx.fillRect(72,yy,W-144,2);
      one(ctx,r[0],72,yy+rh/2-20,40,'700',FF.g,'#fff'); one(ctx,r[1]||'',W-72,yy+rh/2-21,42,'800',FF.g,acc,'right'); });
    ctx.fillStyle='rgba(255,255,255,.12)'; ctx.fillRect(72,y+sp.rows.length*rh,W-144,2);
    if(sp.small) one(ctx,sp.small,72,H-84,26,'600',FF.g,'rgba(255,255,255,.6)');
    return cv; }
  function exShot(img,raw,o){ if(!img||!S.seriesL) return null; var sp=exSpec(raw), CW=1200, CH=834, cv=document.createElement('canvas'); cv.width=CW; cv.height=CH; var ctx=cv.getContext('2d'); ctx.textBaseline='top';
    var save=AT, card; AT=null; try{ card=sp.rows.length?priceCard(img,sp):drawSkin(guess(sp.who,sp.who),[{label:'표지',text:sp.big+(sp.small?' | '+sp.small:'')}],{name:sp.who,pics:[img],cover:img,last:img,credit:false})[0]; } catch(e){ card=null; } finally{ AT=save; }
    if(!card) return null;
    var g=ctx.createLinearGradient(0,0,CW,CH); g.addColorStop(0,'#1B1F28'); g.addColorStop(1,'#11141A'); ctx.fillStyle=g; ctx.fillRect(0,0,CW,CH);
    var w0=img.videoWidth||img.naturalWidth||img.width, h0=img.videoHeight||img.naturalHeight||img.height;
    // 왼쪽: 휴대폰으로 찍은 그대로의 사진(흰 테두리, 살짝 기울임)
    var pw=380, ph=475, px=70, py=210; ctx.save(); ctx.translate(px+pw/2,py+ph/2); ctx.rotate(-0.04); shadow(ctx,true,40,16,'rgba(0,0,0,.5)'); ctx.fillStyle='#fff'; ctx.fillRect(-pw/2-14,-ph/2-14,pw+28,ph+28); shadow(ctx,false);
    ctx.beginPath(); ctx.rect(-pw/2,-ph/2,pw,ph); ctx.clip(); var sc=Math.max(pw/w0,ph/h0); ctx.drawImage(img,-w0*sc/2,-h0*sc/2,w0*sc,h0*sc); ctx.restore();
    chip(ctx,'휴대폰 사진 그대로',px+pw/2,120,28,'800',FF.g,'rgba(255,255,255,.14)','#fff',22,12,'center');
    // 가운데 화살표
    ctx.strokeStyle='#8B9BFF'; ctx.fillStyle='#8B9BFF'; ctx.lineWidth=8; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(505,CH/2+20); ctx.lineTo(600,CH/2+20); ctx.stroke(); ctx.beginPath(); ctx.moveTo(624,CH/2+20); ctx.lineTo(592,CH/2-6); ctx.lineTo(592,CH/2+46); ctx.closePath(); ctx.fill();
    // 오른쪽: 이 사진으로 그린 카드 표지
    var cw=496, chh=620, cx=650, cy=150; shadow(ctx,true,50,20,'rgba(0,0,0,.55)'); box(ctx,cx,cy,cw,chh,22,'#000'); shadow(ctx,false); ctx.save(); rr(ctx,cx,cy,cw,chh,22); ctx.clip(); ctx.drawImage(card,cx,cy,cw,chh); ctx.restore();
    chip(ctx,'카드뉴스로 만든 모습',cx+cw/2,70,28,'800',FF.g,'#8B9BFF','#0B0D12',22,12,'center');
    return cv; }
  function drawSkin(key,P,o){ var sk=S[key], pics=(o.pics&&o.pics.length?o.pics:[o.cover,o.last]).filter(Boolean), n=P.length, mids=P.slice(1,n>2?n-1:n), cnt=mids.length;
    var Pk=function(i){ return pics.length?(i===9?(o.last||pics[pics.length-1]):pics[i%pics.length]):null; };
    var make=function(fn){ var cv=document.createElement('canvas'); cv.width=W; cv.height=H; var ctx=cv.getContext('2d'); ctx.textBaseline='top'; fn(ctx); return cv; };
    o._n=n; o._cover=String(P[0].text||'').split(/\s*\|\s*/)[0]; var labs=mids.map(function(p){ return p.label; });
    var sp=function(p){ var s=split(p.text); s.label=p.label; s.raw=p.text; s.labels=labs; return s; };
    var out=[make(function(ctx){ sk.cover(ctx,sp(P[0]),o,Pk); })];
    mids.forEach(function(p,k){ var s=sp(p); out.push(make(function(ctx){ sk.mid(ctx,s,k,cnt,o,Pk); })); });
    if(n>2) out.push(make(function(ctx){ sk.last(ctx,sp(P[n-1]),o,Pk); }));
    return out; }
  var base=lfCards.render;
  var FONTS=["900 80px 'Noto Serif KR'","700 40px 'Noto Serif KR'","400 80px 'Black Han Sans'","400 80px 'Jua'","400 60px 'Nanum Pen Script'","400 80px 'Do Hyeon'","800 80px 'Gothic A1'","600 36px 'Gothic A1'","900 80px 'Gothic A1'"];

  // ---------- 틱톡 장면(1080×1920)과 당근 배너(1080×1080)도 같은 디자인 계열로 ----------
  var TH={
    series:{bg:'#0C0E13',ink:'#fff',acc:'#8B9BFF',dark:'#0C0E13',hf:FF.g,hw:'900',shape:'rect',motif:function(){}},
    seriesL:{bg:'#13100D',ink:'#fff',acc:'#E9B872',dark:'#13100D',hf:FF.g,hw:'900',shape:'rect',motif:function(){}},
    magazine:{bg:'#EFE7DC',ink:'#3B2A20',acc:'#B08355',dark:'#3B2A20',hf:FF.s,hw:'900',shape:'rect',motif:function(ctx,w,h,t){ ctx.fillStyle=t.ink; ctx.fillRect(M,60,w-M*2,3); ctx.fillRect(M,h-63,w-M*2,3); }},
    diary:{bg:'#F6E4E4',ink:'#7A2E45',acc:'#E9D3B4',dark:'#7A2E45',hf:FF.j,hw:'400',shape:'polaroid',motif:function(ctx,w,h,t){ star(ctx,w-120,150,40,t.ink); star(ctx,110,h*.48,30,t.ink); star(ctx,w-170,h*.55,20,'#C77A8E'); }},
    editorial:{bg:'#D5DEC9',ink:'#2F4A3A',acc:'#DDE8A6',dark:'#2F4A3A',hf:FF.g,hw:'900',shape:'circle',motif:function(ctx,w,h,t){ var g=ctx.createLinearGradient(0,0,w*.4,h); g.addColorStop(0,'rgba(169,184,160,.9)'); g.addColorStop(1,'rgba(232,223,207,.9)'); ctx.fillStyle=g; ctx.fillRect(0,0,w,h); }},
    glass:{bg:'#F4EEE6',ink:'#4A3530',acc:'#D9A6A0',dark:'#4A3530',hf:FF.s,hw:'700',shape:'glass',motif:function(ctx,w,h,t){ var g=ctx.createRadialGradient(w*.8,h*.15,20,w*.8,h*.15,w*.8); g.addColorStop(0,'rgba(217,166,160,.6)'); g.addColorStop(1,'rgba(217,166,160,0)'); ctx.fillStyle=g; ctx.fillRect(0,0,w,h); }},
    bold:{bg:'#121212',ink:'#fff',acc:'#E4FF3A',dark:'#121212',hf:FF.b,hw:'400',shape:'split',motif:function(ctx,w,h){ S.bold.stripes(ctx,0,0,w,h); }},
    round:{bg:'#FFF4E3',ink:'#5A3A28',acc:'#F2A46B',dark:'#5A3A28',hf:FF.j,hw:'400',shape:'circle',motif:function(ctx,w,h,t){ paw(ctx,w-130,140,80,t.acc); if(h>w) paw(ctx,120,h*.5,60,'rgba(90,58,40,.15)'); }},
    chat:{bg:'#F4F8FC',ink:'#17304F',acc:'#2F7CD3',dark:'#17304F',hf:FF.g,hw:'900',shape:'rect',motif:function(ctx,w,h){ ctx.strokeStyle='rgba(23,48,79,.06)'; ctx.lineWidth=2; for(var x=0;x<w;x+=54){ ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,h); ctx.stroke(); } for(var y=0;y<h;y+=54){ ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(w,y); ctx.stroke(); } }},
    note:{bg:'#FBF3E2',ink:'#22304A',acc:'#F1B93A',dark:'#22304A',hf:FF.d,hw:'400',shape:'polaroid',motif:function(ctx,w,h,t){ var kw=w/14, y=h-150; ctx.fillStyle='#fff'; ctx.fillRect(0,y,w,150); ctx.fillStyle=t.ink; ctx.fillRect(0,y,w,6); for(var i=1;i<14;i++) ctx.fillRect(i*kw-2,y,4,150); [0,1,3,4,5,7,8,10,11,12].forEach(function(i){ ctx.fillRect((i+1)*kw-kw*.3,y,kw*.6,90); }); }},
    receipt:{bg:'#FBF1E3',ink:'#3A2615',acc:'#A0622A',dark:'#6B4425',hf:FF.s,hw:'900',shape:'arch',motif:function(ctx,w,h,t){ ctx.strokeStyle=t.acc; ctx.lineWidth=3; ctx.strokeRect(36,36,w-72,h-72); }},
    info:{bg:'#F4F6FA',ink:'#191F28',acc:'#2B64F5',dark:'#13306E',hf:FF.g,hw:'900',shape:'rect',motif:function(){}},
    poster:{bg:'#1B2230',ink:'#fff',acc:'#E2574C',dark:'#0E131C',hf:FF.b,hw:'400',shape:'rect',motif:function(){}},
    pop:{bg:'#FFE58F',ink:'#3B2A00',acc:'#FF8A3D',dark:'#3B2A00',hf:FF.b,hw:'400',shape:'circle',motif:function(ctx,w,h){ star(ctx,w-140,200,34,'#fff'); star(ctx,110,h*.45,24,'#fff'); }}};
  function framePic(ctx,t,img,x,y,w,h){ var sh=t.shape;
    if(sh==='circle'){ var d=Math.min(w,h); x+=(w-d)/2; shadow(ctx,true,30,12,'rgba(0,0,0,.18)'); ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(x+d/2,y+d/2,d/2+14,0,7); ctx.fill(); shadow(ctx,false); pic(ctx,img,x,y,d,d,function(){ circ(ctx,x,y,d); },t.acc); return y+d; }
    if(sh==='arch'){ pic(ctx,img,x,y,w,h,function(){ arch(ctx,x,y,w,h); },t.acc); ctx.strokeStyle=t.acc; ctx.lineWidth=3; arch(ctx,x-14,y-14,w+28,h+28); ctx.stroke(); return y+h; }
    if(sh==='polaroid'){ ctx.save(); ctx.translate(x+w/2,y+h/2); ctx.rotate(-0.04); shadow(ctx,true,30,14,'rgba(0,0,0,.22)'); ctx.fillStyle='#fff'; ctx.fillRect(-w/2,-h/2,w,h); shadow(ctx,false); pic(ctx,img,-w/2+22,-h/2+22,w-44,h-90,function(){ ctx.beginPath(); ctx.rect(-w/2+22,-h/2+22,w-44,h-90); },t.acc); ctx.fillStyle='rgba(233,211,180,.85)'; ctx.fillRect(-80,-h/2-20,160,42); ctx.restore(); return y+h; }
    pic(ctx,img,x,y,w,h,function(){ rr(ctx,x,y,w,h,sh==='glass'?44:sh==='rect'?28:0); },t.acc); return y+h; }
  function ttSkin(key,sc,i,n,o,P){ var t=TH[key], VW=1080, VH=1920, cv=document.createElement('canvas'); cv.width=VW; cv.height=VH; var ctx=cv.getContext('2d'); ctx.textBaseline='top';
    var first=i===0, lastS=i===n-1&&n>1, light=t.ink!=='#fff';
    if(first){ pic(ctx,P(0),0,0,VW,VH,function(){ ctx.beginPath(); ctx.rect(0,0,VW,VH); },t.dark); var g=ctx.createLinearGradient(0,0,0,VH); g.addColorStop(0,'rgba(0,0,0,.3)'); g.addColorStop(.3,'rgba(0,0,0,.05)'); g.addColorStop(.72,'rgba(0,0,0,.78)'); g.addColorStop(1,'rgba(0,0,0,.9)'); ctx.fillStyle=g; ctx.fillRect(0,0,VW,VH);
      // 틱톡 프로필 목록은 영상 가운데를 3:4로 잘라 보여 주고(위아래 240px씩 잘림) 맨 아래에 조회수를 겹친다. 표지 글은 y 300~1480 안에 둔다
      chip(ctx,o.name||'',M,300,34,'800',FF.g,t.acc,/^series/.test(key)?'#0B0D12':key==='bold'?'#111':(t.acc==='#E9D3B4'||t.acc==='#DDE8A6'||t.acc==='#F1B93A'?t.ink:'#fff'),26,14);
      var fc=fit(ctx,sc.big,VW-M*2,3,[124,110,98,86],t.hw,t.hf), fs2=sc.sub?fit(ctx,sc.sub,VW-M*2,2,[52,46,40],'700',FF.g):null, hh=Math.round(fc.size*1.18)*fc.lines.length+(fs2?70+Math.round(fs2.size*1.4)*fs2.lines.length:40);
      var y=T(ctx,sc.big,M,1470-hh,VW-M*2,3,[fc.size],t.hw,t.hf,'#fff',1.18); box(ctx,M,y+26,150,14,7,t.acc); T(ctx,sc.sub,M,y+70,VW-M*2,2,[52,46,40],'700',FF.g,'#eee',1.4); return cv; }
    if(/^series/.test(key)){ var INK='#0B0D12', ph=lastS?1000:1120, pad2=function(v){ return (v<10?'0':'')+v; };
      ctx.fillStyle=t.bg; ctx.fillRect(0,0,VW,VH); pic(ctx,P(lastS?9:i),0,0,VW,ph,function(){ ctx.beginPath(); ctx.rect(0,0,VW,ph); },t.dark);
      var g1=ctx.createLinearGradient(0,0,0,340); g1.addColorStop(0,'rgba(0,0,0,.45)'); g1.addColorStop(1,'rgba(0,0,0,0)'); ctx.fillStyle=g1; ctx.fillRect(0,0,VW,340);
      var g2=ctx.createLinearGradient(0,ph-460,0,ph); g2.addColorStop(0,rgba(t.bg,0)); g2.addColorStop(1,rgba(t.bg,1)); ctx.fillStyle=g2; ctx.fillRect(0,ph-460,VW,462);
      if(lastS){ var yl=T(ctx,o.name,VW/2,ph+30,VW-M*2,1,[110,96,84],'900',FF.g,t.acc,1.15,'center'); yl=T(ctx,sc.big,VW/2,yl+34,VW-M*2,2,[84,74,64],'800',FF.g,'#fff',1.25,'center'); T(ctx,sc.sub,VW/2,yl+24,VW-M*2,2,[48,42],'600',FF.g,'rgba(255,255,255,.78)',1.4,'center');
        box(ctx,M,VH-400,VW-M*2,130,65,t.acc); one(ctx,'프로필에서 확인하세요',VW/2,VH-400+40,50,'800',FF.g,INK,'center'); return cv; }
      one(ctx,pad2(i)+' / '+pad2(n-2),M,ph+10,44,'800',FF.g,t.acc,'left',4);
      var ys=T(ctx,sc.big,M,ph+96,VW-M*2-60,3,[116,104,92,80],'900',FF.g,'#fff',1.2); box(ctx,M,ys+30,140,12,6,t.acc);
      T(ctx,sc.sub,M,ys+76,VW-M*2-120,3,[54,48,42],'600',FF.g,'rgba(255,255,255,.8)',1.4); return cv; }
    if(lastS){ ctx.fillStyle=t.dark; ctx.fillRect(0,0,VW,VH); if(key==='bold') t.motif(ctx,VW,VH,t);
      var fg=t.dark==='#F2A46B'?'#5A3A28':'#fff'; framePic(ctx,Object.assign({},t,{shape:t.shape==='split'?'rect':t.shape}),P(9),VW/2-330,260,660,t.shape==='arch'?760:660);
      var y=T(ctx,o.name,VW/2,1080,VW-M*2,1,[120,104,90],t.hw,t.hf,fg,1.15,'center'); y=T(ctx,sc.big,VW/2,y+40,VW-M*2,2,[80,70,62],'800',FF.g,fg,1.25,'center'); T(ctx,sc.sub,VW/2,y+24,VW-M*2,2,[48,42],'600',FF.g,fg,1.4,'center');
      box(ctx,M,VH-330,VW-M*2,130,65,t.acc); one(ctx,'프로필에서 확인하세요',VW/2,VH-330+40,50,'800',FF.g,key==='bold'||t.acc==='#E9D3B4'||t.acc==='#DDE8A6'||t.acc==='#F1B93A'?'#111':'#fff','center'); return cv; }
    ctx.fillStyle=t.bg; ctx.fillRect(0,0,VW,VH); t.motif(ctx,VW,VH,t);
    if(t.shape==='split'){ pic(ctx,P(i),0,0,VW,880,function(){ ctx.beginPath(); ctx.rect(0,0,VW,880); },'#2a2a2a'); one(ctx,String(i),M,940,220,'400',FF.b,t.acc); var y=T(ctx,sc.big,M,1200,VW-M*2,3,[110,96,84],'400',FF.b,'#fff',1.18); T(ctx,sc.sub,M,y+30,VW-M*2,2,[52,46],'600',FF.g,'#BDBDBD',1.4); return cv; }
    var tall=t.shape==='arch'?900:t.shape==='circle'?820:820, bottom=framePic(ctx,t,P(i),t.shape==='circle'?130:110,200,t.shape==='circle'?820:860,tall);
    if(key==='chat'){ box(ctx,VW-M-420,130,420,90,45,t.ink); one(ctx,'Q. '+(i)+'번째',VW-M-210,152,40,'800',FF.g,'#fff','center'); }
    else chip(ctx,String(i)+' / '+(n-2),M,110,34,'800',FF.g,key==='poster'?t.acc:t.ink,'#fff',24,12);
    var y0=bottom+100; if(t.shape==='glass'){ shadow(ctx,true,40,16,'rgba(74,53,48,.18)'); box(ctx,M,y0-40,VW-M*2,VH-y0-120,44,'rgba(255,255,255,.82)'); shadow(ctx,false); }
    var ty=T(ctx,sc.big,t.shape==='glass'?M+50:M,y0,VW-M*2-(t.shape==='glass'?100:0),3,[112,100,88,78],t.hw,t.hf,t.ink,1.2); box(ctx,t.shape==='glass'?M+50:M,ty+30,140,14,7,t.acc);
    T(ctx,sc.sub,t.shape==='glass'?M+50:M,ty+76,VW-M*2-100,2,[54,48,42],'600',FF.g,key==='bold'?'#BDBDBD':t.ink,1.4); return cv; }
  function dgSkin(key,B,o,P){ var t=TH[key], SZ=1080, cv=document.createElement('canvas'); cv.width=SZ; cv.height=SZ; var ctx=cv.getContext('2d'); ctx.textBaseline='top';
    if(/^series/.test(key)){ var INK='#0B0D12', x0=70, w0=640;
      pic(ctx,P(0),0,0,SZ,SZ,function(){ ctx.beginPath(); ctx.rect(0,0,SZ,SZ); },t.dark);
      var gh=ctx.createLinearGradient(0,0,SZ,0); gh.addColorStop(0,rgba(t.bg,.97)); gh.addColorStop(.52,rgba(t.bg,.88)); gh.addColorStop(1,rgba(t.bg,.2)); ctx.fillStyle=gh; ctx.fillRect(0,0,SZ,SZ);
      var gv=ctx.createLinearGradient(0,SZ-380,0,SZ); gv.addColorStop(0,rgba(t.bg,0)); gv.addColorStop(1,rgba(t.bg,.95)); ctx.fillStyle=gv; ctx.fillRect(0,SZ-380,SZ,380);
      chip(ctx,(o.name||'')+(o.dong?' · '+o.dong:''),x0,84,32,'800',FF.g,t.acc,INK,24,13);
      var yb=T(ctx,B.big||'',x0,196,w0,4,[104,92,82,72,64],'900',FF.g,'#fff',1.18);
      if(B.em){ var fe=fit(ctx,B.em,w0-56,2,[56,50,44,40],'900',FF.g), eh=Math.round(fe.size*1.3)*fe.lines.length+40, ew=0; ctx.font='900 '+fe.size+'px '+FF.g; fe.lines.forEach(function(l){ ew=Math.max(ew,ctx.measureText(l).width); });
        box(ctx,x0,yb+34,ew+56,eh,18,t.acc); T(ctx,B.em,x0+28,yb+54,w0-56,2,[fe.size],'900',FF.g,INK,1.3); yb+=34+eh; }
      var cx=x0, cyy=yb+34; (B.chips||[]).forEach(function(c){ ctx.font='700 34px '+FF.g; var cw=ctx.measureText(c).width+52; if(cw>w0) return; if(cx+cw>x0+w0){ cx=x0; cyy+=78; } if(cyy>SZ-230) return;
        rr(ctx,cx,cyy,cw,62,31); ctx.fillStyle='rgba(255,255,255,.12)'; ctx.fill(); ctx.strokeStyle='rgba(255,255,255,.4)'; ctx.lineWidth=2; ctx.stroke(); one(ctx,c,cx+26,cyy+14,34,'700',FF.g,'#fff'); cx+=cw+14; });
      ctx.fillStyle='rgba(255,255,255,.18)'; ctx.fillRect(x0,SZ-128,SZ-x0*2,2); one(ctx,'당근에서 단골 맺고 소식 받기',x0,SZ-92,40,'800',FF.g,'#fff'); one(ctx,'→',SZ-x0,SZ-92,40,'800',FF.g,t.acc,'right'); return cv; }
    ctx.fillStyle=t.bg; ctx.fillRect(0,0,SZ,SZ); t.motif(ctx,SZ,SZ,t); var dark=key==='bold'||key==='poster', fg=dark?'#fff':t.ink;
    var px=560, pw=SZ-px-60; if(t.shape==='split'){ pic(ctx,P(0),px,0,SZ-px,SZ,function(){ ctx.beginPath(); ctx.rect(px,0,SZ-px,SZ); },'#2a2a2a'); } else framePic(ctx,t,P(0),px,150,pw,t.shape==='circle'?pw:560);
    var x=70, w=px-110; chip(ctx,(o.name||'')+(o.dong?' · '+o.dong:''),x,80,30,'800',FF.g,t.ink===('#fff')?t.acc:t.ink,dark?'#111':'#fff',22,12);
    var y=T(ctx,B.big||'',x,190,w,4,[92,82,72,64],t.hw,t.hf,fg,1.18);
    if(B.em){ ctx.font='900 50px '+FF.g; var f=fit(ctx,B.em,w-50,2,[52,46,40],'900',FF.g), bh=Math.round(f.size*1.3)*f.lines.length+40; box(ctx,x,y+30,w,bh,18,t.acc); T(ctx,B.em,x+25,y+50,w-50,2,[52,46,40],'900',FF.g,dark||t.acc==='#E9D3B4'||t.acc==='#DDE8A6'||t.acc==='#F1B93A'?'#111':'#fff',1.3); y+=30+bh; }
    var cy=y+30; (B.chips||[]).forEach(function(c){ ctx.font='800 32px '+FF.g; var cw=ctx.measureText(c).width+44; if(x+cw>px-30) return; chip(ctx,c,x,cy,32,'800',FF.g,dark?'#2a2a2a':'#fff',fg,22,12); cy+=72; });
    box(ctx,0,SZ-120,SZ,120,0,t.dark==='#F2A46B'?t.ink:t.dark); one(ctx,'당근에서 단골 맺고 소식 받기  →',SZ/2,SZ-120+38,40,'800',FF.g,'#fff','center'); return cv; }
  // 인스타 스토리(1080×1920): 그날 카드뉴스 표지를 세로 한 장으로. o.mkt 이면 모집용(답장으로 "시안"), 아니면 새 글 알림
  function storySkin(key,text,o,P){ var t=TH[key]||TH.series, VW=1080, VH=1920, cv=document.createElement('canvas'); cv.width=VW; cv.height=VH; var ctx=cv.getContext('2d'); ctx.textBaseline='top';
    var pg=lfCards.parse(text), c0=String((pg[0]||{}).text||'').split(/\s*\|\s*/), big=unstar(c0[0]||o.title||''), sub=unstar(c0[1]||''), INK='#0B0D12', n=pg.length;
    ctx.fillStyle=t.bg; ctx.fillRect(0,0,VW,VH); pic(ctx,P(0),0,0,VW,1240,function(){ ctx.beginPath(); ctx.rect(0,0,VW,1240); },t.dark);
    var g1=ctx.createLinearGradient(0,0,0,420); g1.addColorStop(0,'rgba(0,0,0,.55)'); g1.addColorStop(1,'rgba(0,0,0,0)'); ctx.fillStyle=g1; ctx.fillRect(0,0,VW,420);
    var g2=ctx.createLinearGradient(0,620,0,1240); g2.addColorStop(0,rgba(t.bg,0)); g2.addColorStop(1,rgba(t.bg,1)); ctx.fillStyle=g2; ctx.fillRect(0,620,VW,622);
    chip(ctx,o.mkt?'무료 시안':'새 글',M,250,38,'800',FF.g,t.acc,INK,28,15); one(ctx,o.name||'',VW-M,262,36,'700',FF.g,'rgba(255,255,255,.9)','right');
    var y=T(ctx,big,M,940,VW-M*2,3,[108,96,86,76,68],'900',FF.g,'#fff',1.2); box(ctx,M,y+30,140,12,6,t.acc);
    y=T(ctx,sub,M,y+76,VW-M*2,2,[52,46,42],'600',FF.g,'rgba(255,255,255,.82)',1.4);
    var line=o.mkt?(/사진 3장/.test(big+sub)?'':'사진 3장이면 무료 시안을 보내 드려요'):(n>1?'카드 '+n+'장으로 정리했어요':''), btn=o.mkt?'이 스토리에 "시안"이라고 답장 주세요':'프로필에서 새 글 보기';
    var ly=Math.max(1440,y+56); if(line){ one(ctx,line,M,ly,42,'700',FF.g,'#fff'); ly+=84; }
    var by=Math.max(1540,ly+10); box(ctx,M,by,VW-M*2,116,58,t.acc); one(ctx,btn,VW/2,by+37,42,'800',FF.g,INK,'center');
    if(o.note) one(ctx,o.note,VW/2,by+136,30,'600',FF.g,'rgba(255,255,255,.6)','center');
    return cv; }
  lfCards.story=function(text,o){ o=no(o); return storySkin(o.design&&TH[o.design]?o.design:'series',text,o,picsOf(o)); };
  var baseTT=lfCards.ttFrames, baseDG=lfCards.daangnBanner;
  // 예전 디자인(잡지·정보형 등)을 골라 둔 매장도 새 시리즈 디자인으로 그린다
  function nd(d,o){ return (d&&!/^series/.test(d)&&d!=='basic'&&d!=='auto')?guess(o&&o.kicker,o&&o.name):d; }
  function no(o){ o=o||{}; var d=nd(o.design,o); return d===o.design?o:Object.assign({},o,{design:d}); }
  function picsOf(o){ var pics=(o.pics&&o.pics.length?o.pics:[o.cover,o.last]).filter(Boolean); return function(i){ return pics.length?(i===9?(o.last||pics[pics.length-1]):pics[i%pics.length]):null; }; }
  lfCards.ttFrames=function(text,o){ o=no(o); text=unstar(text); if(!o.design||!TH[o.design]) return baseTT(text,o); var Sc=lfCards.ttScenes(text); if(Sc.length<3) return []; var P=picsOf(o); var L=Sc.map(function(sc,i){ return ttSkin(o.design,sc,i,Sc.length,o,P); }); if(o.credit===true&&lfCards.ttCredit) L.push(lfCards.ttCredit(o)); return L; };
  lfCards.daangnBanner=function(Pp,o){ o=no(o); if(Pp&&Pp.banner){ Pp=Object.assign({},Pp,{banner:Object.assign({},Pp.banner,{big:unstar(Pp.banner.big),em:unstar(Pp.banner.em)})}); } if(!o.design||!TH[o.design]) return baseDG(Pp,o); var B=Pp.banner||{big:Pp.title,em:'',chips:[]}; return dgSkin(o.design,B,o,picsOf(o)); };
  lfCards.ready=function(text){ return document.fonts&&document.fonts.load?Promise.all(FONTS.map(function(f){ return document.fonts.load(f,(String(text||'')+'가나다ABC0123456789 ·→!?/').slice(0,4000)); })).catch(function(){}):Promise.resolve(); };
  // 움직이는 카드: idx(0=표지, 1~=가운데, 마지막=끝) 장의 t(ms) 순간을 그린 캔버스. 정보형부터 지원
  lfCards.animKeys=KEYS.slice();
  lfCards.animFrame=function(key,pages,o,idx,t){ key=nd(key,o); var P=lfCards.parse(pages).slice(0,9); AT=t; try{ return drawSkinOne(key,P,o,idx); } finally { AT=null; } };
  function drawSkinOne(key,P,o,idx){ var sk=S[key], pics=(o.pics&&o.pics.length?o.pics:[o.cover,o.last]).filter(Boolean), n=P.length, mids=P.slice(1,n>2?n-1:n), cnt=mids.length;
    var Pk=function(i){ return pics.length?(i===9?(o.last||pics[pics.length-1]):pics[i%pics.length]):null; };
    var cv=document.createElement('canvas'); cv.width=W; cv.height=H; var ctx=cv.getContext('2d'); ctx.textBaseline='top';
    o._n=n; o._cover=String(P[0].text||'').split(/\s*\|\s*/)[0]; var labs=mids.map(function(p){ return p.label; });
    var sp=function(p){ var s=split(p.text); s.label=p.label; s.raw=p.text; s.labels=labs; return s; };
    if(idx===0) sk.cover(ctx,sp(P[0]),o,Pk); else if(idx<=cnt){ sk.mid(ctx,sp(mids[idx-1]),idx-1,cnt,o,Pk); } else sk.last(ctx,sp(P[n-1]),o,Pk);
    return cv; }
  lfCards.designs=KEYS.map(function(k){ return {key:k,name:S[k].name}; });
  lfCards.guessDesign=guess;
  lfCards.render=function(pages,o){ o=no(o); var key=o.design==='auto'||!o.design?null:o.design; if(!key||!S[key]) return base(unstar(pages),o);
    var P=lfCards.parse(pages); if(P.length<2) return Promise.reject(new Error('장별 문구가 없어 카드를 만들 수 없어요.'));
    var ready=document.fonts&&document.fonts.load?Promise.all(FONTS.map(function(f){ return document.fonts.load(f,(String(pages)+(o.name||'')+(o.kicker||'')+(o.insta||'')+'가나다ABC0123456789 ·→!?/').slice(0,3000)); })).catch(function(){}):Promise.resolve();
    return ready.then(function(){ return base('1 x / 2 x',Object.assign({},o,{credit:true})).then(function(B){ var L=drawSkin(key,P.slice(0,9),o); if(o.credit!==false) L.push(B[B.length-1]); return L; }); }); };
})();
