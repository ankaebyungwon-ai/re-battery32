# 참고문헌 검증 기록

- 실행일: 2026-11-30
- 기존 사이트 문헌: **105편** (해외 40 · 국내 25 · 재사용·재제조 25 · 이론적 대안 15)
- 새로 추가: **21편** → 전체 **126편** (해외 47 · 국내 29 · 재사용·재제조 32 · 이론적 대안·실현 가능성 18)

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
| 49 | 19 | 학술지 · 권 · 쪽 | Advanced Science e75879 | Advanced Science 13: e75879 |
| 52 | 22 | 제목 | Hydrometallurgical Recycling of Black Mass of Spent LIBs … | Hydrometallurgical Recycling of Black Mass of Spent Lithium-Ion Bat… |
| 52 | 22 | 학술지 · 권 · 쪽 | Journal of Sustainable Metallurgy | Journal of Sustainable Metallurgy 11: 1187–1201 |
| 53 | 21 | 제목 | Toward closed-loop hydrometallurgy: wastewater reuse stra… | Toward closed-loop hydrometallurgy: a critical review of wastewater… |
| 54 | 18 | 제목 | Unraveling Redox Mediator-Assisted Chemical Relithiation … | Unraveling Redox Mediator-Assisted Chemical Relithiation Mechanism … |
| 54 | 18 | 학술지 · 권 · 쪽 | Advanced Science | Advanced Science 12: 2417094 |
| 55 | 80 | KCI 추가 | — | ART003285211 |
| 61 | 60 | 학술지 · 권 · 쪽 | Advanced Materials | Advanced Materials 36: 2402024 |
| 71 | 45 | 학술지 · 권 · 쪽 | Journal of Materials Chemistry A 10(36): 18626 | Journal of Materials Chemistry A 10(36): 18626–18635 |
| 73 | 105 | 제목 | Current Trend of EV Waste Battery Diagnosis and Dismantli… | 전기차 폐배터리 진단/해체 기술 동향 및 향후 친환경적 개발 전략 |
| 77 | 24 | 학술지 · 권 · 쪽 | Waste Management | Waste Management 226: 115811 |
| 79 | 26 | 학술지 · 권 · 쪽 | Journal of Remanufacturing | Journal of Remanufacturing 15: 381–410 |
| 89 | 43 | 학술지 · 권 · 쪽 | Resources, Conservation and Recycling: 107061 | Resources, Conservation and Recycling 196: 107061 |
| 93 | 25 | 학술지 · 권 · 쪽 | iScience | iScience 26: 107195 |
| 102 | 53 | 제목 | "Knees" in lithium-ion battery aging trajectories | Review—“Knees” in Lithium-Ion Battery Aging Trajectories |
| 108 | 41 | 학술지 · 권 · 쪽 | Waste Management | Waste Management 102: 579–586 |
| 111 | 34 | 제목 | Redox-Ligand-Coupled Chemical Reprogramming of Battery Wa… | Redox-Ligand-Coupled Chemical Reprogramming of Battery Waste Into M… |
| 111 | 34 | 학술지 · 권 · 쪽 | Advanced Materials | Advanced Materials 38 |
| 112 | 35 | 제목 | The Lithium-Ion Battery Recycling Trilemma | The Lithium-Ion Battery Recycling Trilemma: Bridging the Gap Betwee… |
| 113 | 28 | 제목 | Mechanochemical Ball Milling Achieves Green and Ultrahigh… | Mechanochemical Ball Milling Achieves Green and Ultrahighly Efficie… |
| 114 | 33 | 제목 | Membranes Based on MOF Nanostructures for Recovering Ni, … | Membranes Based on Metal–Organic Framework Nanostructures for Recov… |
| 114 | 33 | 학술지 · 권 · 쪽 | ACS Applied Nano Materials | ACS Applied Nano Materials 9: 424–436 |
| 119 | 49 | 학술지 · 권 · 쪽 | Advanced Functional Materials | Advanced Functional Materials 34: 2401470 |
| 124 | 32 | 제목 | Toward Sustainable Li-Ion Battery Recycling: Green MOF as… | Toward Sustainable Li-Ion Battery Recycling: Green Metal–Organic Fr… |
| 125 | 29 | 학술지 · 권 · 쪽 | Waste Management | Waste Management 51: 245–251 |
| 125 | 29 | DOI 추가 | — | 10.1016/j.wasman.2016.03.009 |

