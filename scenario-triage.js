/* Deterministic topic finder. This module never assigns a certificate, grants
 * privileges, computes currency, or copies numbers into an eligibility form. */
(function (root) {
  "use strict";
  const finder = (id, label) => ["#/endorse?e=" + id, label];
  const quick = (id, label) => ["#/quick?g=" + id, label];
  const library = (id, label) => ["#/library?q=" + encodeURIComponent(id), label];
  const ROUTES = {
    retest: {
      title: "Retest after failed knowledge or practical test",
      gate: "Do not reapply after a failed knowledge or practical test until an authorized instructor provides the necessary additional training, determines proficiency, and endorses it (A.77). A.2 is the separate knowledge-test deficiency review, not the retest endorsement. Failure of any area fails the practical test. The 60-day rule after discontinuance is credit for passed areas, not a waiting period before retesting. A CFI spin-instruction failure adds §61.49(b). Expiration alone is not a failure.",
      ask: "Which test was failed, which items are on the notice, who gave the additional training, and are the test report and practical-test prerequisites still current?",
      refs: ["61.49(a)", "61.49(b)", "61.43(c)", "61.43(e)", "61.43(f)", "61.39"], links: [finder("retest","Open retest prerequisites and A.77")]
    },
    "foreign-license": {
      title: "Foreign license basis for a U.S. private certificate",
      gate: "A qualifying holder of a foreign private-or-higher pilot license issued by an ICAO contracting state may apply for a U.S. private certificate based on it, with appropriate ratings (61.75). Check eligibility, English, medical, the rule that the applicant not already hold a U.S. pilot certificate other than a student certificate, private-level privileges, and that the U.S. certificate identifies the foreign license and country. Citizenship / TSA checks under 49 CFR Part 1552 are separate and are never a substitute for foreign-license eligibility.",
      ask: "Which foreign license and country, what ratings are on it, does the applicant already hold a U.S. pilot certificate other than student, and what English and medical documents are in hand?",
      refs: ["61.75", "61.75(b)", "61.75(c)", "61.75(d)"], links: [finder("foreign-license","Open foreign-license checks")]
    },
    "non-faa-training": {
      title: "Non-FAA instructor training credit",
      gate: "Training may be credited from an Armed Force instructor in a qualifying U.S. or foreign contracting-state military pilot program, or from a foreign contracting-state-authorized instructor giving the training outside the United States (61.41). Those instructors may endorse only that the training was given. Verify records and the specific experience requirements. This is not 61.73 military competency.",
      ask: "Who gave the training, under which military or foreign authorization, where was it given, and which certificate or rating experience rules still need to be met?",
      refs: ["61.41", "61.41(a)", "61.41(b)"], links: [finder("non-faa-training","Open 61.41 training-credit checks")]
    },
    military: {
      title: "Military competency",
      gate: "A qualifying U.S. military pilot or former military pilot may apply on the basis of military qualifications for a commercial certificate with appropriate category/class, an instrument rating, and/or a type rating (61.73). This is not automatic credit for any military training. Check exclusions, qualifying official evidence, the military competency aeronautical knowledge test, and §§61.73(b) and (h). Distinguish 61.73 from 61.41 training credit.",
      ask: "Is the applicant a qualifying U.S. military or former military pilot, which official records are in hand, and is this a 61.73 competency application or only 61.41 training credit?",
      refs: ["61.73", "61.73(b)", "61.73(h)", "61.41"], links: [finder("military","Open military competency checks")]
    },
    "knowledge-expiry": {
      title: "Knowledge-test date and practical-test prerequisites",
      gate: "For an ordinary required knowledge test, check the calendar-month window in §61.39(a)(1). Do not use A.2 to extend an expired test or treat expiration as a failed test. Check recent practical-test preparation separately.",
      ask: "What certificate or rating is sought, which test report is in hand, and when will the practical test be completed?",
      refs: ["61.39(a)(1)", "61.39(a)(6)"], links: [library("61.39","Open practical-test source entries")]
    },
    "night-solo": {
      title: "Student night solo",
      gate: "A daytime endorsement alone does not authorize night solo. In addition to the applicable solo requirements, verify night takeoffs, approaches, landings and go-arounds at the solo airport; night navigation near that airport; and the specific make/model endorsement from the instructor who gave the training within the preceding 90 days. Sample A.5.",
      ask: "What pilot certificate is held, where and when is the flight, what is the exact aircraft make/model, and who gave the night training and signed? Sunset alone does not establish night under §1.1.",
      refs: ["61.87(n)", "61.87(o)", "61.87(p)", "1.1"], links: [finder("night-solo","Open night-solo prerequisites and A.5")]
    },
    "solo-renew": {
      title: "Student solo renewal, instructor transfer or aircraft change",
      gate: "An old, expired, or different-make/model endorsement does not authorize this flight. Review the logbook and original limits. A new instructor does not automatically cancel a valid endorsement or inherit another instructor's proficiency determination. The instructor signing must satisfy §61.87(p); use A.7 for another period in that make/model, or check the first-authorization rules if this is a different make/model not previously authorized.",
      ask: "Which make/model and airport are in the old logbook entry, on what date, what limits apply, and what training and proficiency can you personally verify?",
      refs: ["61.87(b)", "61.87(n)", "61.87(p)", "61.195(d)(1)"],
      links: [finder("solo-renew","Check renewal and A.7"), finder("first-solo","Check first authorization and A.3/A.4/A.6")]
    },
    "solo-xc": {
      title: "Student solo cross-country",
      gate: "Verify current solo authority, cross-country training and proficiency, and the applicable route/planning and weather endorsements. Ordinary cross-country uses A.9 and A.10; separately check the limited 25 NM landing-practice and repeated-route 50 NM exceptions. Do not assume either exception.",
      ask: "What's the route and distance from the departure airport? A one-off flight or a previously trained and endorsed repeated route? Are night, Class B, weather or instructor limits involved?",
      refs: ["61.93(b)", "61.93(c)", "61.93(d)", "61.89"], links: [finder("solo-xc","Open solo cross-country prerequisites"), library("A.11","Check repeated-route exception")]
    },
    "first-solo": {
      title: "Student solo eligibility",
      gate: "For airplane student privileges, check the student certificate, applicable medical basis, age 16 or older, pre-solo knowledge and training, and a current endorsement for the exact make/model. There is no minimum number of flight hours for first solo. A rated pilot adding a category or class uses a different rule.",
      ask: "What certificate is actually held, what airplane will be flown, who gave and logged the training, and is this the first authorization in that make/model?",
      refs: ["61.83(a)", "61.87", "61.89", "61.31(d)(2)"], links: [finder("first-solo","Open first-solo checklist"), finder("solo-no-rating","Check rated pilot adding a category/class")]
    },
    basicmed: {
      title: "Flight instruction on BasicMed",
      gate: "First decide whether the instructor will be PIC or a required pilot flightcrew member. If neither, §61.23(b)(7) does not require a medical certificate for instructing. If either, verify at least third-class medical or qualified BasicMed under §§61.23(c)(1)(vii), 61.23(c)(3), and 61.113(i). Compensation for instruction is not itself exercise of commercial pilot privileges. Do not use that exception to authorize a commercial operation.",
      ask: "Who is acting as PIC, is the instructor required crew, what are the aircraft and flight limits, and is the instructor qualified and current for this operation?",
      refs: ["61.23(a)(3)(ii)", "61.23(b)(7)", "61.23(c)(1)(vii)", "61.23(c)(3)", "61.113(i)", "61.195"], links: []
    },
    cfi: {
      title: "Initial CFI airplane single-engine",
      gate: "Check age 18, English, commercial or ATP with ASEL, instrument rating or privileges, 15 hours PIC in ASEL, applicable knowledge tests, initial-CFI instructor qualifications, ground and flight training, and spin training. An FOI exemption doesn't waive the remaining requirements.",
      ask: "Which credentials and current test reports are in hand? Is the 15 hours PIC in ASEL, not just total airplane time? Who gave ground and flight training, and under which §61.195(h) paths?",
      refs: ["61.183", "61.187", "61.195(h)", "61.39"], links: [finder("cfi-initial","Open initial CFI practical-test prerequisites"), quick("cfi","Check initial CFI known facts")]
    },
    "cfi-training": {
      title: "Who can train an initial CFI applicant?",
      gate: "Apply §61.195(h) separately to ground and flight instruction. Duration and hours alone do not prove or disprove qualification: check the complete applicable path, including the endorsements/pass-rate alternative and approved program provisions. Verify which instructor conducted which training.",
      ask: "Which role is this instructor performing, what certificate and rating do they hold, and which specific ground or flight qualification pathway can they document?",
      refs: ["61.195(h)(1)", "61.195(h)(2)", "61.195(h)(3)"], links: [library("61.195(h)","Open initial CFI instructor qualifications")]
    },
    reinstate: {
      title: "Lapsed CFI privileges and reinstatement",
      gate: "Verify the last month of the recent-experience period, not just an approximate number of days. Within 3 calendar months a qualifying FIRC or practical-test path may reinstate; beyond that a FIRC alone is not enough. Check §61.199(a)(3) separately for applicable military records. Do not instruct on lapsed privileges.",
      ask: "What exact month did recent experience end? Is this recent-experience renewal or reinstatement? Which §61.199 route applies and has the FAA application been filed?",
      refs: ["61.197", "61.199(a)(1)", "61.199(a)(2)", "61.199(a)(3)"], links: [library("61.199","Compare reinstatement paths")]
    },
    private: {
      title: "Initial Private ASEL application",
      gate: "An applicant for a private certificate does not already hold it. Check §61.103 and §61.109(a), including the specific flights and events, and §61.39 before endorsement. Do not substitute the additional-class no-specified-hours rule for initial certification.",
      ask: "What certificate is actually held, is this Part 61 or an approved Part 141 course, and which logged requirements, flights, test dates and endorsement items still need verification?",
      refs: ["61.103", "61.109(a)", "61.39"], links: [quick("ppl","Check Private ASEL experience"), finder("private-pt","Check Private practical-test endorsement prerequisites")]
    },
    commercial: {
      title: "Initial Commercial ASEL application",
      gate: "250 total hours do not prove eligibility. Verify the existing pilot certificate or §61.73 pathway, all applicable §61.129(a) experience categories and events, training and proficiency, test status, and the §61.39 prerequisites. Check whether a course or existing commercial certificate changes the path.",
      ask: "What certificate already belongs to the applicant? Is this initial commercial, an additional category, or an additional class? How much of the logbook time qualifies for each requirement?",
      refs: ["61.123", "61.127", "61.129(a)", "61.63", "61.39"], links: [quick("cpl","Check Commercial ASEL experience"), finder("commercial-pt","Check Commercial practical-test endorsements")]
    },
    "rating-add": {
      title: "Adding a pilot category or class",
      gate: "Determine the certificate level already held and the actual target rating. An additional category under §61.63(b) is not an additional class under §61.63(c). Do not apply the class provision on specified training time to a category add or new certificate. ATP and instrument paths are separate.",
      ask: "What is printed on the actual certificate at the desired level and which rating is being added? Is the applicant not yet rated in the training aircraft?",
      refs: ["61.63(b)", "61.63(c)", "61.31(d)(2)"], links: [library("61.63","Compare category and class rules"), finder("solo-no-rating","Check solo in a category/class not held")]
    },
    amel: {title:"Multiengine add-on review", gate:"The class add-on path is conditional on already holding an airplane rating at the applicable level. Verify category, class, certificate level, proficiency and instructor qualifications before using it.", ask:"Which airplane ratings are held and does the instructor have the applicable experience in the exact multiengine make/model?", refs:["61.63(c)","61.195(f)"], links:[quick("me","Check multiengine add-on"),finder("me-addon","Open multiengine endorsements")]},
    instrument: {title:"Instrument-airplane application", gate:"Check §61.65 eligibility, total qualifying PIC cross-country, airplane PIC cross-country, instrument training and specific flight requirements independently. Do not equate instrument training hours with holding the rating.", ask:"Which qualifying XC hours were PIC? Which entries satisfy the airplane and instrument-specific items?", refs:["61.65","61.195(c)"], links:[quick("ir","Check instrument-airplane experience")]},
    cfiadd: {title:"Additional instructor rating", gate:"First confirm which instructor certificate and ratings are held. An initial CFI application does not inherit the no-repeat-FOI rule for an additional rating. Check pilot rating, hours PIC in the applicable category/class, knowledge test, and proficiency.", ask:"What is on the pilot and instructor certificates, is the applicable rating and recent experience established, and which knowledge test applies?", refs:["61.183","61.187","61.191","61.195(f)"], links:[quick("cfii","Check CFII facts"),quick("mei","Check MEI facts")]},
    "airport-safety": {title:"Student operations at a controlled airport or in Class B", gate:"Do not treat an ordinary solo endorsement as authority for all airports or airspace. Verify applicable student training, endorsement, limitations and the airport's specific restrictions.", ask:"Which airspace and airport? Is the student operating to, from, or within Class B? What current endorsement covers the specific operation?", refs:["61.94","61.95","91.131"], links:[library("61.95","Check Class B and other student endorsements")]},
    tsa: {title:"TSA eligibility before covered training", gate:"TSA eligibility is distinct from FAA certificate eligibility or solo proficiency. Verify the applicable citizenship record or TSA determination before covered training; do not infer either from nationality, residence or pilot certificate alone.", ask:"What accepted citizenship evidence or TSA determination does the flight training provider have, and does the provider need to submit a training event notification?", refs:["1552.7","1552.31"], links:[library("1552","Open the TSA references and A.14")]},
    aircraft: {title:"Aircraft PIC endorsement checks", gate:"Confirm aircraft traits from the applicable POH/AFM and check whether a PIC endorsement, exception or another operating rule applies. Training/checkout, aeronautical experience credit and privilege to act as PIC are different.", ask:"Which exact aircraft and configuration? Are you building qualifying TAA/complex time, receiving training, or acting as PIC?", refs:["61.31","61.1","61.129(a)"], links:[finder("complex","Complex"),finder("hp","High performance"),finder("tailwheel","Tailwheel"),finder("high-alt","Pressurized high-altitude")]},
    currency: {title:"Currency versus eligibility", gate:"Distinguish flight review, passengers, instrument currency, instructor recent experience and proficiency. The date of last flight alone is not enough to resolve flight-review substitutes; confirm approved checks, tests or a WINGS phase and their dates.", ask:"What is the planned operation, which clock do you need to check, and which underlying event and date are documented?", refs:["61.56","61.57","61.197"], links:[quick("currency","Check currency facts"),finder("flight-review","Check a flight review")]},
    part141: {title:"Part 141 or special training program", gate:"Verify the governing authority and approved course or exception before applying ordinary Part 61 hours. This topic finder cannot determine course credit or certify completion.", ask:"Which training course outline, graduation record, credits and certificate or rating are in scope?", refs:["141.77","61.71"], links:[["#/roadmap","Open training roadmap"]]}
  };
  function normalize(input) {
    return String(input||"").toLowerCase().normalize("NFKC")
      .replace(/[’‘]/g,"'").replace(/[‐‑–—]/g,"-").replace(/\bu\.\s*s\.(?=\W|$)/g,"us")
      .replace(/\bnon\s*[- ]\s*us\b/g,"non-us")
      .replace(/\b(?:c\.?\s*f\.?\s*i\.?)\b/g,"cfi")
      .replace(/(\d),(?=\d{3}\b)/g,"$1").replace(/\s+/g," ").trim();
  }
  const HOUR_TAGS = {
    total: "(?:total(?: (?:flight|flying|logged))?(?: time)?|total time|tt)",
    taa: "(?:taa|technically advanced airplane|complex(?: aircraft| airplane)?|turbine(?: aircraft| airplane)?)",
    picASEL: "(?:asel pic|pic (?:in )?asel|pic (?:in )?(?:airplanes? )?single[- ]engine land)",
    picAMEL: "(?:amel pic|multiengine pic|multi[- ]engine pic|pic (?:in )?(?:amel|multi[- ]?engine))",
    xcPIC: "(?:(?:qualifying )?(?:cross[- ]country|xc) pic|pic (?:qualifying )?(?:cross[- ]country|xc))",
    pic: "pic",
    xc: "(?:(?:qualifying )?solo (?:cross[- ]country|xc)|(?:cross[- ]country|xc))",
    dual: "dual(?: instruction| training| received)?",
    night: "night(?: training| dual| solo)?",
    instrument: "instrument(?: training| time)?",
    solo: "solo"
  };
  function hoursMentioned(t) {
    const singles = {zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12};
    t=t.replace(/\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)(?=\s+(?:taa|hours?\b|hrs?\b|pic\b|dual\b|solo\b|night\b|instrument\b))/g,(_,word)=>String(singles[word]));
    const matches = [];
    for (const [key, tag] of Object.entries(HOUR_TAGS)) {
      const pre = new RegExp("\\b("+tag+")(?:\\s+time)?\\s*[:=]?\\s*(\\d+(?:\\.\\d+)?)\\s*(?:hours?|hrs?|h)\\b","g");
      const post = new RegExp("\\b(\\d+(?:\\.\\d+)?)\\s+(?:(?:hours?|hrs?|h)\\s+(?:of\\s+|as\\s+|in\\s+)?)?("+tag+")\\b","g");
      for(const [re,numAt] of [[pre,2],[post,1]]) {
        for (const m of t.matchAll(re)) {
          if (matches.some(x=>m.index<x.end&&m.index+m[0].length>x.start)) continue;
          matches.push({key,value:Number(m[numAt]),start:m.index,end:m.index+m[0].length});
        }
      }
    }
    return matches.sort((a,b)=>a.start-b.start).map(({key,value})=>({key,value}));
  }
  function triage(input) {
    const t=normalize(input), hits=[];
    const on=(key, yes)=>{ if (yes&&!hits.includes(key)) hits.push(key); };
    const has=(re)=>re.test(t);
    const solo=has(/\b(?:solo|unaccompanied|fly (?:by him|by her|by them|on (?:my|his|her|their) own)|61\.87)\b/);
    const student=has(/\b(?:student|learner|first solo|pre[- ]solo)\b/);
    const soloContext=solo&&!(/\b(?:total|hours?|hrs?|dual|logbook)\b/.test(t)&&!/(?:can|may|asks?|wants?)\b[^.!?;]{0,40}\bsolo|\bsolo (?:endorsement|signature|at|today|tonight|after|before|to|flight)|\bsolo\?/i.test(t)&&!student);
    const studentEndorseContext=student&&has(/\bendorse\w*|\bsignature\b/);
    const endorse=has(/\bendorse\w*/);
    const cfi=has(/\b(?:cfi|flight instructor|instructor privileges|firc|fi[aie])\b/);
    const test=has(/\b(?:test|check[- ]?ride|oral exam|practical|knowledge test|written(?: exam)?)\b/);
    const lostInstructor=has(/\b(?:instructor|cfi)\b[^.!?;]{0,55}\b(?:moved(?: away)?|left|retired|quit|unavailable|no longer|changed schools|transferred)\b|\b(?:transfer(?:ring|red)?|switch(?:ing|ed)?|new|changed|changing)\s+(?:to\s+)?(?:a\s+)?(?:flight\s+)?(?:instructors?|cfi|schools?)\b/);
    const makeChange=has(/\b(?:different|new|another) (?:make(?: and model)?|model|airplane|aircraft|archer|cessna)|\b(?:change|switch|transfer|from)\w*\b[^.!?;]{0,30}\b(?:archer|cessna|warrior|c[- ]?1[57][02]|make and model)|\b(?:152|172|archer|warrior)\b[^.!?;]{0,45}\b(?:152|172|archer|warrior)\b|\b(?:c?152|c?172|archer|warrior|piper|cessna)\b[\s\S]{0,75}\b(?:wants?|switch\w*|now)\b[^.!?]{0,25}\b(?:c?152|c?172|archer|warrior|piper|cessna)\b/);
    const renewal=has(/\b(?:expired|expires?|lapsed|out of date|stale|renew\w*|re[- ]?endorse\w*|day (?:9[1-9]|[1-9]\d{2,})|(?:9[1-9]|[1-9]\d{2,}) (?:days|d) (?:ago|old)|(?:over|beyond|past|more than) 90 days)\b/);
    const flightReview=has(/\b(?:flight review|biennial|wings|ipc|currency|get current|rusty|passenger (?:landing|currency))\b/);
    const initialCFI=has(/\b(?:initial|first(?:-time)?) (?:cfi|flight instructor)|\b(?:become|earn|get|obtain|want(?:s)?|apply\w* for)\b[^.!?;]{0,50}\b(?:cfi|flight instructor)(?!\s+(?:recent|certificate status|privileges))/);
    const instrumentAdd=has(/\b(?:add(?:ing)?|earn|obtain|wants?)\b[^.!?;]{0,24}\b(?:an? |his |her |their )?(?:instrument[- ]airplane|instrument rating|ir)\b/);
    const cfiAdd=has(/\b(?:add(?:ing)?|wants?|asks? for|apply\w* for)\b[^.!?;]{0,24}\b(?:cfii|mei|instrument instructor|multiengine instructor)\b/);
    const ratingAdd=has(/\b(?:add(?:ing)?|wants?(?: to add)?|transition(?:ing)? to)\s+(?:the\s+)?(?:an?\s+)?(?:asel|amel|ases|helicopter|rotorcraft|seaplane|multiengine|multi[- ]engine|single[- ]engine|airplane)\b|\b(?:rating|category|class)\s+add[- ]on\b/);
    const targetAMEL=has(/\b(?:add(?:ing)?|wants?(?: to add)?)\s+(?:an?\s+)?(?:amel|multiengine|multi[- ]engine)\b/);
    const applicant=(level)=>new RegExp("\\b(?:"+level+")(?:[- ](?:pilot|asel|airplane|certificate)){0,2}[- ](?:applicant|candidate|checkride|practical test|knowledge test|written)\\b|\\b(?:new|initial|earn|become|wants?(?: to become| to earn)?|applicant for|appl(?:ying|ies|y) for|qualify for)\\b[^.!?;]{0,35}\\b(?:"+level+")\\s+(?:pilot|asel|certificate)\\b").test(t);
    const amCommercial=(!initialCFI||has(/\b(?:new|initial) commercial\b/))&&(applicant("commercial")||has(/\bcommercial\b[^.!?;]{0,40}\b(?:taa|missing training)\b/));
    const amPrivate=applicant("private")||has(/\b(?:ppl|private)\s+(?:checkride|practical|candidate|applicant|requirements)\b/);
    on("retest", (test&&has(/\bfail(?:s|ed|ure)?\b|\bunsatisfactory\b|\bnotice of disapproval\b/))||has(/\b(?:a\.?\s*77|61\.49|re[- ]?test)\b/));
    on("foreign-license", has(/\b(?:foreign (?:pilot )?licen[cs]e|61\.75|icao (?:contracting )?state|based on (?:a |the )?foreign)\b/));
    on("non-faa-training", has(/\b(?:61\.41|non[- ]faa instructor|foreign instructor|armed force instructor|training credit)\b/));
    on("military", has(/\b(?:61\.73|military competenc\w*|military pilot|former military)\b/));
    on("knowledge-expiry", has(/\b(?:knowledge test|tests?|test report|written|par|fia|foi|cax)\b/)&&has(/\b(?:expired|valid|current|expiry|date(?:d)?|calendar months|months? (?:ago|old)|days? ago|how long)\b/));
    on("night-solo", (soloContext||studentEndorseContext)&&has(/\b(?:night|tonight|sunset|dark|civil twilight|a\.?\s*5|61\.87\(o\))\b/));
    on("solo-renew", lostInstructor||(soloContext||studentEndorseContext)&&(makeChange||renewal));
    on("solo-xc", (soloContext||studentEndorseContext)&&has(/\b(?:cross[- ]country|xc|\d+\s*(?:nm|nautical miles?)|repeat(?:ed|ing)? route|another airport)\b/));
    on("first-solo", soloContext&&student&&!hits.some(x=>x.startsWith("solo-")||x==="night-solo"));
    on("first-solo", soloContext&&!student&&!hits.some(x=>x.startsWith("solo-")||x==="night-solo"));
    on("airport-safety", student&&has(/\b(?:class b|bravo|towered|controlled airport)\b/));
    on("basicmed", has(/\bbasic[- ]?med(?:ical)?\b/));
    on("cfi-training", initialCFI&&has(/\b(?:who|train|trained|training|hours instructing|months as a cfi|qualif|pass rate|can (?:my|this)|instructor signing)\w*\b/)||has(/\b61\.195\(h\)/));
    on("reinstate", cfi&&has(/\b(?:firc|recent experience|reinstat\w*)\b|\b(?:cfi|flight instructor|instructor privileges)\b[^.!?;]{0,26}\b(?:expired|lapsed|renew\w*)\b|\b(?:expired|lapsed)\b[^.!?;]{0,20}\b(?:cfi|flight instructor|instructor privileges)\b/));
    on("cfiadd", cfiAdd);
    on("cfi", (initialCFI||has(/\basel pic\b[^.!?;]{0,24}\btests?\s+\d+ months (?:old|ago)\b/))&&!hits.includes("cfiadd")&&!hits.includes("reinstate"));
    on("commercial", amCommercial);
    on("private", amPrivate&&!amCommercial&&!hits.includes("retest"));
    on("instrument", instrumentAdd&&!cfiAdd);
    on("rating-add", ratingAdd&&!instrumentAdd&&!cfiAdd);
    on("amel", targetAMEL&&!cfiAdd);
    on("tsa", has(/\b(?:non-us citizen|noncitizen|not (?:a |an )?(?:us |american )?citizen|foreign national|alien pilot|visa|resident alien|tsa|ftsp|citizenship|citizen|permanent resident|green card)\b/));
    on("aircraft", has(/\b(?:high[- ]?performance|tailwheel|complex(?: airplane| aircraft| endorsement)?|retractable|constant[- ]speed|more than 200 hp|\d+\s*(?:horsepower|hp)|pressurized|technically advanced|taa)\b/)&&(!amCommercial||endorse));
    on("currency", flightReview);
    on("part141", has(/\bpart[- ]?141\b/));
    const hours=hoursMentioned(t), leads=[];
    const age=/(?:\bage (\d{1,2})\b|\b(\d{1,2})[- ]year[- ]old\b)/.exec(t);
    const ageNumber=age?Number(age[1]||age[2]):null;
    if(ageNumber!=null&&ageNumber<16&&hits.includes("first-solo")) leads.push("If the stated age is confirmed, under 16 does not satisfy airplane student-pilot eligibility. Verify 61.83(a).");
    if(hits.includes("cfi")&&has(/\b(?:no|without|lacks|not rated for)\s+(?:an?\s+)?(?:instrument[- ]airplane(?: rating)?|instrument rating|ir|instrument privileges)\b/)) leads.push("If instrument-airplane rating or privileges are absent, the applicant cannot meet the initial airplane CFI prerequisite. Verify 61.183(c)(2).");
    if(hits.includes("cfi")&&hours.some(h=>h.key==="picASEL"&&h.value<15)) leads.push("If verified, less than 15 hours PIC in ASEL does not satisfy 61.183(j). Total or unqualified hours do not fill the gap.");
    const ordered=["retest","foreign-license","non-faa-training","military","knowledge-expiry","night-solo","solo-renew","solo-xc","first-solo","tsa","part141","basicmed","reinstate","cfi-training"];
    const priority=k=>ordered.includes(k)?ordered.indexOf(k):ordered.length;
    hits.sort((a,b)=>priority(a)-priority(b));
    return {hits, hours, leads};
  }
  const api={ROUTES,triage,hoursMentioned};
  if(typeof module==="object"&&module.exports) module.exports=api;
  else root.NavigatorTriage=api;
})(globalThis);
