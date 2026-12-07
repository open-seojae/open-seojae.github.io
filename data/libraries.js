/* 열린서재 — 전국 공공 전자도서관 디렉터리
   모든 URL·가입 조건·이용 방법은 2026-12-07에 각 기관 공식 누리집에서 확인했습니다.
   확인되지 않은 주소는 넣지 않았습니다. */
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
      name: '국립중앙도서관',
      desc: '전국 도서관 소장자료와 온라인 원문을 한 번에 검색',
      eligibility: '전국 누구나 · 본인인증 후 회원가입',
      method: [
        '누리집에서 회원가입(휴대폰 등 본인인증)',
        "통합검색에서 자료형태 '온라인자료', 원문이용 '관외이용(무료)'로 좁히기",
        '원문보기를 눌러 바로 열람 — 별도 대출·반납 없음'
      ],
      loan: '온라인 원문 무료',
      note: '전자책 외에 오디오북(책 읽어주는 도서관)과 디지털컬렉션도 함께 제공합니다.',
      url: 'https://www.nl.go.kr/'
    },
    {
      id: 'ieum', group: 'common', region: '전국',
      name: '책이음',
      desc: '전국 참여 공공도서관을 한 장의 회원증으로',
      eligibility: '전국 누구나 · 가까운 참여도서관 방문 가입',
      method: [
        '가까운 책이음 참여도서관 방문',
        '가입신청서 작성 + 신분증으로 본인확인',
        '책이음 이용증 발급 → 참여도서관 어디서나 대출(1인 30권)'
      ],
      loan: '1인 30권',
      note: '온라인 가입은 되지 않습니다. 다른 지역 참여도서관은 첫 이용 때 안내데스크에서 회원 반입 절차를 거칩니다.',
      url: 'https://books.nl.go.kr/one/main/index.do'
    },
    {
      id: 'd4l', group: 'common', region: '전국',
      name: '도서관 정보나루',
      desc: '책 제목으로 전국 도서관 소장·대출 정보를 조회',
      eligibility: '회원가입 없이 누구나',
      method: [
        '도서명을 검색',
        '소장 도서관과 대출 가능 여부 확인',
        '도서관 누리집이나 방문으로 대출'
      ],
      loan: '조회 전용',
      note: '대출을 직접 제공하지는 않는 데이터 서비스입니다. 도서관별 대출 규정은 해당 도서관을 따릅니다.',
      url: 'https://www.data4library.kr/'
    },
    {
      id: 'kyobo', group: 'common', region: '전국',
      name: '교보문고 전자도서관',
      desc: '지자체·학교·기업 도서관이 함께 쓰는 전자책 플랫폼',
      eligibility: '이용 중인 도서관 회원 (도서관마다 다름)',
      method: [
        '목록에서 소속 도서관 선택',
        '도서관 회원 ID로 로그인',
        '전자책·오디오북 대출·열람'
      ],
      loan: '도서관 정책',
      note: '가입은 각 도서관에서 합니다. 목록에 내 도서관이 없으면 해당 도서관에 문의하세요.',
      url: 'https://ebook.kyobobook.co.kr/dig/pnd/welcome'
    },
    {
      id: 'yes24', group: 'common', region: '전국',
      name: '예스24 전자도서관',
      desc: '예스24 전자도서관을 도입한 도서관의 전자책 앱',
      eligibility: '예스24 전자도서관 제휴 도서관 회원',
      method: [
        '앱 설치(예스24 전자도서관)',
        '도서관 검색에서 소속 도서관 선택',
        '도서관 인증 계정으로 로그인 후 대출'
      ],
      loan: '도서관 정책',
      note: '예스24 쇼핑몰 계정으로는 로그인되지 않습니다. 각 도서관의 인증된 회원만 이용할 수 있습니다.',
      url: 'https://www.yes24.com/notice/eLibrary/eLibrary.aspx'
    },

    {
      id: 'gimhae', group: 'gyeongnam', region: '경남',
      name: '김해통합도서관 전자도서관',
      desc: '김해 7개 공공도서관의 전자책·오디오북·전자잡지',
      eligibility: '김해통합도서관 회원 (경상남도 주민 또는 경남 소재 직장·학교)',
      method: [
        '김해통합도서관 회원가입·회원증 발급',
        '누리집 로그인 → 전자도서관',
        '구독형 오디오북·전자잡지·경남대표도서관 전자책 대출'
      ],
      loan: '오디오북·전자잡지·전자책',
      note: '구독형 전자책은 경남통합전자도서관 회원으로 월 최대 10권(전자책 5·오디오북 5), 14일간 이용합니다.',
      url: 'https://lib.gimhae.go.kr/01561.web'
    },
    {
      id: 'jinju', group: 'gyeongnam', region: '경남',
      name: '진주시립도서관 전자도서관',
      desc: '진주시립 7개관 통합 회원으로 전자책·오디오북',
      eligibility: '경상남도 주민 또는 경남 소재 직장·학교 (회원증 발급)',
      method: [
        '홈페이지 회원가입(아이핀·휴대폰 인증)',
        '도서관을 방문해 신분증으로 회원증 발급',
        "누리집 로그인 → '자료검색 > 전자도서관'에서 대출"
      ],
      loan: '5권·15일',
      note: '회원증은 도서관 방문 발급이 원칙입니다. 전자도서관은 진주시립도서관 누리집 안에서 열립니다.',
      url: 'https://lib.jinju.go.kr/front/index.php'
    },
    {
      id: 'gne', group: 'gyeongnam', region: '경남',
      name: '경상남도교육청 통합공공도서관',
      desc: '경남교육청 소속 27개 공공도서관의 전자도서관',
      eligibility: '경상남도 주민 또는 경남 소재 직장·학교 (통합회원)',
      method: [
        '통합공공도서관 누리집 회원가입',
        '비대면자격확인으로 거주지 확인 → 모바일 회원증(정회원)',
        '누리집 전자도서관 메뉴에서 전자책·오디오북 대출'
      ],
      loan: '전자책 5권·7일',
      status: '2026-10-23부터 보안 취약점 개선 조치로 전자도서관 누리집(전자책·오디오북·전자저널)이 일시 중단 중입니다. 구독형 전자잡지 등은 통합공공도서관 누리집을 통해 재개될 예정입니다.',
      url: 'https://gnelib.gne.go.kr/'
    },

    {
      id: 'seoul', group: 'capital', region: '서울',
      name: '서울도서관 전자도서관',
      desc: '서울시 대표도서관의 전자책·오디오북·국외전자책',
      eligibility: '서울시 거주·재직·재학 (정회원)',
      method: [
        '서울도서관 누리집 회원가입',
        '비대면 서울시민인증 또는 도서관 방문으로 정회원',
        '전자도서관 로그인 → 전자책·오디오북 대출'
      ],
      loan: '20권·15일',
      note: '전자책은 정회원만 이용할 수 있습니다. 대한민국 국민이면 가입되는 준회원은 전자책이 되지 않습니다.',
      url: 'https://elib.seoul.go.kr/'
    },
    {
      id: 'sen', group: 'capital', region: '서울',
      name: '서울특별시교육청 전자도서관',
      desc: '서울교육청 도서관·평생학습관 회원을 위한 전자도서관',
      eligibility: '서울시 거주·재직·재학 (대출회원)',
      method: [
        '통합도서관 홈페이지 회원가입(준회원)',
        '비대면 서울시민인증 또는 도서관 방문으로 대출회원 등록',
        '전자도서관에 통합도서관 ID로 로그인(최초 1회)'
      ],
      loan: '도서관 정책',
      note: '서울 소재 직장·학교 재직·재학자는 비대면 인증이 안 되어 도서관 방문이 필요합니다.',
      url: 'https://e-lib.sen.go.kr/'
    },
    {
      id: 'gg', group: 'capital', region: '경기',
      name: '경기도서관 전자책서비스',
      desc: '옛 경기도사이버도서관 — 경기도민 전자책·오디오북',
      eligibility: '경기도서관 회원 + 경기도민 인증',
      method: [
        '경기도서관 회원가입',
        '경기도민 인증 완료',
        '전자책서비스에서 소장형·구독형 전자책과 오디오북 대출'
      ],
      loan: '월 5권(전자책 3·오디오북 2)',
      note: '2026-04-01부터 경기도사이버도서관이 경기도서관으로 통합되었습니다. 구독형 전자책은 도민인증 회원만 이용할 수 있습니다.',
      url: 'https://ebook.library.kr/'
    },

    {
      id: 'busan', group: 'metro', region: '부산',
      name: '부산광역시 전자도서관',
      desc: '부산 지역 공공도서관 통합 전자책·오디오북',
      eligibility: '부산시민 (부산 책이음회원)',
      method: [
        '부산시 도서관 통합회원(책이음) 가입',
        '2026-05-12부터 비대면 부산시민인증으로 모바일 회원증 발급',
        '전자도서관에 책이음 아이디로 로그인 후 대출'
      ],
      loan: '도서관 정책',
      url: 'https://library.busan.go.kr/elib/index.do'
    },
    {
      id: 'daegu', group: 'metro', region: '대구',
      name: '대구전자도서관',
      desc: '대구통합도서관 회원을 위한 소장형·구독형 전자책',
      eligibility: '대구통합도서관 정회원 (대구시 거주·재직·재학)',
      method: [
        '대구통합도서관 회원가입·정회원 등록',
        '대구전자도서관 로그인',
        '전자책 대출 — 소장형 3권·8일, 구독형 월 7권·15일'
      ],
      loan: '3권·8일 / 구독형 월 7권',
      url: 'https://library.daegu.go.kr/elib/index.do'
    },
    {
      id: 'incheon', group: 'metro', region: '인천',
      name: '인천광역시 통합전자도서관',
      desc: '인천 60여 개 공공도서관이 함께 쓰는 전자도서관',
      eligibility: '인천지역 공공도서관 책이음 회원',
      method: [
        '인천 공공도서관 책이음 회원증 발급',
        '통합전자도서관 로그인(최초 1회 누리집 방문 권장)',
        '전자책·오디오북 대출'
      ],
      loan: '전자책 10권·7일',
      url: 'https://www.incheonlib.go.kr/ebook/'
    },
    {
      id: 'daejeon', group: 'metro', region: '대전',
      name: '대전광역시 한밭도서관 전자도서관',
      desc: '대전공공도서관 정회원을 위한 소장형·구독형 전자책',
      eligibility: '대전공공도서관 정회원 (타지역 책이음 회원 불가)',
      method: [
        '대전공공도서관 회원가입·정회원 인증',
        '전자도서관 로그인(브라우저 팝업 허용 필요)',
        '소장형·구독형 전자책 대출'
      ],
      loan: '10권',
      note: '타지역 책이음 회원은 대전 전자책을 이용할 수 없습니다. 대출 기간은 자료·서비스에 따라 다릅니다.',
      url: 'https://ebook.u-library.kr/elibrary-front/main.ink'
    },
    {
      id: 'gwangju', group: 'metro', region: '광주',
      name: '전남광주통합특별시 광주도서관 전자도서관',
      desc: '광주도서관의 소장형·구독형 전자책과 오디오북',
      eligibility: '광주도서관 정회원 (홈페이지 회원가입·회원증 소지자)',
      method: [
        '광주도서관 홈페이지 회원가입·회원증 발급',
        '전자도서관 → 소장형·구독형 전자책, 오디오북',
        'PC는 뷰어 설치, 모바일은 교보·예스24 전자도서관 앱에서 도서관 선택'
      ],
      loan: '5권·14일',
      note: '2026-07-01부터 광주광역시립도서관이 전남광주통합특별시 광주도서관으로 바뀌었습니다.',
      url: 'https://gjlib.jeonnam-gwangju.go.kr/main/contents/keepElib'
    },
    {
      id: 'ulsan', group: 'metro', region: '울산',
      name: '울산전자도서관',
      desc: '울산도서관의 소장형·구독형 전자책과 전자잡지',
      eligibility: '울산도서관 정회원 (울산시 거주·재직·재학)',
      method: [
        '울산도서관 회원가입',
        '울산시민인증으로 모바일 회원증(정회원) 발급',
        '울산전자도서관에서 소장형·구독형 전자책, 전자잡지 이용'
      ],
      loan: '소장형 5권·15일',
      status: '2026년 구독형 전자책은 예산 소진으로 11월 1일부터 마감되었고, 2027년 1월에 재개될 예정입니다.',
      url: 'https://library.ulsan.go.kr/lib/elib/main.do'
    },

    {
      id: 'gangwon', group: 'gangwon-chungcheong', region: '강원',
      name: '강원특별자치도교육청 전자도서관',
      desc: '강원교육청 교육문화관·도서관 통합 전자도서관',
      eligibility: '강원특별자치도 거주·재직·재학 (정회원)',
      method: [
        '홈페이지 회원가입 후 온라인으로 정회원 전환',
        '타 시도 거주 직장·학생은 도서관 방문(재직·재학증명서)',
        '전자도서관 로그인 → 전자책·오디오북·전자잡지·e러닝'
      ],
      loan: '소장형 5권·14일 / 구독형 월 15권',
      url: 'https://ebook.gwe.go.kr/elib/index.do'
    },
    {
      id: 'chungbuk', group: 'gangwon-chungcheong', region: '충북',
      name: '충북교육청 통합전자도서관',
      desc: '충북교육청 소속 도서관 회원을 위한 전자책·오디오북',
      eligibility: '충북 거주·재직·재학 (정회원)',
      method: [
        '누리집 회원가입(준회원)',
        '충북도민인증(비대면) 또는 도서관 방문으로 정회원',
        '통합전자도서관 로그인 후 전자책·오디오북 대출'
      ],
      loan: '5권·15일',
      url: 'https://e-lib.cbe.go.kr/'
    },
    {
      id: 'chungnam', group: 'gangwon-chungcheong', region: '충남',
      name: '충남도서관 전자책',
      desc: '충남도서관 정회원을 위한 소장형·구독형 전자책',
      eligibility: '충남도서관 정회원 (대출증 발급 또는 비대면 인증)',
      method: [
        '충남도서관 회원가입·정회원 인증',
        '자료검색 → 전자책 → 소장형·구독형 선택',
        '전자책·오디오북 대출'
      ],
      loan: '7권·15일',
      url: 'https://library.chungnam.go.kr/'
    },

    {
      id: 'jeonnam', group: 'honam-jeju', region: '전남',
      name: '전남광주통합특별시 전남도서관 전자도서관',
      desc: '전남도서관 회원을 위한 전자책·오디오북·구독형',
      eligibility: '전남광주통합특별시 관내 거주자·재직자',
      method: [
        '전남도서관 도서대출회원 가입',
        '전자도서관 로그인',
        '전자책·오디오북·구독형 전자책 대출'
      ],
      loan: '5권·7일',
      note: '비대면 거주 확인으로 회원가입할 수 있습니다. 2026년 7월 전남·광주 행정통합 이후 명칭이 바뀌었습니다.',
      url: 'https://jnlib.jeonnam-gwangju.go.kr/ebook/main'
    },
    {
      id: 'jeju', group: 'honam-jeju', region: '제주',
      name: '제주특별자치도 공공도서관 전자도서관',
      desc: '한라·우당·탐라 등 제주 공공도서관 통합 전자도서관',
      eligibility: '제주특별자치도 공공도서관 통합회원 (제주 거주·재학·재직)',
      method: [
        'Lib-Homepass로 도서관 방문 없이 통합 정회원 가입(본인인증 2단계)',
        '모바일 회원증 발급',
        '통합도서관 누리집·앱에서 전자책·오디오북 대출'
      ],
      loan: '소장형 5권·15일 / 구독형 월 5권',
      note: '전자책은 「제주도교육청 공공도서관」 앱이나 통합도서관 누리집에서 이용합니다.',
      url: 'https://org.jje.go.kr/lib/index.jje'
    }
  ]
};
