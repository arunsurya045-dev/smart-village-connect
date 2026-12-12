#!/usr/bin/env python3
"""Smart Village Connect ER diagram v2 - grid layout, clean routing (Pillow)."""
from PIL import Image, ImageDraw, ImageFont
import os

OUT = r"D:\project\Smart_Village_ER_Diagram.png"
W, H = 4600, 3250
BG = (250, 251, 249)
INK = (30, 41, 32)
MUTED = (95, 105, 100)

img = Image.new("RGB", (W, H), BG)
d = ImageDraw.Draw(img)

def font(size, bold=False):
    cands = ([r"C:\Windows\Fonts\arialbd.ttf", r"C:\Windows\Fonts\segoeuib.ttf"] if bold else []) + \
            [r"C:\Windows\Fonts\arial.ttf", r"C:\Windows\Fonts\segoeui.ttf"]
    for c in cands:
        if os.path.exists(c):
            try: return ImageFont.truetype(c, size)
            except Exception: pass
    return ImageFont.load_default()

F_TITLE = font(56, True); F_SUB = font(28)
F_EHEAD = font(32, True); F_ATTR = font(26); F_ATTRK = font(26, True)
F_REL = font(24, True); F_CARD = font(26, True); F_FOOT = font(24)

E = {
    "villages": ([("id","PK"),("name",""),("slug","UK"),("district",""),("description",""),("settings","JSON"),("created_at","")], (46,125,50)),
    "users": ([("id","PK"),("auth_uid","UK"),("email","UK"),("full_name",""),("phone","?"),("avatar_url","?"),("created_at","")], (25,118,210)),
    "village_admins": ([("id","PK"),("user_id","FK"),("village_id","FK"),("role",""),("granted_at","")], (25,118,210)),
    "notifications": ([("id","PK"),("recipient_id","FK"),("village_id","FK?"),("type","enum"),("message",""),("is_read","bool"),("created_at","")], (74,85,104)),
    "bus_routes": ([("id","PK"),("village_id","FK"),("route_name",""),("stop",""),("schedule",""),("status","enum"),("created_at","")], (123,31,162)),
    "workers": ([("id","PK"),("village_id","FK"),("name",""),("service",""),("contact","?"),("published","bool"),("created_at","")], (123,31,162)),
    "announcements": ([("id","PK"),("village_id","FK"),("title",""),("body",""),("published_by","FK"),("created_at","")], (123,31,162)),
    "audit_logs": ([("id","PK"),("actor_id","FK?"),("village_id","FK?"),("action",""),("entity",""),("entity_id","FK?"),("created_at","")], (74,85,104)),
    "blood_donors": ([("id","PK"),("village_id","FK"),("user_id","FK?"),("name",""),("blood_group","enum"),("phone","private"),("available","bool"),("consent","bool"),("created_at","")], (183,28,28)),
    "blood_requests": ([("id","PK"),("village_id","FK"),("requester",""),("blood_group","enum"),("urgency","enum"),("status","enum"),("donor_id","FK?"),("created_at","")], (183,28,28)),
    "jobs": ([("id","PK"),("village_id","FK"),("employer_id","FK?"),("title",""),("description",""),("closing_date",""),("created_at","")], (230,126,34)),
    "applications": ([("id","PK"),("job_id","FK"),("applicant_name",""),("contact",""),("resume_ref","?"),("status","enum"),("created_at","")], (230,126,34)),
    "issues": ([("id","PK"),("village_id","FK"),("reporter_id","FK?"),("reporter_name",""),("type","enum"),("description",""),("status","enum"),("created_at",""),("updated_at","")], (198,40,40)),
    "comments": ([("id","PK"),("issue_id","FK"),("user_id","FK"),("body",""),("created_at","")], (198,40,40)),
    "polls": ([("id","PK"),("village_id","FK"),("question",""),("created_by","FK"),("closes_at","?"),("created_at","")], (198,40,40)),
    "poll_votes": ([("id","PK"),("poll_id","FK"),("option",""),("voter_id","FK"),("created_at","")], (198,40,40)),
    "service_providers": ([("id","PK"),("village_id","FK"),("user_id","FK"),("service",""),("available","bool"),("created_at","")], (0,131,143)),
    "service_bookings": ([("id","PK"),("village_id","FK"),("resident_id","FK?"),("provider_id","FK"),("service",""),("requested_time","?"),("status","enum"),("created_at","")], (0,131,143)),
}

