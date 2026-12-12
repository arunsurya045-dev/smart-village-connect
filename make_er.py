#!/usr/bin/env python3
"""Generate an ER diagram image for Smart Village Connect using Pillow."""
from PIL import Image, ImageDraw, ImageFont
import os, textwrap

OUT = r"D:\project\Smart_Village_ER_Diagram.png"

W, H = 3400, 2300
BG = (250, 251, 249)
INK = (30, 41, 32)
MUTED = (107, 114, 128)

img = Image.new("RGB", (W, H), BG)
d = ImageDraw.Draw(img)

def font(size, bold=False):
    candidates = []
    if bold:
        candidates += [r"C:\Windows\Fonts\arialbd.ttf", r"C:\Windows\Fonts\segoeuib.ttf"]
    candidates += [r"C:\Windows\Fonts\arial.ttf", r"C:\Windows\Fonts\segoeui.ttf"]
    for c in candidates:
        if os.path.exists(c):
            try:
                return ImageFont.truetype(c, size)
            except Exception:
                pass
    return ImageFont.load_default()

F_TITLE = font(52, True)
F_SUB = font(27)
F_EHEAD = font(30, True)
F_ATTR = font(24)
F_ATTR_K = font(24, True)
F_REL = font(23, True)
F_FOOT = font(23)

# entity: name -> (fields, color, kind)
E = {
    "villages": ([("id", "PK"), ("name", ""), ("slug", "UK"), ("district", ""), ("description", ""), ("settings", "JSON"), ("created_at", "")], (46, 125, 50), "core"),
    "users": ([("id", "PK"), ("auth_uid", "UK"), ("email", "UK"), ("full_name", ""), ("phone", "?"), ("avatar_url", "?"), ("created_at", "")], (25, 118, 210), "core"),
    "village_admins": ([("id", "PK"), ("user_id", "FK"), ("village_id", "FK"), ("role", ""), ("created_at", "")], (25, 118, 210), "core"),
    "bus_routes": ([("id", "PK"), ("village_id", "FK"), ("route_name", ""), ("stop", ""), ("schedule", ""), ("status", "enum"), ("created_at", "")], (123, 31, 162), "content"),
    "workers": ([("id", "PK"), ("village_id", "FK"), ("name", ""), ("service", ""), ("contact", "?"), ("published", "bool"), ("created_at", "")], (123, 31, 162), "content"),
    "blood_donors": ([("id", "PK"), ("village_id", "FK"), ("user_id", "FK?"), ("name", ""), ("blood_group", "enum"), ("phone", "private"), ("available", "bool"), ("consent", "bool"), ("consent_at", "?"), ("created_at", "")], (183, 28, 28), "blood"),
    "blood_requests": ([("id", "PK"), ("village_id", "FK"), ("requester", ""), ("blood_group", "enum"), ("urgency", "enum"), ("status", "enum"), ("donor_id", "FK?"), ("created_at", "")], (183, 28, 28), "blood"),
    "jobs": ([("id", "PK"), ("village_id", "FK"), ("employer_id", "FK?"), ("title", ""), ("description", ""), ("closing_date", ""), ("created_at", "")], (230, 126, 34), "jobs"),
    "applications": ([("id", "PK"), ("job_id", "FK"), ("applicant_name", ""), ("phone/email", ""), ("resume_ref", "?"), ("status", "enum"), ("created_at", "")], (230, 126, 34), "jobs"),
    "service_providers": ([("id", "PK"), ("village_id", "FK"), ("user_id", "FK"), ("service", ""), ("available", "bool"), ("created_at", "")], (0, 131, 143), "service"),
    "service_bookings": ([("id", "PK"), ("village_id", "FK"), ("resident_id", "FK?"), ("provider_id", "FK"), ("service", ""), ("requested_time", "?"), ("status", "enum"), ("created_at", "")], (0, 131, 143), "service"),
    "issues": ([("id", "PK"), ("village_id", "FK"), ("reporter_id", "FK?"), ("reporter_name", ""), ("type", "enum"), ("description", ""), ("status", "enum: Submitted/In Progress/Resolved"), ("created_at", ""), ("updated_at", "")], (198, 40, 40), "community"),
    "comments": ([("id", "PK"), ("issue_id", "FK"), ("user_id", "FK"), ("body", ""), ("created_at", "")], (198, 40, 40), "community"),
    "polls": ([("id", "PK"), ("village_id", "FK"), ("question", ""), ("created_by", "FK"), ("closes_at", "?"), ("created_at", "")], (198, 40, 40), "community"),
    "poll_votes": ([("id", "PK"), ("poll_id", "FK"), ("option", ""), ("voter_id", "FK"), ("created_at", "")], (198, 40, 40), "community"),
    "announcements": ([("id", "PK"), ("village_id", "FK"), ("title", ""), ("body", ""), ("published_by", "FK"), ("created_at", "")], (123, 31, 162), "content"),
    "notifications": ([("id", "PK"), ("recipient_id", "FK"), ("village_id", "FK?"), ("type", "enum"), ("message", ""), ("is_read", "bool"), ("created_at", "")], (74, 85, 104), "system"),
    "audit_logs": ([("id", "PK"), ("actor_id", "FK?"), ("village_id", "FK?"), ("action", ""), ("entity", ""), ("entity_id", "FK?"), ("created_at", "")], (74, 85, 104), "system"),
}

