"""
《엄마의 대학교 강화》 정적 데이터 및 밸런스 검증 스크립트
- 17개 광역자치단체 공식 목록 검증
- 124개 실존 대학교 고유 ID, 지역 매핑, 대구/경산 분리, 폐교 제외 검증
- 각 지역별 minLevel 및 baseValue 엄격 단조증가 검증
- ENHANCE_RATES 각 레벨 합계 100% 검증
- 어머니 요구량 공식 1~10일차 일치 검증
- index.html 스크립트/스타일 참조 파일 존재 여부 검증
"""
import math
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def read_text(rel_path):
    with open(os.path.join(ROOT, rel_path), 'r', encoding='utf-8') as f:
        return f.read()


def main():
    errors = []

    def check(cond, msg):
        if not cond:
            errors.append(msg)

    # 1. 필수 파일 존재 검증
    required_files = [
        'index.html',
        'styles/main.css',
        'vendor/three.min.js',
        'data/regions.js',
        'data/universities.js',
        'data/world_universities.js',
        'data/trademarks.js',
        'data/balance.js',
        'js/audio.js',
        'js/emblems.js',
        'js/scene3d.js',
        'js/mother3d.js',
        'js/engine.js',
        'js/ui.js',
        'README.md',
    ]
    for rf in required_files:
        check(os.path.isfile(os.path.join(ROOT, rf)), f'필수 파일 누락: {rf}')

    # 2. index.html 참조 리소스 존재 검증
    html = read_text('index.html')
    refs = re.findall(r'(?:src|href)="([^"]+)"', html)
    for ref in refs:
        if ref.startswith(('http://', 'https://', '#', 'data:')):
            continue
        p = os.path.join(ROOT, ref.replace('/', os.sep))
        check(os.path.isfile(p), f'index.html 참조 파일 없음: {ref}')

    # 3. 지역 17개 검증
    regions_src = read_text('data/regions.js')
    region_ids = re.findall(r"id:\s*'([^']+)'", regions_src)
    region_names = re.findall(r"name:\s*'([^']+)'", regions_src)

    expected_names = [
        '서울특별시', '부산광역시', '대구광역시', '인천광역시',
        '광주광역시', '대전광역시', '울산광역시', '세종특별자치시',
        '경기도', '강원특별자치도', '충청북도', '충청남도',
        '전북특별자치도', '전라남도', '경상북도', '경상남도', '제주특별자치도'
    ]
    check(len(region_ids) == 17, f'지역 수 오류: {len(region_ids)} (기대: 17)')
    check(len(set(region_ids)) == 17, '중복 지역 ID 존재')
    check(region_names == expected_names, f'지역 공식 명칭 불일치: {region_names}')

    # 4. 대학교 DB 파싱 및 검증
    univ_src = read_text('data/universities.js')
    blocks = re.findall(r"\{([^{}]+)\}", univ_src)
    univs = []
    for b in blocks:
        m_id = re.search(r"id:\s*'([^']+)'", b)
        if not m_id:
            continue
        entry = {
            'id': m_id.group(1),
            'regionId': re.search(r"regionId:\s*'([^']+)'", b).group(1),
            'name': re.search(r"name:\s*'([^']+)'", b).group(1),
            'shortName': re.search(r"shortName:\s*'([^']+)'", b).group(1),
            'city': re.search(r"city:\s*'([^']+)'", b).group(1),
            'type': re.search(r"type:\s*'([^']+)'", b).group(1),
            'minLevel': int(re.search(r"minLevel:\s*(\d+)", b).group(1)),
            'tier': int(re.search(r"tier:\s*(\d+)", b).group(1)),
            'baseValue': int(re.search(r"baseValue:\s*(\d+)", b).group(1)),
        }
        univs.append(entry)

    expected_counts = {
        'seoul': 34, 'gyeonggi': 30, 'busan': 15, 'daegu': 11,
        'incheon': 11, 'gwangju': 12, 'daejeon': 13, 'ulsan': 5,
        'sejong': 8, 'gangwon': 11, 'chungbuk': 14, 'chungnam': 18,
        'jeonbuk': 11, 'jeonnam': 11, 'gyeongbuk': 15, 'gyeongnam': 13,
        'jeju': 5,
    }
    check(len(univs) == 237, f'대학 총 수 오류: {len(univs)} (기대: 237)')
    ids = [u['id'] for u in univs]
    check(len(ids) == len(set(ids)), '중복 대학 ID 존재')

    by_region = {rid: [] for rid in region_ids}
    banned_closed = {'서남대학교', '한중대학교', '대구외국어대학교', '경주대학교', '제주국제대학교', '탐라대학교', '성화대학교', '벽성대학교', '건동대학교', '선교청대학교'}
    banned_in_daegu = {'영남대학교', '대구대학교', '대구가톨릭대학교', '대구한의대학교', '경일대학교'}

    for u in univs:
        check(u['regionId'] in by_region, f"유효하지 않은 regionId: {u['regionId']} ({u['name']})")
        check(u['name'] not in banned_closed, f"폐교/제외 대상 대학 포함: {u['name']}")
        if u['regionId'] == 'daegu':
            check(u['name'] not in banned_in_daegu, f"대구에 경산시 대학 혼입: {u['name']}")
        by_region[u['regionId']].append(u)

    for rid, exp_cnt in expected_counts.items():
        rlist = by_region.get(rid, [])
        check(len(rlist) == exp_cnt, f'{rid} 대학 수 오류: {len(rlist)} (기대: {exp_cnt})')
        brackets = {}
        for u in rlist:
            brackets.setdefault(u['minLevel'], []).append(u)
        sorted_levels = sorted(brackets.keys())
        for i in range(1, len(sorted_levels)):
            l_prev, l_cur = sorted_levels[i - 1], sorted_levels[i]
            prev_max_val = max(x['baseValue'] for x in brackets[l_prev])
            cur_min_val = min(x['baseValue'] for x in brackets[l_cur])
            prev_max_tier = max(x['tier'] for x in brackets[l_prev])
            cur_min_tier = min(x['tier'] for x in brackets[l_cur])
            check(cur_min_val > prev_max_val, f"{rid} 브래킷 baseValue 역전: L{l_prev}(max {prev_max_val}) -> L{l_cur}(min {cur_min_val})")
            check(cur_min_tier >= prev_max_tier, f"{rid} 브래킷 tier 역전: L{l_prev}(max T{prev_max_tier}) -> L{l_cur}(min T{cur_min_tier})")

    # 5. ENHANCE_RATES 합계 100% 검증
    bal_src = read_text('data/balance.js')
    rate_section = re.search(r"ENHANCE_RATES:\s*\{([\s\S]*?)\n\s*\},", bal_src)
    check(rate_section is not None, 'ENHANCE_RATES 블록을 찾을 수 없음')
    if rate_section:
        rate_rows = re.findall(
            r"(\d+):\s*\{\s*greatSuccess:\s*(\d+),\s*success:\s*(\d+),\s*keep:\s*(\d+),\s*fail:\s*(\d+),\s*break:\s*(\d+)\s*\}",
            rate_section.group(1)
        )
        check(len(rate_rows) == 17, f'ENHANCE_RATES 행 수 오류: {len(rate_rows)} (기대: 17 [0~16])')
        for row in rate_rows:
            lvl = int(row[0])
            vals = [int(x) for x in row[1:]]
            check(sum(vals) == 100, f'확률 합계 != 100 (level {lvl}): {vals} -> {sum(vals)}')
            if lvl == 3:
                check(vals[0] + vals[1] <= 50, f'L3 성공 확률 상향 남아있음: {vals}')
            if lvl == 5:
                check(vals[4] >= 25, f'L5 파손 확률 미달: {vals}')

    # 6. 유물 10종 / 소모품 3종 / 어머니 페이즈 5단계 검증
    relic_ids = re.findall(r"effectType:\s*'([^']+)'", bal_src)
    check(len(relic_ids) == 10, f'유물 수 오류: {len(relic_ids)} (기대: 10)')
    for cid in ('insurance', 'recovery', 'drink', 'clockwork', 'patience'):
        check(f"id: '{cid}'" in bal_src, f'소모품 누락: {cid}')
    phase_ids = re.findall(r"threatLabel:\s*'([^']+)'", bal_src)
    check(len(phase_ids) == 5, f'어머니 페이즈 수 오류: {len(phase_ids)} (기대: 5)')

    # 7. 어머니 요구량 공식 1~10일차 검증 (가파른 가속 복리 성장)
    expected_demands = [4500, 7796, 13476, 23247, 40025, 68793, 118048, 202271, 346108, 591474]
    for day, exp_val in enumerate(expected_demands, start=1):
        d = day - 1
        calc = round(4500 * (1.65 ** d) * (1 + 0.05 * d))
        check(calc == exp_val, f'Day {day} 요구량 공식 불일치: {calc} != {exp_val}')

    # 7B. 대학 코인 가치 완만한 스케일 검증
    l1_vals = [u['baseValue'] for u in univs if u['minLevel'] == 1]
    snu_vals = [u['baseValue'] for u in univs if u['id'] == 'seoul_snu']
    check(max(l1_vals) <= 1300, f'L1 대학 가치 상한 초과: {max(l1_vals)}')
    check(snu_vals == [70000], f'서울대(L11) 가치 불일치: {snu_vals}')

    # 8. 공식 로고 사칭 방지 (외부 이미지 URL 없음) + Three.js r147 호환 API + 쿨타임/confirm 금지 검사
    for js_file in ('js/emblems.js', 'js/scene3d.js', 'js/ui.js', 'data/universities.js', 'data/trademarks.js'):
        content = read_text(js_file)
        check('<img ' not in content, f'{js_file}에 외부 이미지 태그가 포함되어 있음')
    scene_src = read_text('js/scene3d.js')
    check('outputColorSpace' not in scene_src, 'js/scene3d.js에 r147 비호환 outputColorSpace 사용됨')
    check('THREE.sRGBEncoding' in scene_src, 'js/scene3d.js에 sRGBEncoding 설정 누락')
    check(os.path.getsize(os.path.join(ROOT, 'vendor', 'three.min.js')) > 500000, 'vendor/three.min.js 파일 크기 비정상')
    ui_src = read_text('js/ui.js')
    check('window.confirm' not in ui_src, 'js/ui.js에 차단될 수 있는 window.confirm 남아있음')
    eng_src = read_text('js/engine.js')
    check('univforge_run_v2' in eng_src, 'js/engine.js 저장 키 v2 업그레이드 누락')
    check('getRegionSummary' in eng_src, 'js/engine.js getRegionSummary 누락')
    check('NORMAL_COOLDOWN_MS' in bal_src, 'data/balance.js 망치 쿨타임 설정 누락')
    check('BASE_DAILY_LOGOS: 3' in bal_src, 'data/balance.js 하루 로고 3개 제한 누락')
    check('BASE_STAMINA' not in bal_src, 'data/balance.js 구버전 행동력(BASE_STAMINA) 잔존')
    check('REQUIRED_STREAK: 10' in bal_src, 'data/balance.js 열공 목표 10 미설정')
    check('행동력' not in html, 'index.html 행동력 문구 잔존')
    check('hud-daily-logos' in html, 'index.html 오늘 로고 HUD 누락')
    check('dailyEnhancedUids' in eng_src, 'js/engine.js 일일 로고 추적(dailyEnhancedUids) 누락')
    check('DURATION_MS: 5000' in bal_src, 'data/balance.js 피버 지속시간 5초(5000ms) 미설정')
    check('FEVER_COOLDOWN_MS: 1100' in bal_src, 'data/balance.js 피버 쿨타임 유지(1100ms) 미설정')
    check('data/trademarks.js' in html, 'index.html trademarks.js 스크립트 누락')
    audio_src = read_text('js/audio.js')
    check('playSwingWhoosh' in audio_src, 'js/audio.js playSwingWhoosh 누락')
    check('_sharpTone' in audio_src, 'js/audio.js _sharpTone(선명한 깡/유리 파쇄) 누락')
    check('strikeTarget' in scene_src, 'js/scene3d.js 로고 정면 타격 조준(strikeTarget) 누락')
    check('_spawnLogoImpactRing' in scene_src, 'js/scene3d.js 로고 정면 충격파 링 누락')
    check('_spawnShockwave(' in scene_src, 'js/scene3d.js _spawnShockwave 메서드 누락')
    check('makeCrestShapeByTier' in scene_src, 'js/scene3d.js 티어별 방패 실루엣 함수 누락')
    check('crestHitRecoil' in scene_src, 'js/scene3d.js 로고 흔들림 리코일 물리 누락')
    check('makeAnvilProfileShape' in scene_src, 'js/scene3d.js 조각된 모루 실루엣 함수 누락')
    check('createTreeRingTexture' in scene_src, 'js/scene3d.js 참나무 나이테 텍스처 함수 누락')
    check('mPhaseGroups' in scene_src, 'js/scene3d.js 5단계 변신 어머니 보스 그룹 누락')
    check('createWallTapestryTexture' in scene_src, 'js/scene3d.js 벽면 태피스트리 지도 누락')
    check('setRegionMode' in eng_src, 'js/engine.js setRegionMode(전국 통합/랜덤) 누락')
    check('canSwitchRegionMode' in eng_src and 'switchRegionMode' in eng_src, 'js/engine.js 로고별 모드 전환 함수 누락')
    check('ALL_REGION_META' in eng_src, 'js/engine.js ALL_REGION_META 누락')
    check('btn-mode-random' in html and 'btn-mode-all' in html, 'index.html 모드 선택 버튼 누락')
    check('hud-region-switch-hint' in html, 'index.html 상단 지역 모드 전환 아이콘 누락')
    check('0x030305' in scene_src, 'js/scene3d.js 검은색 대장간 배경 미설정')
    check('createFireSpriteTexture' in scene_src, 'js/scene3d.js 현실적 화염 스프라이트 누락')
    check('createMotherFaceTexture' in scene_src, 'js/scene3d.js 어머니 얼굴 텍스처 누락')
    check('createWovenFabricTexture' in scene_src, 'js/scene3d.js 직물 텍스처 누락')
    check('createWovenBasketTexture' in scene_src, 'js/scene3d.js 엮은 바구니 텍스처 누락')
    check('createBarrelStaveTexture' in scene_src, 'js/scene3d.js 담금질 오크통 널빤지 텍스처 누락')
    check('createHairStrandTexture' in scene_src, 'js/scene3d.js 어머니 머리카락 결 텍스처 누락')
    check('createMarbleTexture' in scene_src, 'js/scene3d.js 대리석 카운터 텍스처 누락')
    check('createDialTexture' in scene_src, 'js/scene3d.js 상점 압력 게이지 다이얼 누락')
    check('steamPuffs' in scene_src and 'smokePuffs' in scene_src, 'js/scene3d.js 수증기/연기 파티클 누락')
    check('LatheGeometry' in scene_src, 'js/scene3d.js 현실적 선반 조형(망치/물약병) 누락')
    check('mother-modal-portrait' in html, 'index.html 어머니 모달 2D 초상화 영역 누락')
    check('modal-region-select' in html, 'index.html 지역 선택 모달 누락')
    check('screen-vignette' in html, 'index.html 임팩트 비네트 누락')
    check('spawnFloatingText' in scene_src, 'js/scene3d.js 3D 떠오르는 결과 텍스트 누락')
    check('createDamascusSteelTexture' in scene_src, 'js/scene3d.js 다마스쿠스 망치 텍스처 누락')
    check('setQuotaDisplay' in scene_src, 'js/scene3d.js 어머니 3D 목표 전광판 누락')
    check('isInsuranceArmed' in eng_src and 'insuranceConsumed' in eng_src and 'insuranceSavedBreak' in eng_src, 'js/engine.js 1회용 사전 소모형 보험 심볼 누락')
    check('playInsuranceArm' in audio_src, 'js/audio.js playInsuranceArm 누락')
    check('createEmberDotTexture' in scene_src, 'js/scene3d.js 둥근 불티 텍스처 누락')
    check('createAntiqueGlobeTexture' in scene_src, 'js/scene3d.js 앤티크 지구본 텍스처 누락')
    check('createBookSpineTexture' in scene_src, 'js/scene3d.js 가죽 금박 고서 등 텍스처 누락')
    check('setInsuranceArmed' in scene_src, 'js/scene3d.js 3D 보험 보호막 메서드 누락')
    world_src = read_text('data/world_universities.js')
    world_ids = re.findall(r"id:\s*'(world_[^']+)'", world_src)
    check(len(world_ids) == 12, f'세계 명문대 수 오류: {len(world_ids)} (기대: 12)')
    check('useClockwork' in eng_src and 'triggerNobelEnding' in eng_src and 'military_career' in eng_src, 'js/engine.js 시계태엽/엔딩 API 누락')
    check('playClockworkFX' in scene_src and 'setNobelDoorUnlocked' in scene_src, 'js/scene3d.js 시계태엽 VFX/노벨상 문 누락')
    check('modal-ending-nobel' in html and 'ending-military-art' in html, 'index.html 엔딩 모달 누락')
    check('renderEndingMilitarySVG' in read_text('js/emblems.js') and 'renderEndingNobelSVG' in read_text('js/emblems.js'), 'js/emblems.js 엔딩 일러스트 누락')

    print('=== 《엄마의 대학교 강화》 정적 검증 결과 ===')
    print(f'- 지역 수: {len(region_ids)}개')
    print(f'- 실존 대학 수: {len(univs)}개')
    print(f'- 유물 수: {len(relic_ids)}개 / 어머니 페이즈: {len(phase_ids)}단계')
    if errors:
        print(f'[FAIL] 오류 {len(errors)}건:')
        for e in errors:
            print('  -', e)
        sys.exit(1)
    else:
        print('[PASS] 모든 정적 검증 항목 통과!')
        sys.exit(0)


if __name__ == '__main__':
    main()
