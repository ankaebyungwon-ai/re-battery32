# 참고문헌 검증 기록

- 실행일: 2026-11-30
- 기존 사이트 문헌: **105편** (해외 40 · 국내 25 · 재사용·재제조 25 · 이론적 대안 15)
- 새로 추가: **21편**, 링크가 열리지 않아 따로 뺀 문헌: **2편** → 본 목록 **136편** (해외 56 · 국내 30 · 재사용·재제조 32 · 이론적 대안·실현 가능성 18)

## 확인 방법과 결과

| 식별자 | 개수 | 확인 방법 | 결과 |
| --- | --- | --- | --- |
| DOI | 102 | Crossref works API 일괄 조회 (제목 · 학술지 · 권 · 쪽 대조) | 100개 등록 확인 |
| DOI (Crossref 밖) | 2 | doi.org 핸들 API (`responseCode: 1` = 해석됨) | 2개 모두 해석됨 (KoreaScience로 연결) |
| PMID | 34 | PubMed esearch: `PMID[uid] AND "DOI"[aid]` 34쌍을 한 번에 조회 | 34/34 일치 |
| PMID만 있음 | 1 | 논문 색인에서 DOI를 찾아 Crossref 재확인 | DOI 10.1016/j.wasman.2016.03.009 추가 |
| KCI 등재번호 | 12 | KCI 논문 페이지의 서지 메타데이터 | 12/12 일치 |
| arXiv | 1 | arXiv 색인 | 존재 · 저자 5명 확인, 동료심사 전 프리프린트 |
| 새로 추가한 문헌 | 21 | Crossref works API (저자 · 제목 · 학술지 · 권 · 쪽) | 21/21 등록 확인 |

**결론: 기존 105편 모두 실재. 식별자가 다른 논문을 가리키는 오류는 0건.** 다만 서지 표기에서 아래를 고쳤습니다.

## 고친 곳

