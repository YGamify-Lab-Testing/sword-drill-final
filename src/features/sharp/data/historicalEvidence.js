import {CIVILIZATIONS} from "./ancientWorld";
import {GEOGRAPHY} from "./historicalGeography";
import {CUSTOMS} from "./ancientCustoms";
import {SECOND_TEMPLE} from "./secondTemple";
const ARCHAEOLOGICAL_RECORDS = [
  {
    "id": "black-obelisk",
    "title": "Black Obelisk of Shalmaneser III",
    "aliases": [
      "black obelisk",
      "jehu tribute",
      "shalmaneser iii"
    ],
    "region": "Assyria",
    "kind": "royal inscription",
    "start": -841,
    "end": -841,
    "date": "Tribute depicted or recorded around 841 BCE; monument produced later",
    "source": "British Museum, collection interpretation via Google Arts & Culture (BM 118885)",
    "url": "https://artsandculture.google.com/asset/the-black-obelisk-of-shalmaneser-iii/KgEVw2i89-H2Aw?hl=en",
    "refs": [
      "2 Kings 9:1-13",
      "2 Kings 10:28-36"
    ],
    "observation": "An Assyrian monument records tribute attributed to Jehu of the northern kingdom of Israel. The Assyrian designation associates him with Omri's house.",
    "limits": "The designation need not mean biological descent from Omri. The monument does not identify whether the kneeling figure is Jehu himself or a representative, nor narrate the coup.",
    "review": "source-checked editorial summary; independent review pending",
    "linkReview": "Public object record opened 2026-12-16; ORACC indexed entry located but direct access could not be confirmed. Not independent scholarly review."
  },
  {
    "id": "mesha-stele",
    "title": "Mesha Stele",
    "aliases": [
      "moabite stone",
      "mesha inscription",
      "king mesha"
    ],
    "region": "Moab",
    "kind": "royal inscription",
    "start": -899,
    "end": -800,
    "date": "Ninth century BCE",
    "source": "Louvre, AO 5066",
    "url": "https://collections.louvre.fr/en/ark:/53355/cl010120339",
    "refs": [
      "2 Kings 3:4-5",
      "2 Kings 3:21-27"
    ],
    "observation": "The Moabite royal monument supplies an independent perspective on Mesha, Moab and conflict with Israel.",
    "limits": "The inscription is a royal account with damaged portions. Its claims and biblical narrative must be compared rather than automatically harmonized; disputed restorations are not settled here.",
    "review": "source-checked editorial summary; independent review pending",
    "linkReview": "Public reference located or opened 2026-12-16; not independent scholarly review."
  },
  {
    "id": "jerusalem-chronicle",
    "title": "Babylonian Chronicle of Jerusalem",
    "aliases": [
      "babylonian chronicle",
      "abc 5",
      "bm 21946",
      "capture of jerusalem 597"
    ],
    "region": "Babylonia",
    "kind": "chronicle",
    "start": -597,
    "end": -597,
    "date": "Capture in 597 BCE; event date, not tablet manufacture",
    "source": "Center for Online Judaic Studies, Chronicle 5",
    "url": "https://cojs.org/the_babylonian_chronicle_-chronicle_5-_nebuchadnezzar_besieges_jerusalem-_597_bce/",
    "refs": [
      "2 Kings 24:10-17"
    ],
    "observation": "The Babylonian chronicle records the seizure of the Judean capital and a royal replacement during Nebuchadnezzar II's campaign.",
    "limits": "The 597 BCE capture is distinct from the later destruction of the temple; this record does not verify every detail of the later exile.",
    "review": "source-checked editorial summary; independent review pending",
    "linkReview": "Public reference located or opened 2026-12-16; not independent scholarly review."
  },
  {
    "id": "ketef-hinnom",
    "title": "Ketef Hinnom silver amulets",
    "aliases": [
      "silver scrolls",
      "priestly benediction",
      "ketef hinnom"
    ],
    "region": "Judah",
    "kind": "inscribed amulets",
    "start": -650,
    "end": -550,
    "date": "Late seventh to early sixth century BCE, approximate",
    "source": "University of Michigan, Land of Israel / Palestine Image Database",
    "url": "https://image-database.nes.lsa.umich.edu/items/show/96",
    "refs": [
      "Numbers 6:24-26"
    ],
    "observation": "Two silver amulets preserve ancient Hebrew blessing language closely related to the priestly blessing.",
    "limits": "A parallel blessing is evidence of early circulation of this wording, not proof that a complete Pentateuch in its present form existed at the time.",
    "review": "source-checked editorial summary; independent review pending",
    "linkReview": "Public reference located or opened 2026-12-16; not independent scholarly review."
  },
  {
    "id": "pilate-stone",
    "title": "Pontius Pilate inscription",
    "aliases": [
      "pilate stone",
      "pilate inscription",
      "pontius pilate"
    ],
    "region": "Roman Judaea",
    "kind": "dedicatory inscription",
    "start": 26,
    "end": 36,
    "date": "Pilate's governorship, 26–36 CE",
    "source": "Israel Museum",
    "url": "https://www.imj.org.il/en/node/6580989",
    "refs": [
      "Luke 3:1",
      "John 19:12-16"
    ],
    "observation": "A Latin dedication found at Caesarea bears Pilate's name and relates to the reign of Tiberius.",
    "limits": "The inscription corroborates the historical official and his setting, not the details of Jesus' trial or the resurrection.",
    "review": "source-checked editorial summary; independent review pending",
    "linkReview": "Public reference located or opened 2026-12-16; not independent scholarly review."
  },
  {
    "id": "caiaphas-ossuary",
    "title": "Caiaphas ossuary",
    "aliases": [
      "ossuary of caiaphas",
      "caiaphas",
      "high priest ossuary"
    ],
    "region": "Roman Judaea",
    "kind": "funerary inscription",
    "start": 1,
    "end": 100,
    "date": "First century CE, broad period",
    "source": "Israel Museum",
    "url": "https://www.imj.org.il/en/exhibitions/ossuary-caiaphas-high-priest-18-36-ce",
    "refs": [
      "Matthew 26:57",
      "John 18:13-14"
    ],
    "observation": "A burial ossuary is associated with the family of the high priest Caiaphas and is exhibited by the Israel Museum.",
    "limits": "The identification is an archaeological attribution, not a record of the trial proceedings; a name alone is not proof of an individual's identity.",
    "review": "source-checked editorial summary; independent review pending",
    "linkReview": "Public reference located or opened 2026-12-16; not independent scholarly review."
  },
  {
    "id": "ossuary-practice",
    "title": "Inscribed limestone ossuaries",
    "aliases": [
      "ossuary",
      "ossuaries",
      "secondary burial",
      "burial boxes"
    ],
    "region": "Roman Judaea",
    "kind": "material culture",
    "start": 1,
    "end": 100,
    "date": "First century CE, illustrative period",
    "source": "Israel Museum",
    "url": "https://www.imj.org.il/en/node/6580990",
    "refs": [
      "John 19:38-42",
      "Matthew 27:59-60"
    ],
    "observation": "Inscribed limestone bone boxes illustrate a Jewish burial practice and the use of personal and patronymic names.",
    "limits": "This practice is context, not a claim that Jesus was placed in an ossuary; a shared name cannot identify the biblical Jesus.",
    "review": "source-checked editorial summary; independent review pending",
    "linkReview": "Public reference located or opened 2026-12-16; not independent scholarly review."
  },
  {
    "id": "seleucid-temple-admin",
    "title": "Seleucid temple administration",
    "aliases": [
      "heliodorus inscription",
      "seleucid temples",
      "heliodorus"
    ],
    "region": "Seleucid realm",
    "kind": "administrative inscription",
    "start": -178,
    "end": -178,
    "date": "Around 178 BCE, inscription context",
    "source": "Israel Museum",
    "url": "https://www.imj.org.il/en/exhibitions/heliodorus-stele",
    "refs": [
      "Daniel 11:20"
    ],
    "observation": "The Heliodorus inscription documents Seleucid oversight of sanctuaries through appointed officials.",
    "limits": "This provides administrative context for the Hellenistic period. It does not settle the identification of the figure in Daniel or prove a prophetic interpretation.",
    "review": "source-checked editorial summary; independent review pending",
    "linkReview": "Public reference located or opened 2026-12-16; not independent scholarly review."
  }
];

export const HISTORICAL_EVIDENCE = [...ARCHAEOLOGICAL_RECORDS.map(r=>({...r,stage:"12G.1",evidenceClass:"external material evidence"})),...CIVILIZATIONS.map(r=>({...r,evidenceClass:"historical context"})),...GEOGRAPHY.map(r=>({...r,evidenceClass:r.id==="exodus-itinerary"?"biblical testimony / uncertain itinerary":"historical and biblical geographic context"})),...CUSTOMS,...SECOND_TEMPLE];
