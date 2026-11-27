# 프로젝트 인수인계

## 기본 정보

- 프로젝트명: 짓다
- 로컬 경로: `C:\Users\YUHAN\Downloads\git\jitda-project`
- 운영 URL: https://jitda-project.vercel.app
- 저장소: https://github.com/da02e5/jitda-project
- 기술 스택: React, TypeScript, Vite, Supabase, Vercel
- 마지막 업데이트: 2026-11-27
- 현재 상태: 운영 중

## 프로젝트 목적

사용자 옷장과 오늘 날씨를 바탕으로 코디를 추천하고, 참고 코디를 저장하는 앱.

## 현재 구현된 기능

- 옷장 이미지 카탈로그와 추가 의류 이미지
- Ctrl+V 이미지 붙여넣기를 통한 참고 코디 추가
- 출근룩·데이트룩·어른여자룩 등 사용자 카테고리 저장
- Google 계정 기반 Supabase 로그인과 기기 간 동기화
- 오늘 비·눈 예보, 어제 대비 기온 변화, 최대 풍속 표시
- 오늘 하루 기준 코디 추천

## 최근 변경 사항

- Google 전용 로그인 UI로 변경
- 이메일·비밀번호 로그인 UI 제거
- 날씨 카드에 어제 대비 기온과 바람 상태 추가
- 테스트 60개 통과 후 Vercel 운영 배포 완료

## 현재 작업 중인 요청

- 사용자 요청 대기

## 다음에 할 일

1. Google 로그인 실제 사용자 흐름 확인
2. Supabase Provider 설정 변경 시 운영 로그인 재확인

## 알려진 문제

- Google OAuth Client Secret은 Supabase에만 저장하며 이 문서에는 저장하지 않습니다.
- 브라우저 QA는 자동화 환경 제한으로 직접 확인하지 않았습니다.

## 실행 방법

```powershell
cd "C:\Users\YUHAN\Downloads\git\jitda-project"
npm.cmd install
npm.cmd run dev
```

## 테스트와 배포

- 테스트: `npm.cmd test`
- 빌드: `npm.cmd run build`
- 배포: `npx.cmd --yes vercel deploy --prod --yes --scope nyammy`
- 최근 배포: Ready, https://jitda-project.vercel.app

## 환경 변수

실제 값은 저장하지 않습니다.

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

실제 값은 `.env.local`과 Vercel 환경 변수에서 관리합니다.

## 사용자 결정 사항

- 로그인은 Google만 사용
- 출발·귀가 일정 입력은 사용하지 않음
- 당일 비·눈, 어제 대비 기온, 바람 정보를 보여줌
- 참고 코디는 코디 이름보다 사용자 카테고리로 관리

## 주의사항

- 비밀번호, API 키, Client Secret은 이 파일과 Git에 저장하지 않습니다.
- `.env*` 파일은 커밋하지 않습니다.
