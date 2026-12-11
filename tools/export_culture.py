import ast,json,re
from pathlib import Path
source=Path(r'E:\App\an_nhien\lib\features\culture\culture_data.dart').read_text(encoding='utf-8-sig')
articles=[]
for block in re.findall(r'CultureArticle\(\s*(.*?)\n\s*\),',source,re.S):
    strings=re.findall(r"'(?:\\.|[^'\\])*'",block)
    values=[ast.literal_eval(s) for s in strings]
    if len(values)!=7: raise ValueError(values[:2])
    articles.append(dict(zip(['id','title','category','summary','body','sourceTitle','sourceUrl'],values)))
assert len(articles)==11
Path('src/data/culture.json').write_text(json.dumps(articles,ensure_ascii=False,indent=2),encoding='utf-8')
print(f'Exported {len(articles)} original articles')