## 새로 추가한 문헌

| 새 번호 | 분류 | 연도 | 제목 | 주제 | DOI |
| --- | --- | --- | --- | --- | --- |
| 2 | 해외 | 2026 | Battery recycling and critical material demand in electric vehicle scenarios to 2050 | 13 | [10.1016/j.jclepro.2026.147983](https://doi.org/10.1016/j.jclepro.2026.147983) |
| 6 | 해외 | 2026 | Recycled content and recycling of electric vehicle batteries in the context of EU battery regulation: Methodological deficits and strategic approaches for sustainable battery materials | 10 | [10.1016/j.resconrec.2026.108903](https://doi.org/10.1016/j.resconrec.2026.108903) |
| 12 | 해외 | 2025 | Global Supply of Secondary Lithium from Lithium-Ion Battery Recycling | 13 | [10.3390/recycling10040122](https://doi.org/10.3390/recycling10040122) |
| 17 | 해외 | 2025 | Resilience assessment of the electric vehicle lithium-ion battery supply chain under supply shortages of upstream mineral enterprises | 13 | [10.1016/j.resconrec.2025.108161](https://doi.org/10.1016/j.resconrec.2025.108161) |
| 18 | 해외 | 2025 | Sample preparation procedures for elemental analysis of critical raw materials in lithium-ion battery black mass: Challenges responding to the supplementary battery recycling regulation | 10, 08 | [10.1016/j.jenvman.2025.124973](https://doi.org/10.1016/j.jenvman.2025.124973) |
| 20 | 해외 | 2025 | The demand and recycling potential for lithium, cobalt, and nickel in the European electric-mobility transition | 13 | [10.1088/2515-7620/ade120](https://doi.org/10.1088/2515-7620/ade120) |
| 35 | 해외 | 2022 | Electric vehicle lithium-ion battery recycled content standards for the US – targets, costs, and environmental impacts | 10 | [10.1016/j.resconrec.2022.106488](https://doi.org/10.1016/j.resconrec.2022.106488) |
| 48 | 국내 | 2026 | A Study on the Relationship Between Lifetime and Degradation for Second-Life Utilization of Electric Vehicle Batteries | 02, 05 | [10.5855/energy.2026.35.1.122](https://doi.org/10.5855/energy.2026.35.1.122) |
| 66 | 국내 | 2023 | A Proposal for ensuring Safety and Vitalization in Used Li-Battery Industry | 06 | [10.5370/kieep.2023.72.4.231](https://doi.org/10.5370/kieep.2023.72.4.231) |
| 67 | 국내 | 2023 | Real-time OCV Curve and Capacity Estimation Algorithm for Reusable Battery in ESS Application | 05 | [10.6113/tkpe.2023.28.4.306](https://doi.org/10.6113/tkpe.2023.28.4.306) |
| 75 | 국내 | 2021 | Policy Suggestion for Fostering the Industry of Using End of Life EV Batteries | 02, 10 | [10.7316/khnes.2021.32.4.263](https://doi.org/10.7316/khnes.2021.32.4.263) |
| 78 | 재사용·재제조 | 2026 | Fast state of health estimation of unknown lithium-ion batteries for second-life and recycling assessment | 05 | [10.1016/j.jpowsour.2026.240164](https://doi.org/10.1016/j.jpowsour.2026.240164) |
| 82 | 재사용·재제조 | 2025 | Secondary Use of Retired Lithium-Ion Traction Batteries: A Review of Health Assessment, Interface Technology, and Supply Chain Management | 02, 05 | [10.3390/batteries12010001](https://doi.org/10.3390/batteries12010001) |
| 88 | 재사용·재제조 | 2024 | Technology, economic, and environmental analysis of second-life batteries as stationary energy storage: A review | 02, 12 | [10.1016/j.est.2024.114393](https://doi.org/10.1016/j.est.2024.114393) |
| 91 | 재사용·재제조 | 2023 | Automated Battery Disassembly—Examination of the Product- and Process-Related Challenges for Automotive Traction Batteries | 07, 14 | [10.3390/recycling8060089](https://doi.org/10.3390/recycling8060089) |
| 95 | 재사용·재제조 | 2023 | Fast screening of lithium-ion batteries for second use with pack-level testing and machine learning | 05 | [10.1016/j.etran.2023.100255](https://doi.org/10.1016/j.etran.2023.100255) |
| 96 | 재사용·재제조 | 2023 | Pack-level performance of electric vehicle batteries in second-life electricity grid energy services | 02 | [10.1016/j.est.2022.106265](https://doi.org/10.1016/j.est.2022.106265) |
| 100 | 재사용·재제조 | 2022 | Electric vehicle batteries for a circular economy: Second life batteries as residential stationary storage | 02 | [10.1016/j.jclepro.2022.134066](https://doi.org/10.1016/j.jclepro.2022.134066) |
| 120 | 이론적 대안·실현 가능성 | 2023 | A Universal Molten Salt Method for Direct Upcycling of Spent Ni-rich Cathode towards Single-crystalline Li-rich Cathode | 04 | [10.1002/anie.202218672](https://doi.org/10.1002/anie.202218672) |
| 121 | 이론적 대안·실현 가능성 | 2022 | Direct upcycling of mixed Ni-lean polycrystals to single-crystal Ni-rich cathode materials | 04 | [10.1016/j.chempr.2022.03.007](https://doi.org/10.1016/j.chempr.2022.03.007) |
| 122 | 이론적 대안·실현 가능성 | 2022 | Recycling of lithium, cobalt, nickel, and manganese from end-of-life lithium-ion battery of an electric vehicle using supercritical carbon dioxide | 03, 08 | [10.1016/j.resconrec.2022.106628](https://doi.org/10.1016/j.resconrec.2022.106628) |

## 번호 대응표 (기존 → 새)

기존 사이트 번호로 쓴 글을 옮길 때 씁니다.

1→41, 2→11, 3→19, 4→10, 5→42, 6→23, 7→27, 8→3, 9→5, 10→32, 11→25, 12→26, 13→7, 14→69, 15→62, 16→70, 17→57, 18→54, 19→49, 20→51, 21→53, 22→52, 23→81, 24→77, 25→93, 26→79, 27→109, 28→113, 29→125, 30→118, 31→110, 32→124, 33→114, 34→111, 35→112, 36→105, 37→80, 38→94, 39→106, 40→107, 41→108, 42→98, 43→89, 44→99, 45→71, 46→68, 47→116, 48→123, 49→119, 50→85, 51→84, 52→90, 53→102, 54→50, 55→46, 56→34, 57→39, 58→47, 59→31, 60→61, 61→22, 62→83, 63→103, 64→104, 65→86, 66→97, 67→87, 68→101, 69→126, 70→117, 71→115, 72→74, 73→33, 74→92, 75→21, 76→29, 77→13, 78→9, 79→59, 80→55, 81→24, 82→8, 83→4, 84→36, 85→56, 86→15, 87→44, 88→45, 89→14, 90→64, 91→58, 92→38, 93→1, 94→16, 95→76, 96→40, 97→37, 98→65, 99→72, 100→63, 101→43, 102→28, 103→30, 104→60, 105→73
