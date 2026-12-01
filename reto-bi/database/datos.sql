-- =============================================================================
-- RETO BI: DEL ETL AL DASHBOARD DECISIONAL
-- Script de inicialización de PostgreSQL con datos integrados y 3 escenarios
-- =============================================================================

DROP TABLE IF EXISTS program_details CASCADE;
DROP TABLE IF EXISTS decision_results CASCADE;

CREATE TABLE decision_results (
    scenario_id         VARCHAR(64)   NOT NULL,
    priority_rank       INTEGER       NOT NULL,
    country_key         VARCHAR(100)  NOT NULL,
    program_count       INTEGER       NOT NULL,
    avg_score           NUMERIC(10,4) NOT NULL,
    employability_index NUMERIC(10,4),
    visa_ease           VARCHAR(32),
    has_match           BOOLEAN       NOT NULL,
    priority_index      NUMERIC(10,4) NOT NULL,
    decision            VARCHAR(32)   NOT NULL,
    updated_at          TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (scenario_id, country_key)
);

CREATE TABLE program_details (
    scenario_id    VARCHAR(64)   NOT NULL,
    country_key    VARCHAR(100)  NOT NULL,
    program_id     VARCHAR(32)   NOT NULL,
    program_title  VARCHAR(200)  NOT NULL,
    source_page    VARCHAR(64)   NOT NULL,
    score          NUMERIC(6,2)  NOT NULL,
    PRIMARY KEY (scenario_id, country_key, program_id)
);

-- -----------------------------------------------------------------------------
-- ESCENARIO 1: base (Datos originales limpios y deduplicados)
-- -----------------------------------------------------------------------------
INSERT INTO decision_results (
    scenario_id, priority_rank, country_key, program_count, avg_score,
    employability_index, visa_ease, has_match, priority_index, decision
) VALUES
('base', 1, 'ALEMANIA', 2, 8.9000, 0.8500, 'Media', TRUE,  8.7400, 'PRIORITARIO'),
('base', 2, 'CANADA',   2, 8.4000, 0.8100, 'Media', TRUE,  8.2800, 'PRIORITARIO'),
('base', 3, 'ESPANA',   2, 8.6000, 0.7200, 'Alta',  TRUE,  8.0400, 'PRIORITARIO'),
('base', 4, 'CHILE',    2, 7.7000, 0.6400, 'Alta',  TRUE,  7.1800, 'NO_PRIORITARIO'),
('base', 5, 'MEXICO',   2, 7.3000, 0.5800, 'Alta',  TRUE,  6.7000, 'NO_PRIORITARIO'),
('base', 6, 'PERU',     1, 7.5000, NULL,   NULL,    FALSE, 4.5000, 'NO_PRIORITARIO');

INSERT INTO program_details (scenario_id, country_key, program_id, program_title, source_page, score) VALUES
('base', 'ALEMANIA', 'PRG-103', 'MSc in Artificial Intelligence',             'page_1.html', 9.10),
('base', 'ALEMANIA', 'PRG-201', 'MSc Data Engineering and Cloud',             'page_2.html', 8.70),
('base', 'CANADA',   'PRG-204', 'MSc Applied Machine Learning',               'page_2.html', 8.50),
('base', 'CANADA',   'PRG-301', 'MSc Business Analytics',                     'page_3.html', 8.30),
('base', 'ESPANA',   'PRG-101', 'Maestría en Ciencia de Datos Aplicada',      'page_1.html', 8.80),
('base', 'ESPANA',   'PRG-102', 'Máster en Inteligencia de Negocios',         'page_1.html', 8.40),
('base', 'CHILE',    'PRG-104', 'Maestría en Analítica Empresarial',          'page_1.html', 7.60),
('base', 'CHILE',    'PRG-302', 'Maestría en Estadística y Ciencia de Datos', 'page_3.html', 7.80),
('base', 'MEXICO',   'PRG-202', 'Maestría en Gestión de Tecnologías',         'page_2.html', 7.20),
('base', 'MEXICO',   'PRG-203', 'Maestría en Ingeniería de Software',         'page_2.html', 7.40),
('base', 'PERU',     'PRG-303', 'Maestría en Sistemas de Información',        'page_3.html', 7.50);

-- -----------------------------------------------------------------------------
-- ESCENARIO 2: test_1_change_decision (Chile sube a 8.60 y entra a PRIORITARIO)
-- -----------------------------------------------------------------------------
INSERT INTO decision_results (
    scenario_id, priority_rank, country_key, program_count, avg_score,
    employability_index, visa_ease, has_match, priority_index, decision
) VALUES
('test_1_change_decision', 1, 'ALEMANIA', 2, 8.9000, 0.8500, 'Media', TRUE,  8.7400, 'PRIORITARIO'),
('test_1_change_decision', 2, 'CANADA',   2, 8.4000, 0.8100, 'Media', TRUE,  8.2800, 'PRIORITARIO'),
('test_1_change_decision', 3, 'ESPANA',   2, 8.6000, 0.7200, 'Alta',  TRUE,  8.0400, 'PRIORITARIO'),
('test_1_change_decision', 4, 'CHILE',    2, 8.6000, 0.6400, 'Alta',  TRUE,  7.7200, 'PRIORITARIO'),
('test_1_change_decision', 5, 'MEXICO',   2, 7.3000, 0.5800, 'Alta',  TRUE,  6.7000, 'NO_PRIORITARIO'),
('test_1_change_decision', 6, 'PERU',     1, 7.5000, NULL,   NULL,    FALSE, 4.5000, 'NO_PRIORITARIO');

