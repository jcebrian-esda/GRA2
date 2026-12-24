// raster de la sala y reproyeccion de fotogramas clave.  gcc -O3 -march=native -ffast-math -fopenmp -shared -fPIC rep.c -o rep.so -lm
#include <math.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#include <omp.h>
typedef struct{double m[12],f,cx,cy;}Cam;           // mundo->camara; mira a -z, y arriba
static inline void tr(const double*m,const float*p,float*o){for(int i=0;i<3;i++)o[i]=(float)(m[4*i]*p[0]+m[4*i+1]*p[1]+m[4*i+2]*p[2]+m[4*i+3]);}
// q = 1/z (0 = nada), id = objeto
void raster(const float*V,const int32_t*I,int n,const double*C,const double*O,int w,int h,int ss,float*Q,int16_t*D){
  Cam c;memcpy(&c,C,sizeof c);int W=w*ss,H=h*ss;double F=c.f*ss,cx=c.cx*ss,cy=c.cy*ss;const float N=.03f;
  float*S=malloc((size_t)n*2*10*sizeof(float));int32_t*ID=malloc((size_t)n*2*sizeof(int32_t));int m=0;
  for(int i=0;i<n;i++){float P[3][3];const double*T=O+12*I[i];for(int k=0;k<3;k++){float q[3];tr(T,V+9*(size_t)i+3*k,q);tr(c.m,q,P[k]);P[k][2]=-P[k][2];}
    float R[4][3];int r=0;for(int k=0;k<3;k++){float*a=P[k],*b=P[(k+1)%3];if(a[2]>=N)memcpy(R[r++],a,12);if((a[2]>=N)!=(b[2]>=N)){float t=(N-a[2])/(b[2]-a[2]);for(int j=0;j<3;j++)R[r][j]=a[j]+t*(b[j]-a[j]);r++;}}
    for(int k=2;k<r;k++){int e[3]={0,k-1,k};float*s=S+10*(size_t)m;int fuera=0;float x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(int j=0;j<3;j++){float*a=R[e[j]];s[3*j]=cx+F*a[0]/a[2];s[3*j+1]=cy-F*a[1]/a[2];s[3*j+2]=1/a[2];x0=fminf(x0,s[3*j]);x1=fmaxf(x1,s[3*j]);y0=fminf(y0,s[3*j+1]);y1=fmaxf(y1,s[3*j+1]);}
      if(x1<0||y1<0||x0>W||y0>H)fuera=1;if(!fuera){ID[m]=I[i];m++;}}}
  memset(Q,0,(size_t)W*H*4);memset(D,255,(size_t)W*H*2);
  #pragma omp parallel for schedule(dynamic,1)
  for(int b=0;b<16;b++){int b0=H*b/16,b1=H*(b+1)/16;
    for(int i=0;i<m;i++){float*s=S+10*(size_t)i;double x0=s[0],y0=s[1],x1=s[3],y1=s[4],x2=s[6],y2=s[7];
      double lo=fmin(y0,fmin(y1,y2)),hi=fmax(y0,fmax(y1,y2));int a=(int)ceil(fmax(lo-.5,b0)),z=(int)floor(fmin(hi-.5,b1-1));if(a>z)continue;
      double A=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(fabs(A)<1e-9)continue;double iA=1/A;
      double gx=((s[5]-s[2])*(y2-y0)-(s[8]-s[2])*(y1-y0))*iA,gy=((s[8]-s[2])*(x1-x0)-(s[5]-s[2])*(x2-x0))*iA,g0=s[2]-gx*x0-gy*y0;
      for(int y=a;y<=z;y++){double Y=y+.5,l=1e18,r=-1e18;double X[3]={x0,x1,x2},YY[3]={y0,y1,y2};
        for(int k=0;k<3;k++){int j=(k+1)%3;double ya=YY[k],yb=YY[j];if((ya<=Y&&yb>Y)||(yb<=Y&&ya>Y)){double x=X[k]+(Y-ya)*(X[j]-X[k])/(yb-ya);if(x<l)l=x;if(x>r)r=x;}}
        if(l>r)continue;int xa=(int)ceil(fmax(l-.5,0)),xb=(int)floor(fmin(r-.5,W-1));float*q=Q+(size_t)y*W;int16_t*d=D+(size_t)y*W;float v=(float)(g0+gy*Y+gx*(xa+.5)),g=(float)gx;int16_t id=(int16_t)ID[i];
        for(int x=xa;x<=xb;x++){float u=v+g*(x-xa);if(u>q[x]){q[x]=u;d[x]=id;}}}}}
  free(S);free(ID);}
