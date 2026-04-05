CREATE DATABASE IF NOT EXISTS smart_factory
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE smart_factory;

DROP TABLE IF EXISTS notices;
DROP TABLE IF EXISTS factories;

CREATE TABLE factories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    location VARCHAR(100) NOT NULL,
    status ENUM('RUNNING', 'STOPPED', 'MAINTENANCE') NOT NULL,
    production_rate DECIMAL(5,2) NOT NULL,
    production_target INT NOT NULL,
    current_output INT NOT NULL,
    manager_name VARCHAR(100) NOT NULL,
    line_count INT NOT NULL,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE notices (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    author_name VARCHAR(100) NOT NULL,
    category VARCHAR(50) NOT NULL,
    notice_status ENUM('NOTICE', 'URGENT') NOT NULL DEFAULT 'NOTICE',
    content TEXT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO factories (
    name,
    location,
    status,
    production_rate,
    production_target,
    current_output,
    manager_name,
    line_count,
    updated_at
) VALUES
('서울 스마트 공장', '서울', 'RUNNING', 92.40, 1200, 1109, '이다훈', 4, NOW()),
('부산 조립 공장', '부산', 'RUNNING', 87.10, 950, 827, '홍길동', 3, NOW()),
('인천 센서 공장', '인천', 'MAINTENANCE', 61.80, 780, 482, '김철수', 2, NOW()),
('대구 부품 공장', '대구', 'STOPPED', 45.50, 650, 296, '박영희', 2, NOW()),
('대전 AI 공장', '대전', 'RUNNING', 96.20, 1400, 1346, '최민준', 5, NOW());

INSERT INTO notices (
    title,
    author_name,
    category,
    notice_status,
    content,
    created_at
) VALUES
('4월 생산 안전 점검 안내', '이다훈', '안전', 'URGENT', '4월 5일 오전 10시에 전 공장 안전 점검을 진행합니다. 각 공장 담당자는 설비 점검표를 사전에 확인해 주세요.', NOW()),
('주간 생산 실적 보고 제출', '홍길동', '생산', 'NOTICE', '이번 주 생산 실적 보고서는 금요일 오후 4시까지 전사 게시판 양식에 맞춰 제출해 주세요.', NOW() - INTERVAL 1 DAY),
('센서 라인 정기 보수 일정', '김철수', '설비', 'NOTICE', '인천 센서 공장은 다음 주 월요일부터 정기 보수를 진행합니다. 보수 기간 동안 일부 설비 가동이 제한됩니다.', NOW() - INTERVAL 2 DAY),
('긴급 설비 점검 공지', '박영희', '설비', 'URGENT', '대구 부품 공장 전력 설비 점검으로 오늘 오후 3시부터 일부 구역 출입이 제한됩니다.', NOW() - INTERVAL 3 DAY),
('AI 공장 시범 운영 결과 공유', '최민준', '기획', 'NOTICE', '대전 AI 공장의 시범 운영 결과 생산율이 목표 대비 96.2%를 기록했습니다. 세부 내용은 주간 회의에서 공유 예정입니다.', NOW() - INTERVAL 4 DAY);