| 새 번호 | 기존 번호 | 항목 | 기존 | 수정 |
| --- | --- | --- | --- | --- |
| 3 | 8 | 제목 | Direct recycling of end-of-life LIB cathode active materi… | Direct recycling of end-of-life lithium-ion batteries cathode activ… |
| 3 | 8 | 학술지 · 권 · 쪽 | Scientific Reports 16(1) | Scientific Reports 16: 11594 |
| 5 | 9 | 제목 | Maximizing Lithium Recovery in Direct Recycling: Relithia… | Maximizing Lithium Recovery in Direct Recycling: Relithiation of La… |
| 7 | 13 | 제목 | Recycling of spent LFP batteries: processes, economics, a… | Recycling of spent lithium iron phosphate batteries–a review of pro… |
| 10 | 4 | 제목 | Critical Pathways for Transforming the Energy Future | Critical Pathways for Transforming the Energy Future: A Review of I… |
| 19 | 3 | 제목 | Sustainable Recycling of Lithium-Ion Battery Cathodes: LC… | Sustainable Recycling of Lithium-Ion Battery Cathodes: Life Cycle A… |
| 22 | 61 | 학술지 · 권 · 쪽 | Journal of Hazardous Materials | Journal of Hazardous Materials 496: 139545 |
| 23 | 6 | 학술지 · 권 · 쪽 | Small 20: 2400557 | Small 21: 2400557 |
| 25 | 11 | 제목 | Improvement of Li and Mn bioleaching using biogenic sulfu… | Improvement of Li and Mn bioleaching from spent lithium-ion batteri… |
| 26 | 12 | 제목 | Metal recovery from spent LIBs via two-step bioleaching u… | Metal recovery from spent lithium-ion batteries via two-step biolea… |
| 27 | 7 | 제목 | Recycling of spent LIBs for a sustainable future: recent … | Recycling of spent lithium-ion batteries for a sustainable future: … |
| 31 | 59 | 학술지 · 권 · 쪽 | RSC Advances 13(30): 20761 | RSC Advances 13(30): 20761–20779 |
| 32 | 10 | 제목 | Recovery of valuable metals from spent LIBs using microbi… | Recovery of valuable metals from spent lithium-ion batteries using … |
| 42 | 5 | 제목 | Stepwise recycling of valuable metals from Ni-rich cathod… | Stepwise recycling of valuable metals from Ni-rich cathode material… |
| 46 | 55 | 학술지 · 권 · 쪽 | Waste Management 76: 242 | Waste Management 76: 242–249 |
| 48 | 19 | 학술지 · 권 · 쪽 | Advanced Science e75879 | Advanced Science 13(52): e75879 |
| 52 | 22 | 제목 | Hydrometallurgical Recycling of Black Mass of Spent LIBs … | Hydrometallurgical Recycling of Black Mass of Spent Lithium-Ion Bat… |
| 52 | 22 | 학술지 · 권 · 쪽 | Journal of Sustainable Metallurgy | Journal of Sustainable Metallurgy 11: 1187–1201 |
| 53 | 21 | 제목 | Toward closed-loop hydrometallurgy: wastewater reuse stra… | Toward closed-loop hydrometallurgy: a critical review of wastewater… |
| 54 | 18 | 제목 | Unraveling Redox Mediator-Assisted Chemical Relithiation … | Unraveling Redox Mediator-Assisted Chemical Relithiation Mechanism … |
| 54 | 18 | 학술지 · 권 · 쪽 | Advanced Science | Advanced Science 12: 2417094 |
| 60 | 60 | 학술지 · 권 · 쪽 | Advanced Materials | Advanced Materials 36: 2402024 |
| 70 | 45 | 학술지 · 권 · 쪽 | Journal of Materials Chemistry A 10(36): 18626 | Journal of Materials Chemistry A 10(36): 18626–18635 |
| 72 | 105 | 제목 | Current Trend of EV Waste Battery Diagnosis and Dismantli… | 전기차 폐배터리 진단/해체 기술 동향 및 향후 친환경적 개발 전략 |
| 75 | 24 | 학술지 · 권 · 쪽 | Waste Management | Waste Management 226: 115811 |
| 77 | 26 | 학술지 · 권 · 쪽 | Journal of Remanufacturing | Journal of Remanufacturing 15: 381–410 |
| 87 | 43 | 학술지 · 권 · 쪽 | Resources, Conservation and Recycling: 107061 | Resources, Conservation and Recycling 196: 107061 |
| 91 | 25 | 학술지 · 권 · 쪽 | iScience | iScience 26: 107195 |
| 100 | 53 | 제목 | "Knees" in lithium-ion battery aging trajectories | Review—“Knees” in Lithium-Ion Battery Aging Trajectories |
| 106 | 41 | 학술지 · 권 · 쪽 | Waste Management | Waste Management 102: 579–586 |
| 109 | 34 | 제목 | Redox-Ligand-Coupled Chemical Reprogramming of Battery Wa… | Redox-Ligand-Coupled Chemical Reprogramming of Battery Waste Into M… |
| 109 | 34 | 학술지 · 권 · 쪽 | Advanced Materials | Advanced Materials 38(57): e74588 |
| 110 | 35 | 제목 | The Lithium-Ion Battery Recycling Trilemma | The Lithium-Ion Battery Recycling Trilemma: Bridging the Gap Betwee… |
| 111 | 28 | 제목 | Mechanochemical Ball Milling Achieves Green and Ultrahigh… | Mechanochemical Ball Milling Achieves Green and Ultrahighly Efficie… |
| 112 | 33 | 제목 | Membranes Based on MOF Nanostructures for Recovering Ni, … | Membranes Based on Metal–Organic Framework Nanostructures for Recov… |
| 112 | 33 | 학술지 · 권 · 쪽 | ACS Applied Nano Materials | ACS Applied Nano Materials 9: 424–436 |
| 117 | 49 | 학술지 · 권 · 쪽 | Advanced Functional Materials | Advanced Functional Materials 34: 2401470 |
| 122 | 32 | 제목 | Toward Sustainable Li-Ion Battery Recycling: Green MOF as… | Toward Sustainable Li-Ion Battery Recycling: Green Metal–Organic Fr… |
| 123 | 29 | 학술지 · 권 · 쪽 | Waste Management | Waste Management 51: 245–251 |
| 123 | 29 | DOI 추가 | — | 10.1016/j.wasman.2016.03.009 |

## 링크 확인 (2026-11-30)

독자가 누르는 주소가 실제로 열리는지 브라우저 엔진으로 확인했습니다.

| 대상 | 개수 | 결과 |
| --- | --- | --- |
| 국내 학술지 DOI (j-kirr · kseeg · jksmer · earticle · kswm · e-lca · DBpia · 수소학회) | 18 | 16개 열림, **2개 안 열림** (옛 KoreaScience 주소, 502) |
| 형식이 특이한 2026년 DOI (Wiley 신형 번호 2, Nature 2026, Cell 계열 1) | 4 | 4개 모두 열림 |
| 대형 출판사 표본 (MDPI) | 1 | 열림 |
| arXiv · KCI 페이지 | 2 | 모두 열림 |
| 정책 자료 (BKL · 산업통상부 · EUR-Lex) | 3 | 2개 열림, **산업통상부 보도자료 안 열림** |