static void inv(const double*m,double*o){double a=m[0],b=m[1],c=m[2],d=m[4],e=m[5],f=m[6],g=m[8],h=m[9],i=m[10],D=1/(a*(e*i-f*h)-b*(d*i-f*g)+c*(d*h-e*g));
  o[0]=(e*i-f*h)*D;o[1]=(c*h-b*i)*D;o[2]=(b*f-c*e)*D;o[4]=(f*g-d*i)*D;o[5]=(a*i-c*g)*D;o[6]=(c*d-a*f)*D;o[8]=(d*h-e*g)*D;o[9]=(b*g-a*h)*D;o[10]=(a*e-b*d)*D;
  for(int k=0;k<3;k++)o[4*k+3]=-(o[4*k]*m[3]+o[4*k+1]*m[7]+o[4*k+2]*m[11]);}
static void mul(const double*a,const double*b,double*o){for(int i=0;i<3;i++)for(int j=0;j<4;j++)o[4*i+j]=a[4*i]*b[j]+a[4*i+1]*b[4+j]+a[4*i+2]*b[8+j]+(j==3?a[4*i+3]:0);}
static inline void cub(float t,float*w){float a=-.5f;w[0]=a*t*(1-t)*(1-t)*1.f;w[0]=((a*(t+1)-5*a)*(t+1)+8*a)*(t+1)-4*a;w[1]=((a+2)*t-(a+3))*t*t+1;float s=1-t;w[2]=((a+2)*s-(a+3))*s*s+1;w[3]=1-w[0]-w[1]-w[2];}
static inline void muestra(const uint8_t*K,int w,int h,float u,float v,int cubica,float*o){u-=.5f;v-=.5f;int x=(int)floorf(u),y=(int)floorf(v);float a=u-x,b=v-y;o[0]=o[1]=o[2]=0;
  if(cubica&&x>=1&&y>=1&&x<w-2&&y<h-2){float X[4],Y[4];cub(a,X);cub(b,Y);for(int j=0;j<4;j++){const uint8_t*p=K+3*((size_t)(y+j-1)*w+x-1);float r0=0,r1=0,r2=0;for(int i=0;i<4;i++){r0+=X[i]*p[3*i];r1+=X[i]*p[3*i+1];r2+=X[i]*p[3*i+2];}o[0]+=Y[j]*r0;o[1]+=Y[j]*r1;o[2]+=Y[j]*r2;}return;}
  for(int j=0;j<2;j++)for(int i=0;i<2;i++){int X=x+i<0?0:x+i>w-1?w-1:x+i,Y=y+j<0?0:y+j>h-1?h-1:y+j;const uint8_t*p=K+3*((size_t)Y*w+X);float q=(i?a:1-a)*(j?b:1-b);for(int k=0;k<3;k++)o[k]+=q*p[k];}}
