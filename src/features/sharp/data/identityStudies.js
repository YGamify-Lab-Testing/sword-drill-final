// Source-scoped identity candidates. Shared names never establish identity.
export const IDENTITIES=[
["Nathan","Nathan, David's son","2 Samuel 5:14","Davidic household","Nathan, prophet","2 Samuel 7:2; 2 Samuel 12:1","Prophetic office","The texts do not establish that these are the same person."],
["Joseph","Joseph, son of Jacob","Genesis 30:24; Genesis 37:3","Patriarchal narrative","Joseph, husband of Mary","Matthew 1:16; Matthew 1:18-25","First-century narrative","Different historical settings and family relationships."],
["James","James, son of Zebedee","Matthew 4:21; Acts 12:2","Brother of John","James, son of Alphaeus","Matthew 10:3","Listed separately among the Twelve","The apostolic list distinguishes them."],
["Judas","Judas Iscariot","Luke 6:16","Betrayer","Judas, not Iscariot","John 14:22","Explicitly distinguished","John explicitly excludes Iscariot."],
["Saul","Saul, son of Kish","1 Samuel 9:1-2","King of Israel","Saul, also called Paul","Acts 13:9","Apostolic narrative","Different historical settings."],
["Mary","Mary, mother of Jesus","Matthew 1:18","Mother of Jesus","Mary Magdalene","John 19:25","Named separately at the crucifixion","The passage distinguishes them."],
["Simon","Simon Peter","Matthew 10:2","Apostle","Simon the Zealot","Luke 6:15","Apostle","The lists distinguish them."],
["Herod","Herod, king at Jesus' birth","Matthew 2:1","Birth narrative","Herod the tetrarch","Matthew 14:1-3","John the Baptist narrative","Different titles and historical contexts."],
["Philip","Philip, apostle","Matthew 10:3","One of the Twelve","Philip, evangelist","Acts 21:8","One of the Seven","Distinct roles; compare Acts 6:5."],
["Zechariah","Zechariah, son of Berechiah","Zechariah 1:1","Prophet","Zechariah, father of John","Luke 1:5-13","Priest","Different family and historical settings."]
].map(([name,a,ar,ac,b,br,bc,assessment])=>({name,a,ar:ar.split('; '),ac,b,br:br.split('; '),bc,assessment}));
export function findIdentity(query){const q=String(query).trim().toLowerCase();return q?IDENTITIES.filter(r=>r.name.toLowerCase()===q):[];}
