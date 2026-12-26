import numpy as np;from PIL import Image;from scipy.ndimage import gaussian_filter as gf
i=np.asarray(Image.open('/home/user/makehumancommunity/makehuman/makehuman/data/eyes/materials/brown_eye.png').convert('RGBA')).astype(float)/255
yy,xx=np.mgrid[:1024,:1024]
for g,c1,c2 in(('m',(.20,.10,.045),(.50,.29,.13)),('f',(.13,.17,.10),(.46,.50,.27))):
    o=i.copy();l=o[...,:3].mean(-1,keepdims=True);o[...,:3]=np.clip(l+(o[...,:3]-l)*.45+.10,0,1)
    for cx,cy in((353*2.048,148*2.048),(146*2.048,354*2.048)):
        r=np.hypot(xx-cx,yy-cy)/(58*2.048);a=np.arctan2(yy-cy,xx-cx);k=np.random.default_rng(1).normal(size=720);k=np.convolve(np.tile(k,3),np.ones(3)/3,'same')[720:1440];s=k[((a+np.pi)/2/np.pi*719).astype(int)]
        t=np.clip(.55+.38*s-.55*np.abs(r-.62)+.35*(yy-cy)/118,0,1)[...,None];c=np.array(c1)*(1-t)+np.array(c2)*t;c=c*(1-.85*np.clip((r-.80)/.2,0,1)[...,None]);p=np.clip((r-.36)/.05,0,1)[...,None];c=c*p+.01*(1-p)
        m=np.clip((1.02-r)/.05,0,1)[...,None];o[...,:3]=o[...,:3]*(1-m)+c*m
        b=np.clip((.17-np.hypot(xx-cx+30,yy-cy+36)/118)/.04,0,1)[...,None]+.35*np.clip((.10-np.hypot(xx-cx-34,yy-cy-30)/118)/.05,0,1)[...,None];o[...,:3]=np.clip(o[...,:3]+b,0,1)
    Image.fromarray((o*255).astype('uint8')).save(f'olho-{g}.png')