INSERT INTO program_details (scenario_id, country_key, program_id, program_title, source_page, score) VALUES
('test_1_change_decision', 'ALEMANIA', 'PRG-103', 'MSc in Artificial Intelligence',             'page_1.html', 9.10),
('test_1_change_decision', 'ALEMANIA', 'PRG-201', 'MSc Data Engineering and Cloud',             'page_2.html', 8.70),
('test_1_change_decision', 'CANADA',   'PRG-204', 'MSc Applied Machine Learning',               'page_2.html', 8.50),
('test_1_change_decision', 'CANADA',   'PRG-301', 'MSc Business Analytics',                     'page_3.html', 8.30),
('test_1_change_decision', 'ESPANA',   'PRG-101', 'Maestría en Ciencia de Datos Aplicada',      'page_1.html', 8.80),
('test_1_change_decision', 'ESPANA',   'PRG-102', 'Máster en Inteligencia de Negocios',         'page_1.html', 8.40),
('test_1_change_decision', 'CHILE',    'PRG-104', 'Maestría en Analítica Empresarial',          'page_1.html', 8.60),
('test_1_change_decision', 'CHILE',    'PRG-302', 'Maestría en Estadística y Ciencia de Datos', 'page_3.html', 8.60),
('test_1_change_decision', 'MEXICO',   'PRG-202', 'Maestría en Gestión de Tecnologías',         'page_2.html', 7.20),
('test_1_change_decision', 'MEXICO',   'PRG-203', 'Maestría en Ingeniería de Software',         'page_2.html', 7.40),
('test_1_change_decision', 'PERU',     'PRG-303', 'Maestría en Sistemas de Información',        'page_3.html', 7.50);

-- -----------------------------------------------------------------------------
-- ESCENARIO 3: test_2_duplicate_html (Duplicado PRG-204 interceptado; sin cambios)
-- -----------------------------------------------------------------------------
INSERT INTO decision_results (
    scenario_id, priority_rank, country_key, program_count, avg_score,
    employability_index, visa_ease, has_match, priority_index, decision
) VALUES
('test_2_duplicate_html', 1, 'ALEMANIA', 2, 8.9000, 0.8500, 'Media', TRUE,  8.7400, 'PRIORITARIO'),
('test_2_duplicate_html', 2, 'CANADA',   2, 8.4000, 0.8100, 'Media', TRUE,  8.2800, 'PRIORITARIO'),
('test_2_duplicate_html', 3, 'ESPANA',   2, 8.6000, 0.7200, 'Alta',  TRUE,  8.0400, 'PRIORITARIO'),
('test_2_duplicate_html', 4, 'CHILE',    2, 7.7000, 0.6400, 'Alta',  TRUE,  7.1800, 'NO_PRIORITARIO'),
('test_2_duplicate_html', 5, 'MEXICO',   2, 7.3000, 0.5800, 'Alta',  TRUE,  6.7000, 'NO_PRIORITARIO'),
('test_2_duplicate_html', 6, 'PERU',     1, 7.5000, NULL,   NULL,    FALSE, 4.5000, 'NO_PRIORITARIO');

INSERT INTO program_details (scenario_id, country_key, program_id, program_title, source_page, score) VALUES
('test_2_duplicate_html', 'ALEMANIA', 'PRG-103', 'MSc in Artificial Intelligence',             'page_1.html', 9.10),
('test_2_duplicate_html', 'ALEMANIA', 'PRG-201', 'MSc Data Engineering and Cloud',             'page_2.html', 8.70),
('test_2_duplicate_html', 'CANADA',   'PRG-204', 'MSc Applied Machine Learning',               'page_2.html', 8.50),
('test_2_duplicate_html', 'CANADA',   'PRG-301', 'MSc Business Analytics',                     'page_3.html', 8.30),
('test_2_duplicate_html', 'ESPANA',   'PRG-101', 'Maestría en Ciencia de Datos Aplicada',      'page_1.html', 8.80),
('test_2_duplicate_html', 'ESPANA',   'PRG-102', 'Máster en Inteligencia de Negocios',         'page_1.html', 8.40),
('test_2_duplicate_html', 'CHILE',    'PRG-104', 'Maestría en Analítica Empresarial',          'page_1.html', 7.60),
('test_2_duplicate_html', 'CHILE',    'PRG-302', 'Maestría en Estadística y Ciencia de Datos', 'page_3.html', 7.80),
('test_2_duplicate_html', 'MEXICO',   'PRG-202', 'Maestría en Gestión de Tecnologías',         'page_2.html', 7.20),
('test_2_duplicate_html', 'MEXICO',   'PRG-203', 'Maestría en Ingeniería de Software',         'page_2.html', 7.40),
('test_2_duplicate_html', 'PERU',     'PRG-303', 'Maestría en Sistemas de Información',        'page_3.html', 7.50);
