# 식단기록 앱

사진 찍으면 AI(Claude)가 칼로리·탄단지를 계산하고, 아침/점심/저녁 알림을 보내고, 감량 목표에 맞춘 하루 섭취량을 알려주는 앱.

```
app/     Expo (React Native) 모바일 앱
server/  사진 분석 API 서버 (Claude API 호출, API 키 보관)
```

## 기능
- **사진 → 칼로리**: 촬영/앨범 → 서버 `/analyze` → 음식별 kcal·분량·탄단지. 결과는 직접 수정 가능
- **목표 계산**: 성별·나이·키·체중·활동량 + "몇 kg / 몇 주" → 하루 권장 kcal, 끼니별 배분, 탄단지
  - Mifflin-St Jeor BMR × 활동계수, 지방 1kg = 7700kcal
  - 안전장치: 하루 적자 최대 1000kcal, 최소 섭취 남 1500 / 여 1200kcal
- **식사 알림**: 매일 아침/점심/저녁 로컬 알림 (시간 변경 가능)
- **오늘 화면**: 섭취/남은 kcal, 끼니별 기록, 길게 눌러 삭제
- 데이터는 기기에 저장 (AsyncStorage)

## 실행

### 1. 서버
```bash
cd server
npm install
ant auth login   # 또는 export ANTHROPIC_API_KEY=...
npm run dev      # :8787
```

### 2. 앱
```bash
cd app
npm install
npx expo start
```
서버 주소는 Expo를 띄운 PC의 IP로 자동 설정됨 (`--tunnel` 모드는 제외). 다른 주소를 쓰려면 `app/.env`에 `EXPO_PUBLIC_API_URL=http://...` 지정.
폰에서 **Expo Go**로 QR 스캔. 폰과 PC가 같은 Wi-Fi여야 함.

> Android의 Expo Go는 알림 기능이 제한될 수 있음 → 알림까지 테스트하려면 development build(`npx expo run:android` / `run:ios`) 사용.

## 다음 단계 아이디어
- 체중 기록 + 그래프
- 주간 리포트
- 서버 배포 (Railway/Fly.io 등) + 사용자 인증
