import sys
G,W,I="#1b2430","#ffffff","#7fc3e8"
OUT="M0 88L62 82L88 92C92 44 134 28 168 44C202 62 204 108 184 146L200 206L230 272L204 274L214 328L180 328L172 374L132 378L92 424L48 450L0 458Z"
EAR="M112 98C114 72 138 60 156 70C174 82 174 106 164 128L140 112Z"
MASK="M30 306L34 246L64 222L146 184L140 222L112 250L68 262L50 306Z"
EYE="M62 246L124 210Q122 236 98 246Q80 252 62 246Z"
NOSE="M0 292L46 298L34 326L0 350Z"
MOUTH="M0 348L0 372Q28 398 78 380"
SPOTS=["M0 104L15 128L0 158Z","M40 108L64 112L56 146L36 136Z","M84 124L110 134L98 164L80 154Z","M28 166L50 164L44 196L26 200Z"]
CHEEK=["M176 214L190 238L180 262L166 240Z","M158 284L176 292L168 318L150 308Z"]
SIDE="M184 146L200 206L230 272L204 274L214 328L180 328L172 374L132 378L92 424L48 450L0 458L0 424L54 414L104 378L138 330L150 262L168 200Z"
def p(d,f,extra=""): return f'<path d="{d}" fill="{f}" {extra}/>'
def half(body,fill,mark,shade,iris,line,nose):
    s=p(OUT,fill)+p(SIDE,shade)+p(EAR,mark)+p(MASK,mark)+p(EYE,iris)+f'<circle cx="94" cy="232" r="10" fill="{mark}"/>'
    s+=p(NOSE,nose)+p(MOUTH,"none",f'stroke="{line}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"')
    return s+"".join(p(d,mark) for d in SPOTS+CHEEK)
def svg(l,r,edge):
    o=f'<path d="{OUT}" fill="{edge}" stroke="{edge}" stroke-width="30" stroke-linejoin="round"/>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><g transform="translate(256 6)"><g transform="scale(-1 1)">{o}</g>{o}<g transform="scale(-1 1)">{l}</g>{r}</g></svg>'
light=half("",W,G,I,I,G,G)
dark=half("",G,W,"#33445a",G,W,W).replace(p(EYE,G),p(EYE,I)).replace(f'r="10" fill="{W}"',f'r="10" fill="{G}"')
out=sys.argv[1]
for n,(a,b) in {"1-svetlyy":(light,light),"2-tyomnyy":(dark,dark),"3-dve-storony":(light,dark)}.items():
    open(f"{out}/{n}.svg","w",encoding="utf8").write(svg(a,b,G))