POS = {
    "villages": (150, 150),
    "users": (150, 850),
    "village_admins": (1150, 450),
    "bus_routes": (2250, 150),
    "workers": (2250, 750),
    "announcements": (2250, 1350),
    "blood_donors": (2250, 1800),
    "blood_requests": (150, 1800),
    "jobs": (1150, 1050),
    "applications": (1150, 1500),
    "service_providers": (2850, 700),
    "service_bookings": (2850, 1200),
    "issues": (1150, 1800),
    "comments": (700, 2050),
    "polls": (1700, 2050),
    "poll_votes": (2150, 1920),
    "notifications": (150, 1350),
    "audit_logs": (2850, 1800),
}

BOX_W = 480
HEAD_H = 56
LINE_H = 32

def box_h(fields):
    return HEAD_H + len(fields) * LINE_H + 14

boxes = {}
for name, (fields, color, kind) in E.items():
    x, y = POS[name]
    boxes[name] = (x, y, x + BOX_W, y + box_h(fields))

REL = [
    ("villages", "village_admins", "1", "N", "manned by"),
    ("users", "village_admins", "1", "N", "admin of"),
    ("villages", "bus_routes", "1", "N", "publishes"),
    ("villages", "workers", "1", "N", "lists"),
    ("villages", "announcements", "1", "N", "posts"),
    ("villages", "blood_donors", "1", "N", "has donors"),
    ("villages", "blood_requests", "1", "N", "raises"),
    ("blood_requests", "blood_donors", "N", "0..1", "matched to"),
    ("villages", "jobs", "1", "N", "has jobs"),
    ("jobs", "applications", "1", "N", "receives"),
    ("villages", "service_providers", "1", "N", "enlists"),
    ("service_providers", "service_bookings", "1", "N", "receives"),
    ("villages", "issues", "1", "N", "tracks"),
    ("issues", "comments", "1", "N", "discussed in"),
    ("villages", "polls", "1", "N", "runs"),
    ("polls", "poll_votes", "1", "N", "collects"),
    ("users", "notifications", "1", "N", "receives"),
    ("users", "audit_logs", "1", "N", "performs"),
    ("users", "comments", "1", "N", "writes"),
    ("users", "poll_votes", "1", "N", "votes in"),
    ("users", "service_bookings", "1", "N", "books"),
]

