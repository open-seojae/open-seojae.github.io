/* 열린서재 — 전자책을 바로 빌려 읽는 전국 전자도서관 디렉터리
   2026-12-07 각 기관 공식 누리집에서 확인한 전자책 대출 조건만 간단히 정리했습니다.
   access: online(온라인 가입) · visit(첫 회원 인증만 방문) · app(전자도서관 앱) */
window.DIGITAL_LIBRARIES = {
  updated: '2026-12-07',
  groups: [
    { key: 'all', label: '전체' },
    { key: 'common', label: '전국 공통' },
    { key: 'gyeongnam', label: '경남' },
    { key: 'capital', label: '수도권' },
    { key: 'metro', label: '광역시' },
    { key: 'gangwon-chungcheong', label: '강원·충청' },
    { key: 'honam-jeju', label: '호남·제주' }
  ],
  items: [
    {
      id: 'nl', group: 'common', region: '전국',
      name: '국립중앙도서관', access: 'online',
      desc: '전국 도서관 자료와 온라인 원문을 한 번에 검색',
      eligibility: '전국 누구나 · 온라인 본인인증',
      loan: '온라인 원문 무료',
      note: '회원가입 후 검색에서 자료형태 ‘온라인자료’, 원문이용 ‘관외이용’만 고르면 바로 열람합니다.',
      url: 'https://www.nl.go.kr/'
    },
    {
      id: 'kyobo', group: 'common', region: '전국',
      name: '교보문고 전자도서관', access: 'app',
      desc: '지자체·학교·기업 도서관이 함께 쓰는 전자책 앱',
      eligibility: '이용 중인 도서관 회원',
      loan: '도서관 정책',
      note: '앱에서 도서관을 고르고 로그인하면 전자책·오디오북을 바로 빌립니다. 경남은 도서관명 ‘경남통합전자도서관(구독)’을 선택하세요.',
      url: 'https://ebook.kyobobook.co.kr/dig/pnd/welcome'
    },
    {
      id: 'yes24', group: 'common', region: '전국',
      name: '예스24 전자도서관', access: 'app',
      desc: '예스24 전자도서관을 쓰는 도서관의 전자책 앱',
      eligibility: '제휴 도서관 회원',
      loan: '도서관 정책',
      note: '도서관 검색에서 소속 도서관을 고르고 도서관 계정으로 로그인합니다.',
      url: 'https://www.yes24.com/notice/eLibrary/eLibrary.aspx'
    },

    {
      id: 'gyeongnam-main', group: 'gyeongnam', region: '경남',
      name: '경남대표도서관', access: 'online',
      desc: '경남도민이면 온라인 인증만으로 전자책을 빌리는 도 대표도서관',
      eligibility: '경남도민 · 온라인 비대면 인증',
      loan: '전자책·오디오북 5권·14일',
      note: '누리집에서 ‘비대면정회원 인증’을 하면 도서관에 가지 않고 바로 대출할 수 있습니다.',
      url: 'https://lib.gyeongnam.go.kr/'
    },
    {
      id: 'gyeongnam-elib', group: 'gyeongnam', region: '경남',
      name: '경남통합전자도서관', access: 'online',
      desc: '경남대표도서관 소장형과 구독형 전자책·오디오북',
      eligibility: '경남대표도서관 정회원 또는 경남 시군 도서관 회원',
      loan: '구독형 월 10권(전자 5·오디오 5)·14일',
      note: '구독형은 교보문고 전자도서관 앱에서 ‘경남통합전자도서관(구독)’을 검색하세요. 2026-12-07 현재 사이트 접속이 불안정(502)하며, 그때는 경남대표도서관 누리집의 전자도서관 메뉴를 이용하세요.',
      url: 'https://elib.gyeongnam.go.kr/'
    },
    {
      id: 'gimhae', group: 'gyeongnam', region: '경남',
      name: '김해통합도서관 전자도서관', access: 'visit',
      desc: '김해 7개 공공도서관의 전자책·오디오북',
      eligibility: '김해시립도서관 정회원',
      loan: '전자책·오디오북 10권·14일',
      note: '첫 인증만 도서관 방문(신분증)이 필요하고, 이후 전자책은 온라인으로 빌립니다.',
      url: 'https://lib.gimhae.go.kr/01561.web'
    },
    {
      id: 'jinju', group: 'gyeongnam', region: '경남',
      name: '진주시립도서관 전자도서관', access: 'visit',
      desc: '진주시립 7개관 통합 전자책·오디오북',
      eligibility: '진주시립도서관 회원',
      loan: '5권·15일',
      note: '첫 회원 인증만 도서관 방문이 필요하고, 이후 전자책은 누리집에서 대출합니다.',
      url: 'https://lib.jinju.go.kr/front/index.php'
    },
    {
      id: 'gne', group: 'gyeongnam', region: '경남',
      name: '경상남도교육청 통합공공도서관', access: 'online',
      desc: '경남교육청 소속 27개 공공도서관의 전자도서관',
      eligibility: '경남 거주·재직·재학',
      loan: '전자책 5권·7일',
      status: '2026-10-23부터 보안 취약점 개선 조치로 전자도서관이 일시 중단 중입니다.',
      url: 'https://gnelib.gne.go.kr/'
    },

    {
      id: 'seoul', group: 'capital', region: '서울',
      name: '서울도서관 전자도서관', access: 'online',
      desc: '서울시 대표도서관의 전자책·오디오북',
      eligibility: '서울시 거주·재직·재학 · 비대면 인증',
      loan: '20권·15일',
      note: '준회원은 전자책을 빌릴 수 없어 정회원 인증이 필요합니다.',
      url: 'https://elib.seoul.go.kr/'
    },
    {
      id: 'sen', group: 'capital', region: '서울',
      name: '서울특별시교육청 전자도서관', access: 'online',
      desc: '서울교육청 도서관·평생학습관 전자책',
      eligibility: '서울시 거주·재직·재학',
      loan: '도서관 정책',
      note: '서울 소재 직장·학교 재직자는 비대면 인증이 안 되어 방문 인증이 필요합니다.',
      url: 'https://e-lib.sen.go.kr/'
    },
    {
      id: 'gg', group: 'capital', region: '경기',
      name: '경기도서관 전자책서비스', access: 'online',
      desc: '경기도민 전자책·오디오북',
      eligibility: '경기도민 · 온라인 인증',
      loan: '월 5권(전자 3·오디오 2)',
      note: '구독형 전자책은 도민 인증 회원만 이용할 수 있습니다.',
      url: 'https://ebook.library.kr/'
    },

    {
      id: 'busan', group: 'metro', region: '부산',
      name: '부산광역시 전자도서관', access: 'online',
      desc: '부산 공공도서관 통합 전자책·오디오북',
      eligibility: '부산시민 · 비대면 인증',
      loan: '도서관 정책',
      note: '2026-05-12부터 비대면 부산시민인증으로 바로 가입할 수 있습니다.',
      url: 'https://library.busan.go.kr/elib/index.do'
    },
    {
      id: 'daegu', group: 'metro', region: '대구',
      name: '대구전자도서관', access: 'online',
      desc: '대구통합도서관 소장형·구독형 전자책',
      eligibility: '대구시 거주·재직·재학',
      loan: '소장형 3권·8일 / 구독형 월 7권',
      note: '정회원 인증은 대구통합도서관 누리집 안내를 따릅니다.',
      url: 'https://library.daegu.go.kr/elib/index.do'
    },
    {
      id: 'incheon', group: 'metro', region: '인천',
      name: '인천광역시 통합전자도서관', access: 'visit',
      desc: '인천 60여 공공도서관 통합 전자책',
      eligibility: '인천 공공도서관 회원',
      loan: '전자책 10권·7일',
      note: '첫 인증만 도서관 방문이 필요하고, 이후 전자책은 온라인으로 대출합니다.',
      url: 'https://www.incheonlib.go.kr/ebook/'
    },
    {
      id: 'daejeon', group: 'metro', region: '대전',
      name: '대전광역시 한밭도서관 전자도서관', access: 'online',
      desc: '대전공공도서관 소장형·구독형 전자책',
      eligibility: '대전공공도서관 정회원',
      loan: '10권',
      note: '타지역 회원은 이용할 수 없습니다.',
      url: 'https://ebook.u-library.kr/elibrary-front/main.ink'
    },
    {
      id: 'gwangju', group: 'metro', region: '광주',
      name: '전남광주통합특별시 광주도서관 전자도서관', access: 'visit',
      desc: '광주도서관 소장형·구독형 전자책·오디오북',
      eligibility: '광주도서관 회원',
      loan: '5권·14일',
      note: '첫 인증 후 PC 뷰어나 교보·예스24 전자도서관 앱에서 읽습니다.',
      url: 'https://gjlib.jeonnam-gwangju.go.kr/main/contents/keepElib'
    },
    {
      id: 'ulsan', group: 'metro', region: '울산',
      name: '울산전자도서관', access: 'online',
      desc: '울산도서관 소장형·구독형 전자책',
      eligibility: '울산시 거주·재직·재학 · 온라인 인증',
      loan: '소장형 5권·15일',
      status: '구독형은 2026-11-01부터 예산 소진으로 마감되었고, 2027년 1월에 재개될 예정입니다.',
      url: 'https://library.ulsan.go.kr/lib/elib/main.do'
    },

    {
      id: 'gangwon', group: 'gangwon-chungcheong', region: '강원',
      name: '강원특별자치도교육청 전자도서관', access: 'online',
      desc: '강원교육청 교육문화관·도서관 전자책',
      eligibility: '강원 거주·재직·재학',
      loan: '소장형 5권·14일 / 구독형 월 15권',
      note: '타 시도 거주 직장·학생은 방문 인증이 필요합니다.',
      url: 'https://ebook.gwe.go.kr/elib/index.do'
    },
    {
      id: 'chungbuk', group: 'gangwon-chungcheong', region: '충북',
      name: '충북교육청 통합전자도서관', access: 'online',
      desc: '충북교육청 소속 도서관 전자책·오디오북',
      eligibility: '충북 거주·재직·재학 · 온라인 인증',
      loan: '5권·15일',
      url: 'https://e-lib.cbe.go.kr/'
    },
    {
      id: 'chungnam', group: 'gangwon-chungcheong', region: '충남',
      name: '충남도서관 전자책', access: 'online',
      desc: '충남도서관 소장형·구독형 전자책',
      eligibility: '충남도서관 정회원 (온라인 인증)',
      loan: '7권·15일',
      url: 'https://library.chungnam.go.kr/'
    },

    {
      id: 'jeonnam', group: 'honam-jeju', region: '전남',
      name: '전남광주통합특별시 전남도서관 전자도서관', access: 'online',
      desc: '전남도서관 전자책·오디오북·구독형',
      eligibility: '전남 거주·재직 (온라인 인증)',
      loan: '5권·7일',
      note: '2026년 7월 전남·광주 행정통합 이후 명칭이 바뀌었습니다.',
      url: 'https://jnlib.jeonnam-gwangju.go.kr/ebook/main'
    },
    {
      id: 'jeju', group: 'honam-jeju', region: '제주',
      name: '제주특별자치도 공공도서관 전자도서관', access: 'online',
      desc: '제주 공공도서관 통합 전자책·오디오북',
      eligibility: '제주 거주·재학·재직',
      loan: '소장형 5권·15일 / 구독형 월 5권',
      note: 'Lib-Homepass로 방문 없이 통합 정회원 가입 후 이용합니다.',
      url: 'https://org.jje.go.kr/lib/index.jje'
    }
  ]
};
