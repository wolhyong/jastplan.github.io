# 자스트기획 (JASTPLAN) — 브랜드 블로그 디자인 에이전시 스킨

`wolhyong/jastplan.github.io` 저장소의 Jekyll 사이트입니다. GitHub Pages에서
`https://wolhyong.github.io/jastplan.github.io/` 로 서비스됩니다.

## 구조

```
_config.yml          사이트 설정 (url / baseurl, 플러그인, 기본 레이아웃)
_layouts/            default · home · page · post
_includes/           head · header · footer · post-card
_data/               services.yml, categories.yml
_posts/              인사이트 글 (마크다운)
insights/ categories/ services/ about/   페이지
assets/css/main.css  디자인 시스템과 전체 스타일
assets/js/main.js    메뉴, 목차, 필터, 읽기 진행 바
assets/images/       logo.svg · logo-inverse.svg · 파비콘 · og-image
```

## 배포

`main` 브랜치에 푸시하면 GitHub Pages(legacy 빌드)가 자동으로 Jekyll을 실행합니다.
Cloudflare Pages 등 루트 경로로 옮길 때는 `_config.yml`의 `baseurl`만 `""`로 바꾸면 됩니다.

## 글 추가

`_posts/YYYY-MM-DD-slug.md` 파일을 만들고 front matter를 채웁니다.

```yaml
---
layout: post
title: "글 제목"
description: "검색 결과와 카드에 나갈 한두 문장"
date: 2026-11-29 10:00:00 +0900
category: "블로그 디자인"      # _data/categories.yml 의 name 과 같아야 합니다
category_slug: "blog-design"  # 같은 파일의 slug
tags: ["블로그 디자인"]
---
```

주소는 `/insights/<파일명 slug>/` 로 만들어집니다.
