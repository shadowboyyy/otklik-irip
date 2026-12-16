# Internal digital services, campus tech and edtech tools at top US universities (Harvard, MIT, Stanford, CMU, Berkeley + Georgia Tech, Princeton, ASU)

Scope note: this covers tools built at or deployed by these universities for their own students, faculty and staff, 2020–2026 with a 2024–2026 focus, plus a few older originals that are still the reference design. Items on the user's exclusion list (schedules, maps, grade journals, QR attendance, room booking, repair requests, lost and found, retakes, certificates, idea voting, accelerator, career center, generic schedule or FAQ chatbots) were left out on purpose. Generic "campus ChatGPT" platforms appear only to show the AI context, since a plain chatbot is already common at RTU MIREA. Research was capped at about 30 search and fetch calls, so some items are less verified than others (see Gaps).

## 1. What specific internal tools and services exist? (catalog: name, what it does, users, link, year, results)

### Takeaway
The most distinctive internal tools fall into four groups: (a) course-specific AI tutors with pedagogical guardrails (CS50 Duck, 61A-Bot, PingPong, the Harvard physics tutor, Jill Watson); (b) teaching infrastructure built by course staff (Autolab, Otter-Grader and DataHub, the 61A office-hours queue, OLI Torus); (c) sensing and infrastructure platforms (CMU Mites, EduSense, NavCog, Berkeley's Brick schema); (d) admin and collaboration tools (Harvard Catalyst Profiles, UC Chemicals, Stanford Carta, Princeton TigerApps, Georgia Tech SAMI). Several come with published, measured results, which is useful for a jury pitch.

### Cited Findings

**A. Learning process: AI tutors and assistants with pedagogical guardrails**

- **CS50 Duck / CS50.ai (Harvard, 2023–present).** An AI "rubber duck" tutor in CS50, built on OpenAI APIs and designed to guide students rather than give answers. Rollout went from about 70 summer students to thousands online, then about 500 on-campus students in summer and fall 2023. SIGCSE 2024 paper "Teaching CS50 with AI" (DOI 10.1145/3626252.3630938) — [Paper PDF](https://cs.harvard.edu/malan/publications/V1fp0567-liu.pdf); [SIGCSE 2024 demo page](https://sigcse2024.sigcse.org/details/sigcse-ts-2024-demos/4/Demo-2A-Teaching-CS50-with-AI-Leveraging-Generative-Artificial-Intelligence-in-Comp); [CS50.ai docs](https://cs50.readthedocs.io/cs50.ai/)
  - Design details: custom code screens responses before students see them and rejects or retries weak ones. A video-game-style "heart system" caps how many questions a student can ask per period, because some students asked about 200 questions. The Duck still outputs code blocks despite instructions, reportedly up to a quarter of the time. Office-hour waits that once reached an hour have gone down — [Harvard Gazette, Sep 2026](https://news.harvard.edu/gazette/story/2026/09/taming-the-duck-for-starters/)
  - Questions asked of human TFs per student reportedly fell from 0.89 (without AI) to 0.28 (with AI). This comes from a slide deck with no stated methodology, so treat it with caution — [Slides](https://docs.google.com/presentation/d/1xQPkTsw5E9ytBKq0WDpwgESLYyDMkZ5nMkddbIHWipI/htmlpresent)
  - A 2025 follow-up paper reports 75% frequent use and 94% finding the tools helpful (citing an earlier study), and describes "instruction dilution", where responses drift from teaching goals as the system prompt grows — [Follow-up paper PDF](https://cs.harvard.edu/malan/publications/fp0627-liu.pdf)

- **Harvard Physics AI tutor (PS2 Pal), RCT, fall 2023; published in Scientific Reports 2025.** Randomized crossover trial with 194 students in intro physics for life-science majors. Median learning gains with the AI tutor were more than double those of in-class active learning, in less time (about 49 vs 60 minutes). The tutor was given the correct solutions to limit hallucinations, told to be brief, and told to reveal one step at a time. Limits: two topics, one institution, no long-term retention measured — [Paper (PMC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC12179260/); [Harvard Gazette](https://news.harvard.edu/gazette/story/2024/09/professor-tailored-ai-tutor-to-physics-course-engagement-doubled/); [Hechinger Report critique](https://hechingerreport.org/proof-points-ai-tutor-harvard-physics/)

- **PingPong (Harvard Kennedy School Computational Policy Lab; HUIT-supported in 2025).** Open-source platform where instructors build course bots (logistics, writing feedback, role-play) grounded in course documents. It began as "StatGPT" in Sharad Goel's courses, built to avoid giving away problem-set answers. The developers report that 70% of students found it effective (self-reported) — [Policy Lab project page](https://policylab.hks.harvard.edu/projects/pingpong.html); [FAS ATG page](https://atg.fas.harvard.edu/pingpong-ai-course-assistant); [Harvard Gazette Oct 2025](https://news.harvard.edu/gazette/story/2025/10/what-if-ai-could-help-students-learn-not-just-do-assignments-for-them/); code at github.com/comppolicylab/pingpong (cited in the Policy Lab page)
  - At Harvard DCE most instructors used PingPong or HUbot. Examples include a role-play bot, a critical-thinking trainer, and a capstone assistant — [DCE Bot Club](https://teach.dce.harvard.edu/news/2025/08/dce-bot-club); [Course Polisher Suite](https://teach.dce.harvard.edu/resource/course-polisher-suite-faculty-driven-chatbots)

- **ChatLTV (Harvard Business School, 2023–24).** A bot for the "Launching Tech Ventures" MBA course (about 250 students), embedded in the course Slack and trained on course materials. It says when it doesn't know instead of making things up — [Harvard AI page](https://www.harvard.edu/ai/2024/02/17/enhancing-student-course-preparation/); [Flybridge essay by Bussgang](https://flybridge.com/ideas/teaching-at-harvard-with-an-ai-faculty-co-pilot-kyhdz); [ZenML case](https://www.zenml.io/llmops-database/building-an-ai-teaching-assistant-chatltv-at-harvard-business-school)

- **61A-Bot (UC Berkeley CS 61A, 2023–24; SIGCSE 2025).** A GPT-4 homework-hint assistant delivered as a VS Code extension. Each request includes the homework question, the student's code and the autograder error output. More than 2,000 students made over 100,000 requests across two semesters. Most hints were rated helpful, and the bot cut homework time and staff demand (observational). A companion paper found that hints covering several missing "knowledge components" led to progress more than half the time — [61A Bot Report (arXiv 2406.05600)](https://arxiv.org/html/2406.05600v3); [Hint paper (arXiv 2406.05603)](https://arxiv.org/html/2406.05603v1); [Course page](https://cs61a.org/articles/61a-bot); [Microsoft case](https://www.microsoft.com/en-us/education/blog/2024/09/uc-berkeley-enhances-computer-science-education-with-azure-openai-service/)

- **Jill Watson (Georgia Tech Design Intelligence Lab; AI TA since 2016; ChatGPT-based version deployed fall 2023).** In a randomized OMSCS AI course split, students with Jill earned more A grades (66% vs 62%) and reported stronger teaching and social presence. On synthetic test sets Jill answered correctly 78.7% of the time vs about 30% for OpenAI's Assistant — [GT news](https://www.cc.gatech.edu/news/georgia-techs-jill-watson-outperforms-chatgpt-real-classrooms); ["Jill Watson Returns" white paper](https://dilab.gatech.edu/test/wp-content/uploads/2024/06/Jill-Watson-Returns.pdf); [DILab page](https://dilab.gatech.edu/jill-watson)

- **Tutor CoPilot (Stanford, Demszky lab, 2024).** A human-AI tool that suggests moves to human tutors in real time during chat tutoring, rather than tutoring students directly. RCT result: students were 4 percentage points more likely to master topics, and 9 points more likely with lower-rated tutors. It increased probing questions and reduced generic praise across 350k+ messages, at about $20 per tutor per year. This was deployed with an external tutoring provider for K-12, not internally at Stanford — [arXiv 2410.03017](https://arxiv.org/pdf/2410.03017v2); [Stanford NSSA](https://nssa.stanford.edu/studies/tutor-copilot-human-ai-approach-scaling-real-time-expertise); [J-PAL](https://www.povertyactionlab.org/evaluation/human-ai-cooperation-improve-tutoring-united-states); [EduNLP project page](https://edunlp.stanford.edu/projects/tutor-copilot)

- **AskTIM / Universal AI (MIT Open Learning, piloted summer 2025, public 2026).** An AI assistant built by MIT engineers that helps learners plan a path, answers questions about lecture concepts, and tutors through assignments. MIT Sloan ran a student-feedback seminar. It is mostly external-facing, not an internal-only tool — [MIT News 2026](https://news.mit.edu/2026/universal-ai-pathway-to-ai-fluency-accessible-to-anyone-0512); [MIT Open Learning](https://openlearning.mit.edu/news/new-online-learning-experience-aims-create-adaptable-ai-fluent-professionals)

**B. Learning process: course infrastructure built by staff**

- **Autolab (CMU; open source, Apache 2.0).** Autograding plus course management (gradebook, rosters, hand-in and hand-out, code annotation, manual grading, Canvas/LTI roster sync). Autograders can be in any language, running on custom Linux VMs. It reaches about 3,000 CMU undergrad CS students per semester, and other universities use it, for example Buffalo since 2017 — [Autolab blog](https://autolab.github.io/2015/03/autolab-autograding-for-all); [Buffalo docs](https://engineering.buffalo.edu/computer-science-engineering/information-for-faculty-and-staff/instruction/autolab.html); [GitHub wiki](https://www.github.com/autolab/Autolab/wiki)

- **Otter-Grader + DataHub (UC Berkeley Data Science, about 2019–present).** A JupyterHub per course ("DataHub") with built-in autograding: a "Submit" button in notebooks, and grading in Docker containers. A CDSS page reports roughly 16,127 students across 109 courses in 2023–24 (rough figure) — [CDSS infrastructure](https://cdss.berkeley.edu/infrastructure); [DataHub](https://cdss.berkeley.edu/datahub); [otter-service GitHub](https://github.com/data-8/otter-service)

- **61A Office Hours Queue (UC Berkeley, open source).** A live queue at oh.cs61a.org for in-person office hours, with appointments and a crowdedness preview. It pulls rosters from OKPy and other courses reuse it — [Wiki](https://wiki.cs61a.org/oh/); [Fall 2020 OH page](https://fa20.cs61a.org/office-hours.html); [CS161 setup notes](https://pedagogy.cs161.org/2022/09/02/setting-up-oh-queue/)

- **OLI + Torus (CMU Open Learning Initiative; Torus launched 2020, MIT license).** Learning-science-based courses that record student responses to each problem and use that data to improve the course. CMU claims students "master twice as much in half the time" (self-reported) — [OLI about](https://oli.cmu.edu/about/); [Torus](https://oli.cmu.edu/torus/); [Day-in-the-life article](https://oli.cmu.edu/1-day-in-the-life-the-simon-initiative-and-carnegie-mellons-digital-education-revolution/)

- **Code in Place (Stanford, 2020–present).** A free, global, online version of CS106A taught in sections of about 10 students led by volunteer near-peer section leaders. In 2020 more than 10,000 students from 144 countries enrolled. The official site reports 5,500+ section leaders and 60,000 students across four offerings (figures differ by source) — [Code in Place](https://codeinplace.stanford.edu/); [Stanford Daily 2020](https://www.stanforddaily.com/2020/06/08/code-in-place-makes-cs-accessible-to-thousands-worldwide/); [Stanford Engineering](https://engineering.stanford.edu/news/stanfords-code-place-introductory-programming-course-offers-new-model-large-scale-interactive)

**C. Infrastructure and campus sensing**

- **Mites (CMU Synergy Lab, Yuvraj Agarwal; IMWUT 2023).** A general-purpose sensing platform for buildings: 314 devices installed in TCS Hall, a fully occupied five-story building, each streaming featurized data across 12 sensor dimensions. Raw data never leaves the sensor and only features go to campus servers. It has an app API for building applications — [CyLab news](https://www.cylab.cmu.edu/news/2023/10/10-synergy-lab-presents-at-ubicomp.html); [Paper page](https://hxi.ucsd.edu/publication/2023-chen-imwut-mites/); [NSF PAR](https://par.nsf.gov/biblio/10488602-mites-design-deployment-general-purpose-sensing-infrastructure-buildings); [CMU thesis](https://kilthub.cmu.edu/articles/thesis/Enabling_System_Support_for_General-Purpose_Sensing_in_Smart_Environments/27307338)

- **EduSense (CMU, Harrison and Ogan; IMWUT 2019, open source).** Classroom sensing billed as "Fitbit for teaching". Off-the-shelf cameras, one facing students and one facing the instructor, extract features like hand raises, gaze, posture, instructor movement, and wait time before calling on students. It does not identify individual students and discards raw video after real-time processing. Later CMU work (2024) evaluated it further — [CMU News](https://www.cmu.edu/news/stories/archives/2019/november/edusense-fitbit-your-teaching-skills.html); [Chris Harrison page](https://chrisharrison.net/index.php/Research/EduSense); [Paper (NSF PAR)](https://par.nsf.gov/servlets/purl/10113542)

- **NavCog (CMU + IBM, 2015–2019+).** Indoor and outdoor turn-by-turn navigation for blind users, using Bluetooth beacons along walkways plus phone sensors. Three CMU buildings (58,800 m²) were instrumented and tested with 13 blind participants. It was later deployed at Pittsburgh airport — [CMU 2015](https://www.cmu.edu/news/stories/archives/2015/october/blind-navigation-app.html); [CMU CS news](https://www.cs.cmu.edu/news/ibm-research-carnegie-mellon-create-open-platform-help-blind-navigate-surroundings); [RI publication](https://ri.cmu.edu/publications/navcog-a-navigational-cognitive-assistant-for-the-blind); [NSF](https://nsf.gov/news/collision-detecting-suitcase-wayfinding-app-help)

- **Brick schema (UC Berkeley-led consortium, 2016–present, BSD).** An open graph schema for building metadata (sensors, HVAC, rooms and their relationships) that lets analytics or control apps run across many buildings. A Berkeley CBE DOE-funded project (2023) demonstrated Brick models for more than 50 buildings — [Brick GitHub](https://github.com/BrickSchema/Brick); [Berkeley CBE "Skewering the Silos"](https://cbe.berkeley.edu/research/skewering-silos-using-brick); [OSTI paper](https://www.osti.gov/biblio/1537997-brick-metadata-schema-portable-smart-building-applications)

- **MIT iLabs / Microelectronics WebLab (MIT, 1998–2019, now closed).** Students tested real transistors remotely through a web browser, driving an HP4155B semiconductor parameter analyzer. More than 600 students in 9 subjects had used it by 2002, from the US, Singapore, Africa and China. The project officially ended in 2019 — [MIT iCampus iLabs](https://web.mit.edu/icampus/projects/ilabs/index.html); [MIT edtech case study](https://web.mit.edu/edtech/casestudies/ilabs.html); [del Alamo 2002 paper](https://mtlsites.mit.edu/users/alamo/pdf/2002/RC-91%20delAlamoICEE2002.pdf)

- **Pandemic-era hardware kits (MIT and others, 2020–21).** MIT 6.301/321 sent lab kits to remote students for a hands-on final project. 20.309 shipped Digilent Analog Discovery 2 plus a breadboard. 6.111 Digital Systems Lab could be done fully remotely in Fall 2020 — [MIT EECS 6.301](https://eecseduportal.mit.edu/eduportal/misc/course_more_info_balloon/2834/); [MIT 6.111](https://eecseduportal.mit.edu/eduportal/misc/course_more_info_balloon/2821); [MIT Open Learning "lab at home"](https://openlearning.mit.edu/mit-faculty/residential-digital-innovations/bringing-laboratory-experience-student-homes). Berkeley Physics 111A built Arduino kits for online instruction — [Berkeley Physics](https://physics.berkeley.edu/node/1096)

- **Georgia Tech Invention Studio + Dashboard.** A student-run, free makerspace staffed by volunteer "prototyping instructors". The student club handles maintenance, repairs and equipment purchases. A dashboard (MatrixLab) offers real-time data, attendance tracking and machine-usage monitoring for networked tools — [Invention Studio](https://inventionstudio.gatech.edu); [Dashboard](https://dashboard.matrixlab.gatech.edu/); [GT ME news](https://www.me.gatech.edu/news/flowers-invention-studio-makerspace-no-other); [Jan 2025 story](https://news.em.gatech.edu/2025/01/31/georgia-techs-student-invention-studio). GT's ME IDEA Lab requires SUMS agreements and a quiz, renewed every 4 months — [GT ME safety](https://sites.gatech.edu/me-training-safety/idea-lab-access-procedures)

**D. Administration and collaboration**

- **UC Chemicals (University of California system, run by UC Risk & Safety Solutions).** A cloud chemical-inventory system with a mobile app. Every container carries a UC-issued 2D barcode or QR code; scanning adds or removes it, and the app includes safety info and structure search. Inventory must be reconciled at least annually. Berkeley reports the data to the state and needs at least 90% inventory accuracy for compliance — [Berkeley EH&S Chemicals App](https://ehs.berkeley.edu/topics/chemicals-app); [UCI user guide](https://ehs.uci.edu/research-safety/chemical-safety/_pdf/UC-Chemicals-User-Guide.pdf); [UCSC](https://ehs.ucsc.edu/lab-safety-manual/chem-inventory.html). Related: UCSB "LabRATS" runs a surplus-chemicals exchange between labs — [UCSB surplus chemicals](https://sustainability.ucsb.edu/labrats/surplus-chemicals)

- **Harvard Catalyst Profiles (Profiles RNS, open-sourced 2010, NIH-funded, Griffin Weber).** Research networking software that builds expertise profiles automatically from publications and grants. It shows concept clouds, co-author maps and concept timelines so researchers can find collaborators. Other institutions such as UC Irvine run it, and Harvard's site gets about 3,000 daily visitors — [Profiles RNS](https://profiles.catalyst.harvard.edu/); [About](https://connects.catalyst.harvard.edu/profiles/about/default.aspx); [Harvard Catalyst article](https://catalyst.harvard.edu/news/article/degrees-of-separation/); [UCI instance](https://profiles.icts.uci.edu/about/AboutProfiles.aspx)

- **Jill Watson Social Agent / SAMI (Georgia Tech, about 2019–2021).** Matches online students with peers who share location, timezone, hobbies or class schedule, using their intro posts on the course forum ("speed friending"). It was deployed in several online classes with more than 11,000 students over two years — [GT Research](https://report.research.gatech.edu/ai-agent-breaks-down-social-barriers-online-education); [SAMI paper page](https://dilab.gatech.edu/?p=5748); [CHI LBW 2020 PDF](https://dilab.gatech.edu/test/wp-content/uploads/2020/03/jwsa-chilbw2020.pdf)

- **Carta (Stanford Pathways Lab, 2016–present; student-run "Carta V2" since about 2020).** Course exploration built on enrollment data, grade distributions and course evaluations, plus voluntary student reviews. It doubles as a research platform: showing grade data correlated with slightly lower grades, while showing workload intensity had the opposite effect — [Pathways project](https://pathways.stanford.edu/project/carta-platform/); [Carta Lab](https://cartalab.stanford.edu/); [Stanford News on grade findings](https://news.stanford.edu/?p=20761); [Stanford News 2020 transition](https://news.stanford.edu/stories/2020/10/carta-transition-outlined)

- **TigerApps (Princeton, student-run org).** Student-built campus apps hosted and maintained by the club. TigerSnatch sends email and text alerts when a seat opens in a full course; TigerPath is a four-year planner tracking gen-ed and concentration requirements; TigerJunction (2023–24) combines them. Many started as COS 333 course projects, and apps must be complete and mostly open source — [GitHub org](https://github.com/TigerAppsOrg); [TigerSnatch blog](https://admission.princeton.edu/blogs/exploring-tigerapps-part-2-tigersnatch); [Daily Princetonian 2024](https://www.dailyprincetonian.com/article/2024/04/princeton-features-hotspot-tigerjunction-student-developers-build-apps-improve-campus-life-innovation); [COS 333 past projects](https://www.cs.princeton.edu/courses/archive/spr25/cos333/projectprevious.html)

- **Harvard Student Compass (Advising Programs Office, 2026).** An AI advising chatbot on ChatGPT Edu for the class of 2030 onward. It draws only on policy documents and FAS web pages, with no access to Q reports, live course search or syllabi. It links to its sources and tells students to confirm high-stakes decisions. Faculty such as the Statistics DUS found frequent wrong answers on concentration questions, and departments said they weren't consulted enough — [Harvard Crimson, Sep 2026](https://thecrimson.com/article/2026/9/4/ai-advising-chatbot)

- **Stanford ChatEHR (Stanford Medicine, 2025).** An internal AI embedded in the Epic EHR that lets clinicians chat with a patient's chart (summaries, data lookups), plus an API for workflow automations. First UI user in January 2025, 89 users by July 2025, and about 40% of usage via the UI per a 2026 paper. Adoption figures are self-reported — [Stanford Medicine news](https://med.stanford.edu/news/all-news/2025/06/chatehr.html); [TDS page](https://tds.stanfordmedicine.org/innovation/chatehr.html); [Shah lab](https://shahlab.stanford.edu/chatehr); [arXiv 2602.00074](https://arxiv.org/pdf/2602.00074)

### Inferences
- The best-documented successes share one pattern: an AI or tool that is narrowly scoped to one course or process, grounded in that context (course materials, autograder output, correct solutions), with guardrails such as no full answers, step-by-step reveals, and rate limits. This separates them from the generic "AI chatbot" that RTU MIREA already has.
- Many of the strongest tools were built by course staff or students (Autolab, the 61A queue, Otter, TigerApps, Carta). That supports the idea that a 3–6 student team can build a pilot-ready version in a few weeks.

### Gaps
- Some well-known originals were not re-verified in this session and are left out of the cited list: Gradescope (Berkeley origin, 2014), Perma.cc (Harvard Library Innovation Lab), MIT student apps (Hydrant/Fireroad), Berkeleytime, and Georgia Tech Course Critique. The report writer should verify them before using.
- I found no Caltech internal tool notable enough to include within the budget.
- Princeton's own AI initiatives (e.g. an "AI Sandbox") were not checked.

## 2. Which are unusual or rarely copied by other universities?

### Takeaway
The rarest ideas are: sensing the teaching itself (EduSense), privacy-preserving building-wide sensor platforms with an app API (Mites), AI that coaches the human tutor or TA rather than the student (Tutor CoPilot), social matching of students (SAMI), remote access to real instruments (MIT iLab, which is now closed and so open to revival), and barcode-tracked lab materials with inter-lab exchange (UC Chemicals, UCSB surplus chemicals). AI tutors are now widely copied; these others mostly are not.

### Cited Findings
- EduSense was presented as a first-of-its-kind comprehensive classroom sensing system. As of 2019 the team's next step was building instructor-facing apps, which suggests that product layer remained underdeveloped — [CMU News](https://www.cmu.edu/news/stories/archives/2019/november/edusense-fitbit-your-teaching-skills.html)
- Mites was deployed at building scale (314 devices) with on-device featurization, which is rare outside research labs — [CyLab](https://www.cylab.cmu.edu/news/2023/10/10-synergy-lab-presents-at-ubicomp.html)
- Tutor CoPilot's distinctive angle is assisting the human tutor in real time; the biggest gains went to students of weaker tutors (+9 pp) — [arXiv](https://arxiv.org/pdf/2410.03017v2)
- SAMI matched students by shared identity and interests across more than 11,000 online students — [SAMI](https://dilab.gatech.edu/?p=5748)
- MIT iLabs ended in 2019 — [MIT iLabs archive](https://web.mit.edu/icampus/projects/ilabs/index.html)
- The CS50 Duck's "heart" quota system and response pre-screening are distinctive design touches — [Harvard Gazette 2026](https://news.harvard.edu/gazette/story/2026/09/taming-the-duck-for-starters/)
- Carta's research finding that showing grade distributions slightly lowered grades, while workload data raised them, is an unusual evidence-backed design insight — [Stanford News](https://news.stanford.edu/?p=20761)

### Inferences
- Candidate "unique" ideas for Кубок ИРИП (my extrapolations, not sourced facts):
  - "EduSense-lite": a lecture-feedback service using a microphone or camera and ML to give the instructor talk/pause/question ratio, wait time and engagement, without identifying students (direction 1).
  - "TA CoPilot": a hint coach for lab assistants and teaching assistants during practicals, rather than a student bot (direction 1 or 4).
  - "Remote instrument lab": web access to a real oscilloscope, generator or SDR in the MIREA lab, with a queue (direction 1 or 2; strong fit for radioelectronics).
  - "Mites-lite": privacy-preserving sensor nodes (ESP32) in a few auditoriums, with an open API and dashboards for CO2, noise and occupancy (direction 2).
  - SAMI-style matching of students into project teams or study groups by skills, schedule and interests (direction 4).
- Assumption: AI course tutors are probably a crowded theme in the championship. If a team uses one, a differentiator is needed, such as grounding in autograder or instrument output (61A-Bot style), a teacher-facing analytics side, or a quota or "hearts" mechanic.

### Gaps
- I could not measure how often other universities copied each tool. "Rarely copied" is a judgment based on how few deployments were found, not on a survey.

## 3. Which involve hardware, sensors, labs or electronics (relevant to a radioelectronics institute)?

### Takeaway
The hardware-relevant references are CMU Mites (building sensor nodes), EduSense (cameras and mics in classrooms), NavCog (BLE beacons), MIT iLab/WebLab (remote semiconductor parameter analyzer), the pandemic lab kits (Analog Discovery 2, Arduino), the Georgia Tech Invention Studio dashboard (machine-usage monitoring), Brick (building data schema), and UC Chemicals (barcode-tracked lab inventory).

### Cited Findings
- Mites: 314 multi-sensor devices with 12 sensor dimensions, on-device featurization and a backend API — [Paper page](https://hxi.ucsd.edu/publication/2023-chen-imwut-mites/); [CyLab](https://www.cylab.cmu.edu/news/2023/10/10-synergy-lab-presents-at-ubicomp.html)
- EduSense: low-cost off-the-shelf cameras and audio producing teaching-quality features — [Chris Harrison](https://chrisharrison.net/index.php/Research/EduSense); [NSF PAR](https://par.nsf.gov/servlets/purl/10113542)
- NavCog: Bluetooth beacons plus smartphone sensors over 58,800 m² of CMU buildings — [NSF PAR](https://par.nsf.gov/servlets/purl/10304287); [CMU 2015](https://www.cmu.edu/news/stories/archives/2015/october/blind-navigation-app.html)
- MIT WebLab: HP4155B semiconductor parameter analyzer, with a PC acting as both instrument controller and web server; 600+ students in 9 subjects by 2002 — [del Alamo 2002](https://mtlsites.mit.edu/users/alamo/pdf/2002/RC-91%20delAlamoICEE2002.pdf); [MIT news 2001](https://news.mit.edu/2001/weblabcomment.html)
- MIT remote kits: Digilent Analog Discovery 2 plus breadboard shipped for 20.309; lab kits for 6.301/321 — [MIT Open Learning](https://openlearning.mit.edu/mit-faculty/residential-digital-innovations/bringing-laboratory-experience-student-homes); [6.301](https://eecseduportal.mit.edu/eduportal/misc/course_more_info_balloon/2834/)
- Georgia Tech Invention Studio dashboard: real-time machine usage and attendance for networked tools — [Dashboard](https://dashboard.matrixlab.gatech.edu/)
- Brick schema: a graph model of building sensors and equipment that lets apps run across 50+ buildings — [Berkeley CBE](https://cbe.berkeley.edu/research/skewering-silos-using-brick)
- UC Chemicals: 2D barcode on every container, scanned with a mobile app — [UCSC](https://ehs.ucsc.edu/lab-safety-manual/chem-inventory.html)

### Inferences
- Strong radioelectronics-flavored project directions (inferred):
  - A web-accessible remote measurement bench (SCPI/VISA instruments, or Analog Discovery/RedPitaya, with a booking queue and a live camera), reviving the MIT iLab concept with modern tech.
  - An "equipment passport": a QR or NFC tag on each oscilloscope, soldering station and power supply, logging usage hours, faults and calibration dates, with a utilization dashboard like GT's machine-usage view. This is different from a repair-request form because it is a live usage and health log for equipment.
  - Component and consumables inventory with inter-lab exchange (UC Chemicals plus UCSB surplus pattern, applied to electronic components).
  - Classroom environment and engagement sensors (Mites, EduSense ideas).
  - BLE-beacon accessible indoor navigation for visually impaired users on campus (NavCog). This is a campus map variant, so it may collide with the "campus maps" exclusion unless framed as accessibility.

### Gaps
- I did not find current (2024–2026) remote-instrument-lab deployments at the target universities; MIT iLab is closed. Other US or EU universities may run them (e.g. LabsLand, VISIR), but that was outside scope.
- Whether the Invention Studio dashboard uses access-control hardware such as card readers on machines was not confirmed.

## 4. Which address administrative or collaboration pains in novel ways (AI advising, research matching, equipment sharing, lab safety, energy, accessibility)?

### Takeaway
Advising: Harvard Student Compass (2026) is a fresh, cautionary example. Research matching: Harvard Catalyst Profiles (auto-built expertise graphs). Peer and social matching: GT SAMI. Lab safety and inventory: UC Chemicals and the GT SUMS training gate. Energy and buildings: CMU Mites and Berkeley Brick. Accessibility: CMU NavCog, ASU student AI tools for neurodivergent learners. Course-choice transparency: Stanford Carta, Princeton TigerSnatch.

### Cited Findings
- AI advising: Harvard Student Compass is limited to policy documents, links its sources, and redirects high-stakes questions to humans; departments reported wrong answers on nuanced concentration questions — [Crimson](https://thecrimson.com/article/2026/9/4/ai-advising-chatbot)
- Research matching: Profiles RNS auto-builds profiles from PubMed and NIH grants, with co-author maps and concept clouds — [Profiles](https://profiles.catalyst.harvard.edu/)
- Peer matching: SAMI matches by location, timezone, hobbies and schedule — [GT Research](https://report.research.gatech.edu/ai-agent-breaks-down-social-barriers-online-education)
- Lab safety: GT IDEA Lab access requires SUMS agreements and a quiz renewed every 4 months — [GT ME](https://sites.gatech.edu/me-training-safety/idea-lab-access-procedures); UC Chemicals inventories need at least 90% accuracy for compliance — [Berkeley EH&S](https://ehs.berkeley.edu/topics/chemicals-app)
- Material sharing: UCSB LabRATS surplus chemicals exchange — [UCSB](https://sustainability.ucsb.edu/labrats/surplus-chemicals)
- Accessibility: ASU student teams built AI tools for neurodivergent learners (Dec 2025) — [ASU News](https://news.asu.edu/20251216-science-and-technology-student-teams-create-ai-tools-help-neurodivergent-learners); NavCog — [CMU](https://www.cs.cmu.edu/news/ibm-research-carnegie-mellon-create-open-platform-help-blind-navigate-surroundings)
- Course-choice transparency: TigerSnatch seat-opening alerts — [Princeton](https://admission.princeton.edu/blogs/exploring-tigerapps-part-2-tigersnatch); Carta — [Pathways](https://pathways.stanford.edu/project/carta-platform/)
- Office-hours logistics: 61A queue with appointments and live crowdedness — [61A wiki](https://wiki.cs61a.org/oh/)

### Inferences
- Novel admin and collaboration ideas for MIREA (inferred):
  - A "MIREA Profiles" expertise graph of faculty and students, built from publications (eLibrary/РИНЦ), theses and project repos, to find a supervisor or collaborator.
  - A lab-access gate: an instrument or lab unlocks only after a short safety quiz, renewed periodically (SUMS model), with NFC or QR at the bench.
  - A TA or office-hours queue for lab defenses ("сдача лаб"): a live queue with ETA, not a booking system. This is a common pain at Russian universities and is not on the exclusion list, but the team should check it isn't treated as "booking".
  - A Carta-like course or elective explorer showing workload data; Stanford evidence suggests workload info is beneficial, while grade distributions slightly lower grades.

### Gaps
- No verified 2024–2026 internal AI-advising tools were found at Stanford, MIT, CMU, Berkeley, GT or ASU in the search done (only Harvard's). Some may exist but were not found.
- No equipment-sharing marketplace (core-facility booking) was verified at these universities in this session; commercial systems such as iLab Solutions/Agilent are common but out of scope.
- No campus energy-dashboard specifics were verified (e.g. MIT or Stanford energy data portals).

## 5. What 2024–2026 AI-era tools did these universities roll out internally?

### Takeaway
Every target university rolled out a secure, multi-model "campus AI" platform in 2024–25: Stanford AI Playground, Harvard HUbot/PingPong (on top of an earlier Harvard AI Sandbox), ASU ChatGPT Edu/Enterprise plus CreateAI, and Berkeley Azure OpenAI for 61A. On top of these, the distinctive layer is builder platforms (ASU CreateAI with a marketplace of 7,000+ experiences), course-grounded tutors (CS50 Duck, 61A-Bot, PS2 Pal, Jill Watson), domain-specific internal AI (Stanford ChatEHR), and AI advising (Harvard Student Compass).

### Cited Findings
- **Stanford AI Playground (UIT, pilot fall 2024; open to all affiliates since Oct 1, 2024).** A multi-model platform (including GPT-5.2 from Dec 2025), later with agents and an AI API Gateway for developers. UIT reports 6,900+ users, 1.4M+ messages and 35B+ tokens. It is approved only for low and moderate-risk data — [UIT update](https://uit.stanford.edu/news/stanford-ai-playground-keeps-quick-pace); [Stanford News Jan 2025](https://news.stanford.edu/stories/2025/01/ai-playground-offers-a-safe-place-to-explore-and-experiment); [Release notes](https://uit.stanford.edu/service/aiplayground/release-notes); [AI API Gateway](https://uit.stanford.edu/news/developers-can-now-try-out-ai-api-gateway)
- **ASU + OpenAI (first ChatGPT Enterprise university partnership, Jan 2024) and the AI Innovation Challenge.** More than 330 AI projects activated in year one and nearly 700 after two years (counts differ by date). The OpenAI Student Success Spark Challenge had students and faculty build custom GPTs — [AI Innovation Challenge](https://ai.asu.edu/AI-Innovation-Challenge); [Spark Challenge](https://tech.asu.edu/features/spark-challenge-invites-asu-students-design-custom-gpts); [ChatGPT Edu fall 2024](https://tech.asu.edu/features/chatgpt-edu-fall-2024-and-more)
- **ASU CreateAI (university-wide 2025).** A no-code builder used by more than 20,000 employees to create 7,000+ "experiences" such as simulated patients for medical training and conversational language tutors. The Builder Marketplace for sharing projects ASU-wide launched October 23, 2025 — [ASU News Mar 2026](https://news.asu.edu/20260318-science-and-technology-createai-tool-kit-offers-asu-community-ways-to-customize-ai); [Marketplace](https://ai.asu.edu/introducing-createai-builder-marketplace?page=3)
- **Harvard HUbot + PingPong (HUIT, summer 2025)** — [Harvard Gazette](https://news.harvard.edu/gazette/story/2025/10/what-if-ai-could-help-students-learn-not-just-do-assignments-for-them/); [Harvard Teach with GenAI](https://www.harvard.edu/ai/teaching-resources/)
- **Harvard Student Compass (2026)**, AI advising on ChatGPT Edu — [Crimson](https://thecrimson.com/article/2026/9/4/ai-advising-chatbot)
- **Stanford ChatEHR (2025)** — [Stanford Medicine](https://med.stanford.edu/news/all-news/2025/06/chatehr.html)
- **Berkeley 61A-Bot via Azure OpenAI (2023–24)** — [Microsoft](https://www.microsoft.com/en-us/education/blog/2024/09/uc-berkeley-enhances-computer-science-education-with-azure-openai-service/)
- **MIT AskTIM in Universal AI (2025–26)** — [MIT News](https://news.mit.edu/2026/universal-ai-pathway-to-ai-fluency-accessible-to-anyone-0512)
- **HBS AI faculty avatars (2026).** HBS Foundry is a $699 bootcamp with AI agents trained on specific faculty members' work. It is commercial, external, and drew criticism as "creepy" — [Fortune](https://fortune.com/2026/08/25/harvard-startup-bootcamp-ai/)

### Inferences
- ASU's CreateAI marketplace suggests a less common MIREA idea: a "bot constructor plus marketplace" that lets teachers build course-grounded assistants with guardrails (a no-answers mode, step-by-step reveals, quotas) and share them across departments. Risk: it overlaps with existing AI chatbot services, so it must be framed as a teacher-side constructor with analytics, not a chatbot.
- Lessons from Harvard Student Compass for any AI-admin tool: limit it to authoritative sources, show citations, escalate to humans, and involve departments before launch. These are useful points for a jury pitch on pilot-readiness.

### Gaps
- No 2024–2026 internal AI rollouts were checked specifically for CMU (e.g. Eberly Center GenAI tools), Princeton, Caltech or Georgia Tech's campus-wide platform.
- Usage numbers are mostly self-reported by the universities, and independent evaluations are rare except for the Harvard physics RCT and Tutor CoPilot.
