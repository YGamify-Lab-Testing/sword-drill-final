export const HERMENEUTIC_RECORDS = [
  {
    "id": "psalm-shepherd",
    "stage": "12L.1",
    "kind": "genre",
    "anchor": "Psalms 23:1",
    "title": "Poetry and shepherd imagery",
    "classification": "poetic psalm",
    "contexts": [
      "Psalms 23:1-6"
    ],
    "observation": "The psalm portrays the Lord as shepherd and host through poetic language.",
    "rule": "Shepherd imagery communicates care and guidance; it need not imply a literal occupation.",
    "candidates": [
      {
        "id": "bounded",
        "text": "The psalm depicts divine care through shepherd imagery.",
        "status": "textually-supported"
      },
      {
        "id": "overreach",
        "text": "The psalm establishes that every believer literally tends sheep.",
        "status": "not-established"
      }
    ]
  },
  {
    "id": "parable-sower",
    "stage": "12L.1",
    "kind": "genre",
    "anchor": "Mark 4:3",
    "title": "Parable and explanation",
    "classification": "parable",
    "contexts": [
      "Mark 4:1-9",
      "Mark 4:13-20"
    ],
    "observation": "Jesus tells a story about sowing and later explains the seed and soils.",
    "rule": "Use the supplied explanation before assigning additional symbolism.",
    "candidates": [
      {
        "id": "bounded",
        "text": "The seed represents the word in the explanation.",
        "status": "textually-supported"
      },
      {
        "id": "overreach",
        "text": "Every incidental agricultural detail has an explicitly assigned spiritual meaning.",
        "status": "not-established"
      }
    ]
  },
  {
    "id": "daniel-beasts",
    "stage": "12L.1",
    "kind": "genre",
    "anchor": "Daniel 7:3",
    "title": "Vision and symbolic interpretation",
    "classification": "apocalyptic vision",
    "contexts": [
      "Daniel 7:2-8",
      "Daniel 7:15-18",
      "Daniel 7:23-27"
    ],
    "observation": "Daniel sees beasts and later receives an interpretation involving kingdoms.",
    "rule": "The passage interprets symbolic elements; identifying later historical entities requires additional evidence.",
    "candidates": [
      {
        "id": "bounded",
        "text": "The vision's beasts are explained in relation to kings or kingdoms.",
        "status": "textually-supported"
      },
      {
        "id": "overreach",
        "text": "The text explicitly names all modern political entities represented by the beasts.",
        "status": "not-established"
      }
    ]
  },
  {
    "id": "pauline-letter",
    "stage": "12L.1",
    "kind": "genre",
    "anchor": "Philippians 1:1",
    "title": "Letter and audience",
    "classification": "epistle",
    "contexts": [
      "Philippians 1:1-11"
    ],
    "observation": "The letter names its recipients and introduces thanksgiving and prayer.",
    "rule": "Read instructions within the letter's addressed audience and argument.",
    "candidates": [
      {
        "id": "bounded",
        "text": "The opening identifies recipients and expresses prayer for them.",
        "status": "textually-supported"
      },
      {
        "id": "overreach",
        "text": "Every statement in the opening is an independent universal command.",
        "status": "not-established"
      }
    ]
  },
  {
    "id": "gideon-fleece",
    "stage": "12L.2",
    "kind": "function",
    "anchor": "Judges 6:37",
    "title": "Narrative versus command",
    "classification": "descriptive narrative",
    "contexts": [
      "Judges 6:36-40"
    ],
    "observation": "Gideon requests signs involving a fleece; the narrative records the outcome.",
    "rule": "A narrated act is not automatically a universal instruction.",
    "candidates": [
      {
        "id": "bounded",
        "text": "The passage describes Gideon's request and the result.",
        "status": "textually-supported"
      },
      {
        "id": "overreach",
        "text": "The passage explicitly commands every believer to repeat the fleece test.",
        "status": "not-established"
      }
    ]
  },
  {
    "id": "love-neighbor",
    "stage": "12L.2",
    "kind": "function",
    "anchor": "Matthew 22:39",
    "title": "Command and scope",
    "classification": "explicit instruction",
    "contexts": [
      "Matthew 22:34-40"
    ],
    "observation": "Jesus names love of God and neighbor as the greatest commandments.",
    "rule": "Distinguish explicit instruction from a narrator's description of another person's conduct.",
    "candidates": [
      {
        "id": "bounded",
        "text": "Jesus identifies love of neighbor as a commandment.",
        "status": "textually-supported"
      },
      {
        "id": "overreach",
        "text": "The passage contains no instruction to love one's neighbor.",
        "status": "contradicted"
      }
    ]
  },
  {
    "id": "berean-search",
    "stage": "12L.2",
    "kind": "function",
    "anchor": "Acts 17:11",
    "title": "Commended practice",
    "classification": "evaluated narrative",
    "contexts": [
      "Acts 17:10-12"
    ],
    "observation": "Luke describes the Bereans as receptive and examining Scriptures.",
    "rule": "A positively evaluated example can inform practice without specifying a universal schedule.",
    "candidates": [
      {
        "id": "bounded",
        "text": "The narrator commends their earnest examination of Scripture.",
        "status": "textually-supported"
      },
      {
        "id": "overreach",
        "text": "The passage explicitly sets a universal hourly study schedule.",
        "status": "not-established"
      }
    ]
  },
  {
    "id": "anointing-sick",
    "stage": "12L.2",
    "kind": "function",
    "anchor": "James 5:14",
    "title": "Instruction addressed to community",
    "classification": "explicit instruction",
    "contexts": [
      "James 5:13-16"
    ],
    "observation": "James directs the sick to call the elders to pray and anoint.",
    "rule": "Distinguish the instruction from additional medical or theological claims not made here.",
    "candidates": [
      {
        "id": "bounded",
        "text": "James instructs the sick to call the elders.",
        "status": "textually-supported"
      },
      {
        "id": "overreach",
        "text": "The text mandates a particular modern medical treatment.",
        "status": "not-established"
      }
    ]
  },
  {
    "id": "passover-scope",
    "stage": "12L.3",
    "kind": "covenant",
    "anchor": "Exodus 12:14",
    "title": "Passover and covenant context",
    "classification": "addressed covenant practice",
    "contexts": [
      "Exodus 12:1-14",
      "Exodus 12:43-49"
    ],
    "observation": "Passover instructions concern Israel's deliverance and include provisions for participation.",
    "rule": "Later applicability questions require additional covenantal and textual argument; original audience alone does not settle them.",
    "candidates": [
      {
        "id": "bounded",
        "text": "The passage sets out Passover observance and participation provisions.",
        "status": "textually-supported"
      },
      {
        "id": "overreach",
        "text": "The passage alone resolves every question about how all later believers observe Passover.",
        "status": "not-established"
      }
    ]
  },
  {
    "id": "sabbath-scope",
    "stage": "12L.3",
    "kind": "covenant",
    "anchor": "Exodus 31:13",
    "title": "Sabbath as covenant sign",
    "classification": "addressed covenant practice",
    "contexts": [
      "Exodus 31:12-17",
      "Genesis 2:1-3",
      "Mark 2:27-28"
    ],
    "observation": "Exodus describes Sabbath as a sign with Israel; Genesis describes the seventh day and Mark records Jesus' Sabbath statement.",
    "rule": "Separate the addressed sign from broader creation and later teaching; no automatic verdict on present observance.",
    "candidates": [
      {
        "id": "bounded",
        "text": "Exodus identifies the Sabbath as a sign involving Israel.",
        "status": "textually-supported"
      },
      {
        "id": "overreach",
        "text": "The existence of the covenant sign alone establishes every later Sabbath obligation or exemption.",
        "status": "not-established"
      }
    ]
  },
  {
    "id": "new-covenant-scope",
    "stage": "12L.3",
    "kind": "covenant",
    "anchor": "Jeremiah 31:31",
    "title": "New covenant audience and reception",
    "classification": "covenantal promise",
    "contexts": [
      "Jeremiah 31:31-34",
      "Hebrews 8:6-13"
    ],
    "observation": "Jeremiah names Israel and Judah; Hebrews cites the promise in its argument about a better covenant.",
    "rule": "Preserve the named audience and later application; wider participation requires further texts.",
    "candidates": [
      {
        "id": "bounded",
        "text": "Jeremiah explicitly names Israel and Judah.",
        "status": "textually-supported"
      },
      {
        "id": "overreach",
        "text": "Jeremiah's wording does not name Israel or Judah.",
        "status": "contradicted"
      }
    ]
  },
  {
    "id": "hebrews-priesthood",
    "stage": "12L.3",
    "kind": "covenant",
    "anchor": "Hebrews 7:12",
    "title": "Priesthood and law",
    "classification": "covenantal argument",
    "contexts": [
      "Hebrews 7:11-19",
      "Hebrews 7:23-28"
    ],
    "observation": "Hebrews connects a change in priesthood with a change in law and develops the superiority of Christ's priesthood.",
    "rule": "Do not extend that argument to every unrelated command without additional reasoning.",
    "candidates": [
      {
        "id": "bounded",
        "text": "Hebrews explicitly connects a change in priesthood and law.",
        "status": "textually-supported"
      },
      {
        "id": "overreach",
        "text": "The passage alone identifies the status of every command in the entire Torah.",
        "status": "not-established"
      }
    ]
  },
  {
    "id": "philippians-strength",
    "stage": "12L.4",
    "kind": "context",
    "anchor": "Philippians 4:13",
    "title": "Strength within contentment",
    "classification": "immediate argument",
    "contexts": [
      "Philippians 4:10-14"
    ],
    "observation": "Paul describes learning contentment in abundance and need before expressing strength.",
    "rule": "Read the statement in the setting of endurance rather than imposing an unlimited success promise.",
    "candidates": [
      {
        "id": "bounded",
        "text": "The surrounding passage concerns endurance in differing circumstances.",
        "status": "textually-supported"
      },
      {
        "id": "overreach",
        "text": "Paul promises that every personal goal will necessarily succeed.",
        "status": "not-established"
      }
    ]
  },
  {
    "id": "jeremiah-hope",
    "stage": "12L.4",
    "kind": "context",
    "anchor": "Jeremiah 29:11",
    "title": "Hope within exile",
    "classification": "historical audience",
    "contexts": [
      "Jeremiah 29:4-14"
    ],
    "observation": "The message addresses exiles, encourages life in Babylon and anticipates restoration after seventy years.",
    "rule": "Preserve the original audience and timeframe before drawing broader application.",
    "candidates": [
      {
        "id": "bounded",
        "text": "The promise appears within a message to exiles.",
        "status": "textually-supported"
      },
      {
        "id": "overreach",
        "text": "The passage guarantees immediate individual prosperity regardless of circumstances.",
        "status": "not-established"
      }
    ]
  },
  {
    "id": "romans-context",
    "stage": "12L.4",
    "kind": "context",
    "anchor": "Romans 8:28",
    "title": "Good within suffering",
    "classification": "immediate argument",
    "contexts": [
      "Romans 8:18-30"
    ],
    "observation": "Paul relates suffering, hope, prayer and God's purpose, including conformity to the Son.",
    "rule": "Distinguish purposeful good from a claim that all events are pleasant.",
    "candidates": [
      {
        "id": "bounded",
        "text": "The surrounding argument includes suffering and hope.",
        "status": "textually-supported"
      },
      {
        "id": "overreach",
        "text": "Paul states that believers never experience suffering.",
        "status": "contradicted"
      }
    ]
  },
  {
    "id": "first-john-confession",
    "stage": "12L.4",
    "kind": "context",
    "anchor": "1 John 1:9",
    "title": "Confession within fellowship",
    "classification": "immediate argument",
    "contexts": [
      "1 John 1:5-10",
      "1 John 2:1-2"
    ],
    "observation": "John contrasts claims of sinlessness with confession and describes provision for sin.",
    "rule": "Interpret the promise alongside the surrounding warnings and encouragement not to sin.",
    "candidates": [
      {
        "id": "bounded",
        "text": "The passage contrasts denial of sin with confession.",
        "status": "textually-supported"
      },
      {
        "id": "overreach",
        "text": "John encourages sin because forgiveness is available.",
        "status": "contradicted"
      }
    ]
  },
  {
    "id": "sabbath-readings",
    "stage": "12L.5",
    "kind": "framework",
    "anchor": "Colossians 2:16",
    "title": "Competing Sabbath readings",
    "classification": "competing applications",
    "contexts": [
      "Colossians 2:13-17",
      "Romans 14:5-6",
      "Exodus 20:8-11",
      "Mark 2:27-28"
    ],
    "observation": "One reading emphasizes freedom from judgment regarding days; another distinguishes that warning from the continuing significance of the seventh-day Sabbath.",
    "rule": "These readings select different connections; the indexed passages do not alone settle the full issue.",
    "candidates": [
      {
        "id": "bounded",
        "text": "The passage warns against judgment concerning food, drink and specified days.",
        "status": "textually-supported"
      },
      {
        "id": "overreach",
        "text": "These selected texts unambiguously settle every dispute about present Sabbath observance.",
        "status": "not-established"
      }
    ]
  },
  {
    "id": "israel-gentiles",
    "stage": "12L.5",
    "kind": "framework",
    "anchor": "Romans 11:17",
    "title": "Israel and Gentile participation",
    "classification": "competing applications",
    "contexts": [
      "Romans 11:13-24",
      "Romans 11:25-29",
      "Galatians 3:26-29"
    ],
    "observation": "One reading stresses continuity in Paul's olive-tree image; another emphasizes the incorporation of believers from the nations in Christ.",
    "rule": "Do not equate incorporation with proof of ancestry or assume distinct traditions interpret the relationship identically.",
    "candidates": [
      {
        "id": "bounded",
        "text": "Paul warns Gentile branches against boasting over other branches.",
        "status": "textually-supported"
      },
      {
        "id": "overreach",
        "text": "The olive-tree image alone determines the genealogical ancestry of every Gentile believer.",
        "status": "not-established"
      }
    ]
  },
  {
    "id": "faith-works-readings",
    "stage": "12L.5",
    "kind": "framework",
    "anchor": "James 2:24",
    "title": "Faith, works and justification",
    "classification": "competing emphases",
    "contexts": [
      "James 2:14-26",
      "Romans 3:21-31"
    ],
    "observation": "One approach distinguishes the questions James and Paul address; another emphasizes their different uses of justification terminology.",
    "rule": "These are interpretive approaches, not exhaustive denominational positions or a settled verdict.",
    "candidates": [
      {
        "id": "bounded",
        "text": "James discusses works in relation to faith, while Paul excludes boasting.",
        "status": "textually-supported"
      },
      {
        "id": "overreach",
        "text": "The selected passages alone prove that all Christian traditions mean the same thing by justification.",
        "status": "not-established"
      }
    ]
  },
  {
    "id": "sonship-readings",
    "stage": "12L.5",
    "kind": "framework",
    "anchor": "John 1:14",
    "title": "Word, Son and incarnation",
    "classification": "competing emphases",
    "contexts": [
      "John 1:1-18",
      "Galatians 4:4-7",
      "John 17:1-5"
    ],
    "observation": "One reading emphasizes prior relationship and the sending of the Son; another focuses on title usage within the incarnation and revelation.",
    "rule": "Distinguish the passages' wording from metaphysical explanations and do not represent these as complete theological systems.",
    "candidates": [
      {
        "id": "bounded",
        "text": "John's prologue distinguishes the Word's beginning context from becoming flesh.",
        "status": "textually-supported"
      },
      {
        "id": "overreach",
        "text": "The prologue states that the Word first began to exist at the moment of becoming flesh.",
        "status": "contradicted"
      }
    ]
  },
  {
    "id": "judge-not",
    "stage": "12L.6",
    "kind": "prooftext",
    "anchor": "Matthew 7:1",
    "title": "Selective quotation of judgment",
    "classification": "scope omission",
    "contexts": [
      "Matthew 7:1-5",
      "Matthew 7:15-20"
    ],
    "observation": "The warning addresses judgment and hypocrisy; later the chapter discusses recognizing fruit.",
    "rule": "A reading that omits nearby qualification may exceed the scope of the sentence.",
    "candidates": [
      {
        "id": "bounded",
        "text": "The passage warns against hypocritical judgment.",
        "status": "textually-supported"
      },
      {
        "id": "overreach",
        "text": "The chapter forbids every form of evaluation without exception.",
        "status": "contradicted"
      }
    ]
  },
  {
    "id": "two-three",
    "stage": "12L.6",
    "kind": "prooftext",
    "anchor": "Matthew 18:20",
    "title": "Gathering in context",
    "classification": "context omission",
    "contexts": [
      "Matthew 18:15-20"
    ],
    "observation": "The preceding passage discusses addressing wrongdoing and communal resolution.",
    "rule": "Do not treat the presence promise as a numerical minimum for all prayer without additional evidence.",
    "candidates": [
      {
        "id": "bounded",
        "text": "The statement occurs within a passage on communal resolution and agreement.",
        "status": "textually-supported"
      },
      {
        "id": "overreach",
        "text": "The verse states that God cannot hear a solitary believer's prayer.",
        "status": "not-established"
      }
    ]
  },
  {
    "id": "wealth-warning",
    "stage": "12L.6",
    "kind": "prooftext",
    "anchor": "1 Timothy 6:10",
    "title": "Misquotation of money warning",
    "classification": "wording distortion",
    "contexts": [
      "1 Timothy 6:6-10",
      "1 Timothy 6:17-19"
    ],
    "observation": "The warning concerns love of money and desire for riches, not merely possession.",
    "rule": "Retain the stated object of the warning and the later instructions to the rich.",
    "candidates": [
      {
        "id": "bounded",
        "text": "The passage warns about love of money.",
        "status": "textually-supported"
      },
      {
        "id": "overreach",
        "text": "The passage says money itself is the root of all evil.",
        "status": "contradicted"
      }
    ]
  },
  {
    "id": "suffering-sin",
    "stage": "12L.6",
    "kind": "prooftext",
    "anchor": "John 9:3",
    "title": "Overgeneralization from suffering",
    "classification": "universal overreach",
    "contexts": [
      "John 9:1-5",
      "Job 1:8-12"
    ],
    "observation": "Jesus rejects the proposed explanation of the man's blindness in terms of his or his parents' sin; Job provides another distinct narrative.",
    "rule": "These counterexamples do not imply that wrongdoing never produces suffering.",
    "candidates": [
      {
        "id": "bounded",
        "text": "The passages challenge a universal personal-sin explanation for suffering.",
        "status": "textually-supported"
      },
      {
        "id": "overreach",
        "text": "Every instance of suffering is caused by the sufferer's own personal sin.",
        "status": "contradicted"
      }
    ]
  }
];
