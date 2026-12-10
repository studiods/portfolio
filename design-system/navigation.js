/*
  Portfolio global navigation + global right-side chapter navigator.
  Also owns the migration/runtime layer for the canonical quantitative SOURCE note.
  HOME / ABOUT / CONTACT never receive the right-side navigator.
*/

/* Global Design System motion bootstrap.
   Global inertial scrolling is a canonical motion-system behavior.
   navigation.js is loaded by every production page and owns the single bootstrap. */
(() => {
  'use strict';
  if (window.__portfolioInertiaLoaderMounted) return;
  window.__portfolioInertiaLoaderMounted = true;

  const owner = document.currentScript;
  const base = owner?.src
    ? new URL('.', owner.src)
    : new URL('./design-system/', document.baseURI);
  const inertiaUrl = new URL('inertia-scroll.js?v=20260928-1', base).href;

  const existing = [...document.scripts].find(node =>
    node.dataset.portfolioInertia === 'true' ||
    /\/design-system\/inertia-scroll\.js(?:\?|$)/.test(node.src || '')
  );
  if (existing) return;

  const script = document.createElement('script');
  script.src = inertiaUrl;
  script.async = false;
  script.dataset.portfolioInertia = 'true';
  script.addEventListener('error', () => {
    window.__portfolioInertiaLoaderMounted = false;
    script.remove();
  }, {once:true});
  (document.head || document.documentElement).appendChild(script);
})();

/* Global mobile presentation bootstrap.
   CSS owns mobile layout; this runtime owns mobile-only separator rendering. */
(() => {
  'use strict';
  if (window.__portfolioMobileCopyLoaderMounted) return;
  window.__portfolioMobileCopyLoaderMounted = true;

  const owner = document.currentScript;
  const base = owner?.src
    ? new URL('.', owner.src)
    : new URL('./design-system/', document.baseURI);

  const script = document.createElement('script');
  script.src = new URL('mobile-copy-runtime.js?v=20260928-1', base).href;
  script.async = false;
  script.dataset.portfolioMobileCopy = 'true';
  (document.head || document.documentElement).appendChild(script);
})();

