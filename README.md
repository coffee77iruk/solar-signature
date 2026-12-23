# 태양의 답장 · Solar Signature

[오늘의 태양 운세 열기](https://coffee77iruk.github.io/solar-signature/)

생년월일을 입력하면 태어난 날과 오늘의 태양 활동을 비교합니다. 이름이나 별명, 출생 시각과 지역, 국적은 선택 사항입니다. 관측값을 바탕으로 정해진 규칙에 따라 운세를 해석합니다. 재미를 위한 콘텐츠이며 과학적 예측에 사용할 수 없습니다.

## 관측 자료 갱신

[GitHub Actions](https://github.com/coffee77iruk/solar-signature/actions/workflows/solar.yml)가 매시 7분, 22분, 37분, 52분에 관측 자료를 가져오도록 예약했습니다. 수집한 [관측값](https://coffee77iruk.github.io/solar-signature/weather.json)과 웹 파일만 GitHub Pages에 게시합니다. 관측 시각은 UTC로 표시합니다. 일정이 지연될 수 있어 각 관측값의 시각을 기준으로 오래된 자료를 표시하거나 계산에서 제외합니다. 모든 소스에 연결하지 못하면 이전 배포를 유지합니다.

수동 갱신은 Actions의 Solar Signature 메뉴에서 Run workflow를 선택하세요. [GitHub 안내](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)에 따르면 공개 저장소에 60일 동안 활동이 없으면 예약 실행이 자동으로 중지됩니다. 이 경우 Enable workflow로 다시 켤 수 있습니다.

## 개인정보

운세 계산과 지명 검색은 브라우저에서 실행합니다. 모든 방문자가 GitHub Pages에서 같은 지명 목록과 관측 파일을 받습니다. GitHub Pages는 접속 IP 등 접속 정보를 처리할 수 있습니다. 사용자가 외부 사진 자료실을 열면 표시된 조회 날짜가 해당 기관에 전달됩니다.

## 자료 출처와 이용 조건

- 일 흑점수와 가공 통계는 [WDC-SILSO, Royal Observatory of Belgium](https://doi.org/10.24414/qnza-ac80)의 자료를 사용합니다. [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)이 적용됩니다.
- 3시간 Kp 지수와 가공 통계는 [GFZ](https://doi.org/10.5880/Kp.0001)의 자료를 사용합니다. [Matzka et al. (2021)](https://doi.org/10.1029/2020SW002641)을 참고하세요.
- 태양풍, 행성간 자기장, GOES X선 자료는 [NOAA SWPC](https://services.swpc.noaa.gov/)에서 제공합니다.
- 지명, 한글 표기와 별칭, 좌표는 [GeoNames](https://download.geonames.org/export/dump/) 자료를 가공했습니다. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)이 적용됩니다.
- 첫 화면 사진은 [2024년 5월 11일 SDO/AIA 171 Å 영상](https://sdo.gsfc.nasa.gov/assets/img/browse/2024/05/11/20240511_120722_1024_0171.jpg)의 색감과 가장자리를 조정했습니다. Courtesy of NASA/SDO and the AIA, EVE, and HMI science teams.

관측 자료를 포함한 이 웹 앱은 비상업적 용도로만 이용해 주세요.
