# 자스트기획 (JASTPLAN) — 광고실행사 사이트

`wolhyong/jastplan.github.io` 저장소의 Jekyll 사이트입니다. **https://jastplan.pages.dev**
(Cloudflare Pages)에서 서비스됩니다. 같은 사이트가 두 주소에 뜨지 않도록 GitHub Pages는
꺼 두었습니다(Settings > Pages > Source = None).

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

`main` 브랜치에 푸시하면 Cloudflare Pages가 `_config.yml` + `_config_cloudflare.yml`로
빌드해 자동 배포합니다(빌드 명령 `bundle exec jekyll build --config _config.yml,_config_cloudflare.yml`,
출력 `_site`). GitHub Pages는 꺼져 있으므로 `_config.yml`의 `baseurl`은 과거 경로를 위한 값으로만 남아 있습니다.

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
