# Internal digital services, campus tech and edtech at top European universities (source of ideas for Кубок ИРИП, RTU MIREA)

Scope note: about 19 tool calls (searches plus 2 page fetches). Most facts come from university pages found through search snippets. Only the EPFL AI-tutors page and the Aalto energy page were fetched in full. Items RTU MIREA already has (schedules, maps, grade journals, room booking, repair requests, chat bots for schedules, and so on) are left out on purpose. Each catalog entry gives the championship direction it fits: (1) learning process, (2) infrastructure and resources, (3) administrative services, (4) collaboration.

## Q1. What specific internal tools/services exist (name, what it does, users, link, year, results)?

### Takeaway
The most distinctive internal tools come from teaching teams and campus real-estate/living-lab units, not central IT. Examples are ETH's Ethel (AI TA that pre-grades handwritten work) and Code Expert (online IDE for exams), EPFL's course-specific RAG tutors (local open-weight LLMs) and GraphSearch, Imperial's Lambda Feedback, TU Delft's Queue (TA help queue) and its sensor-based Outdoor Mobility Digital Twin, Aalto's A+ / MOOC Grader / Radar, KTH Live-In Lab (sensorised student housing with open datasets), and Cambridge's Equipment Sharing Database.

### Cited Findings

**ETH Zurich: Ethel, virtual teaching assistant (direction 1)**
- Ethel is an ETH Zurich project to build a virtual teaching assistant. It holds "office hours" through chat, gives feedback on assessments and pre-grades assignments. The chatbot uses RAG over course-specific materials, mostly PDFs. — [arXiv: Ethel: A Virtual Teaching Assistant](https://arxiv.org/pdf/2407.19452)
- In Spring 2024 it was deployed for more than 1,500 students across six courses, including two large introductory physics courses. — [arXiv 2407.19452](https://arxiv.org/pdf/2407.19452)
- Students rated the AI-assisted feedback as helpful in about 75% of cases. Reported problems: incorrect outputs, handwriting-recognition issues, and misplaced trust in AI. — [search summary of Kortemeyer sources; arXiv 2407.19452](https://arxiv.org/pdf/2407.19452)
- Running cost was about EUR 7.80 per student per course per semester (GPT-4 through Azure). — [Kortemeyer IHF 2024 slides](https://www.ihf.bayern.de/fileadmin/user_upload/IHF/Veranstaltungen/IHF_Talks/KortemeyerIHF_2024.pdf)
- A 2025 CHIMIA article describes Ethel grading open-ended handwritten work against rubrics. A 2026 colloquium abstract calls it ETH's "on-premises AI ecosystem" that uses commercial LLMs through controlled workflows. — [CHIMIA 2025](https://www.chimia.ch/chimia/article/download/2025_684/2025_684); [MSU colloquium abstract 2026](https://pa.msu.edu/_assets/_files/abstracts-seminars/2026-spring/Kortemeyer-Title-Abstract-Colloquium-4162026.pdf)
- ETH student-facing article on chatbots in teaching ("you can ask a chatbot things you might not dare to ask in a lecture"). — [ETH article (mirror)](https://www.sciena.ch/teaching/you-can-ask-a-chatbot-things-you-might-not-dare-to-ask-in-a-lecture.html)

**ETH Zurich: Code Expert, online IDE for exercises and exams (direction 1)**
- Code Expert is a browser IDE, provided by ETH's Department of Computer Science, that lets thousands of students work on open programming tasks in exercises and exams. It runs submissions against tests, static analysers or other lecturer-chosen checks, and TAs can also review manually. — [UZH overview: What is Code Expert?](https://df.uzh.ch/static/ai-assisted-grading/tools/codeexpert)
- Students log in with Switch edu-ID, enrol through a lecturer's link and join an exercise group for TA feedback. It works only inside a course and has no course materials of its own. — [Code Expert: Getting started](https://codeexpert.notion.site/For-students-d88212e8bac84eb99678d9392c027f8e)
- It records how a solution evolves, and students can mark intermediate states to revert to. This supports learning-sciences research. — [Code Expert Vision](https://codeexpert.notion.site/Vision-aaec2c727de04b029da61f76c6b99a32)

**ETH Zurich: EduApp, in-lecture clicker and semester feedback (direction 1)**
- Students answer clicker questions during lectures and give mid-semester feedback. Lecturers can add custom questions. Semester feedback for spring 2026 ran in weeks 6–7 (23.03–02.04.2026). — [ETH EduApp for students](https://ethz.ch/students/en/studies/academic-support/web-based-platforms/eduapp-for-students.html); [ETH Semester feedback](https://ethz.ch/services/en/teaching/academic-support/teaching-evaluation/semester-feedback.html)
- Semester spokespersons chosen by student associations use EduApp web access to collect student comments. — [ETH Semester feedback (students)](https://ethz.ch/students/en/studies/academic-support/teaching-evaluation/semester-feedback.html)
- Comparable tool at UZH: KlickerUZH live Q&A, where students ask anonymous questions in lectures and upvote others. — [KlickerUZH live Q&A](https://www.klicker.uzh.ch/use_cases/live_qa/)

**EPFL: course-specific AI tutors (direction 1)**
- Customisable course chatbots built on RAG over the instructor's own materials (slides, notes, exercises, exams, transcripts), available 24/7. — [EPFL AI tutors](https://www.epfl.ch/education/educational-initiatives/ai-tutors/)
- Tutor types: a forum tutor inside EdStem, where the teaching team can review answers before they are posted; a private course chatbot; an "Explique" tutor, where the student explains a concept to the bot and then takes a Moodle quiz; and a "Debate" tutor that challenges the student's common misconceptions after a quiz. — [EPFL AI tutors](https://www.epfl.ch/education/educational-initiatives/ai-tutors/)
- By default it uses open-weight LLMs hosted at EPFL by the Research Computing Platform, so data stays at EPFL. Student identity is hidden from the model. Instructors get anonymised question logs. It can be set to refuse regulatory questions such as deadline extensions. Materials are ingested from Moodle, MOOCs, Mediaspace videos, past forum answers, Git repos or a zip file. — [EPFL AI tutors](https://www.epfl.ch/education/educational-initiatives/ai-tutors/)
- The page gives no counts of courses or students and no evaluation results (only a "© 2025" footer). — [EPFL AI tutors](https://www.epfl.ch/education/educational-initiatives/ai-tutors/)

**EPFL: GraphSearch, semantic search and LLM chatbot across courses, lectures, research and news (directions 1 and 4)**
- In beta: a semantic search engine plus an LLM chatbot for finding class resources. Chatbot access is limited, first come first served. Semantic navigation of video lectures, with timestamps where a topic is discussed, is open to all students. — [EPFL Graph usability study](https://www.epfl.ch/education/educational-initiatives/cede/campusanalytics/graph-usability-study/); [graphsearch.epfl.ch](https://graphsearch.epfl.ch/)
- It links concepts, courses, lectures, people, startups and semester projects. For example, it has pages that recommend semester projects to students. — [GraphSearch lecture page example](https://graphsearch.epfl.ch/en/lecture/eb7793cd50db31bc)

**EPFL: Graasp, widget-based remote control labs (directions 1 and 2)**
- EPFL split a Java-applet lab interface into lightweight web widgets connected to remote experiment devices for the Control course (hands-on lab in the last bachelor semester, groups of 2–4, about 150 students a year). Graasp is EPFL's open-source platform for interactive learning resources, including online labs. Note: the paper is from 2012. — [Infoscience record 178719](https://infoscience.epfl.ch/record/178719?ln=en)

**Imperial College London: Lambda Feedback, automated homework feedback (direction 1)**
- A web platform for automated feedback on homework, led by Dr Peter Johnson, running since 2021 and still described as alpha. It has hosted 9 modules across 8 departments, with more than 1,000 students having access. Its core uses deterministic, non-generative evaluation functions; GenAI could be added. — [Imperial AI Education Hub case study](https://www.imperial.ac.uk/about/education/resources/ai-education-hub/case-studies/lambda-feedback/); [Lambda Feedback docs](https://lambda-feedback.github.io/user-documentation)
- January 2026: an AI teaching assistant for undergraduate maths, a version of which is deployed on Lambda Feedback. — [arXiv 2601.03458](https://arxiv.org/abs/2601.03458v1)
- 2025 BERA paper (with AQA and an independent school) tested GenAI feedback for GCSE English. Most students found it helpful, but it was often too long. — [Tupling et al. 2025 BERA](https://lambda-feedback.github.io/user-documentation/assets/publications/Tupling_etal_2025_BERA_2025_Assessment_GenAI.pdf); [Johnson et al. 2025 EDUCON](https://lambda-feedback.github.io/user-documentation/assets/publications/Johnson_etal_2025_EDUCON_camera_ready.pdf)
- Student-newspaper overview of how Imperial educators use AI for assessment. — [Felix](https://felixonline.co.uk/articles/how-do-imperial-educators-use-ai-for-assessment/)

**Imperial College London: remote labs and Lab-in-a-box (directions 1 and 2, hardware)**
- A Physics teaching-lab technician built hardware and software so students anywhere could control a South Kensington lab experiment through an app. He noted the modular design "can be used in electronics labs too". — [Imperial news 207813](https://www.imperial.ac.uk/news/207813/bespoke-device-allows-students-take-labs/)
- Dyson School of Design Engineering posted every student a home electronics kit for weekly labs and open-ended challenge builds, assessed by online lab viva and challenge videos. — [Imperial case study: circuit board in a box](https://imperial.ac.uk/engineering/staff/ed-tech/case-studies/circuit-board-in-a-box)
- Control Systems module: a fleet of 2-DoF drones with an ANT-X "Remote Kit" for remote experiments. — [Imperial news 208773](https://www.imperial.ac.uk/news/208773/remote-learning-takes-with-fleet-drones/)
- Lab-in-a-box was also used in Physics, Materials (36-item box) and Chemistry, with central guidance for staff. — [Imperial: Delivering remote labs](https://www.imperial.ac.uk/staff/teaching-remotely/delivering-remote-labs/); [Imperial Lab-in-a-box roundup](https://www.imperial.ac.uk/news/209193/lab-in-a-box-remote-experiments-education-news-from/); [Physics Lab in a Box](https://www.imperial.ac.uk/news/203613/physics-students-staff-develop-lab-box/)

**TU Delft: Queue, digital lab help queue (directions 1 and 3)**
- Replaces the physical queue in lab sessions: students submit help requests and student assistants pick them up in order. Teachers can configure sessions for exams or feedback. It can generate Jitsi links for remote help. Repository branches include busy-lab notifications and creating labs from timetables. — [queue.tudelft.nl/about](https://queue.tudelft.nl/about); [GitLab README](https://gitlab.ewi.tudelft.nl/eip/labrador/queue/-/blob/redesign/README.md)
- Open source: Java, Gradle, SAML SSO, Postgres and an Ansible deployment. Built by the EIP (Educational Innovation Projects) team in the EEMCS CS teaching team, which runs bug bounties for student contributors. — [EIP website](https://eip.pages.ewi.tudelft.nl/eip-website/index.html)

**TU Delft: Outdoor Mobility Digital Twin and IoT living lab (direction 2, sensors)**
- A 3D digital replica of campus that shows multimodal flows of people. Inputs: about 30 camera sensors, which convert video on the device into anonymous dots, plus open public-transport and car-traffic data. Output: a dashboard. — [TU Delft mobility dashboard](https://tudelft.nl/en/covid/projects/mobility-dashboard); [Outdoor Mobility Digital Twin](https://micd.tudelftcampus.nl/project/outdoor-mobility-digital-twin)
- An "intelligent bicycle lane" with underground sensors that also record temperature and precipitation. These add to an above-ground network of 3D cameras, Wi-Fi, radar, Bluetooth and mmWave. TU Delft is developing privacy-preserving mmWave people counters to join the network, aiming at a full Mobility Lab. — [TU Delft Campus: smart bicycle lane](https://tudelftcampus.nl/the-netherlands-most-intelligent-bicycle-lane-at-tu-delft-campus); [TU Delft COVID mobility](https://tudelft.nl/en/covid/mobility)
- It started as the "COVID-19 Digital Campus: a living lab for digital technologies", which has its own privacy page. — [TU Delft privacy page](https://tudelft.nl/en/covid/privacy); [DO IoT Fieldlab: IoT turning campus into living lab](https://doiotfieldlab.tudelftcampus.nl/how-iot-is-changing-the-tu-delft-campus-into-a-living-lab)

**Aalto University: A+ LMS, MOOC Grader and Radar (direction 1)**
- A+ is an open-source Django LMS for automatic assessment and interactive "smart" content. MOOC Grader is its HTTP grading service, which accepts anonymous submissions. Radar fetches new submissions through the A+ API and runs syntax-level similarity analysis, with Student and Graph views and Dolos integration. — [Radar manual](https://plus.cs.aalto.fi/aplus-manual/master/programming_exercises/radar/); [A+ features gallery](https://plus.cs.aalto.fi/aplus-manual/master/overview/gallery/); [mooc-grader GitHub](https://github.com/Aalto-LeTech/mooc-grader); [Intro to A+](https://plus.cs.aalto.fi/aplus-manual/master/overview/overview)
- The "Astra" Moodle plugin brings the A+ grader into Moodle (Aalto MyCourses). — [Moodle Astra plugin](https://plus.cs.aalto.fi/aplus-manual/master/moodle_astra/introduction/)

**Aalto University: building energy touchscreen and "energy thieves" campaign (directions 2 and 4)**
- A touchscreen in campus buildings shows each building's water, electricity and heat use. It was built with students from an ITP project group. The community was asked to report "energy thieves" (wasteful use) and energy-saving ideas through an anonymous survey and an expert forum. Ventilation control cut electricity use by several percent in the affected buildings. October–November 2022. — [Aalto news (Swedish)](https://www.aalto.fi/sv/nyheter/avsloja-energitjuvar-pa-aalto-universitetets-campus)
- A low-emission local energy system (large air-to-water heat pumps) serves 9 Otaniemi properties. Fortum and Aalto use its data for research. — [Aalto news](https://www.aalto.fi/en/news/low-emission-local-energy-enhances-campus-energy-self-sufficient)
- A 2024 study calibrated a simulation model of an Aalto campus building using sensor and meter data (hourly zone temperatures, heating and cooling demand). — [E3S Web of Conferences 2024 (DOAJ)](https://doaj.org/article/c7a91f50c3ad4461bae2c805048a1ae7)

**KTH: Live-In Lab, sensorised student housing with an open data pool (directions 1 and 2)**
- Three testbeds share one database for research and education. Testbed EM is three plus-energy buildings with 305 student apartments. Testbed KTH has undergraduates living full-time in instrumented apartments. — [KTH Live-In Lab Testbed KTH](https://www.liveinlab.kth.se/en/datapool/2.91444)
- Sensors cover temperature, humidity, CO2, VOC, light and occupancy (PIR), pressure, door/window magnetic contacts, hot and cold water flow, electricity per fuse group, and ventilation airflow. Heat comes from heat pumps on 12 boreholes (3,600 m in total). — [KTH Live-In Lab data infrastructure](https://www.liveinlab.kth.se/en/projekt/2.90711/data-infrastructure)
- A "Datasets for Education" project publishes testbed data for teaching. Sample downloads (2022/2024 files) are per apartment and per sensor. — [Datasets for education](https://www.liveinlab.kth.se/en/projekt/2.90711/datasets-for-education-1.1282781); [Download sample datasheets](https://kth.se/en/2.80749/kth-live-in-lab/projekt/2.90711/download-sample-datasheets-1.974705)
- A 2026 arXiv paper on learning-based occupancy detection in residential buildings uses this kind of data. — [arXiv 2604.14841](https://arxiv.org/pdf/2604.14841)

**University of Cambridge: Equipment Sharing Database (directions 2 and 3)**
- Central catalogue of more than 120 facilities and about 4,600 equipment items. Staff and PhD/MRes/MPhil students log in with university credentials. Records feed the UK National Equipment Portal (50+ institutions). — [Cambridge Equipment Sharing](https://www.equipment-sharing.cam.ac.uk); [About the project](https://www.equipment-sharing.cam.ac.uk/about-equipment-sharing-project); [Case for Support PDF 2025](https://www.equipment-sharing.cam.ac.uk/sites/default/files/2025-05/Case%20for%20Support.pdf)
- Booking is decentralised. Departments run their own Stratocore PPMS instances for booking and charging, such as the MaxLabs node at the Maxwell Centre. A public "Shared Research Capabilities" site lets users search facilities by keyword or research area. — [Shared Research Capabilities](https://www.shared-research-capabilities.cam.ac.uk/); [Engineering dept on the database](https://www.eng.cam.ac.uk/node/6908)
- The WARPit platform handles internal reuse of surplus furniture and equipment. — [Cambridge environment news](https://www.environment.admin.cam.ac.uk/node/13622)

**TU Munich: student-built open-source campus ecosystem (TUM-Dev) (directions 2 and 4)**
- TUM Campus App is open source (GPL v3) and built by student volunteers. It has moved to a Flutter codebase. — [TUM-Dev campus_flutter](https://redirect.github.com/TUM-Dev/campus_flutter); [App Store listing](https://apps.apple.com/app/id1557123392)
- NavigaTUM is a student-built room/building finder with a website and public API. — [NavigaTUM GitHub](https://github.com/TUM-Dev/NavigaTUM); [About NavigaTUM](https://nav.tum.de/en/about/about-us)
- Note: this overlaps with things RTU MIREA already has (maps, schedules). The novel part is the model: a student developer organisation runs official campus software as open source.

### Inferences
- The tools that work are narrow and tied to one workflow (TA queue, pre-grading, equipment catalogue), not broad portals. That suits a few-week prototype.
- Several flagship tools started as COVID-era fixes (TU Delft digital campus, Imperial lab-in-a-box) and are now research or living-lab infrastructure. The jury may like a "pilot in one department, then scale" story.

### Gaps
- No usage or results figures were found for EPFL AI tutors, Code Expert (no independent evaluation) or Cambridge booking volumes.
- Not researched for lack of budget: ETH "Lernfenster", TU Delft "Answers EWI" / WebLab, EPFL "SpeakUp", Oxford "AI Competency Centre" internal GPTs, KU Leuven's tool name and vendor, Imperial "dAIsy" or similar internal GenAI platform, EPFL Smart Living Lab, ETH Hönggerberg anergy grid. These are plausible leads from prior knowledge but are not verified here.

## Q2. Which are unusual and rarely copied?

### Takeaway
The rarest ideas are: AI pre-grading of handwritten work (Ethel), "student teaches the bot" and "debate the bot" tutors (EPFL Explique/Debate), a digital lab help queue with exam and remote modes (TU Delft Queue), campus energy "energy thief" reporting with building dashboards (Aalto), sensorised student housing whose data is reused in courses (KTH), and a university-wide catalogue of research equipment (Cambridge). Generic chatbots and LMS add-ons are common. These are not.

### Cited Findings
- EPFL's "Explique" (student explains a concept to the bot, then takes a quiz) and "Debate" (bot challenges misconceptions) tutors reverse the usual Q&A chatbot. — [EPFL AI tutors](https://www.epfl.ch/education/educational-initiatives/ai-tutors/)
- Ethel rubric-grades open-ended handwritten work, not only code or multiple choice. — [CHIMIA 2025](https://www.chimia.ch/chimia/article/download/2025_684/2025_684)
- TU Delft Queue turns waiting for TA help in labs into a software queue with Jitsi fallback and timetable integration. — [queue.tudelft.nl/about](https://queue.tudelft.nl/about)
- Code Expert keeps a full history of each student's solution, so the process can be analysed and not only the final answer. — [Code Expert Vision](https://codeexpert.notion.site/Vision-aaec2c727de04b029da61f76c6b99a32)
- EPFL GraphSearch uses a concept graph to link courses, lectures, research, startups and semester projects, including timestamped video search. — [EPFL Graph usability study](https://www.epfl.ch/education/educational-initiatives/cede/campusanalytics/graph-usability-study/)
- Aalto crowdsourced "energy thief" reports alongside per-building consumption screens built by students. — [Aalto news](https://www.aalto.fi/sv/nyheter/avsloja-energitjuvar-pa-aalto-universitetets-campus)

### Inferences (adapted ideas for RTU MIREA, none present in the exclusion list)
- **"Lab Queue" for MIREA practicals (dir. 1/3):** a web queue for lab defence and TA help, with a live position counter, estimated wait time, and teacher analytics on which tasks cause the most questions. Cheap to build and very pilot-ready. Modelled on TU Delft Queue.
- **"Объясни боту" (explain to the bot) / Debate tutor (dir. 1):** the student explains a topic and the LLM finds gaps and asks follow-up questions, with a report for the teacher. This is not a schedule bot, so it falls outside the exclusion. Modelled on EPFL Explique/Debate.
- **Handwritten lab-report pre-checker (dir. 1):** photograph a lab report or calculations, then OCR plus an LLM check them against a rubric (units, formula, plausibility of measured values) before the student submits. Modelled on Ethel.
- **Shared instrument registry (dir. 2/3/4):** a catalogue of oscilloscopes, spectrum analysers, soldering stations, 3D printers and SDRs across departments, with owner, condition, calibration date, training-required flag and reservation requests. Modelled on Cambridge's Equipment Sharing Database plus PPMS. Note: this is not room booking.
- **"Охотник за энергией" (energy hunter, dir. 2/4):** per-building or per-room consumption dashboards plus crowdsourced reports of waste (lights or PCs left on, open windows with heating on), with geo-tagged photos and a rating for each building. Modelled on Aalto.

### Gaps
- I could not check how many other Russian student teams build these. "Rarely copied" here means rare among the European university services found, not a statistical claim.

## Q3. Which involve hardware, sensors, labs, electronics, digital twins, energy (relevant to a radioelectronics institute)?

### Takeaway
The strongest hardware precedents are the TU Delft sensor-network digital twin (cameras, mmWave, radar, Bluetooth, Wi-Fi, an instrumented bike lane), KTH Live-In Lab (dense IoT in student apartments, with an open data pool used in teaching), Imperial's remote-controlled physical labs and drones plus home electronics kits, EPFL's widget-based remote control labs, and Aalto's energy dashboards and sensor-calibrated building models. Each maps onto a prototype a radioelectronics team could build with ESP32 or Raspberry Pi sensors and a web dashboard.

### Cited Findings
- TU Delft: about 30 privacy-preserving camera sensors plus open transport data feed a 3D campus mobility twin. TU Delft is developing mmWave people-counters. — [Outdoor Mobility Digital Twin](https://micd.tudelftcampus.nl/projects/outdoor-mobility-digital-twin); [TU Delft COVID mobility](https://tudelft.nl/en/covid/mobility)
- TU Delft smart bike lane: underground sensors plus 3D cameras, Wi-Fi, radar, Bluetooth and mmWave above ground. — [TU Delft Campus](https://tudelftcampus.nl/the-netherlands-most-intelligent-bicycle-lane-at-tu-delft-campus)
- KTH: per-apartment sensors (CO2, VOC, humidity, light, PIR, door/window contacts, water flow, per-fuse electricity), with the data opened for education. — [KTH Live-In Lab data infrastructure](https://www.liveinlab.kth.se/en/projekt/2.90711/data-infrastructure); [Datasets for education](https://www.liveinlab.kth.se/en/projekt/2.90711/datasets-for-education-1.1282781)
- Imperial: an app that remotely controls a real campus experiment, with modular hardware suggested for electronics labs; drones with a remote kit; posted home electronics kits. — [Imperial news 207813](https://www.imperial.ac.uk/news/207813/bespoke-device-allows-students-take-labs/); [Imperial drones](https://www.imperial.ac.uk/news/208773/remote-learning-takes-with-fleet-drones/); [Circuit board in a box](https://imperial.ac.uk/engineering/staff/ed-tech/case-studies/circuit-board-in-a-box)
- EPFL: remote-control lab widgets connected to real devices (Control course, about 150 students a year; 2012 paper). — [Infoscience 178719](https://infoscience.epfl.ch/record/178719?ln=en)
- Aalto: building consumption touchscreens (water, electricity, heat), a heat-pump local energy system across 9 buildings, and a sensor-calibrated building simulation (2024). — [Aalto news](https://www.aalto.fi/sv/nyheter/avsloja-energitjuvar-pa-aalto-universitetets-campus); [Aalto local energy](https://www.aalto.fi/en/news/low-emission-local-energy-enhances-campus-energy-self-sufficient); [E3S 2024](https://doaj.org/article/c7a91f50c3ad4461bae2c805048a1ae7)

### Inferences (prototype concepts for ИРИП)
- **Remote electronics bench (dir. 1/2):** a Raspberry Pi with an SCPI-controlled oscilloscope or generator (or Arduino with a DAC and ADC), streamed through a web UI with a webcam and time-slot access. Students run real measurements of an RC filter or amplifier from home. Combines EPFL Graasp widgets with Imperial's remote lab.
- **Classroom microclimate and occupancy twin (dir. 2):** ESP32 sensors (CO2, temperature, humidity, noise, PIR or mmWave) in 3–5 rooms feeding a live 2D/3D floor twin. It flags stuffy rooms, unused heated rooms and "lights on, nobody there", and it opens the dataset for coursework. Combines KTH Live-In Lab with TU Delft.
- **Lab instrument health and usage monitor (dir. 2/3):** a smart plug or current sensor on each instrument logs real usage hours, so the institute can find idle or over-used equipment and plan calibration and procurement. This extends the Cambridge sharing idea with real telemetry.
- A privacy-by-design story (on-device anonymisation, as TU Delft cameras convert video to dots) is a strong point to show the jury.

### Gaps
- No found evidence of electronics-specific remote labs at Imperial EEE, or of their status after 2021. ETH and EPFL energy grid or campus twins (for example the ETH Hönggerberg anergy grid or EPFL Smart Living Lab) were not researched.

## Q4. Which address administrative or collaboration pains in novel ways (equipment sharing, expertise finders, sustainability, accessibility, wellbeing, AI tutors)?

### Takeaway
Novel admin and collaboration patterns found: an institution-wide equipment and facility catalogue linked to a national portal and to per-department booking and charging (Cambridge); internal reuse of surplus assets (Cambridge WARPit); a knowledge graph that connects courses, people, research, startups and semester projects (EPFL GraphSearch); a structured student-representative feedback loop inside EduApp (ETH); crowdsourced sustainability reporting (Aalto); and student-run open-source development of official campus software (TUM-Dev, TU Delft EIP bug bounties).

### Cited Findings
- Cambridge Equipment Sharing Database (about 4,600 items, more than 120 facilities), feeding the National Equipment Portal; booking and charging through departmental PPMS. — [equipment-sharing.cam.ac.uk](https://www.equipment-sharing.cam.ac.uk); [Shared Research Capabilities](https://www.shared-research-capabilities.cam.ac.uk/)
- Cambridge WARPit internal reuse marketplace for furniture and equipment. — [Cambridge environment news](https://www.environment.admin.cam.ac.uk/node/13622)
- EPFL GraphSearch recommends semester projects and links people, research and startups, acting as an expertise and project finder. — [GraphSearch](https://graphsearch.epfl.ch/en/lecture/eb7793cd50db31bc)
- ETH EduApp lets semester spokespersons gather structured course feedback mid-semester so lecturers can adjust. — [ETH Semester feedback](https://ethz.ch/students/en/studies/academic-support/teaching-evaluation/semester-feedback.html)
- EPFL AI tutors can refuse administrative questions such as deadline extensions, and they give teachers anonymised logs of what students ask. — [EPFL AI tutors](https://www.epfl.ch/education/educational-initiatives/ai-tutors/)
- TU Delft EIP runs bug bounties so students contribute to university software. — [EIP website](https://eip.pages.ewi.tudelft.nl/eip-website/index.html)

### Inferences (ideas for ИРИП)
- **"Кто это умеет?" (who can do this?) expertise and project graph (dir. 4):** parse staff publications, course descriptions, thesis topics and lab equipment into a graph. Students find a supervisor, lab or teammate by competence, for example "who works with SDR / FPGA / antennas". Modelled on EPFL GraphSearch. Not a career centre or accelerator.
- **Reuse marketplace for components and equipment (dir. 2/4):** departments and student clubs post surplus components, boards, old instruments and dev kits; others claim them, with a CO2 and money saved counter. Modelled on Cambridge WARPit.
- **Starosta (class representative) feedback loop (dir. 3/4):** mid-semester structured feedback that class representatives collect, aggregated for lecturers, with "you said, we did" tracking. Modelled on ETH EduApp. Distinct from idea voting, since it is course-level and goes to teachers.
- **Teacher "question heatmap" (dir. 1):** anonymised analytics of what students ask a course AI, showing which topics confuse them. Modelled on EPFL tutor logs.

### Gaps
- No verified European university examples were found for accessibility tools (captioning or alt-text services), wellbeing apps, or formal research-expertise finders other than EPFL GraphSearch. These were not searched because of the tool budget.

## Q5. What 2024–2026 AI-era tools did these universities roll out internally?

### Takeaway
Two patterns appeared in 2024–2026. First, licensed general assistants for everyone: Oxford ChatGPT Edu for all staff and students (Sept 2025), KTH Copilot Chat for students (Jan 2026), and KU Leuven's in-house AI tool for 40,000 students. Second, in-house, course-grounded AI: ETH Ethel (1,500+ students, 2024), EPFL local open-weight RAG tutors (around 2025) with GraphSearch chatbot beta, and Imperial's maths AI TA on Lambda Feedback (2026). The second pattern is more distinctive and more relevant for a student prototype.

### Cited Findings
- Oxford: says it is the first UK university to give free ChatGPT Edu (GPT-5) to all staff and students, from 2025/26, after a year-long pilot with 750 staff coordinated by the AI Competency Centre. Gemini, NotebookLM and Copilot Chat are also available through SSO. — [Oxford news 2025-09-19](https://www.ox.ac.uk/news/2025-09-19-oxford-becomes-first-uk-university-offer-chatgpt-edu-all-staff-and-students); [Oxford AI Competency Centre](https://oerc.ox.ac.uk/ai-centre/ai-centre-news/all-staff-and-students-to-have-chatgpt-edu-access-from-this-academic-year); [Oxford GenAI](https://www.ox.ac.uk/about/digital/gen-ai)
- Oxford–OpenAI collaboration (March 2025), which first described a smaller pilot later superseded by the full rollout. — [Oxford news 2025-03-04](https://www.ox.ac.uk/news/2025-03-04-oxford-and-openai-launch-collaboration-advance-research-and-education)
- KTH: offers Microsoft Copilot Chat to students (news dated 12 Jan 2026). Earlier, an August 2025 FAQ said there was no centrally purchased GenAI tool. KTH also runs a staff course on GenAI for teaching and a 2024 project integrating AI into its programmes. — [KTH student news](https://www.kth.se/en/student/nyheter/copilot-chat-for-kth-studenter-ett-stod-i-studierna-1.1449050); [KTH GenAI in education](https://intra.kth.se/en/utbildning/systemstod/generativ-ai); [KTH AI integration project 2024](https://intra.kth.se/en/utbildning/framtidens-utbildning/projekt/2024/integrering-av-ai-i-kth-s-utbildningsutbud-1.1348498)
- KU Leuven: will offer its 40,000 students an internally developed AI tool "next academic year". The article date, tool name and vendor were not confirmed. — [Brussels Times](https://www.brusselstimes.com/belgium/1745065/ku-leuven-launches-chatgpt-for-students/)
- ETH Ethel: 1,500+ students in 6 courses (Spring 2024), about 75% of feedback rated helpful, about EUR 7.80 per student per course. — [arXiv 2407.19452](https://arxiv.org/pdf/2407.19452); [Kortemeyer slides](https://www.ihf.bayern.de/fileadmin/user_upload/IHF/Veranstaltungen/IHF_Talks/KortemeyerIHF_2024.pdf)
- EPFL: course RAG tutors on locally hosted open-weight LLMs, plus the GraphSearch LLM chatbot beta. — [EPFL AI tutors](https://www.epfl.ch/education/educational-initiatives/ai-tutors/); [Graph usability study](https://www.epfl.ch/education/educational-initiatives/cede/campusanalytics/graph-usability-study/)
- Imperial: AI teaching assistant for undergraduate maths integrated into Lambda Feedback (Jan 2026 paper); GenAI feedback pilot (BERA 2025). — [arXiv 2601.03458](https://arxiv.org/abs/2601.03458v1); [Imperial Lambda Feedback case study](https://www.imperial.ac.uk/about/education/resources/ai-education-hub/case-studies/lambda-feedback/)
- Comparison (not in the target list): King's College London partnered with Mistral AI (Sept 2025) so AI students can customise and deploy their own models. — [KCL news](https://www.kcl.ac.uk/news/kings-to-offer-advanced-ai-platform-to-students-studying-artificial-intelligence)

### Inferences
- Simply giving students "ChatGPT for everyone" is commodity and not a prototype idea. The distinctive 2024–2026 move is AI grounded in the university's own artefacts (course PDFs, lab rubrics, handwritten work, lecture video) and run locally for privacy, as EPFL does. A MIREA team could show a RAG tutor on a local open model (for example through Ollama) over one lab course's methodical guides, with Explique/Debate modes and teacher analytics. That stands apart from schedule chat bots.
- Ethel's cost figure (about EUR 7.80 per student per course) and EPFL's local-hosting choice give useful numbers for the "pilot readiness and cost" part of a pitch.

### Gaps
- Cambridge, TU Munich, TU Delft, Aalto and ETH-wide GenAI platform rollouts in 2024–2026 were not researched; only course-level tools were found. KU Leuven's tool name and launch date are unconfirmed.
