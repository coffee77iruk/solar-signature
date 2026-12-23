# 태양의 답장 · Solar Signature

[오늘의 태양 운세 열기](https://coffee77iruk.github.io/solar-signature/)

생년월일을 입력하면 태어난 날과 오늘의 태양 활동을 비교합니다. 이름이나 별명, 출생 시각과 지역, 국적은 선택 사항입니다. 관측값을 바탕으로 정해진 규칙에 따라 운세를 해석합니다. 재미를 위한 콘텐츠이며 과학적 예측에 사용할 수 없습니다.

## 관측 자료 갱신

[GitHub Actions](https://github.com/coffee77iruk/solar-signature/actions/workflows/solar.yml)가 매시 4분, 19분, 34분, 49분에 관측 자료를 가져오도록 예약했습니다. GitHub Pages에서 [관측값](https://coffee77iruk.github.io/solar-signature/weather.json), [사건 목록](https://coffee77iruk.github.io/solar-signature/events.json), [연구용 전망](https://coffee77iruk.github.io/solar-signature/forecast.json)을 제공합니다. 수집 또는 배포가 지연되면 오래된 값을 표시하거나 계산에서 제외합니다.

한국시간으로 하루 중 처음 성공한 배포에서 [관측 기록](observations/)을 한 번 저장합니다. 파일명은 저장일이며, 수집 시점의 최신 관측값과 전날 0시부터 24시까지의 Kp, GOES 플레어 최대 시각, DONKI CME 시작 시각별 기록을 구분합니다. 사건 시각은 UTC입니다. 모델 예측은 관측과 분리합니다. 당일 파일이 있으면 다시 쓰지 않습니다. 자료는 추후 보정되거나 뒤늦게 등록될 수 있습니다.

수동 갱신은 Actions의 Solar Signature 메뉴에서 Run workflow를 선택하세요. [GitHub 안내](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)에 따르면 공개 저장소에 60일 동안 활동이 없으면 예약 실행이 자동으로 중지됩니다. 이 경우 Enable workflow로 다시 켤 수 있습니다.

## 개인정보

운세 계산과 지명 검색은 브라우저에서 실행합니다. 모든 방문자가 GitHub Pages에서 같은 지명 목록과 관측 파일을 받습니다. GitHub Pages는 접속 IP 등 접속 정보를 처리할 수 있습니다. 사용자가 외부 사진 자료실을 열면 표시된 조회 날짜가 해당 기관에 전달됩니다.

## 자료 출처와 이용 조건

- 탄생일은 출생지 현지 날짜를 쓰며 출생지가 없으면 UTC를 적용합니다. 오늘은 기기 시간대를 씁니다. 지역과 날짜를 포함한 입력 정보는 외부 관측 자료 조회에 사용하지 않습니다.
- 플레어는 1975-11-05부터 [NOAA 과거 보고서](https://www.ngdc.noaa.gov/stp/space-weather/solar-data/solar-features/solar-flares/x-rays/goes/xrs/), 1995-01-03부터 [GOES XRS 과학 자료](https://data.ngdc.noaa.gov/platforms/solar-space-observing-satellites/goes/multi/l2/data/xrsf-l2-flrpt_science/csv/), [SWPC 사건 보고서](https://www.ngdc.noaa.gov/stp/space-weather/swpc-products/daily_reports/solar_event_reports/)와 최근 7일 자료를 사용합니다. 초기 기록 일부는 광학 관측의 최대 시각이며 재처리 등급은 실시간 발표와 다를 수 있습니다. 같은 시각과 등급의 중복 기록은 한 번만 셉니다.
- [SOHO/LASCO CME Catalog v2](https://cdaw.gsfc.nasa.gov/CME_list/)의 첫 등장 시각과 하늘면 선형 속도, [관측 공백](https://cdaw.gsfc.nasa.gov/CME_list/UNIVERSAL/downtime/)을 참고합니다. CDAW Data Center (NASA, The Catholic University of America, Naval Research Laboratory). SOHO is a joint ESA/NASA mission.
- 2026년 8월 말부터 [NASA DONKI](https://ccmc.gsfc.nasa.gov/DONKI/)의 CME와 WSA–ENLIL 지구 도달 예보를 사용합니다. 중복 날짜에는 한 종류의 목록만 씁니다. 두 목록의 선정 기준과 속도 산출 방법은 다릅니다. 등록 0건은 물리적 사건이 전혀 없었다는 뜻이 아닙니다.
- 24시간 전망은 [경희대학교 우주환경연구실 SSWM/FLAME](https://sswl.mgjeon.com/models/flame)과 [Lim et al. (2025), JKAS 58, 197–207](https://doi.org/10.5303/JKAS.2025.58.2.197)을 참고합니다. NASA SDO/HMI SHARP, Stanford JSOC, IAS/MEDOC, LMSAL SolarSoft/HEK, NOAA SWPC GOES/XRS. 활동영역별 확률 중 최댓값을 사용합니다. 플레어가 발생할 때의 조건부 추정 상한은 실제 관측 등급과 별도로 표시합니다. 이 연구용 전망은 안전이나 운영 판단에 사용할 수 없습니다.

- 일 흑점수와 가공 통계는 [WDC-SILSO, Royal Observatory of Belgium](https://doi.org/10.24414/qnza-ac80)의 자료를 사용합니다. [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)이 적용됩니다.
- 3시간 Kp 지수와 가공 통계는 [GFZ](https://doi.org/10.5880/Kp.0001)의 자료를 사용합니다. [Matzka et al. (2021)](https://doi.org/10.1029/2020SW002641)을 참고하세요.
- 태양풍, 행성간 자기장, GOES X선 자료는 [NOAA SWPC](https://services.swpc.noaa.gov/)에서 제공합니다.
- 지명, 한글 표기와 별칭, 좌표는 [GeoNames](https://download.geonames.org/export/dump/) 자료를 가공했습니다. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)이 적용됩니다.
- 첫 화면 사진은 [2024년 5월 11일 SDO/AIA 171 Å 영상](https://sdo.gsfc.nasa.gov/assets/img/browse/2024/05/11/20240511_120722_1024_0171.jpg)의 색감과 가장자리를 조정했습니다. Courtesy of NASA/SDO and the AIA, EVE, and HMI science teams.

관측 자료를 포함한 이 웹 앱은 비상업적 용도로만 이용해 주세요.
