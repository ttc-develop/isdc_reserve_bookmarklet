(function () {
  /* 예전엔 api.github.com/repos/.../commits/main 으로 커밋 SHA를 먼저 물어보고
     그 SHA로 고정된 raw.githubusercontent.com URL을 받아왔다(그래야 캐시를
     영원히 걸어도 항상 최신이 나오니까). 근데 그 API는 인증 없이는 시간당
     60회까지만 허용되는데, 북마크릿을 누를 때마다 매번 호출하다 보니
     반복 테스트 중 금방 한도를 넘겨버렸고(실측: "API rate limit exceeded"),
     그러면 sha가 undefined가 되어 이후 전체가 조용히 실패했다 - 즉 "최신을
     보장"하려던 설계가 도리어 "아예 안 받아짐"으로 이어지는 더 나쁜 실패였다.
     그래서 SHA 조회를 아예 없애고 main 브랜치 경로를 직접 받는다.
     raw.githubusercontent.com은 이 API 한도에 걸리지 않고, 대신 경로를 최대
     5분간 캐싱한다(push 직후 최대 5분 정도는 이전 버전을 받을 수 있음) -
     반복 테스트 중 완전히 막히는 것보다는 훨씬 나은 트레이드오프라 받아들인다. */
  var repo = 'sonjjajang/isdc_reserve_bookmarklet';
  var branch = 'main';
  var file = 'combined_mobile.js';
  fetch('https://raw.githubusercontent.com/' + repo + '/' + branch + '/' + file, { cache: 'no-store' })
    .then(function (r) {
      if (!r.ok) throw new Error('소스 조회 실패 HTTP ' + r.status);
      return r.text();
    })
    .then(function (code) {
      /* (0, eval)(code)는 사이트가 Trusted Types CSP(require-trusted-types-for
         'script')를 걸면 "Refused to evaluate a string as JavaScript..."로
         막힌다(2026-12 사이트 개편으로 실측 확인 - 모바일에서만 재현됨, PC
         북마크릿은 애초에 eval 없이 전체 코드를 직접 담고 있어 영향 없음).
         <script> 엘리먼트의 text에 코드를 담아 주입하는 방식은 Trusted Types가
         막는 대상(innerHTML/eval류)이 아니라서 우회 없이도 통과한다. */
      var s = document.createElement('script');
      s.text = code;
      (document.head || document.documentElement).appendChild(s);
      s.parentNode && s.parentNode.removeChild(s);
    })
    .catch(function (e) {
      alert('북마크릿 로드 실패: ' + e.message + '\n\n인터넷 연결을 확인하거나 잠시 후 다시 시도해주세요.');
    });
})();