// nk claves: imagen (o NULL), Q a doble resolucion, D, camara, objetos, peso. H8 = mascara de huecos
long warp(int w,int h,const double*C,const double*O,const float*Q,const int16_t*D,int no,int nk,const uint8_t**K,const float**QK,const int16_t**DK,const double*CK,const double*OK,const float*wk,uint8_t*out,uint8_t*H8){
  Cam c;memcpy(&c,C,sizeof c);double ci[12]={0};inv(c.m,ci);double*M=malloc(sizeof(double)*12*no*nk);Cam*cc=malloc(sizeof(Cam)*nk);
  for(int k=0;k<nk;k++){memcpy(&cc[k],CK+15*k,sizeof(Cam));for(int o=0;o<no;o++){double io[12]={0},a[12],b[12];inv(O+12*o,io);mul(OK+12*((size_t)k*no+o),io,a);mul(cc[k].m,a,b);mul(b,ci,M+12*((size_t)k*no+o));}}
  int W=2*w;long hue=0;
  #pragma omp parallel for schedule(dynamic,8) reduction(+:hue)
  for(int y=0;y<h;y++)for(int x=0;x<w;x++){size_t i0=(size_t)2*y*W+2*x;size_t ix[4]={i0,i0+1,i0+W,i0+W+1};float a=1e9,b=0,s=0;int igual=1;for(int j=0;j<4;j++){float q=Q[ix[j]];a=fminf(a,q);b=fmaxf(b,q);s+=q;if(D[ix[j]]!=D[ix[0]])igual=0;}
    int ns=(igual&&a>0&&(b-a)<.012f*b)?1:4;float A[3]={0,0,0};int fallo=0;
    for(int j=0;j<ns;j++){float q=ns==1?s*.25f:Q[ix[j]];int id=D[ix[j]];if(id<0||q<=0){continue;}
      float px=ns==1?x+.5f:x+.25f+.5f*(j&1),py=ns==1?y+.5f:y+.25f+.5f*(j>>1);float z=1/q,P[3]={(float)((px-c.cx)/c.f)*z,(float)((c.cy-py)/c.f)*z,-z};float R[3]={0,0,0},T=0;int lim=0;
      for(int k=0;k<nk;k++){if(k==2&&lim)break;float g[3];tr(M+12*((size_t)k*no+id),P,g);float zk=-g[2];if(zk<.03f)continue;float u=(float)(cc[k].cx+cc[k].f*g[0]/zk),v=(float)(cc[k].cy-cc[k].f*g[1]/zk);if(u<.5f||v<.5f||u>w-.5f||v>h-.5f)continue;
        int X=(int)(2*u),Y=(int)(2*v);const float*qk=QK[k];float qz=1/zk,c0=qk[(size_t)Y*W+X];if(qz<c0*.985f||DK[k][(size_t)Y*W+X]!=id&&qz<c0*.998f)continue;   // tapado en la clave
        int limpio=1;for(int dy=-2;dy<=2&&limpio;dy+=2)for(int dx=-2;dx<=2;dx+=2){int XX=X+dx,YY=Y+dy;if(XX<0||YY<0||XX>=W||YY>=2*h)continue;float t=qk[(size_t)YY*W+XX];if(t>qz*1.02f||t<qz*.96f){limpio=0;break;}}
        lim|=limpio;float r=z/zk;r=r>1?1:r;r*=r;float bo=fminf(fminf(u,w-u),fminf(v,h-v))*(1.f/170.f);bo=bo>1?1:bo;bo=bo*bo*(3-2*bo)+.002f;float p=wk[k]*(limpio?1.f:.03f)*(.15f+.85f*r)*bo;
        if(K[k]){float col[3];muestra(K[k],w,h,u,v,limpio||ns==1,col);for(int e=0;e<3;e++)R[e]+=p*col[e];}T+=p;}
      if(T<=0){fallo++;continue;}for(int e=0;e<3;e++)A[e]+=R[e]/T/ns;}
    if(H8)H8[(size_t)y*w+x]=fallo*255/ns;if(fallo){hue++;if(fallo<ns)for(int e=0;e<3;e++)A[e]*=(float)ns/(ns-fallo);}
    if(out)for(int e=0;e<3;e++){float v=A[e]+.5f;out[3*((size_t)y*w+x)+e]=v<0?0:v>255?255:(uint8_t)v;}}
  free(M);free(cc);return hue;}
