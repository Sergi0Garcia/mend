import sys,os,time
from mflux.models.z_image import ZImageTurbo
try: m=ZImageTurbo(model_path='model')
except TypeError: m=ZImageTurbo(quantize=4,local_path='model')
P=", head and shoulders documentary portrait, looking at the camera, weathered natural skin texture, soft overcast sea light, 85mm lens, shallow depth of field, muted natural colours, unretouched photograph, remote island village"
who=dict(
odalys="a Black woman baker aged about 45, white cotton cap, thick long-sleeved grey wool shirt buttoned to the neck, flour-dusted linen apron over it, stone bakery behind her",
tomasz="a thin pale clerk aged about 60 with grey hair, small round wire reading glasses, dark wool waistcoat, white shirt with ink-stained cuffs, fussy expression, grey stone cottage behind him",
ines="a Latina woman well-keeper aged about 40, dark hair in a bun, faded blue work shirt, stern expression, stone well behind her",
barto="a cheerful white-bearded ferryman aged about 65 in a navy coat and old captain's cap, empty wooden jetty behind him",
yusra="a South Asian woman clockmaker aged about 35 wearing a plum headscarf and a brass loupe on a cord, inside a bell tower",
fenn="a young Black man lamplighter aged about 28, mustard knitted cap and oilskin jacket, uneasy expression, lighthouse behind him",
marguerite="a stern white woman aged about 72 with a silver curled bob and black high-collared coat, retired judge, inn interior behind her",
dov="a friendly broad-shouldered gravedigger aged about 50 in a brown flat cap and earth-stained jacket, empty grassy hill behind him",
priya="an Indian woman doctor aged about 38 with long dark hair, white coat and old stethoscope, warm knowing half-smile, white painted stone inn and bare grassy northern hill behind her",
cosmo="a charming salesman aged about 45 with waxed moustache, black top hat and crimson velvet jacket, sly grin, village square behind him",
nell="a freckled nine year old girl with red pigtails, orange woollen jumper buttoned up to the neck and raincoat, curious determined expression, schoolhouse behind her",
ignatius="a Black schoolteacher aged about 55 in a green tweed jacket and flat cap, round glasses, worried expression, blank blackboard behind him",
hanne="a sturdy blonde woman miller aged about 50 with a flour-coloured headscarf, guarded expression, windmill behind her",
rafa="a Latino musician aged about 32 with long dark hair and burnt-orange jacket, holding the neck of an old guitar, inn behind him",
sunniva="a sunburnt red-haired fisherwoman aged about 40 in a yellow rain hat and yellow oilskins, grey sea behind her",
perpetua="an elderly woman beekeeper aged about 78, straw hat with the veil lifted back, white hair, orchard and beehives behind her",
gravy="a white goat with curved horns looking straight at the camera, a piece of straw hat hanging from its mouth, village square behind it")
S=", realistic photograph, natural light, fine detail, 35mm film"
scene=dict(
island=(1536,1152,"High oblique aerial drone photograph of one entire small green island surrounded on all sides by deep teal sea, sandy shoreline. On the island a tiny old stone village: a round open village square in the centre, a few scattered stone houses with red roofs, a stone bell tower, a white windmill on the far left, an orchard at left, a red and white striped lighthouse on the far right headland, a wooden jetty at the bottom, footpaths connecting them, morning sunlight"),
door=(1216,832,"An old wooden door in a stone frame set flat, horizontally, into the wet sand of an exposed seabed at very low tide, brass handle, seaweed and shallow puddles around it, a lone woman in yellow oilskins and yellow rain hat standing beside it looking down, wide empty grey horizon"),
boat=(1216,832,"Small empty red wooden fishing boat with a lit cabin tied at an old wooden jetty at night, nobody aboard, steam rising from a kettle on the deck, distant lighthouse beam, dark calm sea"),
well=(1216,832,"A crowd of villagers in old fashioned work clothes standing at night around an old stone well with a small tiled roof, lantern light, peering down into it, worried faces"),
meeting=(1216,832,"Small town meeting outdoors at dusk in an old stone village square, nine villagers in work clothes facing an Indian woman doctor in a white coat, lanterns, some raising hands, a white goat walking past"),
bell=(1216,832,"Large old bronze bell in a stone belfry with a big natural honeycomb bees nest hanging inside it, bees in the air, morning sun through the arch, sea beyond"))
jobs={k:(576,704,v+P) for k,v in who.items()}; jobs.update({k:(w,h,t+S) for k,(w,h,t) in scene.items()})
seed=int(os.environ.get('SEED',7))
for k in sys.argv[1:] or jobs:
    w,h,t=jobs[k];s=time.time()
    r=m.generate_image(prompt=t,seed=seed,num_inference_steps=9,width=w,height=h);r.save(f'gen/{k}-{seed}.png');print(k,round(time.time()-s),'s',flush=True)
