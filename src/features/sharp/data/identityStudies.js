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
["Zechariah","Zechariah, son of Berechiah","Zechariah 1:1","Prophet","Zechariah, father of John","Luke 1:5-13","Priest","Different family and historical settings."],
["John","John the Baptist","Luke 1:13; Matthew 3:1","Son of Zechariah","John, son of Zebedee","Matthew 4:21","Brother of James","Different identified fathers and narrative roles."],
["Joshua","Joshua son of Nun","Numbers 13:16; Joshua 1:1","Moses' servant","Joshua the high priest","Haggai 1:1","Son of Jehozadak","Different fathers and historical settings."],
["Elijah","Elijah the Tishbite","1 Kings 17:1","Prophet in Israel","John the Baptist described in Elijah language","Luke 1:17; John 1:21","Forerunner of Jesus","Luke describes the spirit and power of Elijah; John denies being Elijah in response to the question."],
["Ananias","Ananias with Sapphira","Acts 5:1-2","Member of the Jerusalem community","Ananias of Damascus","Acts 9:10-12","Disciple in Damascus","Different settings and the first account records his death."],
["Tamar","Tamar associated with Judah","Genesis 38:6; Genesis 38:29","Mother of Perez","Tamar daughter of David","2 Samuel 13:1","Sister of Absalom","Different family relationships and narrative settings."],
["Jonathan","Jonathan son of Saul","1 Samuel 14:1","Son of Israel's king","Jonathan son of Gershom","Judges 18:30","Priest at Dan","The patronymics differ; manuscript wording in Judges 18:30 varies."],
["Micaiah","Micaiah son of Imlah","1 Kings 22:8","Prophet summoned by Ahab","Micaiah son of Gemariah","Jeremiah 36:11","Heard Baruch read","Different named fathers and historical settings."],
["Eli","Eli the priest","1 Samuel 1:9","Priest at Shiloh","Eli in the crucifixion cry","Matthew 27:46","A transliterated expression in Jesus' cry","Matthew explains the cry as an address to God; it is not identification with the priest."],
["Zedekiah","Zedekiah son of Josiah","2 Kings 24:17-18","King of Judah","Zedekiah son of Chenaanah","1 Kings 22:11","Prophet at Ahab's court","Different family and historical settings."],
["Azariah","Azariah son of Amaziah","2 Kings 15:1-2","King of Judah","Azariah the high priest","2 Chronicles 26:17-18","Priest opposing Uzziah","The narrative distinguishes the king and high priest."]
].map(([name,a,ar,ac,b,br,bc,assessment])=>({name,a,ar:ar.split('; '),ac,b,br:br.split('; '),bc,assessment}));
export function findIdentity(query){const q=String(query).trim().toLowerCase();return q?IDENTITIES.filter(r=>r.name.toLowerCase()===q):[];}