def anchor(box, side):
    x1, y1, x2, y2 = box
    if side == "right": return (x2, (y1 + y2) // 2)
    if side == "left": return (x1, (y1 + y2) // 2)
    if side == "top": return ((x1 + x2) // 2, y1)
    if side == "bottom": return ((x1 + x2) // 2, y2)
    return ((x1 + x2) // 2, (y1 + y2) // 2)

def better_path(a_name, b_name):
    ax1, ay1, ax2, ay2 = boxes[a_name]
    bx1, by1, bx2, by2 = boxes[b_name]
    acx, acy = (ax1 + ax2) // 2, (ay1 + ay2) // 2
    bcx, bcy = (bx1 + bx2) // 2, (by1 + by2) // 2
    if abs(bcx - acx) >= abs(bcy - acy):
        sa = "right" if bcx > acx else "left"
        sb = "left" if bcx > acx else "right"
    else:
        sa = "bottom" if bcy > acy else "top"
        sb = "top" if bcy > acy else "bottom"
    return sa, sb

def draw_rel(a, b, ca, cb, label):
    sa, sb = better_path(a, b)
    p1 = anchor(boxes[a], sa)
    p2 = anchor(boxes[b], sb)
    color = (90, 100, 110)
    # elbow route for cleaner look
    if sa in ("left", "right") and sb in ("left", "right"):
        midx = (p1[0] + p2[0]) // 2
        pts = [p1, (midx, p1[1]), (midx, p2[1]), p2]
    elif sa in ("top", "bottom") and sb in ("top", "bottom"):
        midy = (p1[1] + p2[1]) // 2
        pts = [p1, (p1[0], midy), (p2[0], midy), p2]
    else:
        pts = [p1, p2]
    d.line(pts, fill=color, width=4)
    # crow's foot-ish ticks
    for p in (p1, p2):
        d.ellipse([p[0]-6, p[1]-6, p[0]+6, p[1]+6], fill=color)
    # cardinality near ends
    def card(pos, txt, dx, dy):
        tw = d.textlength(txt, font=F_REL)
        d.rectangle([pos[0]+dx-4, pos[1]+dy-16, pos[0]+dx+tw+4, pos[1]+dy+16], fill=BG)
        d.text((pos[0]+dx, pos[1]+dy-16), txt, font=F_REL, fill=color)
    mx, my = (p1[0]+p2[0])//2, (p1[1]+p2[1])//2
    card(p1, ca, 10, -28)
    card(p2, cb, -10 - int(d.textlength(cb, font=F_REL)), -28)
    # label at midpoint with background
    tw = d.textlength(label, font=F_REL)
    th = 30
    d.rectangle([mx-tw//2-10, my-th//2-4, mx+tw//2+10, my+th//2+4], fill=BG, outline=(200,205,200), width=1)
    d.text((mx-tw//2, my-th//2+2), label, font=F_REL, fill=(60,70,60))

# Title
d.text((150, 40), "Smart Village Connect — Entity–Relationship Diagram", font=F_TITLE, fill=INK)
d.text((150, 105), "BCA Mini Project  •  PostgreSQL schema (Supabase)  •  PK = primary key, FK = foreign key, UK = unique, ? = optional/private", font=F_SUB, fill=MUTED)

for name, (fields, color, kind) in E.items():
    x1, y1, x2, y2 = boxes[name]
    d.rounded_rectangle([x1, y1, x2, y2], radius=18, fill=(255,255,255), outline=color, width=5)
    d.rounded_rectangle([x1, y1, x2, y1+HEAD_H], radius=18, fill=color)
    d.rectangle([x1, y1+HEAD_H-18, x2, y1+HEAD_H], fill=color)
    d.text((x1+18, y1+13), name, font=F_EHEAD, fill=(255,255,255))
    y = y1 + HEAD_H + 10
    for fname, tag in fields:
        is_pk = (tag == "PK")
        is_fk = tag.startswith("FK")
        label = fname + (f"  [{tag}]" if tag else "")
        f = F_ATTR_K if (is_pk or is_fk) else F_ATTR
        c = (183, 28, 28) if is_pk else ((25, 90, 180) if is_fk else INK)
        d.text((x1+18, y), label, font=f, fill=c)
        y += LINE_H

for a, b, ca, cb, label in REL:
    draw_rel(a, b, ca, cb, label)

# redraw boxes on top of lines so lines don't cross text badly: redraw outlines/white fill is complex; instead keep as is.

# Legend bottom-left
lx, ly = 150, 1080
d.rounded_rectangle([lx, ly, lx+560, ly+560], radius=16, fill=(255,255,255), outline=(180,190,180), width=3)
d.text((lx+20, ly+14), "Legend", font=font(28, True), fill=INK)
items = [
    ("PK", "primary key"), ("FK", "foreign key"), ("UK", "unique"),
    ("?", "optional / private field"), ("enum", "restricted value set"),
    ("bool", "true / false"), ("JSON", "flexible settings blob"),
]
y = ly + 58
for k, v in items:
    d.text((lx+20, y), k, font=F_ATTR_K, fill=INK)
    d.text((lx+110, y), "— " + v, font=F_ATTR, fill=MUTED)
    y += 34
d.text((lx+20, y+6), "Every village-owned row carries village_id", font=font(22, True), fill=(183,28,28))
d.text((lx+20, y+38), "for Row-Level Security / data isolation.", font=font(22, True), fill=(183,28,28))

# Footnote
d.text((150, H-55), "Crow's-foot style: 1 — one side, N — many side, 0..1 — optional match.  Source: project proposal §9 + Phase 2 prototype models.",
       font=F_FOOT, fill=MUTED)

os.makedirs(os.path.dirname(OUT), exist_ok=True)
img.save(OUT)
print("Saved:", OUT, img.size)