GRID = [
    ["villages", "users", "village_admins", "notifications"],
    ["bus_routes", "workers", "announcements", "audit_logs"],
    ["blood_donors", "blood_requests", "jobs", "applications"],
    ["issues", "comments", "polls", "poll_votes"],
    ["service_providers", "service_bookings", None, None],
]
COLS, ROWS = 4, 5
BOX_W = 820; HEAD_H = 62; LINE_H = 36
X0, Y0, DX, DY = 90, 210, 1170, 590

def box_h(n): return HEAD_H + n*LINE_H + 18
boxes, cell = {}, {}
for r, row in enumerate(GRID):
    for c, name in enumerate(row):
        if not name: continue
        x, y = X0 + c*DX, Y0 + r*DY
        boxes[name] = (x, y, x+BOX_W, y+box_h(len(E[name][0])))
        cell[name] = (r, c)

# corridors
vcorr = [40] + [X0 + c*DX + BOX_W + 175 for c in range(COLS-1)] + [X0 + (COLS-1)*DX + BOX_W + 90]
hcorr = [Y0 - 55] + [Y0 + r*DY + 560 for r in range(ROWS-1)]

def nearest(v, lst): return min(lst, key=lambda z: abs(z-v))

def anchor(name, side):
    x1,y1,x2,y2 = boxes[name]
    return {"right":(x2,(y1+y2)//2), "left":(x1,(y1+y2)//2),
            "top":((x1+x2)//2,y1), "bottom":((x1+x2)//2,y2)}[side]

REL = [
    ("villages","village_admins","1","N","manned by"),
    ("users","village_admins","1","N","admin of"),
    ("villages","bus_routes","1","N","publishes"),
    ("villages","workers","1","N","lists"),
    ("villages","announcements","1","N","posts"),
    ("villages","blood_donors","1","N","has donors"),
    ("villages","blood_requests","1","N","raises"),
    ("blood_requests","blood_donors","N","0..1","matched to"),
    ("villages","jobs","1","N","has jobs"),
    ("jobs","applications","1","N","receives"),
    ("villages","service_providers","1","N","enlists"),
    ("service_providers","service_bookings","1","N","receives"),
    ("villages","issues","1","N","tracks"),
    ("issues","comments","1","N","discussed in"),
    ("villages","polls","1","N","runs"),
    ("polls","poll_votes","1","N","collects"),
    ("users","notifications","1","N","receives"),
    ("users","audit_logs","1","N","performs"),
    ("users","comments","1","N","writes"),
    ("users","poll_votes","1","N","votes in"),
    ("users","service_bookings","1","N","books"),
]

def route(a, b):
    ra, ca = cell[a]; rb, cb = cell[b]
    if ra == rb and ca == cb: return []
    if ra == rb:  # same row
        sa, sb = ("right","left") if cb > ca else ("left","right")
        p1, p2 = anchor(a,sa), anchor(b,sb)
        return [p1,p2], sa, sb
    if ca == cb:  # same column -> horizontal corridor between rows
        corr = nearest((boxes[a][3]+boxes[b][1])//2, hcorr)
        sa = "bottom" if corr > boxes[a][1] else "top"
        sb = "top" if corr < boxes[b][1] else "bottom"
        p1, p2 = anchor(a,sa), anchor(b,sb)
        return [p1,(p1[0],corr),(p2[0],corr),p2], sa, sb
    # different row+col -> vertical corridor
    midx = (boxes[a][0]+boxes[a][2]+boxes[b][0]+boxes[b][2])//4
    corr = nearest(midx, vcorr)
    sa = "right" if corr >= (boxes[a][0]+boxes[a][2])//2 else "left"
    sb = "left" if corr <= (boxes[b][0]+boxes[b][2])//2 else "right"
    p1, p2 = anchor(a,sa), anchor(b,sb)
    return [p1,(corr,p1[1]),(corr,p2[1]),p2], sa, sb

LINE_C = (105,115,110)
paths = []
for a,b,ca,cb,label in REL:
    pts, sa, sb = route(a,b)
    paths.append((pts,sa,sb,ca,cb,label))
    d.line(pts, fill=LINE_C, width=5, joint="curve")

# boxes on top (opaque)
for name,(fields,color) in E.items():
    x1,y1,x2,y2 = boxes[name]
    d.rounded_rectangle([x1,y1,x2,y2], radius=20, fill=(255,255,255), outline=color, width=6)
    d.rounded_rectangle([x1,y1,x2,y1+HEAD_H], radius=20, fill=color)
    d.rectangle([x1,y1+HEAD_H-20,x2,y1+HEAD_H], fill=color)
    d.text((x1+20,y1+14), name, font=F_EHEAD, fill=(255,255,255))
    y = y1+HEAD_H+12
    for fname,tag in fields:
        lab = fname + (f"  [{tag}]" if tag else "")
        fnt = F_ATTRK if tag in ("PK",) or tag.startswith("FK") else F_ATTR
        col = (183,28,28) if tag=="PK" else ((25,90,180) if tag.startswith("FK") else INK)
        d.text((x1+20,y), lab, font=fnt, fill=col)
        y += LINE_H

# labels + cardinality on top
def tag_box(cx, cy, text, fnt, fg, pad=10):
    tw = d.textlength(text, font=fnt); th = 34
    d.rectangle([cx-tw/2-pad, cy-th/2-2, cx+tw/2+pad, cy+th/2+4], fill=(255,255,255), outline=(185,195,185), width=2)
    d.text((cx-tw/2, cy-th/2), text, font=fnt, fill=fg)

DIRV = {"right":(1,0),"left":(-1,0),"top":(0,-1),"bottom":(0,1)}
for pts, sa, sb, ca, cb, label in paths:
    p1, p2 = pts[0], pts[-1]
    d1 = DIRV[sa]; d2 = DIRV[sb]
    # cardinality just outside each end
    c1 = (p1[0]+d1[0]*52, p1[1]+d1[1]*52 - 26)
    c2 = (p2[0]+d2[0]*52, p2[1]+d2[1]*52 - 26)
    tag_box(c1[0], c1[1], ca, F_CARD, (70,80,75), pad=7)
    tag_box(c2[0], c2[1], cb, F_CARD, (70,80,75), pad=7)
    # relationship label: midpoint of the longest segment, pushed off the line
    segs = []
    for i in range(len(pts)-1):
        a, b = pts[i], pts[i+1]
        segs.append((abs(b[0]-a[0])+abs(b[1]-a[1]), a, b))
    segs.sort(reverse=True)
    _, a, b = segs[0]
    lx, ly = (a[0]+b[0])//2, (a[1]+b[1])//2
    if a[0] != b[0]: ly -= 34   # horizontal segment: sit above the line
    else: lx += 120             # vertical segment: sit right of the line
    tag_box(lx, ly, label, F_REL, (55,66,58))

# Legend box in empty bottom-right cells
lx, ly = X0+2*DX, Y0+4*DY
lw, lh = 2*BOX_W+350, box_h(8)
d.rounded_rectangle([lx,ly,lx+lw,ly+lh], radius=20, fill=(255,255,255), outline=(160,170,160), width=4)
d.text((lx+24,ly+14), "Legend", font=font(30,True), fill=INK)
items = [("PK","primary key"),("FK","foreign key"),("UK","unique"),("?","optional / private"),
         ("enum","restricted values"),("bool","true / false"),("JSON","flexible settings")]
y = ly+62
for i,(k,v) in enumerate(items):
    col = i % 2; row = i // 2
    xx = lx+24+col*560; yy = y+row*42
    d.text((xx,yy), k, font=F_ATTRK, fill=INK)
    d.text((xx+95,yy), "— "+v, font=F_ATTR, fill=MUTED)
red_y = y + 4*42 + 8
d.text((lx+24, red_y), "Every village-owned row carries village_id", font=font(25,True), fill=(183,28,28))
d.text((lx+24, red_y+36), "for Row-Level Security (data isolation).", font=font(25,True), fill=(183,28,28))

# Title
d.text((90,42), "Smart Village Connect — Entity–Relationship Diagram", font=F_TITLE, fill=INK)
d.text((90,118), "BCA Mini Project  •  PostgreSQL (Supabase)  •  PK primary key · FK foreign key · UK unique · ? optional/private  •  1 / N / 0..1 = cardinality",
       font=F_SUB, fill=MUTED)
d.text((90, H-48), "Crow's-foot style: 1 one side · N many side · 0..1 optional match.   Source: project proposal §9 (Database Design) + Phase 2 prototype data models.",
       font=F_FOOT, fill=MUTED)

os.makedirs(os.path.dirname(OUT), exist_ok=True)
img.save(OUT)
print("Saved:", OUT, img.size)
