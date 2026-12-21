import re, json, os
HERE = os.path.dirname(os.path.abspath(__file__))

def split_blocks(fn):
    t = open(fn, encoding='utf-8').read()
    return [b.strip() for b in re.split(r'\n\s*\n', t) if b.strip()]

# 《西游记》第一回
b1 = split_blocks(os.path.join(HERE, 'raw_ch1.txt'))
m1 = [
 ('verse','开篇诗：从混沌初分说到《西游释厄传》'),
 ('narr','天地之数：一元十二会，天开于子、地辟于丑、人生于寅'),
 ('narr','四大部洲与东胜神洲花果山的来历'),
 ('narr','仙石迸裂产石猴，目运金光惊动玉帝'),
 ('narr','石猴山野度日：食草木、饮涧泉，寒尽不知年'),
 ('verse','群猴松荫下嬉闹的群像'),
 ('narr','群猴顺涧寻源，发现瀑布飞泉'),
 ('dialog','众猴约定：入瀑寻源者即拜为王'),
 ('narr','石猴跃入瀑布，见铁板桥与石房'),
 ('narr','石碣现字：花果山福地，水帘洞洞天'),
 ('dialog','石猴报喜，细述洞中家当'),
 ('narr','群猴入洞安家，石猴被尊为美猴王'),
 ('narr','美猴王分派群猴，四时享乐'),
 ('dialog','欢宴间忽生远虑：年老血衰，终归阎王所管'),
 ('dialog','通背猿猴献策：佛、仙、神圣可躲轮回'),
 ('verse','群猴采果设宴，为大王饯行（珍馐铺陈）'),
 ('narr','群猴轮番奉酒奉果，痛饮一日'),
 ('narr','美猴王编筏出海，立志寻仙访道'),
 ('narr','登岸南赡部洲，学人礼、学人话'),
 ('narr','访道八九年无果，西渡至西牛贺洲'),
 ('verse','林深闻歌《满庭芳》：相逢处，非仙即道'),
 ('narr','循声入林，见一樵夫举斧砍柴'),
 ('dialog','猴王与樵夫问答：行孝之人，不能修行'),
 ('dialog','樵夫指路：灵台方寸山，斜月三星洞'),
 ('narr','辞别樵夫，望见洞府'),
 ('narr','洞门紧闭，崖头石碑列十大字'),
 ('narr','洞门开处，走出一位仙童'),
 ('dialog','仙童奉师命开门，引猴王入洞'),
 ('narr','猴王随仙童入洞，见菩提祖师登台'),
 ('dialog','猴王跪拜诉来历，祖师怒斥其撒诈捣虚'),
 ('dialog','祖师赐姓「孙」，取名「悟空」'),
 ('narr','章末收束：且听下回分解'),
]
assert len(b1) == len(m1), (len(b1), len(m1))
segs1 = [{'type':t,'summary':s,'text':b} for b,(t,s) in zip(b1,m1)]

# 《孔乙己》
b2 = split_blocks(os.path.join(HERE, 'raw_kqj.txt'))
m2 = [
 ('narr','鲁镇咸亨酒店的格局：短衣帮站着喝，长衫主顾坐里间'),
 ('narr','「我」十二岁到咸亨酒店当伙计，改管温酒'),
 ('narr','单调的柜台生活里，只有孔乙己到店才能笑几声'),
 ('dialog','孔乙己出场：站着喝酒而穿长衫，满口之乎者也'),
 ('narr','孔乙己的身世：没进学、好喝懒做，偶尔偷窃'),
 ('dialog','酒客追问「你当真认识字么」，孔乙己颓唐不安'),
 ('dialog','孔乙己教「我」写「茴」字，问回字四样写法'),
 ('narr','孔乙己分茴香豆给孩子，念叨「多乎哉？不多也」'),
 ('narr','过渡：没有孔乙己，别人也便这么过'),
 ('dialog','掌柜结账想起欠账，酒客说他偷到丁举人家被打折了腿'),
 ('narr','初冬近午，孔乙己坐着用手走来，喝完酒又在笑声中走远'),
 ('narr','年关、端午、中秋，掌柜再念叨那十九个钱'),
 ('narr','结尾：大约孔乙己的确死了'),
]
assert len(b2) == len(m2), (len(b2), len(m2))
segs2 = [{'type':t,'summary':s,'text':b} for b,(t,s) in zip(b2,m2)]

tpl = open(os.path.join(HERE, 'template.html'), encoding='utf-8').read()
out = tpl.replace('__SEGMENTS_JSON__', json.dumps(segs1, ensure_ascii=False, indent=1))
out = out.replace('__KONG_SEGMENTS_JSON__', json.dumps(segs2, ensure_ascii=False, indent=1))
dst = os.path.join(HERE, '..', 'index.html')
open(dst, 'w', encoding='utf-8').write(out)
print('written', len(out), 'bytes;', len(segs1), '+', len(segs2), 'segments')
