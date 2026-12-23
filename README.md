# 태양의 답장 · Solar Signature

[오늘의 태양 운세 열기](https://coffee77iruk.github.io/solar-signature/)

생년월일을 입력하면 태어난 날과 오늘의 태양 활동을 비교합니다. 이름이나 별명, 출생 시각과 지역, 국적은 선택 사항입니다. 관측값을 바탕으로 정해진 규칙에 따라 운세를 해석합니다. 재미를 위한 콘텐츠이며 과학적 예측에 사용할 수 없습니다.

## 관측 자료 갱신

[Solar Signature](https://github.com/coffee77iruk/solar-signature/actions/workflows/solar.yml)는 매시 37분에 자료 수집과 배포를 예약합니다. GitHub Pages에서 [관측값](https://coffee77iruk.github.io/solar-signature/weather.json), [사건 목록](https://coffee77iruk.github.io/solar-signature/events.json), [연구용 전망](https://coffee77iruk.github.io/solar-signature/forecast.json)을 제공합니다. 새 자료를 받은 지 90분이 지나면 갱신 지연을 표시합니다. 오래된 값은 항목별 유효기간에 따라 제외합니다.

[Solar refresh check](https://github.com/coffee77iruk/solar-signature/actions/workflows/refresh-check.yml)는 기본 브랜치에서 수집 작업이 성공하거나 실패하면 GitHub 환경 `solar-refresh-delay`의 120분 타이머로 점검을 예약합니다. 점검 시 실행 중인 작업과 최근 90분 내에 시작한 작업이 모두 없으면 수집을 한 번 요청합니다. 이때 실행 기록에는 `workflow_dispatch`와 `github-actions[bot]`이 표시됩니다. 최근 세 번이 모두 실패하거나 취소된 경우에는 복구 요청을 멈춥니다. 별도의 서버나 사용자 액세스 토큰을 쓰지 않습니다.

GitHub 일정과 대기 타이머 모두 지연될 수 있습니다. 타이머가 대기 중이면 Actions에 Waiting으로 표시됩니다. 전체 자동 갱신을 중단하려면 두 워크플로를 모두 비활성화합니다. 다시 시작하려면 두 워크플로를 활성화한 뒤 Solar Signature를 한 번 실행합니다.

한국시간으로 하루 중 처음 성공한 배포에서 [관측 기록](observations/)을 한 번 저장합니다. 파일명은 저장일이며, 수집 시점의 최신 관측값과 전날 0시부터 24시까지의 Kp, GOES 플레어 최대 시각, DONKI CME 시작 시각별 기록을 구분합니다. 사건 시각은 UTC입니다. 모델 예측은 관측과 분리합니다. 당일 파일이 있으면 다시 쓰지 않습니다. 자료는 추후 보정되거나 뒤늦게 등록될 수 있습니다.

수동 갱신은 Actions의 Solar Signature 메뉴에서 Run workflow를 선택하세요. [GitHub 안내](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)에 따르면 공개 저장소에 60일 동안 활동이 없으면 예약 실행이 자동으로 중지됩니다. 이 경우 Enable workflow로 다시 켤 수 있습니다.

## 개인정보

운세 계산과 지명 검색은 브라우저에서 실행합니다. 모든 방문자가 GitHub Pages에서 같은 지명 목록과 관측 파일을 받습니다. GitHub Pages는 접속 IP 등 접속 정보를 처리할 수 있습니다. 사용자가 외부 사진 자료실을 열면 표시된 조회 날짜가 해당 기관에 전달됩니다.

## 자료 출처와 이용 조건

- 탄생일은 출생지 현지 날짜를 쓰며 출생지가 없으면 UTC를 적용합니다. 오늘은 기기 시간대를 씁니다. 지역과 날짜를 포함한 입력 정보는 외부 관측 자료 조회에 사용하지 않습니다.
- 플레어는 1975-11-05부터 [NOAA 과거 보고서](https://www.ngdc.noaa.gov/stp/space-weather/solar-data/solar-features/solar-flares/x-rays/goes/xrs/), 1995-01-03부터 [GOES XRS 과학 자료](https://data.ngdc.noaa.gov/platforms/solar-space-observing-satellites/goes/multi/l2/data/xrsf-l2-flrpt_science/csv/), [SWPC 사건 보고서](https://www.ngdc.noaa.gov/stp/space-weather/swpc-products/daily_reports/solar_event_reports/)와 최근 7일 자료를 사용합니다. 초기 기록 일부는 광학 관측의 최대 시각이며 재처리 등급은 실시간 발표와 다를 수 있습니다. 같은 시각과 등급의 중복 기록은 한 번만 셉니다.
- [SOHO/LASCO CME Catalog v2](https://cdaw.gsfc.nasa.gov/CME_list/)의 첫 등장 시각과 하늘면 선형 속도, [관측 공백](https://cdaw.gsfc.nasa.gov/CME_list/UNIVERSAL/downtime/)을 참고합니다. CDAW Data Center (NASA, The Catholic University of America, Naval Research Laboratory). SOHO is a joint ESA/NASA mission.
- 2026년 8월 말부터 [NASA DONKI](https://ccmc.gsfc.nasa.gov/DONKI/)의 CME와 WSA–ENLIL 지구 도달 예보를 사용합니다. 중복 날짜에는 한 종류의 목록만 씁니다. 두 목록의 선정 기준과 속도 산출 방법은 다릅니다. 등록 0건은 물리적 사건이 전혀 없었다는 뜻이 아닙니다.

- 일 흑점수와 가공 통계는 [WDC-SILSO, Royal Observatory of Belgium](https://doi.org/10.24414/qnza-ac80)의 자료를 사용합니다. [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)이 적용됩니다.
- 3시간 Kp 지수와 가공 통계는 [GFZ](https://doi.org/10.5880/Kp.0001)의 자료를 사용합니다. [Matzka et al. (2021)](https://doi.org/10.1029/2020SW002641)을 참고하세요.
- 태양풍, 행성간 자기장, GOES X선 자료는 [NOAA SWPC](https://services.swpc.noaa.gov/)에서 제공합니다.
- 지명, 한글 표기와 별칭, 좌표는 [GeoNames](https://download.geonames.org/export/dump/) 자료를 가공했습니다. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)이 적용됩니다.
- 첫 화면 사진은 [2024년 5월 11일 SDO/AIA 171 Å 영상](https://sdo.gsfc.nasa.gov/assets/img/browse/2024/05/11/20240511_120722_1024_0171.jpg)의 색감과 가장자리를 조정했습니다. Courtesy of NASA/SDO and the AIA, EVE, and HMI science teams.

관측 자료를 포함한 이 웹 앱은 비상업적 용도로만 이용해 주세요.

## 연구용 우주환경 전망

[경희대학교 우주환경연구실 SSWM](https://sswl.mgjeon.com/models)의 공개 예측을 GitHub Actions에서 수집합니다. 사용자의 입력은 수집 과정에 쓰이지 않습니다. [이용 안내](https://sswl.mgjeon.com/about)에 따라 연구용 예측은 안전이나 운영 판단에 쓸 수 없습니다. 운세 해석과 임계값은 이 앱에서 정한 재미용 규칙입니다.

| 모델 | 풀이에 쓰는 자료 | 연구 |
|---|---|---|
| [FLAME](https://sswl.mgjeon.com/models/flame) | 활동영역별 24시간 C·M등급 이상 확률. 플레어 발생 시 추정 상한은 관측값과 구분해 표시합니다. | [Lim et al. (2025)](https://doi.org/10.5303/JKAS.2025.58.2.197) |
| [FLATE](https://sswl.mgjeon.com/models/flate) | 활동 이력과 자기장 자료를 이용한 24시간 M등급 이상 확률 | [Lim et al. (2019)](https://doi.org/10.3847/1538-4357/ab45e7) |
| [IFF](https://sswl.mgjeon.com/models/iff) | 공개 화면에서 선택된 자기장 입력 방식과 활동영역별 24시간 M등급 이상 확률 | [Kim et al. (2026)](https://doi.org/10.3847/2041-8213/ae6cf8) |
| [FLIMB](https://sswl.mgjeon.com/models/flimb) | 양쪽 태양 가장자리의 24시간 M등급 이상 확률 | [Lee et al. (2024)](https://doi.org/10.3847/2041-8213/ad6b9b) |
| [AESPA](https://sswl.mgjeon.com/models/aespa) | 4일 전 193·211 Å 영상에 연결된 시간별 태양풍 속도 예측의 평균. 공개 그래프의 영상 기반 재현 자료를 사용합니다. | [Ahn et al. (2026)](https://doi.org/10.3847/1538-4365/ae985f) |
| [AIEFLUX](https://sswl.mgjeon.com/models/aieflux) | GOES 주 위성의 2 MeV 초과 전자 플럭스 시간별 예측 중 최댓값 | [Son et al. (2022)](https://doi.org/10.1029/2022SW003153) |

각 예측은 별도로 검증합니다. 수집 시각이나 최신 입력 기준 시각이 6시간 이상 지났거나 자료가 빠진 모델은 제외합니다. FLAME·FLATE·IFF는 같은 HMI 영상 시각과 같은 HARP에서 M등급 이상 확률이 10%를 넘거나 같은 모델이 두 개 이상인지 봅니다. 각 모델의 최댓값과 FLIMB 확률을 합산하지 않습니다.

태양풍과 전자 플럭스는 기기 시간대에서 오늘 자정까지 최대 6시간 이내에 끝나는 시간 구간을 씁니다. AESPA의 96시간은 원본 영상부터 대상 구간 시작까지의 간격입니다. AIEFLUX의 72시간은 모델 예측 기간입니다. 두 자료 모두 시각은 각 한 시간 구간의 끝을 나타냅니다.

원자료와 도구는 NASA SDO/AIA, HMI SHARP, Stanford JSOC, IAS/MEDOC, ROB/SIDC, LMSAL SolarSoft/HEK, aiapy, Predictive Science EZSEG, NASA ACE/SWEPAM·MAG, NOAA SWPC GOES/XRS·SEISS, GFZ Kp, [WDC Kyoto Dst](https://doi.org/10.17593/14515-74000)입니다.
