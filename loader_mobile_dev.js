(function () {
  /* 운영용 loader_mobile.js와 동일한 로더이되, window.__TNM_DEV__ 플래그를
     combined_mobile.js를 실행하기 직전에 세팅한다 - 성남(res.isdc.co.kr)
     기능이 아직 미완성이라 운영 빌드에서는 막아뒀는데, 이 플래그가 있으면
     그 게이트를 통과해 계속 개발/테스트할 수 있다. 양벌돔 쪽은 플래그와
     무관하게 항상 그대로 동작한다. */
  window.__TNM_DEV__ = true;
  /* api.github.com/commits/main으로 SHA를 먼저 물어보던 방식은 인증 없이
     시간당 60회 한도가 있어 개발 중 반복 테스트로 금방 소진되고, 그러면
     sha가 undefined가 되어 전체가 조용히 실패했다(실측: "API rate limit
     exceeded") - 운영용 loader_mobile.js와 동일하게 이 조회를 없애고
     main 브랜치 경로를 직접 받는다(대신 최대 5분 캐시 지연을 감수). */
  var repo = 'sonjjajang/isdc_reserve_bookmarklet';
  var branch = 'main';
  var file = 'combined_mobile.js';
  fetch('https://raw.githubusercontent.com/' + repo + '/' + branch + '/' + file, { cache: 'no-store' })
    .then(function (r) {
      if (!r.ok) throw new Error('소스 조회 실패 HTTP ' + r.status);
      return r.text();
    })
    .then(function (code) {
      /* 운영용 loader_mobile.js와 동일한 이유(Trusted Types CSP가 eval을
         막음) - <script> 엘리먼트 text 주입으로 우회. */
      var s = document.createElement('script');
      s.text = code;
      (document.head || document.documentElement).appendChild(s);
      s.parentNode && s.parentNode.removeChild(s);
    })
    .catch(function (e) {
      alert('[DEV] 북마크릿 로드 실패: ' + e.message + '\n\n인터넷 연결을 확인하거나 잠시 후 다시 시도해주세요.');
    });
})();
