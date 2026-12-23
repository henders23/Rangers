from ink import *
n=sys.argv[1];C=lambda *a:np.array(a,np.float32)
if n in('van','vanrear'):
    c,k,m=ship(n);h,w=m.shape;mk=json.load(open(f'p/{n}.json'))
    bg=space(h,w,5,C(24,88,100),C(80,178,166),lambda u,v:((.0+u*.7+(v)*.6-.75)*1.2) if n=='van' else (.55-u*.8+(.5-v)*.5))
    f=np.zeros((h,w),np.float32);g=f.copy();y,x=grid(h,w)
    V=n=='van';dx=np.mean([mk[f'b{i}'][0]-mk[f'a{i}'][0] for i in range(10)])*w;dy=np.mean([mk[f'b{i}'][1]-mk[f'a{i}'][1] for i in range(10)])*h
    A=np.arctan2(dy,dx)
    for i in range(10):
        a=mk[f'a{i}'];x0,y0=a[0]*w,a[1]*h
        if V: f=np.maximum(f,flame((h,w),x0,y0,A,900,40,i+3,.9))
        else: g=np.maximum(g,np.maximum(flame((h,w),x0,y0,A,900,44,i+3,.5)*1.0,np.clip(1.15-np.hypot(x-x0,y-y0)/62,0,1)))
    out=over(heat(bg,f),c,k,m) if V else heat(over(bg,c,k,m),g)
elif n=='convoy':
    c,k,m=ship(n,tint=(C(104,140,156),C(34,54,78),C(196,216,214)),rim=C(120,96,150),seed=4);h,w=m.shape
    bg=space(h,w,9,C(52,44,86),C(130,84,120),lambda u,v:.62-np.hypot(u-.55,(v-.45)*.8)*1.1)
    out=over(bg,c,k,m)
elif n=='gate':
    c,k,m=ship(n,seed=6);h,w=m.shape;y,x=grid(h,w)
    bg=space(h,w,12,C(24,80,96),C(70,160,156),lambda u,v:.25+.5*(u-.5)-.4*v)
    r=np.hypot(x-w*.68,y-h*1.42)/(h*.86);disc=np.clip((1-r)*h*.86/2,0,1)
    ln=np.clip(((x-w*.6)*-.55+(h*.75-y)*.83)/(h*.8)+.55,0,1)*np.clip(1.4-r*.6,0,1);land=noise(h,w,200,3)+.5*noise(h,w,70,4)
    pc=mix(np.broadcast_to(C(18,40,58),(h,w,3)),C(214,120,52),dots(np.clip(ln*1.2,0,1),13));pc=mix(pc,C(243,196,110),dots(np.clip((ln-.35)*1.5,0,1)*(land>.2),13))
    pc=mix(pc,C(20,18,24),np.clip(1-np.abs(land-.2)*22,0,1)*.9);edge=np.clip(1-np.abs(1-r)*h*.86/7,0,1)
    bg=mix(bg,pc,disc);d=L(n,'depth')[...,2];hole=N.gaussian_filter((d>.5).astype(np.float32),26);
    bg=mix(bg,C(110,226,222),dots(np.clip(hole*1.1-.12,0,.8),13));bg=mix(bg,C(255,226,160),edge)
    out=over(bg,c,k,m)
save(out,'t_'+n)
