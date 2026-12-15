import numpy as np,glob
from PIL import Image
P="/Users/abbasamiraslanov/Desktop/mcpvideokurgu/04_projects/"
def load_render(f):
    a=np.array(Image.open(glob.glob(f)[0]).convert("RGB")).astype(int);al=(a.max(2)>40)
    return a,al
def load_ref(f):
    a=np.array(Image.open(f).convert("RGBA")).astype(int);return a[...,:3],a[...,3]>128
def crop(a,al):
    ys,xs=np.where(al);return a[ys.min():ys.max()+1,xs.min():xs.max()+1],al[ys.min():ys.max()+1,xs.min():xs.max()+1]
def classes(a,al):
    r,g,b=a[...,0],a[...,1],a[...,2]
    red=al&(r>150)&(g<90)&(b<90); blue=al&(b>110)&(r<90); white=al&(r>200)&(g>200)&(b>200)
    return red,blue,white
def name_rows(m,y0):
    cnt=m[y0:].sum(1);mx=cnt.max();rows=np.where(cnt>mx*0.15)[0]+y0;return rows.min(),rows.max()
def stacked(a,al,namecol):
    a,al=crop(a,al);W=a.shape[1];red,blue,white=classes(a,al)
    rb=np.where(red.sum(1)>W*.02)[0].max()
    nm=blue if namecol=="blue" else white
    t,b=name_rows(nm,rb+3)
    cols=np.where(nm[rb+3:].any(0))[0]
    return dict(W=W,cap_pct=round(100*( (b-t+1) if True else 0)/W,3),gap_pct=round(100*(t-rb)/W,3),namew_pct=round(100*(cols.max()-cols.min())/W,2),namecx_off_pct=round(100*((cols.max()+cols.min())/2-W/2)/W,2),H=a.shape[0])
for lab,rf,rr in [("K32 stacked",P+"S5/LOGO/K32.png","R01*.tif"),("K26 stacked",P+"S5/LOGO/K26.png","R04*.tif")]:
    A,AL=load_ref(rf);B,BL=load_render(rr)
    print(lab,"REF",stacked(A,AL,"blue"));print(lab,"NEW",stacked(B,BL,"blue"))
def yatay(a,al,namecol):
    a,al=crop(a,al);red,blue,white=classes(a,al);nm=blue if namecol=="blue" else white
    # logo rows = rows with red; name = rows below last red row
    rb=np.where(red.any(1))[0].max();logo=al[:rb+1];xs=np.where(logo.any(0))[0];LW=xs.max()-xs.min()+1
    t,b=name_rows(nm,rb+3);cols=np.where(nm[rb+3:].any(0))[0]
    occ=red.any(0)|blue[:rb+1].any(0);xx=np.where(occ)[0];gp=np.where(np.diff(xx)>LW*.01)[0];wl=xx[gp[0]+1] if len(gp) else xx.min();wr=xx.max()
    return dict(LW=LW,cap_pct=round(100*(b-t+1)/LW,3),gap_pct=round(100*(t-rb)/LW,3),namew_pct=round(100*(cols.max()-cols.min()+1)/LW,2),name_cx_minus_wm_cx_pct=round(100*((cols.max()+cols.min())/2-(wl+wr)/2)/LW,2))
A,AL=load_ref(P+"sinav-yildiz_kitap-fuari/05_assets/logo/std/YSK_yatay_ref_C.png");print("YSK ref C",yatay(A,AL,"blue"))
B,BL=load_render("R03*.tif");print("K32 yatay NEW",yatay(B,BL,"blue"))
# bottom logo position (1080 and 4K)
for f,k in [("T03*.tif",1),("T07*f60_*.tif",2)]:
    a,al=load_render(f);ys,xs=np.where(al[1500*k:])
    print(f,"bbox x",xs.min()/k,xs.max()/k,"w",(xs.max()-xs.min()+1)/k,"y",(ys.min()+1500*k)/k,(ys.max()+1500*k)/k,"cx",(xs.min()+xs.max())/2/k)
