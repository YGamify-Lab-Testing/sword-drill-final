import {DOMAINS} from './biblicalAssessmentQuestions';
import {CHRISTOLOGICAL_PROPHECIES} from './christologicalProphecies';
// 25 concepts per domain, two question formats per concept. Editorial difficulty, not calibrated.
const raw={
scripture:`Genesis 1:1|Opening reference for creation
Genesis 12:1-3|Call of Abram and blessing to the nations
Exodus 20:1-17|Ten Commandments in Exodus
Deuteronomy 6:4-5|Shema and command to love God
Psalm 23:1|Opening reference for the shepherd psalm
Isaiah 6:1-8|Isaiah's temple vision and commission
Micah 6:8|Justice, mercy and walking humbly with God
Matthew 5:3-12|Beatitudes in Matthew
Matthew 6:9-13|Lord's Prayer in Matthew
Matthew 28:18-20|Great Commission in Matthew
Luke 10:25-37|Parable of the Good Samaritan
Luke 15:11-32|Parable of the lost son
John 3:1-15|Nicodemus and new birth
John 15:1-8|Vine and branches discourse
Acts 17:10-12|Bereans examine Scripture
Romans 5:1-5|Justification, peace with God and suffering producing endurance
Romans 12:1-2|Living sacrifice and renewal of the mind
1 Corinthians 12:12-27|Many members of one body
1 Corinthians 13:4-7|Description of love's qualities
Galatians 5:22-23|Fruit of the Spirit
Ephesians 6:10-17|Armor of God
Philippians 2:5-11|Christ's humility and exaltation
Hebrews 11:1-3|Opening discussion of faith in Hebrews
James 2:14-17|Faith without works and unmet bodily needs
Revelation 21:1-4|New heaven, new earth and God dwelling with humanity`,
history:`Noah|Built an ark in the flood narrative|Genesis 6:13-22
Abraham|Father of Isaac|Genesis 21:1-3
Rebekah|Mother of Jacob and Esau|Genesis 25:21-26
Joseph|Son of Jacob sold by his brothers|Genesis 37:28
Miriam|Sister of Aaron who led women in song after the sea crossing|Exodus 15:20-21
Joshua|Succeeded Moses as leader of Israel|Joshua 1:1-9
Deborah|Judge and prophetess who summoned Barak|Judges 4:4-7
Gideon|Led three hundred men against Midian|Judges 7:7-8
Ruth|Moabite daughter-in-law of Naomi|Ruth 1:4-18
Samuel|Prophet who anointed Saul and David|1 Samuel 10:1; 1 Samuel 16:13
Jonathan|Son of Saul who made a covenant with David|1 Samuel 18:1-4
Solomon|King who dedicated the first temple|1 Kings 8:1-11
Rehoboam|Son of Solomon under whom the kingdom divided|1 Kings 12:1-20
Jeroboam|First king of the northern kingdom after the division|1 Kings 12:20
Elijah|Prophet associated with the contest on Mount Carmel|1 Kings 18:20-39
Elisha|Prophet who instructed Naaman to wash in the Jordan|2 Kings 5:9-14
Hezekiah|King who prayed concerning Sennacherib's threat|2 Kings 19:14-19
Josiah|King who heard the discovered book of the law|2 Kings 22:8-13
Nebuchadnezzar|Babylonian king who besieged Jerusalem in 2 Kings 25|2 Kings 25:1-2
Cyrus|Persian king who authorized temple rebuilding|Ezra 1:1-4
Nehemiah|Cupbearer who sought permission to rebuild Jerusalem's walls|Nehemiah 2:1-8
Esther|Queen who appealed to the king for the Jews|Esther 4:13-16
Zechariah|Father of John the Baptist|Luke 1:5-13
Stephen|Speaker in Acts 7 who was subsequently stoned|Acts 7:54-60
Barnabas|Levite from Cyprus who introduced Saul to the apostles|Acts 4:36; Acts 9:27`,
greek:`word|λόγος — common gloss||message; account
love|ἀγάπη — common gloss
God|θεός — common gloss||deity
life|ζωή — common gloss
light|φῶς — common gloss
bread|ἄρτος — common gloss||loaf
water|ὕδωρ — common gloss
king|βασιλεύς — common gloss
faith|πίστις — common gloss||trust; faithfulness
peace|εἰρήνη — common gloss
disciple|μαθητής — common gloss||learner
brother|ἀδελφός — common gloss
grace|χάρις — common gloss||favor; favour
truth|ἀλήθεια — common gloss
heart|καρδία — common gloss
nominative|Case commonly marking the grammatical subject
accusative|Case commonly marking a direct object
genitive|Case commonly expressing possession or relation
vocative|Case commonly used for direct address
dative|Case commonly marking an indirect object
plural|Number of μαθηταί
singular|Number of μαθητής
feminine|Grammatical gender of ἀγάπη
neuter|Grammatical gender of φῶς
masculine|Grammatical gender of λόγος`,
hebrew:`peace|שָׁלוֹם — common gloss||well-being; welfare
king|מֶלֶךְ — common gloss
house|בַּיִת — common gloss||home
water|מַיִם — common gloss||waters
bread|לֶחֶם — common gloss||food
earth|אֶרֶץ — common gloss||land
day|יוֹם — common gloss
night|לַיְלָה — common gloss
father|אָב — common gloss
mother|אֵם — common gloss
son|בֵּן — common gloss
daughter|בַּת — common gloss
heart|לֵב — common gloss||mind
name|שֵׁם — common gloss
light|אוֹר — common gloss
definite article|Common function of הַ־
conjunction|Common grammatical category of וְ־ meaning and
in|Common spatial gloss of בְּ־
to|Common directional gloss of לְ־
from|Common gloss of מִן
right to left|Conventional writing direction
plural|Number commonly signaled by masculine suffix ־ִים
dual|Number commonly signaled by suffix ־ַיִם
construct state|Noun form commonly used in a possessive chain||construct
root|Consonantal base shared by related words`,
manuscripts:`Codex Sinaiticus|Fourth-century Greek codex preserving the entire New Testament||Sinaiticus
Codex Vaticanus|Fourth-century Greek codex with shelfmark Vaticanus Graecus 1209||Vaticanus
Codex Alexandrinus|Fifth-century Greek biblical codex designated A||Alexandrinus
Leningrad Codex|Dated complete medieval Hebrew Bible codex designated B19A
Aleppo Codex|Medieval Masoretic codex associated with Aaron ben Asher, now incomplete
Great Isaiah Scroll|Qumran Isaiah manuscript designated 1QIsaa||1QIsaa
Papyrus 52|Small Greek papyrus preserving portions of John 18||P52
Papyrus 46|Early papyrus codex containing Pauline letters||P46
Papyrus 66|Early papyrus codex containing much of John||P66
Papyrus 75|Early papyrus containing portions of Luke and John||P75
Septuagint|Ancient Greek translation tradition of Jewish scriptures||LXX
Masoretic Text|Hebrew textual tradition associated with Masoretic vocalization and notes||MT
Peshitta|Standard Syriac Bible translation tradition
Vulgate|Latin biblical translation tradition associated with Jerome
Targum|Aramaic translation or interpretive rendering of Jewish scripture
Paleography|Study of historical handwriting used to estimate manuscript dates||palaeography
Codicology|Study of manuscripts as physical objects
Collation|Systematic comparison of readings across witnesses
Textual variant|Difference in reading between textual witnesses||variant
Lacuna|Gap in a manuscript where material is missing
Palimpsest|Manuscript whose earlier writing was erased or overwritten for reuse
Critical apparatus|Notes recording selected variants and witness evidence||apparatus
Autograph|Original written text as distinguished from copies
Internal evidence|Evaluation using authorial style and scribal probabilities
External evidence|Evaluation using witness dates, distribution and relationships`,
geography:`Eden|Garden named in the opening chapters of Genesis|Genesis 2:8
Haran|Place from which Abram departed at age seventy-five|Genesis 12:4
Shechem|Place where Abram reached the oak of Moreh|Genesis 12:6
Bethel|Place named by Jacob after his dream of a stairway|Genesis 28:10-19
Hebron|Place associated with the oaks of Mamre|Genesis 13:18
Egypt|Country to which Joseph was taken after being sold|Genesis 39:1
Sinai|Mountain region where Israel received covenant instructions|Exodus 19:1-6
Jordan|River crossed before the Jericho narrative|Joshua 3:14-17
Jericho|City whose walls fell in Joshua's narrative|Joshua 6:20
Shiloh|Place where Israel set up the tent of meeting|Joshua 18:1
Jerusalem|City captured by David and made his capital|2 Samuel 5:6-10
Samaria|City built by Omri as a royal capital|1 Kings 16:24
Carmel|Mountain of Elijah's contest with Baal's prophets|1 Kings 18:19-39
Nineveh|City to which Jonah was sent to proclaim judgment|Jonah 3:1-4
Babylon|City of Daniel's captivity in Daniel 1|Daniel 1:1-6
Susa|Citadel of Esther's royal court narrative|Esther 1:2
Bethlehem|Judean town associated with Jesus' birth in Matthew|Matthew 2:1-6
Nazareth|Galilean town where Jesus was brought up|Luke 4:16
Capernaum|Town where Jesus settled in Matthew 4|Matthew 4:13
Bethany|Village associated with Lazarus, Martha and Mary|John 11:1
Emmaus|Village toward which two disciples traveled in Luke 24|Luke 24:13
Damascus|City Saul was approaching in Acts 9|Acts 9:1-9
Antioch|City where disciples were first called Christians|Acts 11:26
Philippi|Macedonian city associated with Lydia and Paul's imprisonment|Acts 16:12-15; Acts 16:22-24
Corinth|City where Paul met Aquila and Priscilla|Acts 18:1-3`,
reasoning:`Literary context|Read surrounding sentences and paragraphs before interpreting an isolated verse
Historical context|Investigate the original audience, time and circumstances
Genre|Identify whether a text is poetry, narrative, letter or another literary form
Lexical range|Recognize that a word may have multiple possible senses
Semantic context|Choose the word sense appropriate to the sentence and discourse
Grammar|Examine forms and syntactic relationships
Parallelism|Recognize correspondence between lines of Hebrew poetry
Metaphor|Recognize an implied comparison not intended as literal identity
Simile|Recognize an explicit comparison typically introduced by like or as
Hyperbole|Recognize deliberate exaggeration used for rhetorical effect
Parable|Recognize an illustrative story communicating a teaching
Narrative description|Distinguish an account of what occurred from a command to imitate it
Prescription|Identify an instruction telling its audience what to do
Explicit fulfillment|Recognize a later biblical author directly identifying an earlier text as fulfilled
Typology|Recognize an earlier person, institution or event used as a pattern for a later one
Allusion|Recognize an indirect reference or echo without an explicit quotation formula
Quotation|Recognize direct citation of another text
Textual criticism|Evaluate variant readings in surviving textual witnesses
Translation comparison|Compare translation renderings without assuming each difference is a manuscript variant
Authorial intent|Investigate what the author communicates through the text
Canonical context|Consider relationships with other biblical writings
Eisegesis|Impose an external meaning without sufficient textual support
Exegesis|Draw meaning from the text through disciplined interpretation
Argument from silence|Draw a conclusion from what a source does not say, requiring careful limits
Corroboration|Seek independent supporting evidence before treating a historical claim as established`
};
const parsed=Object.entries(raw).flatMap(([domain,rows])=>rows.split('\n').map((line,i)=>{const [answer,clue,ref='',aliases='']=line.split('|');return {id:'v2-'+domain+'-'+(i+1),domain,answer,clue,refs:domain==='scripture'?[answer]:ref.split('; ').filter(Boolean),aliases:aliases.split('; ').filter(Boolean),explanation:clue+' — '+answer+'.',difficulty:Math.min(3,Math.floor(i/7))};}));
const theological=CHRISTOLOGICAL_PROPHECIES.slice(0,25).map((p,i)=>({id:'v2-theology-'+(i+1),domain:'theology',answer:p.title,clue:p.ot.join('; ')+' → '+p.nt.join('; '),refs:[...p.ot,...p.nt],aliases:[],explanation:p.explanation+' '+p.context,difficulty:Math.min(3,Math.floor(i/7))}));
export const CONCEPTS=[...parsed,...theological];
export const LEVELS=['Beginner','Intermediate','Advanced','Scholar challenge'];
export const ADVANCED_DOMAINS=DOMAINS;
function options(c){const pool=CONCEPTS.filter(x=>x.domain===c.domain&&x.id!==c.id&&x.answer!==c.answer).sort((a,b)=>Math.abs(a.difficulty-c.difficulty)-Math.abs(b.difficulty-c.difficulty));return [c.answer,...pool.slice(0,3).map(x=>x.answer)];}
export const ADVANCED_QUESTIONS=CONCEPTS.flatMap(c=>[
 {...c,id:c.id+'-mc',conceptId:c.id,format:'choice',prompt:(c.domain==='theology'?'Identify the Christological study connecting these references: ':c.domain==='scripture'?'Identify the Scripture reference: ':'Identify the term, subject or meaning: ')+c.clue,options:options(c)},
 {...c,id:c.id+'-written',conceptId:c.id,format:'written',...(c.domain==='theology'?{answer:c.refs[0]}:{}),prompt:(c.domain==='theology'?'Give the first Old Testament reference in this study: ':c.domain==='scripture'?'Write the Scripture reference (book, chapter and verse range): ':'Write the requested term, name or gloss: ')+(c.domain==='theology'?c.answer+' — NT: '+CHRISTOLOGICAL_PROPHECIES[Number(c.id.split('-').pop())-1].nt.join('; '):c.clue),options:[]}
]);
