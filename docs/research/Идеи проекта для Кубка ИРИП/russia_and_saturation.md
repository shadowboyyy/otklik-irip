# Russian university digital services, saturated hackathon topics, and what RTU MIREA already has (for "Кубок ИРИП", Dec 2026)

Research date: 2026-11-27. Scope: 2023–2026, with priority on 2025–2026. Everything below cites a source. Unverified background knowledge appears only under Gaps.

---

## Q1. Which university-service ideas are saturated in Russian student hackathons?

### Takeaway
The "Цифровой кампус" super-app (schedule + dean's office + projects), schedule bots with change notifications, campus/classroom navigation, FAQ chatbots for applicants and first-years, online dean's-office request queues, RAG bots over university regulations, attendance and room-occupancy trackers, first-year adaptation guides, and resume-to-vacancy matching all come up again and again. Several of them won prizes in 2025–2026, so judges have seen them many times. RTU MIREA also already runs most of them in production (see Q3), which makes them doubly weak as Кубок ИРИП entries.

### Cited Findings
**Federal hackathon for the MAX messenger (VK Education + Минобрнауки, Oct–Nov 2025). This is the strongest evidence.**
- Over 2,700 students from 286 universities registered, and about 50 prototypes reached the final at Bauman MSTU. Nine winning teams shared a 3M RUB prize fund — [Хабр](https://habr.com/ru/news/973822/); [RAPSI](https://www.rapsinews.ru/digital_law_news/20251201/311387636.html)
- In the "Цифровизация" track, two of the three prize winners built the same idea, a "Цифровой кампус". 1st place went to SUPERVIBECODING (Финансовый университет), whose app combines the schedule, dean's-office services and project activities. 3rd place went to BB Team (ПГУТИ), also with a "Цифровой кампус". 2nd place went to TinchTech (ИТМО/СПбГМТУ) with a mini-app for digital knowledge testing — [Хабр](https://habr.com/ru/news/973822/)
- Other entries in the same track, unnamed, were chatbots for choosing a degree program and mini-apps for schedules, research projects and academic services. The "Эффективность" track drew AI task-management assistants, habit trackers and anti-procrastination tools. Its 1st place (Explain, ИТМО/ТюмГУ) was a quick meeting-booking calendar with an AI assistant — [Хабр](https://habr.com/ru/news/973822/)
- RTU MIREA teams placed in this hackathon. NonSleepers took 2nd in the social track with an "ecosystem for good deeds", and RealityFlex took 2nd in the efficiency track with a productivity mini-app — [Хабр](https://habr.com/ru/news/973822/)

**University-level hackathons**
- SurGU "Digital Challenge" (Nov 2025): according to the search snippet, the case teams picked most often was "Умное расписание с оповещением" (smart schedule with notifications) — [СурГУ giscenter](https://giscenter.surgu.ru/ru/news/students/2025/11/5709-hakaton-digital-challenge-raskryvaet-yarkie-it-talanty). I did not open the page; the claim comes from the search snippet. A related SurGU student pitch describes a schedule app with change notifications and a widget, built because first-years struggle with "числитель/знаменатель" weeks — [презентация (cloud4u)](https://s3.objstor.cloud4u.com/unti-prod-people/file/presentation/project/x9a09rceaz.pdf)
- UrFU campus hackathon: ideas included showing the lecture schedule with a route to the classroom, a chatbot answering FAQs for applicants and first-years, and AR — [DK.ru](https://www.dk.ru/news/237164878). The page returned 403; this is from the title and search snippet only.
- ХГУ "Умный универ" (reported 10 Nov 2026) ran three directions. "Цифровой кампус" covered navigation, classroom management, attendance tracking and room occupancy. "Студенческий опыт" covered first-year adaptation, psychological support and web guides for first-years. "Умное образование" covered gamified AI learning — [Pulse19](https://pulse19.ru/280648-v-hgu-razrabotali-proekty-dlja-umnogo-universiteta/)
- Many public GitHub repos from student hackathons implement the same "цифровой деканат" idea: online applications instead of the dean's-office queue, status updates and notifications, a staff cabinet with a request queue, and announcements of class cancellations or room changes. Some add a RAG search over university documents that answers only from retrieved fragments — [hakaton-decanat](https://github.com/dasharum2006-byte/hakaton-decanat); [dekanat](https://github.com/FlosVacui/dekanat); [MGIMO hackathon repo 1](https://github.com/Bossuslugi/hackaton_mgimo); [MGIMO hackathon repo 2](https://github.com/Bruce-Wayne-Mentality/mgimo-hack)
- "ПолиГид" is a student project for Moscow Polytech: a single digital navigator with services, the schedule, a regulations base and AI search for students, applicants and parents. It is the "campus super-app + RAG" archetype again — [GitHub](https://github.com/terpeterter/polyguide)

**AI exhibitions and other competitions (shows what universities themselves already ship)**
- At the "Цифровые дни Иннополиса" exhibition (Oct 2026), Innopolis, РАНХиГС, RTU MIREA and MISIS showed services for staff, students and applicants. These included an AI-written-text detector, an "AI curator" that tracks each student's progress, and a student navigation service. The article does not say which university built which — [Учительская газета](https://ug.ru/ot-ii-kuratora-do-nejropomoshhnika-prepodavatelya-chto-predstavili-na-vystavke-v-innopolise/)
- Resume/skills-to-vacancy matching appears repeatedly. RTU MIREA's Institute of AI team placed at the "ProЦифру" case championship with a prototype that matches candidate competencies to vacancy requirements — [mirea.ru](https://www.mirea.ru/news/studenty-instituta-iskusstvennogo-intellekta-stali-prizyerami-keys-chempionata-protsifru/). The ИРИП team "Рапира клауд" took 3rd at MIPT's "ИИ в системе управления МФТИ" hackathon (final 15 Nov 2026) with "Сверка", a resume-vs-vacancies matching service for recruiters — [mirea.ru](https://www.mirea.ru/news/komanda-rtu-mirea-zanyala-trete-mesto-na-khakatone-ii-v-sisteme-upravleniya-mfti/)
- A MISIS team (MISIShunters) took 3rd at HackEducation 2.0 with a "Цифровой ассистент преподавателя" built on the Alice voice assistant, which shows parents an analysis of academic performance — [misis.ru (via search)](https://misis.ru/news/9372/)
- HSE ran a dedicated hackathon on building an AI assistant for Python learning — [hse.ru](https://www.hse.ru/ai-assistant-hack-python/abouthack)

### Inferences
- **Saturated (avoid unless radically reframed):**
  1. "Цифровой кампус"/campus super-app aggregating schedule, dean's office and news
  2. Schedule bot or app with change notifications
  3. Campus/indoor navigation, route to the auditorium
  4. FAQ/RAG chatbot for applicants and first-years, or over the regulations
  5. Dean's-office e-queue and online certificate ordering
  6. Room/coworking/meeting booking
  7. Attendance via QR
  8. First-year adaptation guide
  9. Resume-to-vacancy or skills matching, career bots
  10. Productivity, habit and anti-procrastination apps
  11. Event and club apps
  12. Lost & found
  13. Idea voting
  14. "Good deeds" or volunteering platforms
  15. AI test generators and quiz mini-apps
- Dorm apps and laundry or queue booking are commonly assumed to be overused. I found no hackathon-results page specifically proving this in 2025–2026 (see Gaps). MISIS already runs a dorm check-in e-queue in production (see Q2).
- Saturation has two layers. Topics recur across hackathons, and MIREA already ships many of them (lk, Пульс, map, finds, vote, coworking booking, helpdesk). A Кубок ИРИП jury from MIREA will compare entries against existing in-house tools.

### Gaps
- I found no published ranking of topic frequency for "Цифровой прорыв" university-themed cases in 2023–2025. Its cases are mostly corporate or ministry ML cases (for example the 2024 MISIS medals were RZD churn and Skoltech satellite flood analysis — [misis.ru](https://misis.ru/news/9372/)), so it is weak evidence for "university services" saturation.
- I did not check Хакатоны.рус listings directly.
- The SurGU and UrFU pages were seen only through search snippets or blocked pages (403).

---

## Q2. Which innovative services do top Russian universities have that MIREA lacks? (catalog)

### Takeaway
The rare or innovative items are these: ITMO's fully digital dissertation defense (unique in Russia) and its no-code "Edita" site builder; SPbPU's "МетаКампус" (BIM + IoT, predictive room occupancy, anomaly detection in engineering systems, accessibility-aware navigation); UrFU's Modeus individual trajectories and its "digital twin of educational trajectories" (DATA-TRACK); HSE's RAG academic-office consultant and its life-situation service bundles; TSU's AI grader and Aktru smart-classroom recording; MISIS's parental access, portfolio rating, Open Rectorate and dorm check-in queue. ITMO and Innopolis share 1st place in the Rostelecom/ФРИИ university digitalization rating (Dec 2025).

### Cited Findings
**Digitalization rating:** Rostelecom and the ФРИИ accelerator assessed 25 "Приоритет-2030" universities. ITMO and Innopolis share 1st place. Criteria were edtech, digital buildings, connectivity and platforms, AI and analytics, security, campus services, and the R&D environment (published 16 Dec 2025) — [news.itmo.ru](https://news.itmo.ru/ru/university_live/ratings/news/14640/)

**ИТМО**
- My.ITMO portal and app: schedule, scholarships, course and sports-section registration, corporate cloud, certificate ordering — [news.itmo.ru](https://news.itmo.ru/ru/university_live/ratings/news/14640/)
- ITMO.map: an app with detailed building navigation — [news.itmo.ru](https://news.itmo.ru/ru/university_live/ratings/news/14640/)
- A dedicated point-rating system (БРС) service — [news.itmo.ru](https://news.itmo.ru/ru/university_live/ratings/news/14640/)
- **[RARE]** Fully digital dissertation defense: electronic submission, online council members and opponents, and diplomas carrying a QR code that links employers to the dissertation materials. The article calls it the only one in Russia — [news.itmo.ru](https://news.itmo.ru/ru/university_live/ratings/news/14640/)
- **[RARE]** "Edita" (2024): a no-code builder for pages on the university domain in ITMO's corporate style — [news.itmo.ru](https://news.itmo.ru/ru/university_live/ratings/news/14640/)
- **[RARE, research]** ChemCoScientist (an AI assistant for chemists, 2025) and AI-Materials Project (an AI assistant for physicists) — [news.itmo.ru](https://news.itmo.ru/ru/university_live/ratings/news/14640/). ITMO CoScientist, a multi-agent research platform, was shown at Innopolis in 2026 — [ug.ru](https://ug.ru/ot-ii-kuratora-do-nejropomoshhnika-prepodavatelya-chto-predstavili-na-vystavke-v-innopolise/)
- AI checking of student assignments: a neural network checked more than 5,000 tasks and found weak spots — [science.mail.ru](https://science.mail.ru/news/59982-v-itmo-iskusstvennyj-intellekt-proveril-bolee-5-tys-zadanij-studentov/)
- A personal AI assistant for every student is planned, not yet delivered — [news.itmo.ru via search](https://news.itmo.ru/ru/university_live/ratings/news/14640/); ITMO's AI institute also has an AI-assistants page — [iai.itmo.ru](https://iai.itmo.ru/ii-assistentyi)

**НИУ ВШЭ**
- **[INNOVATIVE]** An AI assistant for students and academic-office staff. It runs on RAG over GigaChat with a knowledge base of 280+ Q&As drawn from local regulations, answers 24/7 with links to portal pages, and collects analytics on which questions peak at which points of the academic year. It started with a test group (Nov 2024), and the plan was a full rollout plus integration into HSE App X — [CNews](https://www.cnews.ru/news/line/2024-11-22_v_niu_vshe_razrabotali_ii-assistenta). In June 2025 it was described as nearly finished, to appear in the personal account and app before the new academic year — [РГ](https://rg.ru/2025/06/05/vse-bolshe-vuzov-ispolzuiut-cifrovye-servisy.html)
- Smart LMS: courses, tests, assignment upload, electronic record book, elective selection — [РГ](https://rg.ru/2025/06/05/vse-bolshe-vuzov-ispolzuiut-cifrovye-servisy.html)
- **[RARE]** "Life-situation" service bundles (employment, dismissal, relocation), grouped the way Госуслуги groups services — [РГ](https://rg.ru/2025/06/05/vse-bolshe-vuzov-ispolzuiut-cifrovye-servisy.html)
- A multi-agent AI platform for university needs — [РГ](https://rg.ru/2025/06/05/vse-bolshe-vuzov-ispolzuiut-cifrovye-servisy.html). An HSE professor describes student digital twins and AI agents as an emerging trend — [hi-tech.mail.ru](https://hi-tech.mail.ru/news/159186-professor-vshe-vuzy-budut-vypuskat-studenta-s-ii-dvoinikom/)
- AI-tutor research on the "Основы эконометрики" course (2025) — [foi.hse.ru (docx)](https://foi.hse.ru/data/2025/07/14/1982994111/%D0%98%D0%98%20%D1%82%D1%8C%D1%8E%D1%82%D0%BE%D1%80%20%D1%84%D0%B8%D0%BD%D0%B0%D0%BB%D1%8C%D0%BD%D0%B0%D1%8F%20%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%8F.docx)

**НИТУ МИСИС** (student portal — [misis.ru/students/portal](https://misis.ru/students/portal))
- lk.misis.ru, a single sign-on aggregator; Moodle LMS ([newlms.misis.ru](https://newlms.misis.ru/)); electronic timetable; curriculum view; e-journal; electronic record book (first-years get no paper record book, and grades update hourly once the teacher signs the e-statement)
- **[RARE in RU]** Parental access to a student's progress — [misis.ru](https://misis.ru/students/portal)
- Dormitory check-in e-queue for first-years; service ordering (certificates and applications, with status and archive); scholarships; contracts and autopayments — [misis.ru](https://misis.ru/students/portal)
- Portfolio with a personal rating; course and teacher feedback surveys; "Открытый ректорат" for questions and ideas to leadership ([link](https://misis.ru/university/open-administration/)); lost & found — [misis.ru](https://misis.ru/students/portal)
- Student-status confirmation via MAX Digital ID (for discounted transport, under law 156-ФЗ of 24 Jun 2025) — [misis.ru via search](https://misis.ru/university/news/misc/2026-01/)

**Университет Иннополис**
- Co-leader of the 2025 digitalization rating — [news.itmo.ru](https://news.itmo.ru/ru/university_live/ratings/news/14640/)
- Sber AI assistants arrive from the 2026/27 year. First-year "Инженерия информационных систем" students get coding and collaboration tools, and teachers get AI assistants to update courses and analyze performance — [CNews](https://www.cnews.ru/news/line/2026-06-05_s_novogo_uchebnogo_goda_v)
- An interactive AI textbook prototype (piloted at Колледж Иннополис: 75% found it convenient, 68% want to continue); Spectralix AI (a mass-spectrometry assistant); a chemist's AI assistant with Skoltech — [CNews](https://www.cnews.ru/news/line/2026-10-09_universitet_innopolis); [ug.ru](https://ug.ru/ot-ii-kuratora-do-nejropomoshhnika-prepodavatelya-chto-predstavili-na-vystavke-v-innopolise/)
- "Цифровые дни Иннополиса 2026" drew about 6,000 participants and 40 pilot AI projects — [Хайтек](https://hightech.fm/2026/10/15/innopolis-digital-days-2026)

**СПбПУ (Политех Петра)**
- **[RARE/INNOVATIVE]** "МетаКампус Политех" (seminar 17 Feb 2026) is a platform for managing the property complex. It models the campus as a cyber-physical system of buildings, engineering equipment, people flows and schedules. Features are BIM + IoT + semantic links, room-occupancy forecasting to optimize climate control and lighting, personalized navigation that accounts for route accessibility, and anomaly detection in engineering systems for early failure diagnosis. It is piloted in parts of the campus — [research.spbstu.ru (PDF)](https://research.spbstu.ru/print/news/ii_dlya_sistemnoy_inzghenerii_i_upravleniya_kampusom.pdf)
- A Sber AI Telegram bot for students — [spbstu.ru (PDF)](https://www.spbstu.ru/pdf_news/view/iskusstvennyy-intellekt-v-pomoshch-politekh-podklyuchilsya-k-proektu-sbera.pdf)
- Patented "digital trainers" (цифровые тренажёры) for universities and colleges — [spbstu.ru (PDF)](https://www.spbstu.ru/pdf_news/view/politekh-poluchil-patenty-na-tsifrovye-trenazhyery-dlya-vuza-i-kolledzha.pdf) (title only; not opened)

**УрФУ**
- **[INNOVATIVE]** Modeus, a platform for managing individual educational trajectories (since 2019; 12,000+ students; 7 institutes and 69 programmes). The vendor deck says it is also deployed at ТюмГУ and ТИУ and piloted at МИФИ — [urfu.ru](https://urfu.ru/ru/news/55332/); [Speaker Deck (CUSTIS)](https://speakerdeck.com/custis/modeus-tsifrovaia-platforma-dlia-upravlieniia-individual-nymi-obrazovatiel-nymi-traiektoriiami)
- **[RARE, research]** A digital twin of individual educational trajectories on the DATA-TRACK platform (2026 paper) — [elar.urfu.ru](https://elar.urfu.ru/handle/10995/152472)

**ТГУ (Tomsk State, not in the original list but useful as a benchmark)**
- An AI grader for written work; Plario adaptive math; "Английский пациент", with AI-generated tasks built around a student's interests; the "Цифровой защитник студента" chatbot; **[RARE]** Aktru, hardware and software that controls classroom equipment and automatically records and streams lectures, with partial lecture-quality assessment — [РГ](https://rg.ru/2025/06/05/vse-bolshe-vuzov-ispolzuiut-cifrovye-servisy.html)

**МФТИ, МГУ, ТПУ, СПбГУ, Сколтех**: few verified student-service facts surfaced (see Gaps).
- МФТИ: ran the "ИИ в системе управления МФТИ" hackathon (Nov 2026; 75 teams; cases from MIPT departments on procurement, finance and HR). This shows MIPT is crowdsourcing AI for its own administration — [mirea.ru](https://www.mirea.ru/news/komanda-rtu-mirea-zanyala-trete-mesto-na-khakatone-ii-v-sisteme-upravleniya-mfti/). A virtual programming teacher with Bauman is mentioned in a Yandex Cloud overview — [Yandex Cloud blog](https://yandex.cloud/ru/blog/posts/2025/01/ai-in-education)
- Сколтех: co-developer, with Innopolis, of the chemist's AI assistant — [ug.ru](https://ug.ru/ot-ii-kuratora-do-nejropomoshhnika-prepodavatelya-chto-predstavili-na-vystavke-v-innopolise/)
- СПбГУ: joins the AI360 bachelor's programme (educational, not a service) — [search result, incrussia](https://incrussia.ru/news/ii-pomoshhniki-v-vuzah-i-tsifrovoj-prestizh-kak-menyaetsya-vysshee-obrazovanie-v-rossii/)
- Moscow Polytech (benchmark): its rector announced a personal AI assistant for every student, built on Qwen — [Inc. Russia](https://incrussia.ru/news/rektor-moskovskogo-politeha-rasskazal-inku-o-planah-po-ii-assistentam-dlya-vuza/)

### Inferences: candidate gaps for MIREA (subject to checking against MIREA's internal systems)
- A **RAG consultant over local regulations for the student office** (HSE-style), with question-peak analytics for administration. MIREA has an AI assistant, but it is reported for the "электронный бюджет" (Federal Treasury) context, not for student regulations (see Q3). The idea is common at hackathons, though, so it needs a twist such as analytics for administrators or a cited-answer audit.
- **Predictive room occupancy, energy use and engineering-anomaly detection** (SPbPU МетаКампус). MIREA has booking and repair requests but nothing predictive was found. This is rare at hackathons.
- **Parental access** and **electronic record book with an hourly e-statement** (MISIS). I did not confirm whether MIREA's lk has these.
- **Individual educational trajectory planner and digital twin of a trajectory** (UrFU Modeus/DATA-TRACK). Rare at hackathons.
- **Fully digital defense of theses or ВКР with QR-linked diplomas** (ITMO). Unique in Russia, so a ВКР-level variant would be rare.
- **Life-situation bundles** (HSE): for example "перевод/академ/восстановление", "military registration", "dorm move" as guided flows across systems.
- **Smart-classroom auto-recording and lecture-quality signals** (TSU Aktru); **AI grader / feedback on assignments** (TSU, ITMO).
- **No-code page builder in corporate style** (ITMO Edita) for departments and student clubs.

### Gaps
- МГУ, ТПУ, СПбГУ, Сколтех, МФТИ: I could not verify specific 2025–2026 student-facing services in the allotted searches. From background knowledge, MSU runs the ИСТИНА research information system, TPU and SPbU have electronic campus portals, and Skoltech uses an international LMS. None of this was verified in this session, so treat it as unconfirmed.
- I did not check whether MIREA's lk already has parental access, an electronic record book or a portfolio rating.

---

## Q3. What does RTU MIREA already have or is building (beyond the known list)?

### Takeaway
On top of the known services, MIREA has these: an NFC pass, the БРС and an endowment-fund section inside the Пульс app (10k+ users); a MAX Digital ID campus-pass pilot (Sep 2026, Vernadsky 78); ЛаньGPT access (from 5 Oct 2026); an AI НОЦ with 5 labs (opened Jul 2025); an in-house AI assistant handling 63% of user questions in the "электронный бюджет" context; an online quantum-computing simulator platform; and a long tail of staff-side portal forms. Those forms cover visitor passes, parking passes, lobby-screen ads, photo studio, software requests, computer-class software installs, the 1С dorm system, Tandem.University, pps.mirea.ru stimulus pay, plagiarism checks, video conferencing and the phone directory. I found no evidence of a campus digital twin, remote/virtual labs, an AI tutor for students, predictive occupancy or parental access at MIREA.

### Cited Findings
- **Пульс РТУ МИРЭА app** (RuStore package ru.mirea.pulse): schedule, БРС (point-rating), NFC pass, and since 13 Jul 2026 an endowment-fund section. More than 10,000 users — [fund.mirea.ru](https://fund.mirea.ru/news/fond-tselevogo-kapitala-rtu-mirea-teper-predstavlen-v-prilozhenii-puls-rtu-mirea/); see also [mirea.ru: мобильное приложение](https://www.mirea.ru/mediapage/press-service/v-rtu-mirea-sozdali-mobilnoe-prilozhenie-dlya-studentov-i-prepodavateley/)
- **MAX Digital ID campus pass** (9 Sep 2026): a pilot for students, faculty and staff at the campus and dormitories of пр-т Вернадского 78. Users hold the phone to a terminal. It blocks screenshots, uses biometric protection and binds to one device. It is optional, runs in test mode to the end of the year, and could roll out to all campuses if it succeeds — [mirea.ru](https://www.mirea.ru/ads/studenty-rtu-mirea-smogut-prokhodit-v-vuz-s-pomoshchyu-tsifrovogo-id-v-makh-/)
- **ЛаньGPT**: access opened from 5 Oct 2026. It works only on a closed corpus of verified academic publications and generates materials with source references. Also BOOK.ru e-library access for 01.09.2026–31.08.2027 — from search snippets of mirea.ru / [ibc.mirea.ru](https://ibc.mirea.ru/) (I did not open the specific page)
- **НОЦ «Искусственный интеллект»**: opened on 2 Jul 2025 by Minister Falkov, with support from the Federal Treasury. It targets AI for education, healthcare, economics and finance and has 5 labs. The rector said a MIREA-developed AI assistant already answers users and handles 63% of incoming questions (in the "электронный бюджет" context) — [mirea.ru](https://www.mirea.ru/news/v-rtu-mirea-otkryli-nauchno-obrazovatelnyy-tsentr-iskusstvennyy-intellekt/); [Минобрнауки](https://minobrnauki.gov.ru/press-center/news/novosti-ministerstva/97864/)
- Digital department programme "Программные средства решения прикладных задач ИИ": more than 700 students in 2024–2025 — [Минобрнауки](https://minobrnauki.gov.ru/press-center/news/novosti-ministerstva/97864/)
- **Institute of AI and medical AI**: an AI service for laser navigation in urology with НМИЦ Кулакова (Oct 2026) — [atomic-energy.ru](https://www.atomic-energy.ru/news/2026/10/19/169261); an AI tool for assessing fetal condition shown at the BRICS forum (24 Nov 2026) — [mirea.ru](https://www.mirea.ru/news/rtu-mirea-predstavil-na-forume-briks-ii-razrabotku-dlya-otsenki-sostoyaniya-ploda/)
- An open online quantum-computing simulator platform — [science.mail.ru](https://science.mail.ru/news/3739-simulyator-kvantovogo-kompyutera/)
- MIREA presented AI education solutions at "Цифровые дни Иннополиса" (Oct 2026); specific products are not attributed — [ug.ru](https://ug.ru/ot-ii-kuratora-do-nejropomoshhnika-prepodavatelya-chto-predstavili-na-vystavke-v-innopolise/)
- MIREA proposed a digital applicant profile on Госуслуги — [ОСН](https://www.osnmedia.ru/obshhestvo/v-rtu-mirea-predlozhili-sozdat-tsifrovoj-profil-abiturienta-na-gosuslugah)
- **The "Цифровой университет" page** lists the official services — [mirea.ru/digital_university](https://www.mirea.ru/digital_university/):
  - Students: lk, online-edu, schedule, library (library.mirea.ru), project.mirea.ru accelerator, vote.mirea.ru, the student handbook (student.mirea.ru/help), the student office (student.mirea.ru/services), oplata.mirea.ru, free software, virtual tours, the events calendar, career.mirea.ru, Cyberzone booking, and military registration (ump.mirea.ru)
  - Teachers: lk, portal.mirea.ru, event room booking, pps.mirea.ru (stimulus-payment calculation), plagiarism checks (text.rucont.ru), the ЦДО video studio
  - Staff: 1С БГУ, 1С Надбавки, **1С Общежитие** (dorm), Тандем.Университет, visitor pass ordering, a parking-pass form, a form for improving the university's IS, lobby-monitor announcements, photo studio, software requests, tc.mirea.ru video conferencing, the repair tickets (general, electrical, plumbing, access control/CCTV), the helpdesk FAQ, office-equipment repair, tel.mirea.ru, accounting certificates, electronic memos, photo and video libraries, vacancy posting, computer-class software install requests, coworking booking, and fund.mirea.ru
- Other portals linked from the main page: helpdesk.mirea.ru, recopass.mirea.ru, the opros.mirea.ru study-quality survey, the official MAX channel max.ru/rtumirea_official, and the ЭИОС page — [mirea.ru](https://www.mirea.ru/)
- In-house software registry: only "Рапорт СБ СИ" is listed — [mirea.ru](https://www.mirea.ru/nauka-i-innovatsii/sobstvennoe-programmnoe-obespechenie/)
- **ИРИП** stands for **Институт радиоэлектроники и индустриального программирования**. It has the student research lab "ИндустрияЛаб", whose team "Рапира клауд" took 3rd at MIPT's admin-AI hackathon in Nov 2026 — [mirea.ru](https://www.mirea.ru/news/komanda-rtu-mirea-zanyala-trete-mesto-na-khakatone-ii-v-sisteme-upravleniya-mfti/). ИРИП news tags appear on mirea.ru from late 2026 — [mirea.ru](https://www.mirea.ru/)
- Earlier, the industrial-programming department sat in ИПТИП (Институт перспективных технологий и индустриального программирования). Senior lecturer S. E. Makievsky mentored "ProЦифру" winners and "БЕЗУМhack" winners. Prof. Yu. N. Rizaeva of the department is the contact for the all-Russian "Инновационные технологии беспилотных систем" hackathon (2026) — [mirea.ru ProЦифру](https://www.mirea.ru/news/studenty-iptip-rtu-mirea-zanyali-pervoe-mesto-na-vserossiyskom-keys-chempionate-protsifru/); [mirea.ru БЕЗУМhack](https://www.mirea.ru/news/komanda-rtu-mirea-stala-pobeditelem-khakatona-bezumhack/); [mirea.ru беспилотные](https://www.mirea.ru/eventspage/vserossiyskiy-khakaton-innovatsionnye-tekhnologii-bespilotnykh-sistem/)
- An RTU MIREA team won the "ProЦифру" project track for an interactive academic platform for domestic semester exchange — [search snippet, mirea.ru](https://www.mirea.ru/news/studenty-iptip-rtu-mirea-zanyali-pervoe-mesto-na-vserossiyskom-keys-chempionate-protsifru/)
- Other internal hackathons: "Код Победы" (Jun 2025, 60 teams, veterans' memory), "Системное программирование" (46 teams), "ИИ — Автоматизация", and "Материалы и технологии будущего" (2nd edition started 27 Nov 2026) — [mirea.ru](https://www.mirea.ru/news/podvedeny-itogi-studencheskogo-khakatona-kod-pobedy/); [mirea.ru](https://www.mirea.ru/news/podvedeny-itogi-masshtabnogo-studencheskogo-khakatona-sistemnoe-programmirovanie/); [mirea.ru](https://www.mirea.ru/news/v-rtu-mirea-zavershilsya-masshtabnyy-khakaton-ii-avtomatizatsiya/); [mirea.ru](https://www.mirea.ru/news/v-rtu-mirea-startoval-ii-vserossiyskiy-khakaton-materialy-i-tekhnologii-budushchego/)

### Inferences
- Topics already covered at MIREA, so avoid duplicating them: passes (NFC and MAX ID), the schedule, БРС/grades, attendance, booking (coworking, events, Cyberzone), repairs/helpdesk, visitor and parking passes, idea voting, lost & found, career, LMS, AI search over academic literature (ЛаньGPT), and quality surveys.
- Gaps visible from the public catalogue (no public evidence found):
  - a student-side AI consultant over MIREA regulations
  - predictive room/space utilization analytics combining schedule, booking and pass/NFC data
  - lab-equipment and consumables inventory and booking for radioelectronics labs
  - remote or virtual labs
  - a digital twin of the campus or its engineering systems
  - individual trajectory or elective planning
  - parental access
  - ВКР/coursework workflow (topic selection, supervisor matching, review, anti-plagiarism status, defense scheduling)
  - analytics on repair tickets (pattern or anomaly detection)
  - a single feed of status changes across services
- The staff-side forms (1С Общежитие, Тандем, electronic memos, multiple Bitrix forms) suggest fragmented back-office processes. A "life-situation" orchestrator or a request-routing and SLA analytics layer over the existing helpdesk and portal forms could be pilot-ready, because it builds on systems that already exist.
- ИРИП's radioelectronics profile makes hardware-adjacent services (lab equipment IoT, instrument booking, remote measurement benches) a natural fit that general hackathon teams rarely pick.

### Gaps
- **"Кубок ИРИП"**: I found no public page, rules or previous editions after several searches (mirea.ru, general web). It may be new for Dec 2026 or announced only internally or on Telegram/VK. The organizers' official rules should be requested.
- I could not confirm any MIREA "digital twin" or remote-labs projects.
- The ЛаньGPT date and details come from search snippets; the specific MIREA/IBC page was not opened.
- I did not determine whether the 63% AI assistant is for students or for Federal Treasury users.

---

## Q4. What wins Russian product-programming championships, and how is it judged?

### Takeaway
ФСП "программирование продуктовое" ranks teams by the sum of points expert judges award against case criteria. Public finals (2024) weighted architecture heavily: 15 points for scalability, modularity and DB structure, against 5 for code quality, plus UX/UI. Typical rubrics (PROD hackathon, 2026) also score deployment and CI/CD, Swagger and tests, UX, adaptivity, completeness of functionality, worked-out business scenarios with user stories, presentation of business value, extra features that meet target-audience needs, and the structure of the presentation and demo. They impose hard penalties for no deployment (−20%) and for missing the case's minimum requirements (−30%). Winners are working, deployed, well-architected MVPs with a clear business case, not novel ideas alone.

### Cited Findings
- ФСП rules (Положение 2025, Минспорт): in "программирование продуктовое", the winners and prize-takers are the teams with the highest total of points that judges award for how well the product task meets the criteria — [bazanpa.ru (Положение 2025)](https://bazanpa.ru/minsport-rossii-polozhenie-ot27122024-h6714644/7/4/); amendment PDF at [fsp-russia.ru](https://fsp-russia.ru/upload/iblock/23e/zdzr8uvpdp2ntdvytp15n7ebbtpfyym6.pdf)
- II Чемпионат/Первенство России final (Dec 2024): the jury scored "Архитектурное решение" at 15 points (scalability, modularity, DB structure), code quality at 5 points, and UX/UI. The case holder was ФСП itself, and the Первенство product winner was "Лицеисты КФУ" — [Хабр](https://habr.com/ru/articles/870470/) (from the search snippet; the article returned 403 when fetched)
- 2025 results: the Чемпионат России in product programming (20–24 Nov 2025, Moscow, 100+ athletes from 14 regions) was won by **Hyper-IST** (ДНР), and the Первенство by **ByteHack** (Donetsk). At the Кубок России in May 2025 (Smolensk), Hyper-IST was 1st, DAVG (Orenburg) 2nd and STABLE NORTH (Arkhangelsk) 3rd. The Кубок России was sponsored by Stoloto — [ФСП site](https://fsp-russia.ru/?month=10&year=2025); [Минцифры Смоленской обл.](https://its.admin-smolensk.ru/novosti-i-meropriyatiya/news/podvedeny-itogi-kubka-rossii-po-sportivnomu-programmirovaniyu-v-smolenske/); [Stoloto](https://charity.stoloto.ru/news/stoloto-podderzal-kubki-rossii-po-sportivnomu-programmirovaniu); [Хабр Кубок России](https://habr.com/ru/articles/919736/)
- Earlier ФСП-sanctioned product hackathon (VSU): criteria were working functionality, compliance with the spec, code quality, the presentation and development potential, summed across judges — [ВГУ](https://www.vsu.ru/ru/news/feed/2023/05/16446)
- **PROD hackathon rubric** (Central University, Minsk 2026), each criterion 0–2 points — [PDF](https://static.centraluniversity.ru/documents/events/Prod/Kriterii-Khakaton-PROD-Minsk-2026.pdf):
  - Backend jury:
    - architecture document (5 required stages; decisions justified and matching the requirements)
    - ease of review (CI/CD, test data, instructions)
    - working functionality (Swagger or docs; build, deploy, lint and tests run from the pipeline)
    - testing (unit tests with a coverage report scores 1; integration tests covering main scenarios scores 2)
    - overall impression
  - Frontend/Mobile jury: navigation and UX, adaptivity across devices, visual appeal (modern, harmonious, unique), working functionality with all declared functions bug-free, overall impression
  - Product jury:
    - completeness of functionality
    - worked-out business scenarios with user stories
    - presentation of business value and development potential with justification
    - extra features that solve concrete target-audience needs
    - overall impression
  - General: a presentation structure that demonstrates the working product, and the overall impression
  - Penalties: not deployed −20%; not meeting the case's minimum criteria −30%
- MAX hackathon (2025) jury: experts from VK, MAX, Минобрнауки and Минцифры. Winners were at MVP stage and receive VK support to develop on MAX — [Хабр](https://habr.com/ru/news/973822/)
- MIPT admin-AI hackathon (Nov 2026) format: 3 days to build a working prototype with AI tools on real departmental cases. ИРИП's 3rd-place entry was well specified, with a quantified pain point (300+ responses per vacancy; 20–35 minutes per manual resume review), automatic ingestion from email, hh.ru and a shared folder, ranking, a recruiter workspace and one-click handoff — [mirea.ru](https://www.mirea.ru/news/komanda-rtu-mirea-zanyala-trete-mesto-na-khakatone-ii-v-sisteme-upravleniya-mfti/)
- An example of a strong technical-stack entry on the ФСП ecosystem itself: the "fsp-talent" AI talent marketplace (LCT-2026), with a transparent rating formula, hybrid search (BM25 + dense ANN + RRF), GigaChat, verifiable credentials, and attention to 152-ФЗ compliance — [GitHub](https://github.com/KonkovDV/fsp-talent). It is not confirmed as a winner.

### Inferences
- What judges reward, consistently:
  1. A deployed, demonstrable product (deployment is effectively mandatory)
  2. Justified architecture plus an architecture document (heavily weighted)
  3. CI/CD, tests and Swagger, so jurors can verify quickly
  4. Polished, adaptive UX
  5. Complete core scenarios plus 1–2 meaningful "extra" features
  6. Quantified pain and business value with a pilot or rollout path
  7. A demo-centric presentation
- For Кубок ИРИП's "pilot-ready" requirement, a strong entry would:
  - integrate with or realistically mock existing MIREA systems (lk OAuth, portal/helpdesk forms, schedule data, Пульс)
  - name a concrete process owner, such as the student office, AХЧ, a lab manager or the dean's office
  - quantify time saved
  - address 152-ФЗ personal-data handling
- Novelty alone does not win. A rare topic still loses if the deploy, tests or demo are weak, so pick a rare idea whose core scenario can be built fully in the time available.

### Gaps
- I found no publicly posted official ФСП product-programming judging rubric with exact weights for 2025–2026. The weights above come from a 2024 final report (snippet) and a PROD 2026 rubric that is not ФСП's.
- The 2025 Чемпионат России product case and the winning projects (Hyper-IST, ByteHack) are not publicly described in the sources I found.
- No information on Кубок ИРИП judging criteria. The organizers should be asked.
