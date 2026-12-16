export const CLAIM_CASES=[
["Ethnic ancestry alone determines salvation","Acts 10:34-35; Galatians 3:28-29","Matthew 15:24","Distinguish mission priority from salvation and covenant participation."],
["Faith makes good works irrelevant","James 2:14-18; Ephesians 2:10","Ephesians 2:8-9","Distinguish the basis of salvation from its intended results."],
["All suffering is punishment for personal sin","John 9:1-3; Job 1:8-12","Deuteronomy 28:15-24","A covenant warning is not a universal explanation of suffering."],
["All people named Nathan are identical","2 Samuel 5:14; 2 Samuel 7:2","2 Samuel 12:1","Shared names do not establish identity."],
["Both genealogies explicitly identify Mary as their subject","Matthew 1:16; Luke 3:23","Luke 1:27","Distinguish explicit wording from proposed explanations."],
["All sacrifices are condemned","Leviticus 4:27-31; Exodus 29:38-42","Isaiah 1:11-17","Distinguish prescribed worship from corrupt worship."],
["The law annuls Abraham's promise","Galatians 3:17-18","Exodus 19:5-6","Distinguish the earlier promise from covenant conditions."],
["Jesus never experienced human distress","Matthew 26:37-39; Hebrews 5:7","John 1:1-3","Divine status and human experience are distinct questions."]
].map(([claim,challenge,context,limit],i)=>({id:i+1,claim,challenge:challenge.split('; '),context:context.split('; '),limit}));
export const POSITION_STUDIES=[
["Godhead","Trinitarian reading","John 1:1; Matthew 28:19","Unitarian reading","John 17:3; 1 Corinthians 8:6","Compare person, essence and divine titles."],
["Salvation","Faith emphasis","Romans 3:28; Ephesians 2:8-9","Living faith emphasis","James 2:24; Romans 2:6-8","These emphases need not be mutually exclusive."],
["Covenant","Continuity emphasis","Matthew 5:17-19; Jeremiah 31:33","Discontinuity emphasis","Hebrews 8:13; Galatians 3:24-25","Specify which obligations are in question."],
["Sabbath","Continuing observance","Exodus 20:8-11; Mark 2:27-28","Non-obligation reading","Colossians 2:16-17; Romans 14:5","Examine the scope of Paul's arguments."]
].map(([topic,a,ar,b,br,limit])=>({topic,a,ar:ar.split('; '),b,br:br.split('; '),limit}));
