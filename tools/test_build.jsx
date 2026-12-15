app.beginSuppressDialogs();
var LOG=new File("/private/tmp/claude-501/s/912959051399/scratchpad/t1/test1.log");LOG.encoding="UTF-8";LOG.open("w");function L(s){LOG.write(s+"\n");}
try{
 if(app.project.file!=null&&String(app.project.file.fsName).indexOf("scratchpad")<0){L("ABORT user project open");}
 else{
 if(app.project.file!=null||app.project.numItems>0) app.project.close(CloseOptions.DO_NOT_SAVE_CHANGES);
 app.newProject(); try{app.project.workingSpace="sRGB IEC61966-2.1";}catch(e){}
 $.global.SINAV_LOGO_NO_UI=true; $.evalFile(new File("/Users/abbasamiraslanov/Desktop/mcpvideokurgu/_github/sinav-logo-panel/Sinav_Logo_Panel.jsx")); var A=$.global.SinavLogoAPI;
 var K={};var ks=A.kurumlar();for(var i=0;i<ks.length;i++)K[ks[i].id]=ks[i];
 function P(id,extra){var k=K[id];var p={type:k.type,name:k.name,adres:k.adres,tel:k.tel,adrSize:k.adres_size,mode:"renkli",dur:3};for(var x in extra)p[x]=extra[x];return p;}
 function C(name,w,h,fps,dur){var c=app.project.items.addComp(name,w,h,1,dur||10,fps||60);c.openInViewer();return c;}
 function act(c){c.openInViewer(); }
 var c,r;
 // 1) K32 Yenimahalle Kolej stacked + yatay, 1080x1920
 c=C("T01_K32_stacked_1080",1080,1920); r=A.add(P("K32",{layout:"stacked"})); L("T01 "+r);
 c=C("T02_K32_yatay_1080",1080,1920); r=A.add(P("K32",{layout:"yatay"})); L("T02 "+r);
 // 2) K43 Emirler IK yatay with VIP (bottom logo, white) 1080
 c=C("T03_K43_alt_1080",1080,1920); r=A.alt(P("K43",{})); L("T03 "+r);
 // 3) K26 two-line, stacked + yatay 1080
 c=C("T04_K26_stacked_1080",1080,1920); r=A.add(P("K26",{layout:"stacked"})); L("T04 "+r);
 c=C("T05_K26_yatay_1080",1080,1920); r=A.add(P("K26",{layout:"yatay"})); L("T05 "+r);
 // 4) eagle only
 c=C("T06_KARTAL_1080",1080,1920); r=A.add({type:"KARTAL",name:"",mode:"renkli"}); L("T06 "+r);
 // 5) 4K: outro with address + phone, bottom logo fades out before it
 c=C("T07_K32_outro_4K",2160,3840,60,8); c.time=4; r=A.outro(P("K32",{dur:3})); L("T07o "+r); c.time=0; r=A.alt(P("K32",{})); L("T07a "+r);
 // 6) reference comparisons at the size of the house PNGs (stacked K32.png 3300 wide, yatay K43_W.png 2600 wide)
 c=C("R01_K32_stacked_3300",3840,3840,25,2); r=A.add(P("K32",{layout:"stacked",width:3300/2})); L("R01 "+r);
 c=C("R02_K43_yatayW_2600",3840,1200,25,2); r=A.add(P("K43",{layout:"yatay",mode:"beyaz",width:2600/0.625})); L("R02 "+r);
 c=C("R03_K32_yatayC_2600",3840,1200,25,2); r=A.add(P("K32",{layout:"yatay",width:2600/0.625})); L("R03 "+r);
 c=C("R04_K26_stacked_3300",3840,3840,25,2); r=A.add(P("K26",{layout:"stacked",width:3300/2})); L("R04 "+r);
 // 7) every type, stacked + yatay, one 4000x4800 sheet
 var T=["KOLEJ","IK","AL","ALF","OKUL","ORTA","ANA","ILK","KOK","SINAV","KARTAL"],cols=4,cw=1000,ch=640,n=0;
 c=C("S01_ALL_TYPES",4000,4480,25,2); var bg=c.layers.addSolid([0.55,0.56,0.6],"BG",4000,4480,1,2); 
 var y="",modes=["renkli","beyaz"];
 for(var t=0;t<T.length;t++){for(var l=0;l<2;l++){ if((T[t]=="KOK"&&l==0)||(T[t]=="KARTAL"&&l==1))continue;
   r=A.add({type:T[t],layout:l?"yatay":"stacked",name:(T[t]=="SINAV"||T[t]=="KARTAL")?"":"ÖRNEKKÖY",mode:(n%3==2)?"beyaz":"renkli",width:(l?720:520)/2.0833}); 
   var ly=c.layer(1); var gx=(n%cols)*cw+cw/2, gy=Math.floor(n/cols)*ch+ch/2; ly.transform.position.setValue([2000+gx-2000, 2240+gy-2240]); ly.transform.position.setValue([gx, gy]); n++; L("S "+T[t]+" "+r);}}
 app.project.save(new File("/private/tmp/claude-501/s/912959051399/scratchpad/t1/test1.aep")); L("saved");}
}catch(e){L("ERR "+String(e.message)+" L"+e.line);}
LOG.close();