대형 출판사(Elsevier · RSC · Springer · ACS · Frontiers · PNAS · IOP · SAGE · IEEE · ECS)는 DOI 등록(Crossref)까지 확인했고, 착지 페이지는 표본만 열어 봤습니다.

### 따로 뺀 문헌

| 기존 번호 | 제목 | 이유 | 대신 열리는 곳 |
| --- | --- | --- | --- |
| 80 | 자동차검사 데이터를 활용한 전기자동차 배터리 상태지수 예측 모델 개발 | DOI가 옛 KoreaScience 주소(koreascience.or.kr)로 연결되는데 502 오류로 열리지 않음 | [KCI 논문 페이지 (열림)](https://www.kci.go.kr/kciportal/ci/sereArticleSearch/ciSereArtiView.kci?sereArticleSearchBean.artiId=ART003285211) |
| 95 | 국내 중대형 이차전지 재활용 사업의 경제성 분석 및 발전방안 연구 | DOI가 옛 KoreaScience 주소(koreascience.or.kr)로 연결되는데 502 오류로 열리지 않음 | [KCI 논문 페이지 (열림)](https://www.kci.go.kr/kciportal/ci/sereArticleSearch/ciSereArtiView.kci?sereArticleSearchBean.artiId=ART002385746) |

## 새로 추가한 문헌

| 새 번호 | 분류 | 연도 | 제목 | 주제 | DOI |
| --- | --- | --- | --- | --- | --- |
| 2 | 해외 | 2026 | Battery recycling and critical material demand in electric vehicle scenarios to 2050 | 14 | [10.1016/j.jclepro.2026.147983](https://doi.org/10.1016/j.jclepro.2026.147983) |
| 6 | 해외 | 2026 | Recycled content and recycling of electric vehicle batteries in the context of EU battery regulation: Methodological deficits and strategic approaches for sustainable battery materials | 10 | [10.1016/j.resconrec.2026.108903](https://doi.org/10.1016/j.resconrec.2026.108903) |
| 12 | 해외 | 2025 | Global Supply of Secondary Lithium from Lithium-Ion Battery Recycling | 14 | [10.3390/recycling10040122](https://doi.org/10.3390/recycling10040122) |
| 17 | 해외 | 2025 | Resilience assessment of the electric vehicle lithium-ion battery supply chain under supply shortages of upstream mineral enterprises | 14 | [10.1016/j.resconrec.2025.108161](https://doi.org/10.1016/j.resconrec.2025.108161) |
| 18 | 해외 | 2025 | Sample preparation procedures for elemental analysis of critical raw materials in lithium-ion battery black mass: Challenges responding to the supplementary battery recycling regulation | 08, 10 | [10.1016/j.jenvman.2025.124973](https://doi.org/10.1016/j.jenvman.2025.124973) |
| 20 | 해외 | 2025 | The demand and recycling potential for lithium, cobalt, and nickel in the European electric-mobility transition | 14 | [10.1088/2515-7620/ade120](https://doi.org/10.1088/2515-7620/ade120) |
| 35 | 해외 | 2022 | Electric vehicle lithium-ion battery recycled content standards for the US – targets, costs, and environmental impacts | 10 | [10.1016/j.resconrec.2022.106488](https://doi.org/10.1016/j.resconrec.2022.106488) |
| 49 | 국내 | 2026 | 전기차 사용후 배터리 활용을 위한 수명과 열화현상의 연관성 연구 | 02, 05 | [10.5855/energy.2026.35.1.122](https://doi.org/10.5855/energy.2026.35.1.122) |
| 65 | 국내 | 2023 | ESS 적용을 위한 재사용 배터리의 실시간 용량 및 OCV 곡선 추정 알고리즘 | 05 | [10.6113/tkpe.2023.28.4.306](https://doi.org/10.6113/tkpe.2023.28.4.306) |
| 68 | 국내 | 2023 | 사용후 배터리 산업 활성화와 안전 확보를 위한 제언 | 06 | [10.5370/kieep.2023.72.4.231](https://doi.org/10.5370/kieep.2023.72.4.231) |
| 74 | 국내 | 2021 | Policy Suggestion for Fostering the Industry of Using End of Life EV Batteries | 02, 10, 15 | [10.7316/khnes.2021.32.4.263](https://doi.org/10.7316/khnes.2021.32.4.263) |
| 76 | 재사용·재제조 | 2026 | Fast state of health estimation of unknown lithium-ion batteries for second-life and recycling assessment | 05 | [10.1016/j.jpowsour.2026.240164](https://doi.org/10.1016/j.jpowsour.2026.240164) |
| 80 | 재사용·재제조 | 2025 | Secondary Use of Retired Lithium-Ion Traction Batteries: A Review of Health Assessment, Interface Technology, and Supply Chain Management | 02, 05 | [10.3390/batteries12010001](https://doi.org/10.3390/batteries12010001) |
| 86 | 재사용·재제조 | 2024 | Technology, economic, and environmental analysis of second-life batteries as stationary energy storage: A review | 02, 13 | [10.1016/j.est.2024.114393](https://doi.org/10.1016/j.est.2024.114393) |
| 89 | 재사용·재제조 | 2023 | Automated Battery Disassembly—Examination of the Product- and Process-Related Challenges for Automotive Traction Batteries | 07, 16 | [10.3390/recycling8060089](https://doi.org/10.3390/recycling8060089) |
| 93 | 재사용·재제조 | 2023 | Fast screening of lithium-ion batteries for second use with pack-level testing and machine learning | 05 | [10.1016/j.etran.2023.100255](https://doi.org/10.1016/j.etran.2023.100255) |
| 94 | 재사용·재제조 | 2023 | Pack-level performance of electric vehicle batteries in second-life electricity grid energy services | 02 | [10.1016/j.est.2022.106265](https://doi.org/10.1016/j.est.2022.106265) |
| 98 | 재사용·재제조 | 2022 | Electric vehicle batteries for a circular economy: Second life batteries as residential stationary storage | 02 | [10.1016/j.jclepro.2022.134066](https://doi.org/10.1016/j.jclepro.2022.134066) |
| 118 | 이론적 대안·실현 가능성 | 2023 | A Universal Molten Salt Method for Direct Upcycling of Spent Ni-rich Cathode towards Single-crystalline Li-rich Cathode | 04 | [10.1002/anie.202218672](https://doi.org/10.1002/anie.202218672) |
| 119 | 이론적 대안·실현 가능성 | 2022 | Direct upcycling of mixed Ni-lean polycrystals to single-crystal Ni-rich cathode materials | 04 | [10.1016/j.chempr.2022.03.007](https://doi.org/10.1016/j.chempr.2022.03.007) |
| 120 | 이론적 대안·실현 가능성 | 2022 | Recycling of lithium, cobalt, nickel, and manganese from end-of-life lithium-ion battery of an electric vehicle using supercritical carbon dioxide | 03, 08 | [10.1016/j.resconrec.2022.106628](https://doi.org/10.1016/j.resconrec.2022.106628) |

## 2026-12 추가 (11 수거 · 운송 · 보관 · 15 사용후 배터리 제도)

- 실행일: 2026-12-07
- 새 문헌 **12편** — 기존 번호를 바꾸지 않으려고 125번부터 맨 끝에 이어 붙임
- 확인: 해외 9편은 Crossref works API로 제목 · 학술지 · 권 · 쪽 · 저자 대조, PMID 3개는 PubMed 초록 페이지에서 DOI 짝 확인
- 국내 3편은 KCI 논문 페이지의 서지(저자 · 학술지 · 권호 · 쪽 · DOI)와 대조하고, DOI는 doi.org 핸들 API로 해석 확인(`responseCode: 1`)
- 기존 문헌 7편은 새 주제에서도 인용해 '인용한 주제'에 새 주제 번호를 더함 (DOI 기준, 스크립트의 TOPIC_ADD)
- 주제 번호를 묶음 순서대로 다시 매김: 11 전과정평가 → 12, 12 기술경제성 → 13, 13 공급망 → 14, 14 설계 → 16, 새 주제는 11 · 15 (입력 JSON 은 옛 번호, 스크립트의 RENUMBER 가 바꿈)

| 새 번호 | 분류 | 연도 | 제목 | 주제 | 식별자 |
| --- | --- | --- | --- | --- | --- |
| 125 | 해외 | 2025 | Comparisons of government policies for electric automobile battery recycling using system dynamics | 15 | [10.1016/j.wasman.2025.114892](https://doi.org/10.1016/j.wasman.2025.114892) · PMID 40393275 |
| 126 | 해외 | 2025 | Optimizing Reverse Logistics Network for Waste Electric Vehicle Batteries: The Impact Analysis of Chinese Government Subsidies and Penalties | 15 | [10.3390/su17093885](https://doi.org/10.3390/su17093885) |
| 127 | 해외 | 2023 | A digital solution framework for enabling electric vehicle battery circularity based on an ecosystem value optimization approach | 11 | [10.1038/s44296-023-00001-9](https://doi.org/10.1038/s44296-023-00001-9) |
| 128 | 해외 | 2023 | Material flow analysis on the critical resources from spent power lithium-ion batteries under the framework of China's recycling policies | 15 | [10.1016/j.wasman.2023.09.039](https://doi.org/10.1016/j.wasman.2023.09.039) · PMID 37801873 |
| 129 | 해외 | 2022 | Development of a Reverse Logistics Modeling for End-of-Life Lithium-Ion Batteries and Its Impact on Recycling Viability—A Case Study to Support End-of-Life Electric Vehicle Battery Strategy in Canada | 11 | [10.3390/su142215321](https://doi.org/10.3390/su142215321) |
| 130 | 해외 | 2022 | LRP-Based Design of Sustainable Recycling Network for Electric Vehicle Batteries | 11 | [10.3390/pr10020273](https://doi.org/10.3390/pr10020273) |
| 131 | 해외 | 2021 | Global implications of the EU battery regulation | 15 | [10.1126/science.abh1416](https://doi.org/10.1126/science.abh1416) · PMID 34437102 |
| 132 | 해외 | 2021 | Lithium-Ion Batteries as Ignition Sources in Waste Treatment Processes—A Semi-Quantitate Risk Analysis and Assessment of Battery-Caused Waste Fires | 11 | [10.3390/pr9010049](https://doi.org/10.3390/pr9010049) |
| 133 | 해외 | 2021 | Transportation of electric vehicle lithium-ion batteries at end-of-life: A literature review | 11 | [10.1016/j.resconrec.2021.105755](https://doi.org/10.1016/j.resconrec.2021.105755) |
| 134 | 국내 | 2025 | 전기차 사용후 배터리의 준위험물 분류체계 도입 및 육상 운송 안전기준 방향에 관한 연구 | 11 | [10.34139/JSCS.2025.15.4.150](https://doi.org/10.34139/JSCS.2025.15.4.150) · KCI ART003278932 |
| 135 | 국내 | 2025 | 전기차 폐배터리 회수를 위한 네트워크 설계 및 운영 최적화 | 11 | [10.7838/jsebs.2025.30.3.095](https://doi.org/10.7838/jsebs.2025.30.3.095) · KCI ART003237994 |
| 136 | 국내 | 2024 | 중국 전기차 사용후 배터리의 단계별 법제도 특징분석 | 15 | [10.33575/KCRR.2024.10.1.171](https://doi.org/10.33575/KCRR.2024.10.1.171) · KCI ART003053761 |

## 번호 대응표 (기존 → 새)

기존 사이트 번호로 쓴 글을 옮길 때 씁니다.

1→41, 2→11, 3→19, 4→10, 5→42, 6→23, 7→27, 8→3, 9→5, 10→32, 11→25, 12→26, 13→7, 14→67, 15→61, 16→69, 17→56, 18→54, 19→48, 20→51, 21→53, 22→52, 23→79, 24→75, 25→91, 26→77, 27→107, 28→111, 29→123, 30→116, 31→108, 32→122, 33→112, 34→109, 35→110, 36→103, 37→78, 38→92, 39→104, 40→105, 41→106, 42→96, 43→87, 44→97, 45→70, 46→66, 47→114, 48→121, 49→117, 50→83, 51→82, 52→88, 53→100, 54→50, 55→46, 56→34, 57→39, 58→47, 59→31, 60→60, 61→22, 62→81, 63→101, 64→102, 65→84, 66→95, 67→85, 68→99, 69→124, 70→115, 71→113, 72→73, 73→33, 74→90, 75→21, 76→29, 77→13, 78→9, 79→58, 81→24, 82→8, 83→4, 84→36, 85→55, 86→15, 87→44, 88→45, 89→14, 90→63, 91→57, 92→38, 93→1, 94→16, 96→40, 97→37, 98→64, 99→71, 100→62, 101→43, 102→28, 103→30, 104→59, 105→72
