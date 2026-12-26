# Builds the reference sheets in art/refs/ and the cast sheet from pictures already in the game.
# Run from the top of the repository, after a portrait or the title picture changes:
#   python3 art/tools/refs.py
from PIL import Image, ImageDraw, ImageFont

font = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf', n)
def pic(name, part=None):
    path = name if '/' in name else f'public/comic/{name}.webp'
    i = Image.open(path).convert('RGBA')
    ground = Image.new('RGBA', i.size, '#16130f')
    ground.alpha_composite(i)
    i = ground.convert('RGB')
    if part:
        w, h = i.size
        i = i.crop((int(part[0] * w), int(part[1] * h), int(part[2] * w), int(part[3] * h)))
    return i
# Pictures side by side at one height.
def row(out, tiles, h=900):
    tiles = [t.resize((round(t.width * h / t.height), h), Image.LANCZOS) for t in (pic(*t) for t in tiles)]
    sheet = Image.new('RGB', (sum(t.width for t in tiles) + 12 * (len(tiles) - 1), h))
    x = 0
    for t in tiles:
        sheet.paste(t, (x, 0))
        x += t.width + 12
    sheet.thumbnail((2400, 2400), Image.LANCZOS)
    sheet.save(f'art/refs/{out}.jpg', quality=86)
# Pictures in a grid, each with its name under it.
def grid(path, tiles, across, w, h, fill=False):
    down = -(-len(tiles) // across)
    sheet = Image.new('RGB', (across * w, down * (h + 40)))
    d = ImageDraw.Draw(sheet)
    for k, (label, name, *part) in enumerate(tiles):
        t = pic(name, *part)
        s = (max if fill else min)((w - 4) / t.width, (h - 4) / t.height)
        t = t.resize((round(t.width * s), round(t.height * s)), Image.LANCZOS)
        if fill:
            left = (t.width - w + 4) // 2
            t = t.crop((left, 0, left + w - 4, h - 4))
        x, y = k % across * w, k // across * (h + 40)
        sheet.paste(t, (x + (w - t.width) // 2, y + (h - t.height) // 2))
        d.text((x + w / 2, y + h + 20), label, font=font(24), fill='white', anchor='mm')
    sheet.save(path, quality=86)

title = pic('cover')
title.thumbnail((1800, 1800), Image.LANCZOS)
title.save('art/refs/title.jpg', quality=88)

row('brack', [('cover', (0.34, 0.23, 0.80, 1)), ('cover', (0.545, 0.225, 0.69, 0.475))])
row('hask', [('cover', (0.40, 0.12, 0.59, 0.86)), ('who1',), ('four-seconds-2',)])
row('grist', [('cover', (0.63, 0.01, 0.985, 0.74)), ('who3',), ('names', (0.4, 0.1, 1, 1))])
row('teller', [('who2',), ('teller1', (0.2, 0, 1, 1)), ('stitch', (0.08, 0.05, 0.62, 1))])
row('sira', [('who4',), ('slice', (0.05, 0.05, 0.5, 1)), ('starsout', (0.2, 0.25, 0.92, 1))])
row('juno', [('who9',), ('juno1', (0.1, 0.05, 0.85, 1)), ('run', (0.1, 0.1, 0.62, 1))])
row('moth', [('who10',), ('stitch', (0.48, 0.1, 1, 1)), ('tour', (0.05, 0.1, 0.5, 1))])
row('dutch', [('who6',), ('dutch1', (0, 0, 0.75, 1)), ('castigondoor', (0.4, 0.15, 0.8, 1))])
row('ax4', [('who5',), ('cards', (0, 0.1, 0.45, 1)), ('tally', (0.12, 0.2, 0.56, 1))])
row('yale', [('face-yale',), ('whistle', (0.05, 0.1, 0.6, 1)), ('yale', (0, 0.1, 0.42, 1))])
row('vohn', [('face-vohn',), ('facing', (0, 0.05, 0.45, 1)), ('warchief', (0.35, 0.1, 1, 1))])

face = lambda who, name, *part: (who, name, *part)
grid('art/comic-cast.jpg', [
    ('BRACK', 'cover', (0.535, 0.225, 0.695, 0.555)), ('HASK', 'who1'), ('TELLER', 'who2'), ('GRIST', 'who3'), ('SIRA', 'who4'),
    ('AX-4', 'who5'), ('DUTCH', 'who6'), ('JUNO', 'who9'), ('MOTH', 'who10'), ('PSALM', 'who8'),
    ('OSSA', 'who7'), ('MULE', 'who11'), ('YALE', 'face-yale'), ('TALLY', 'face-tally'), ('VOHN', 'face-vohn'),
    ('MUNOZ', 'face-munoz'), ('VANCE', 'face-vance'), ('WRAY', 'face-wray'), ('PELL', 'face-pell'), ('RUSK', 'face-rusk'),
    ('SKARN', 'face-skarn'), ('SARRO', 'face-sarro'), ('DOVI', 'face-dovi'), ('CLEMENT', 'face-clement'), ('ASSESSOR', 'face-assessor'),
], 5, 340, 390, True)
grid('art/refs/kestrel.jpg', [
    ('KESTREL 9', 'art/ships/kestrel-9-exterior.webp'), ('KESTREL 9, CUT AWAY', 'art/ships/kestrel-9-cutaway.webp'),
    ('HER SHUTTLE', 'art/ships/breach-pod.webp'), ('THE COYOTE ON THE DOOR', 'door', (0.4, 0, 1, 1)),
], 2, 900, 600)
ship = lambda who, name: (who, f'public/ships/art/{name}.webp')
grid('art/refs/fleets.jpg', [
    ship('DIRECTORATE CRUISER', 'directorate-cruiser'), ship('DIRECTORATE PICKET', 'directorate-picket'), ship('CASTIGON GUN', 'defence-satellite'),
    ship('KRELL IRONCLAD', 'krell-ironclad'), ship('KRELL BLOOD FANG', 'krell-blood-fang'), ship('KRELL DREAD FORTRESS', 'krell-dread-fortress'),
    ship('SYNTH HAULER', 'synth-hauler'), ship('SYNTH SALVAGER', 'synth-salvager'), ship('SYNTH HARROWER', 'synth-harrower'),
    ship('BLACK SHIP, SCOUT', 'architect-scout'), ship('BLACK SHIP, REAPER', 'architect-reaper'), ship('HARVESTER PYLON', 'harvester-pylon'),
    ('THE HARVESTER', 'world-heart'), ('VANCE’S FRIGATE', 'art/ships/vance-frigate-wreck.webp'), ('A SYNTH OFFICER', 'assessor'),
], 3, 640, 430)
grid('art/refs/places.jpg', [
    ('THE MESS', 'mess'), ('THE BRIDGE', 'graves'), ('A CORRIDOR', 'tour'),
    ('HALFWAY', 'halfway'), ('THE STAR-FORGE', 'forgewindow'), ('POST 40', 'post40'),
    ('BLACK GLASS AND A HUSK', 'glass'), ('A PACKED DOCK', 'climb'), ('KRELL WAR-HALL', 'drumdoor'),
], 3, 640, 420)
grid('art/refs/do-this.jpg', [(n.upper(), n) for n in ['fire', 'redline', 'quarrel', 'run', 'promise', 'starsout']], 3, 640, 420)
grid('art/refs/not-this.jpg', [(n.upper(), n) for n in ['chart', 'standoff', 'reading', 'scene-scout', 'scene-rangers', 'scene-line']], 3, 640, 420)