(() => {
  'use strict';

  const links = [
    { label: 'Home', href: './index.html', page: 'home' },
    { label: 'About', href: './about.html', page: 'about' },
    { label: 'Works', href: './works.html', page: 'works' },
    { label: 'Contact', href: './contact.html', page: 'contact' }
  ];

  const currentPage = () => {
    const file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    if (file === 'about.html') return 'about';
    if (file === 'contact.html') return 'contact';
    if (file === 'index.html' || file === '') return 'home';
    return 'works';
  };

  const mountYanoljaHeroVideo = () => {
    if (!document.body.classList.contains('yanolja-system-page')) return;
    const current = document.querySelector('#top > .hm-ds-hero__video');
    if (!current || current.tagName === 'VIDEO') return;

    const video = document.createElement('video');
    video.className = current.className;
    video.autoplay = true;
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.setAttribute('muted', '');
    video.setAttribute('playsinline', '');
    video.setAttribute('aria-hidden', 'true');

    const source = document.createElement('source');
    source.src = './assets/movies/yanolja_system_01.mp4';
    source.type = 'video/mp4';
    video.appendChild(source);
    current.replaceWith(video);

    const attempt = video.play?.();
    if (attempt && attempt.catch) attempt.catch(() => {});
  };

  const mountNavigation = active => {
    document.querySelectorAll('body > .top').forEach(node => node.remove());
    document.body.classList.toggle('portfolio-progress-page', active === 'works');
    const items = links.map(({label,href,page}) =>
      '<a href="' + href + '"' + (page === active ? ' aria-current="page"' : '') + '>' + label + '</a>'
    ).join('');
    document.body.insertAdjacentHTML('afterbegin',
      '<nav class="top" aria-label="Global navigation"><div class="top-center">' + items + '</div></nav>'
    );
  };


  const progressTargets = () => {
    if (!document.body.classList.contains('portfolio-progress-page')) return [];
    if (document.body.classList.contains('works-page-body')) {
      return [...document.querySelectorAll('.works-grid .works-card')];
    }
    return [...document.querySelectorAll('#live-main > section.hm-section')]
      .filter(section => section.querySelector('.hm-section-title'));
  };

  const mountProgress = () => {
    document.querySelectorAll('.hm-progress,.works-progress,.hm-global-progress').forEach(node => node.remove());
    const targets = progressTargets();
    if (!targets.length) return;

    const nav = document.createElement('nav');
    nav.className = 'hm-global-progress';
    nav.setAttribute('aria-label', 'Page sections');

    const progressLinks = targets.map((target, index) => {
      if (!target.id) target.id = `portfolio-section-${index + 1}`;
      const link = document.createElement('a');
      link.href = `#${target.id}`;
      link.textContent = String(index + 1).padStart(2, '0');
      link.setAttribute('aria-label', `${index + 1}번째 주요 영역`);
      nav.appendChild(link);
      return link;
    });
    document.body.appendChild(nav);

    let raf = 0;
    const update = () => {
      raf = 0;
      const focusY = window.innerHeight * .5;
      let activeIndex = -1;
      targets.forEach((target, index) => {
        const rect = target.getBoundingClientRect();
        if (rect.top <= focusY && rect.bottom >= focusY) activeIndex = index;
      });
      progressLinks.forEach((link, index) => {
        const active = index === activeIndex;
        link.classList.toggle('is-active', active);
        if (active) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    };
    const requestUpdate = () => {
      if (raf) return;
      raf = requestAnimationFrame(update);
    };

    window.addEventListener('scroll', requestUpdate, {passive:true});
    window.addEventListener('resize', requestUpdate);
    update();
  };

  /* ---------- Canonical quantitative SOURCE system ---------- */
  const sourceSelector = '.hm-source,.hm-ds-source-note,.reuse-proof-source,[data-hm-source-note]';

  const cleanSourceText = value => (value || '')
    .replace(/^\s*(?:SOURCE|출처)\s*(?:[·•\-–—:]\s*)?/i, '')
    .trim();

  const normalizeSourceNote = node => {
    if (!node) return;
    const clean = cleanSourceText(node.textContent);
    if (!clean) return;
    node.classList.add('hm-ds-source-note');
    node.setAttribute('data-hm-source-note', 'true');
    node.textContent = `SOURCE - ${clean}`;
  };

  const closestEvidenceScope = anchor => anchor && anchor.closest(
    '.data-card,.hm-subsection,.reuse-proof-group,.voice-group,.narrative-signals'
  );

  const sourceScopeHasNote = anchor => {
    if (!anchor) return true;
    const next = anchor.nextElementSibling;
    if (next && next.matches(sourceSelector)) return true;
    const scope = closestEvidenceScope(anchor);
    if (!scope) return false;
    const notes = [...scope.querySelectorAll(sourceSelector)];
    return notes.some(note => note.compareDocumentPosition(anchor) & Node.DOCUMENT_POSITION_PRECEDING);
  };

  const insertSourceNote = (anchor, source) => {
    const clean = cleanSourceText(source);
    if (!anchor || !clean || sourceScopeHasNote(anchor)) return;
    const note = document.createElement('div');
    note.className = 'hm-ds-source-note';
    note.setAttribute('data-hm-source-note', 'true');
    note.textContent = `SOURCE - ${clean}`;
    anchor.insertAdjacentElement('afterend', note);
  };

  const pageSourceRegistry = {
    'himart.html': [
      ['#data .flow-area', '하이마트 온라인 이용 패턴 분석 v31 / 온라인 백데이터 퍼널_3 PDP·장바구니·구매완료 · 2026 H1']
    ],
    'himart-ways.html': [
      ['#brand .hm-ds-segmented-chart', '하이마트 UX디자인팀 협업 프로세스 AS-IS 정리 · 내부 업무 흐름 분석'],
      ['#journey .hm-ds-home-bars', '하이마트 UX디자인팀 TO-BE 협업 프로세스 정의 · 7단계 운영 구조']
    ],
    'nbt_stepup.html': [
      ['#strategy .behavior-grid', 'NBT 스텝업 공개 서비스 정책 및 2018년 보도자료 · 50보당 1캐시 / 목표 달성 최대 1,000캐시 / 월 약 6,000캐시 / 60여 제휴처'],
      ['#outcome .behavior-grid', '전자신문 2018.05 / ZDNet Korea 2018.05 / NBT 공식 아카이브 / 기존 포트폴리오 내부 기록 2019.08']
    ]
  };

  const mountReuseCondensedCopy = () => {
    const file = (location.pathname.split('/').pop() || '').toLowerCase();
    if (file !== 'himart-reuse.html') return;

    const replacements = new Map([
      ['거짓된 상품 정보와 실제 상품 상태의 차이가 가장 큰 비금전적 불안 요인이었습니다.', '상품 정보와 실제 상태의 차이가 가장 큰 불안이었습니다.'],
      ['판매자가 설명한 내용과 실제 제품 사이의 차이를 거래 위험으로 인식했습니다.', '설명과 실제 제품의 차이를 거래 위험으로 봤습니다.'],
      ['계좌·주소·실명 등 개인정보 노출도 거래 장벽이었습니다.', '개인정보 노출도 거래 장벽이었습니다.'],
      ['배송 지연과 누락도 거래가 끝날 때까지 불안을 남겼습니다.', '배송 지연·누락도 거래 불안 요인이었습니다.'],
      ['중고 제품을 구매할 때 실제 제품 상태가 핵심 판단 근거였습니다.', '실제 제품 상태가 구매의 핵심 기준이었습니다.'],
      ['상품 정보만큼 누가 판매하는지 역시 구매 판단에 영향을 줬습니다.', '판매자 신용도 구매 판단에 영향을 줬습니다.'],
      ['안전결제 만족 이유 중 가장 높은 응답은 ‘사기 걱정 없이 안전하다’였습니다.', '안전결제는 ‘사기 걱정 없음’이 가장 큰 만족 이유였습니다.'],
      ['리퍼비시 제품을 전문적으로 판매하는 매장을 방문해보고 싶다는 요구가 높았습니다.', '리퍼비시 전문 매장 방문 의향이 높았습니다.']
    ]);

    document.querySelectorAll('.reuse-proof-stack .proof-item p').forEach(node => {
      const next = replacements.get(node.textContent.trim());
      if (next) node.textContent = next;
    });

    const titleBreaks = new Map([
      ['실제 상태가 다를까 걱정했습니다.', '실제 상태가 다를까<br>걱정했습니다.'],
      ['설명과 실물이 다를 수 있다고 봤습니다.', '설명과 실물이<br>다를 수 있다고 봤습니다.'],
      ['개인정보 제공도 부담이었습니다.', '개인정보 제공도<br>부담이었습니다.'],
      ['결제 후 배송까지 불안했습니다.', '결제 후 배송까지<br>불안했습니다.'],
      ['제품 상태를 가장 중요하게 봤습니다.', '제품 상태를 가장<br>중요하게 봤습니다.'],
      ['판매자의 신용도도 확인했습니다.', '판매자의 신용도도<br>확인했습니다.'],
      ['안전하다고 느낄 때 안심했습니다.', '안전하다고 느낄 때<br>안심했습니다.'],
      ['전문 판매처를 확인하고 싶었습니다.', '전문 판매처를<br>확인하고 싶었습니다.']
    ]);

    document.querySelectorAll('.reuse-proof-stack .proof-item h4').forEach(node => {
      const next = titleBreaks.get(node.textContent.trim());
      if (next) node.innerHTML = next;
    });
  };

  const mountSourceNotes = () => {
    if (!document.body.classList.contains('himart-page-body')) return;

    document.querySelectorAll(sourceSelector).forEach(normalizeSourceNote);

    document.querySelectorAll('#live-main [data-source]').forEach(anchor => {
      insertSourceNote(anchor, anchor.getAttribute('data-source'));
    });

    const file = (location.pathname.split('/').pop() || '').toLowerCase();
    (pageSourceRegistry[file] || []).forEach(([selector, source]) => {
      document.querySelectorAll(selector).forEach(anchor => insertSourceNote(anchor, source));
    });

    document.querySelectorAll(sourceSelector).forEach(normalizeSourceNote);
  };

  const mount = () => {
    const active = currentPage();
    mountYanoljaHeroVideo();
    mountNavigation(active);
    if (active === 'works') mountProgress();
    mountReuseCondensedCopy();
    mountSourceNotes();
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, {once:true});
  else mount();
})();

/*
  TEST-ONLY wide editorial sticky-title exit treatment.
  Guarded by .hm-wide-editorial so production Himart / Reuse pages are untouched.
  CSS sticky owns all movement; this runtime only derives opacity from the amount
  the browser has already pushed the current title above its 14vh sticky anchor.
*/
(() => {
  'use strict';

  const mountWideEditorialExit = () => {
    if (!document.body.classList.contains('hm-wide-editorial')) return;
    if (window.__hmWideEditorialExitMounted) return;
    window.__hmWideEditorialExitMounted = true;

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const wideQuery = window.matchMedia('(min-width:1600px)');
    const sections = [...document.querySelectorAll('#live-main > :is(#brand,#data,#journey,#direction).hm-section')];
    const heads = sections.map(section => section.querySelector('.hm-section-head')).filter(Boolean);
    if (!heads.length) return;

    window.__hmAnimationScan?.();

    let raf = 0;
    const reset = () => heads.forEach(head => head.style.removeProperty('--hm-wide-title-exit-opacity'));

    const update = () => {
      raf = 0;
      if (!wideQuery.matches || reduce) {
        reset();
        return;
      }

      const stickyTop = window.innerHeight * 0.14;
      heads.forEach((head, index) => {
        if (index === heads.length - 1 || !head.classList.contains('is-visible')) {
          head.style.setProperty('--hm-wide-title-exit-opacity', '1');
          return;
        }

        const rect = head.getBoundingClientRect();
        const pushed = Math.max(0, stickyTop - rect.top);
        const fadeDistance = Math.max(120, Math.min(220, rect.height * 0.9));
        const progress = Math.min(1, pushed / fadeDistance);
        const opacity = Math.max(0.08, 1 - progress * 0.92);
        head.style.setProperty('--hm-wide-title-exit-opacity', opacity.toFixed(3));
      });
    };
    const requestUpdate = () => {
      if (raf) return;
      raf = requestAnimationFrame(update);
    };

    window.addEventListener('scroll', requestUpdate, {passive:true});
    window.addEventListener('resize', requestUpdate);
    wideQuery.addEventListener?.('change', requestUpdate);
    update();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountWideEditorialExit, {once:true});
  } else {
    mountWideEditorialExit();
  }
})();

/* Shared project reflection + previous/next project navigation. */
(() => {
  'use strict';

  /* Only published case-study pages belong in this sequence. Draft/absent Works entries
     are intentionally skipped so PREVIOUS/NEXT never points to a 404. */
  const projects = [
    {
      file:'himart.html', href:'./himart.html', name:'하이마트 온라인 전체 구매 여정을 처음부터 재설계했습니다.', en:false,
      reflection:'하이마트는 가전 전문기업이라는 상징성은 강했지만, 이를 온라인 경험으로 연결하는 구조는 부족했습니다. 고객이 무엇을 기대하는지 다시 확인하고, 주요 커머스에서 익숙한 탐색·비교·구매의 기본기를 먼저 갖추는 데 집중했습니다. <strong>하이마트다움은 기본적인 사용 경험이 갖춰진 뒤에야 설득력 있게 만들 수 있다고 판단했습니다.</strong>'
    },
    {
      file:'himart-reuse.html', href:'./himart-reuse.html', name:'중고 가전의 신뢰 기준 만들기', en:false,
      reflection:'신뢰는 한 번에 만들어지지 않았습니다. 기본기를 쌓자 고객은 믿음으로 반응했습니다. UX디자인팀 리더의 역할을 넘어 촬영·운영·콘텐츠까지 직접 참여했고, 제한된 지역 서비스임에도 <strong>“믿고 구매할 수 있어 좋다”는 후기가 이어졌습니다.</strong> 신뢰가 실제 반응으로 돌아오는 과정을 확인해 큰 성취감을 느낀 프로젝트였습니다.'
    },
    {
      file:'himart-ways.html', href:'./himart-ways.html', name:'일이 남는 협업 방식 만들기', en:false,
      reflection:'협업 문제는 새 도구만으로 해결되지 않았습니다. <strong>문제·결정·책임과 그 근거가 남는 구조</strong>를 만들 때 팀이 같은 논의를 반복하지 않고 다음 단계로 갈 수 있었습니다.'
    },
    {
      file:'aimmo-system.html', href:'./aimmo-system.html', name:'AIMMO DESIGN SYSTEM DEVELOPMENT', en:true,
      reflection:'이번 디자인 시스템 제작은 사용 환경과 업무 요구사항 분석에서 시작했습니다. 디자인 시스템 구축을 넘어 제품의 근본적인 사용성과 생산성까지 개선했고, 생산성과 효율성이 중요한 B2B 환경에서 <strong>내부 제작 효율과 실제 사용자 생산성을 함께 높여본</strong> 값진 경험이었습니다.'
    },
    {
      file:'aimmo-graphic.html', href:'./aimmo-graphic.html', name:'AIMMO GRAPHIC MOTIF DEVELOPMENT', en:true,
      reflection:'매번 새로 만들 순 없습니다. 그래서 리뉴얼보다 중요한 것은 기존 자산을 어떻게 활용하여 계속 작동하게 만드느냐가 중요합니다. 분석과 재창조를 통해 <strong>원리를 만들고 이를 변화 가능한 규칙으로 바꾸면</strong> 브랜드가 전달하는 메세지는 하나의 언어로 연결될 수 있다는 것을 배운 의미있는 작업이였습니다.'
    },
    {
      file:'trenbe-ut.html', href:'./trenbe-ut.html', name:'TRENBE USABILITY TEST', en:true,
      reflection:'우리 고객이 누구이고 서비스를 어떻게 사용하는지 제대로 이해하기 위해 UT를 시작했습니다. 실제 행동을 관찰하면서 고객뿐 아니라 우리가 만든 서비스 자체를 더 깊이 이해할 수 있었습니다. <strong>정량 데이터만으로는 보이지 않던 망설임과 고민을 발견했고, 그 지점들이 UX를 어디서부터 개선해야 하는지 알려주는 실마리가 되었습니다.</strong>'
    },
    {
      file:'yanolja-system.html', href:'./yanolja-system.html', name:'YANOLJA B2B DESIGN SYSTEM DEVELOPMENT', en:true,
      reflection:'당연한 이야기겠지만, 디자인 시스템은 시각적 완성도를 높이는 데서 끝나지 않아야 합니다. <strong>B2B와 B2C 모두 사용자의 환경·행동·맥락을 충분히 분석하고 이해한 결과가 컬러·타이포그래피·컴포넌트와 인터랙션의 규칙으로 이어져야 한다고 생각합니다.</strong> 그래야 디자인 시스템이 단순한 스타일 가이드를 넘어 실제 제품 경험의 일관성과 사용성을 만드는 기준으로 작동하기 때문입니다.'
    },
    {
      file:'nbt_stepup.html', href:'./nbt_stepup.html', name:'만보기보다 습관을 만드는 경험', en:false,
      reflection:'습관을 만드는 경험은 기능을 추가하는 것보다 행동이 반복될 이유를 설계하는 일이었습니다. <strong>서비스 목표와 사용자 동기를 같은 루프로 연결할 때</strong> 단기 참여가 아니라 지속 가능한 사용 경험을 만들 수 있었습니다.'
    }
  ];

  const legacyPrevious = {href:'./index.html#project-vinyl',name:'초기 디지털 프로젝트 모음',en:false};
  const legacyNext = {href:'./index.html#project-coupang',name:'늘어나는 상품을 더 쉽게 찾게 만들기',en:false};

  const mountProjectEndMatter = () => {
    if (!document.body.classList.contains('himart-page-body')) return;
    const file = (location.pathname.split('/').pop() || '').toLowerCase();
    const index = projects.findIndex(project => project.file === file);
    if (index < 0) return;
    const project = projects[index];
    const main = document.querySelector('#live-main');
    if (!main) return;

    /* Page-authored reflection is the source of truth. The registry is only a fallback. */
    const existingReflectionCopy = document.querySelector('.hm-project-reflection__copy')?.innerHTML.trim() || '';
    document.querySelectorAll('.hm-project-reflection,.hm-project-footer,footer.hm-footer').forEach(node => node.remove());

    const previous = index > 0 ? projects[index - 1] : legacyPrevious;
    const next = index < projects.length - 1 ? projects[index + 1] : legacyNext;

    const reflection = document.createElement('section');
    reflection.className = 'hm-project-reflection';
    reflection.setAttribute('aria-label', 'Project reflection');
    reflection.innerHTML = `
      <div class="hm-project-reflection__inner">
        <h2 class="hm-project-reflection__title">PROJECT REFLECTION</h2>
        <p class="hm-project-reflection__copy">${existingReflectionCopy || project.reflection}</p>
      </div>`;

    const footer = document.createElement('footer');
    footer.className = 'hm-project-footer';
    footer.innerHTML = `
      <div class="hm-project-footer__inner">
        <div class="hm-project-footer__rail">
          <a class="hm-project-footer__link hm-project-footer__link--prev" href="${previous.href}">
            <i class="hm-project-footer__arrow" aria-hidden="true"></i>
            <span class="hm-project-footer__meta"><span class="hm-project-footer__label">PREVIOUS</span><strong class="hm-project-footer__name${previous.en ? ' is-en' : ''}">${previous.name}</strong></span>
          </a>
          <a class="hm-project-footer__link hm-project-footer__link--next" href="${next.href}">
            <i class="hm-project-footer__arrow" aria-hidden="true"></i>
            <span class="hm-project-footer__meta"><span class="hm-project-footer__label">NEXT</span><strong class="hm-project-footer__name${next.en ? ' is-en' : ''}">${next.name}</strong></span>
          </a>
        </div>
      </div>
      <div class="hm-project-footer__bottom-space" aria-hidden="true"></div>`;

    main.insertAdjacentElement('afterend', reflection);
    reflection.insertAdjacentElement('afterend', footer);
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountProjectEndMatter, {once:true});
  else mountProjectEndMatter();
})();


/* Global realtime visit logger.
   Loaded by every published portfolio page through navigation.js.
   Sends dedicated GA4 realtime events and preserves UTM attribution across
   internal page navigation within the same tab/session. */
(() => {
  'use strict';

  if (window.__PORTFOLIO_REALTIME_VISIT_LOGGER__) return;
  window.__PORTFOLIO_REALTIME_VISIT_LOGGER__ = true;

  const MEASUREMENT_ID = 'G-GSNXK7LY0B';
  const VISIT_EVENT = 'portfolio_visit_rt';
  const ENGAGED_EVENT = 'portfolio_engaged_rt';
  const ATTR_KEY = 'portfolio_rt_attribution_v1';
  const SESSION_KEY = 'portfolio_rt_session_id_v1';
  const COLLECTOR_GLOBAL = '__PORTFOLIO_RT_COLLECTOR__';

  const ownerScript = document.currentScript;
  const designSystemBase = ownerScript?.src
    ? new URL('.', ownerScript.src)
    : new URL('./design-system/', document.baseURI);

  const collectorReady = (() => {
    if (window[COLLECTOR_GLOBAL]) return Promise.resolve();

    return new Promise(resolve => {
      const existing = document.querySelector('script[data-portfolio-rt-config="true"]');
      if (existing) {
        existing.addEventListener('load', resolve, {once:true});
        existing.addEventListener('error', resolve, {once:true});
        setTimeout(resolve, 1500);
        return;
      }

      const script = document.createElement('script');
      script.src = new URL('realtime-log-config.js?v=20260929-1', designSystemBase).href;
      script.async = false;
      script.dataset.portfolioRtConfig = 'true';
      script.addEventListener('load', resolve, {once:true});
      script.addEventListener('error', resolve, {once:true});
      (document.head || document.documentElement).appendChild(script);
    });
  })();

  const clip = (value, max = 100) => String(value ?? '').slice(0, max);

  const storage = {
    get(key) {
      try { return sessionStorage.getItem(key); } catch (_) { return null; }
    },
    set(key, value) {
      try { sessionStorage.setItem(key, value); } catch (_) {}
    }
  };

  const randomId = () => {
    try {
      if (crypto?.randomUUID) return crypto.randomUUID();
    } catch (_) {}
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
  };

  const query = new URLSearchParams(location.search);
  const queryAttribution = {
    source: query.get('utm_source') || '',
    medium: query.get('utm_medium') || '',
    campaign: query.get('utm_campaign') || '',
    term: query.get('utm_term') || '',
    content: query.get('utm_content') || ''
  };

  let attribution = null;
  const hasQueryAttribution = Object.values(queryAttribution).some(Boolean);

  if (hasQueryAttribution) {
    attribution = queryAttribution;
    storage.set(ATTR_KEY, JSON.stringify(attribution));
  } else {
    try {
      attribution = JSON.parse(storage.get(ATTR_KEY) || 'null');
    } catch (_) {
      attribution = null;
    }
  }

  if (!attribution) {
    attribution = { source: '', medium: '', campaign: '', term: '', content: '' };
  }

  let realtimeSessionId = storage.get(SESSION_KEY);
  if (!realtimeSessionId) {
    realtimeSessionId = randomId();
    storage.set(SESSION_KEY, realtimeSessionId);
  }

  const realtimeVisitId = randomId();

  const getReferrer = () => {
    if (!document.referrer) return { host: '', path: '' };
    try {
      const ref = new URL(document.referrer);
      return {
        host: clip(ref.hostname),
        path: ref.origin === location.origin ? clip(ref.pathname) : ''
      };
    } catch (_) {
      return { host: '', path: '' };
    }
  };

  const getNavigationType = () => {
    try {
      return performance.getEntriesByType('navigation')[0]?.type || '';
    } catch (_) {
      return '';
    }
  };

  const referrer = getReferrer();
  const ownerSelf =
    (attribution.source.toLowerCase() === 'owner' &&
    attribution.medium.toLowerCase() === 'self') ||
    ['true','1'].includes((query.get('rt_owner_self') || '').toLowerCase()) ||
    storage.get('portfolio_rt_explicit_owner_v2') === '1';
  if (ownerSelf) storage.set('portfolio_rt_explicit_owner_v2','1');

  // Advisory classification; no access is blocked. Automation is not treated as a hiring signal.
  const agent = navigator.userAgent || '';
  const knownBot = /(?:Googlebot|bingbot|Yeti|NaverBot|GPTBot|OAI-SearchBot|ClaudeBot|Claude-SearchBot|CCBot|Bytespider)/i.test(agent);
  const suspectedAutomation = !knownBot && (navigator.webdriver === true || /HeadlessChrome|PhantomJS/i.test(agent));
  const trafficClass = ownerSelf ? 'owner' : knownBot ? 'known_bot' : suspectedAutomation ? 'suspected_automation' : 'human';


  const baseParams = {
    rt_session_id: clip(realtimeSessionId),
    rt_visit_id: clip(realtimeVisitId),
    rt_page_path: clip(location.pathname + location.search),
    rt_page_title: clip(document.title),
    rt_referrer_host: referrer.host,
    rt_referrer_path: referrer.path,
    rt_utm_source: clip(attribution.source),
    rt_utm_medium: clip(attribution.medium),
    rt_utm_campaign: clip(attribution.campaign),
    rt_utm_term: clip(attribution.term),
    rt_utm_content: clip(attribution.content),
    rt_owner_self: ownerSelf ? '1' : '0',
    rt_traffic_class: trafficClass,
    rt_screen: `${screen.width}x${screen.height}`,
    rt_viewport: `${innerWidth}x${innerHeight}`,
    rt_language: clip(navigator.language || ''),
    rt_navigation_type: clip(getNavigationType()),
    non_interaction: true,
    transport_type: 'beacon'
  };

  const ensureGtag = () => {
    window.dataLayer = window.dataLayer || [];

    if (typeof window.gtag !== 'function') {
      window.gtag = function gtag(){ window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      window.gtag('config', MEASUREMENT_ID);

      if (!document.querySelector(`script[src*="googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}"]`)) {
        const script = document.createElement('script');
        script.async = true;
        script.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`;
        document.head.appendChild(script);
      }
    }
  };

  const sendCollector = async (eventName, extra = {}) => {
    const occurredAt = new Date().toISOString();
    try {
      await collectorReady;
      const config = window[COLLECTOR_GLOBAL];
      if (!config?.enabled || !config?.endpoint) return;

      const payload = {
        event_name: eventName,
        occurred_at: occurredAt,
        page_url: clip(location.href, 500),
        user_agent: clip(navigator.userAgent || '', 300),
        ...baseParams,
        ...extra
      };

      const headers = {
        'Content-Type': 'application/json',
        ...(config.headers || {})
      };

      fetch(config.endpoint, {
        method: 'POST',
        mode: 'cors',
        credentials: 'omit',
        keepalive: true,
        headers,
        body: JSON.stringify(payload)
      }).catch(() => {});
    } catch (_) {}
  };

  const emit = (eventName, extra = {}) => {
    try {
      ensureGtag();
      window.gtag('event', eventName, {
        ...baseParams,
        ...extra,
        send_to: MEASUREMENT_ID
      });
    } catch (_) {}

    sendCollector(eventName, extra);
  };

  emit(VISIT_EVENT);

  let engagedSent = false;
  let visibleMs = 0;
  let lastTick = performance.now();

  const tick = () => {
    const now = performance.now();

    if (!document.hidden) {
      visibleMs += Math.max(0, now - lastTick);
    }

    lastTick = now;

    if (!engagedSent && visibleMs >= 15000) {
      engagedSent = true;
      emit(ENGAGED_EVENT, {
        rt_visible_seconds: Math.round(visibleMs / 1000)
      });
    }

    if (!engagedSent) setTimeout(tick, 1000);
  };

  document.addEventListener('visibilitychange', () => {
    lastTick = performance.now();
  }, { passive: true });

  setTimeout(tick, 1000);


  /* PORTFOLIO_BEHAVIOR_V2: first-party, bounded behavioral telemetry.
     No cursor coordinates, input contents, IP, or cross-session fingerprint. */
  const sequenceKey = 'portfolio_rt_page_sequence_v2';
  const pageSequence = Math.min(10000, (Number(storage.get(sequenceKey)) || 0) + 1);
  storage.set(sequenceKey, String(pageSequence));
  const trackingVersion = 2;
  const MAX_TRACK_MS = 30 * 60 * 1000;
  const startAt = performance.now();
  let clock = startAt;
  let lastActionAt = startAt;
  let foregroundMs = 0;
  let activeMs = 0;
  let maximumDepth = 0;
  let pagePaused = false;
  let stopped = false;
  let timerId = null;
  let lastCheckpoint = 0;
  const milestones = new Set();
  const sections = [];
  let sectionNodesReady = false;
  const cleanId = value => String(value || '').replace(/[^a-zA-Z0-9_./-]/g, '-').slice(0, 120);
  const sectionKey = el => {
    if (el.matches('.works-card')) {
      const link = el.querySelector('a.works-card-title-link[href], a.works-card-media-link[href]');
      if (link) return 'project:' + cleanId(new URL(link.href, location.href).pathname);
    }
    return 'section:' + cleanId(el.id || el.dataset.chapter || el.dataset.trackSection);
  };
  const initSections = () => {
    if (sectionNodesReady) return;
    sectionNodesReady = true;
    const nodes = document.querySelectorAll('article.works-card, main section[id], body > section[id], section[data-track-section], section[data-chapter]');
    for (const el of Array.from(nodes).slice(0, 80)) {
      if (!el.id && !el.dataset.chapter && !el.dataset.trackSection && !el.matches('.works-card')) continue;
      const key = sectionKey(el);
      if (sections.some(s => s.key === key)) continue;
      sections.push({el, key, ms:0, sent:0, visible:false});
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initSections, {once:true});
  else initSections();
  const viewDepth = () => {
    const h = document.documentElement.scrollHeight;
    if (!h) return 0;
    return Math.min(100, Math.max(0, Math.round((Math.max(0, scrollY) + innerHeight) / h * 100)));
  };
  const snapshot = () => ({
    rt_tracking_version: trackingVersion,
    rt_page_sequence: pageSequence,
    rt_foreground_seconds: Math.floor(foregroundMs / 1000),
    rt_active_seconds: Math.floor(activeMs / 1000),
    rt_scroll_depth: maximumDepth
  });
  const behavior = (name, extra = {}) => {
    sendCollector(name, {...snapshot(), rt_event_id: randomId(), ...extra});
  };
  const focused = () => !document.hidden && document.hasFocus();
  let wasForeground = !document.hidden;
  let wasActive = focused();
  const measure = () => {
    const now = performance.now();
    const dt = Math.max(0, Math.min(1500, now - clock));
    const prevClock = clock;
    clock = now;
    if (pagePaused || stopped) return;
    if (wasForeground) foregroundMs += dt;
    if (wasActive) {
      const eligible = Math.max(0, Math.min(dt, lastActionAt + 60000 - prevClock));
      activeMs += eligible;
      for (const s of sections) if (s.visible) s.ms += eligible;
    }
    wasForeground = !document.hidden;
    wasActive = focused();
    if (wasForeground) {
      maximumDepth = Math.max(maximumDepth, viewDepth());
      for (const s of sections) {
        const r = s.el.getBoundingClientRect();
        const overlap = Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0));
        const horizontal = r.right > 0 && r.left < innerWidth;
        s.visible = horizontal && r.height > 0 && overlap >= 0.5 * Math.min(r.height, innerHeight);
      }
    } else for (const s of sections) s.visible = false;
  };
  const reportSections = (force = false) => {
    for (const s of sections) {
      const seconds = Math.floor(s.ms / 1000);
      if (seconds >= 3 && (s.sent === 0 || seconds - s.sent >= 10 || (force && seconds > s.sent))) {
        s.sent = seconds;
        behavior('portfolio_section_rt', {rt_section_id:s.key, rt_section_seconds:seconds, rt_reason:force?'flush':'exposure'});
      }
    }
  };
  const flush = (reason, exit = false) => {
    if (stopped || pagePaused) return;
    measure();
    reportSections(true);
    behavior(exit?'portfolio_exit_rt':'portfolio_activity_rt', {rt_reason:reason});
  };
  const onInput = event => {
    if (!event.isTrusted || stopped || pagePaused) return;
    const now = performance.now();
    if (now-lastActionAt >= 1000) { measure(); lastActionAt = now; }
  };
  for (const type of ['scroll','pointerdown','keydown','touchstart','wheel']) {
    window.addEventListener(type, onInput, {passive:true, capture:true});
  }
  document.addEventListener('click', event => {
    if (!event.isTrusted || stopped || pagePaused) return;
    const el = event.target instanceof Element ? event.target.closest('a[href], button[data-track-action]') : null;
    if (!el) return;
    measure();
    lastActionAt = performance.now();
    let action = 'navigation';
    let placement = 'content';
    let target = '';
    const card = el.closest('.works-card');
    if (el.closest('.work-shortcut')) placement = 'home_bottom_works';
    else if (el.closest('.works-progress')) placement = 'works_chapter_nav';
    else if (el.closest('nav.top, .top, [aria-label="Global navigation"]')) placement = 'global_nav';
    else if (el.closest('footer, .portfolio-footer')) placement = 'footer';
    else if (card) placement = el.matches('.works-card-title-link')?'project_title':'project_media';
    if (el.matches('a[href]')) {
      let url;
      try { url = new URL(el.href, location.href); } catch (_) { return; }
      if (url.protocol === 'mailto:') {action='email_click'; target='mailto';}
      else if (url.protocol === 'tel:') {action='phone_click'; target='tel';}
      else if (url.protocol === 'http:' || url.protocol === 'https:') {
        if (/(^|\.)linkedin\.com$/i.test(url.hostname)) {action='linkedin_click'; target='linkedin.com';}
        else if (url.origin === location.origin) {
          if (el.hasAttribute('download') || /\.pdf$/i.test(url.pathname)) {action='resume_or_pdf_click'; target=el.matches('.resume-download-row')?'resume_pdf':'pdf';}
          else {
            target=cleanId(url.pathname) + (url.hash ? '#' + cleanId(url.hash.slice(1)) : '');
            if (card) action='project_open';
            else if (url.pathname===location.pathname && url.hash) action='section_jump';
          }
        } else {action='outbound_click'; target=cleanId(url.hostname);}
      } else return;
    } else {
      action=cleanId(el.dataset.trackAction);
      if (!action) return;
    }
    behavior('portfolio_click_rt', {rt_action:action, rt_placement:placement, rt_target_path:target, ...(card?{rt_section_id:sectionKey(card)}:{})});
  }, {capture:true, passive:true});
  document.addEventListener('visibilitychange', () => {
    if (pagePaused || stopped) return;
    if (document.hidden) flush('hidden');
    else {clock=performance.now(); wasForeground=true; wasActive=focused(); lastActionAt=clock;}
  }, {passive:true});
  window.addEventListener('focus', () => {measure(); lastActionAt=performance.now();}, {passive:true});
  window.addEventListener('blur', measure, {passive:true});
  window.addEventListener('pagehide', event => {
    flush(event.persisted?'bfcache':'pagehide', true);
    pagePaused=true;
    if (timerId !== null) clearInterval(timerId);
    timerId=null;
  }, {passive:true});
  window.addEventListener('pageshow', event => {
    if (!event.persisted || stopped) return;
    pagePaused=false; clock=performance.now(); lastActionAt=clock;
    wasForeground=!document.hidden; wasActive=focused();
    behavior('portfolio_activity_rt', {rt_reason:'bfcache_restore'});
    startTimer();
  }, {passive:true});
  const step = () => {
    if (pagePaused || stopped) return;
    measure();
    if (!document.hidden) {
      for (const depth of [25,50,75,90,100]) if (maximumDepth>=depth && !milestones.has(depth)) {
        milestones.add(depth);
        behavior('portfolio_scroll_rt', {rt_scroll_depth:depth,rt_reason:'milestone'});
      }
      reportSections();
      if (foregroundMs-lastCheckpoint >= 30000) {
        lastCheckpoint=foregroundMs;
        behavior('portfolio_activity_rt', {rt_reason:'checkpoint'});
      }
    }
    if (performance.now()-startAt >= MAX_TRACK_MS) {
      flush('tracking_cap');
      stopped=true;
      clearInterval(timerId); timerId=null;
    }
  };
  const startTimer = () => {if (timerId===null) timerId=setInterval(step,1000);};
  behavior('portfolio_activity_rt', {rt_reason:'start'});
  startTimer();

  window.__portfolioRealtimeVisit = Object.freeze({
    measurementId: MEASUREMENT_ID,
    sessionId: realtimeSessionId,
    visitId: realtimeVisitId,
    ownerSelf,
    attribution: { ...attribution }
  });
})();
