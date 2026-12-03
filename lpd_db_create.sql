#run "source lpd_db_create;" to run this script after login 
#create fresh db (WILL DELETE OLD)************************************
DROP DATABASE IF EXISTS lpd_database;
CREATE DATABASE lpd_database;
USE lpd_database;

#positions table*******************************************************

CREATE TABLE positions (
title                VARCHAR(50)  NOT NULL,
checkout_priv        BOOLEAN      NOT NULL DEFAULT FALSE,
submit_priv          BOOLEAN      NOT NULL DEFAULT FALSE, 
months_to_increase   INT          NOT NULL DEFAULT 0,      
    
PRIMARY KEY (title),


CONSTRAINT chk_months CHECK (months_to_increase >= 0)
);


#officer table***********************************************************

CREATE TABLE officers (

OID 	INT 		NOT NULL AUTO_INCREMENT,
name 	VARCHAR(50)	NOT NULL,
title	VARCHAR(50)	NOT NULL,
date_hired  DATE	NOT NULL,
PRIMARY KEY (OID),

#officers only hold title in positions

CONSTRAINT fk_officer_title
	FOREIGN KEY (title) REFERENCES positions(title)
	ON UPDATE CASCADE
);

#Cases table*****************************************************************

CREATE TABLE cases (
CID            INT          NOT NULL AUTO_INCREMENT,
status         ENUM	('open', 'active', 'closed') NOT NULL DEFAULT 'open',
opening_oid    INT          NOT NULL,
working_oid    INT          NULL,            
date_open      DATE         NOT NULL,
date_close     DATE         NULL,
PRIMARY KEY (CID),
    

CONSTRAINT fk_case_opening_officer
        FOREIGN KEY (opening_OID) REFERENCES officers(oid),
    
CONSTRAINT fk_case_working_officer
        FOREIGN KEY (working_OID) REFERENCES officers(oid),
   
 CONSTRAINT chk_case_dates
        CHECK (date_close IS NULL OR date_close >= date_open),
    
#closed case must have close date, open case must not
    
CONSTRAINT chk_case_closed
        CHECK ((status = 'closed') = (date_close IS NOT NULL))
);
 
#evidence table*********************************************************

CREATE TABLE evidence (
EID       INT          NOT NULL AUTO_INCREMENT,
type       VARCHAR(50)  NOT NULL,
OID        INT          NOT NULL,
CID        INT          NOT NULL,
sub_date   DATE         NOT NULL,
    
PRIMARY KEY (eid),

CONSTRAINT fk_evidence_officer
	FOREIGN KEY (oid) REFERENCES officers(oid),
    
CONSTRAINT fk_evidence_case
        FOREIGN KEY (cid) REFERENCES cases(cid)
);


#checkouts table***********************************************************
CREATE TABLE checkouts (
    
CO_NUM     INT   NOT NULL AUTO_INCREMENT,    
EID        INT   NOT NULL,    
OID        INT   NOT NULL,              
date_out   DATE  NOT NULL,    
date_in    DATE  NULL,

#not user input, generated using the IF. Not saved on disc.                  
open_eid   INT   GENERATED ALWAYS AS (IF(date_in IS NULL, EID, NULL)) VIRTUAL,

PRIMARY KEY (CO_NUM),

#enforces open_eid rule
UNIQUE KEY uq_one_open_checkout (open_eid),
    
CONSTRAINT fk_checkout_evidence
	FOREIGN KEY (EID) REFERENCES evidence(EID),

CONSTRAINT fk_checkout_officer
        FOREIGN KEY (OID) REFERENCES officers(OID),

#prevents checkout if evidence checked in
CONSTRAINT chk_checkout_dates
        CHECK (date_in IS NULL OR date_in >= date_out)
);

#**************************INSERTS**********************************************

#positions insert****************************************************************

INSERT INTO positions (title, checkout_priv, submit_priv, months_to_increase) 

VALUES
('Cadet',       FALSE, FALSE, 0),
('Patrol',      FALSE, TRUE,  6),
('Detective',   TRUE,  TRUE,  12),
('Sergeant',    TRUE,  TRUE,  0),
('Evidence Tech', TRUE, TRUE, 3),
('Lieutenant', TRUE, TRUE, 0);


#officer insert*******************************************************************
INSERT INTO officers (name, title, date_hired) 

VALUES
('Maria Lopez',       'Lieutenant',    '2009-06-15'),
('Robert Hayes',      'Sergeant',      '2012-03-01'),
('Denise Whitaker',   'Sergeant',      '2014-09-22'),
('James Carter',      'Detective',     '2017-07-10'),
('Priya Patel',       'Detective',     '2019-02-04'),
('Marcus Bell',       'Detective',     '2021-08-16'),
('Aisha Khan',        'Detective',     '2026-05-01'),
('Rosa Diaz',         'Evidence Tech', '2018-11-03'),
('Kevin O''Brien',    'Evidence Tech', '2026-10-12'),
('Tom Nguyen',        'Patrol',        '2020-01-15'),
('Sarah Mitchell',    'Patrol',        '2022-04-25'),
('Luis Ramirez',      'Patrol',        '2023-06-05'),
('Hannah Brooks',     'Patrol',        '2024-03-18'),
('Derek Johnson',     'Patrol',        '2025-01-06'),
('Emily Chen',        'Patrol',        '2026-07-14'),
('Andre Thompson',    'Patrol',        '2026-09-29'),
('Ben Walsh',         'Cadet',         '2026-08-01'),
('Olivia Grant',      'Cadet',         '2026-09-02'),
('Noah Fischer',      'Cadet',         '2026-10-20'),
('Grace Kim',         'Cadet',         '2026-11-10');


#cases insert*******************************************************************

INSERT INTO cases (status, opening_oid, working_oid, date_open, date_close) 

VALUES
('open',   4, NULL, '2026-10-02', NULL),
('active', 1, 2,    '2026-08-14', NULL),
('active', 4, 3,    '2026-09-20', NULL),
('closed', 1, 2,    '2025-12-01', '2026-04-18'),
('closed', 2, 2,    '2026-01-05', '2026-06-30');


#evidence insert*******************************************************************

INSERT INTO evidence (type, oid, cid, sub_date) 

VALUES
('Firearm',       4, 2, '2026-08-14'),
('DNA Sample',    2, 2, '2026-08-16'),
('Phone',         3, 3, '2026-09-21'),
('Fingerprints',  6, 3, '2026-09-22'),
('Clothing',      4, 1, '2026-10-02'),
('Video Footage', 2, 4, '2025-12-03'),
('Documents',     2, 5, '2026-01-06'),
('Clothing',      4, 1, '2026-10-02'),
('Firearm',       2, 2, '2026-08-14'),
('Video Footage', 1, 4, '2025-12-03'),
('Documents',     2, 5, '2026-01-06');


#checkouts insert*******************************************************************

INSERT INTO checkouts (eid, oid, date_out, date_in) 

VALUES
(1, 2, '2026-08-20', '2026-08-22'),
(1, 6, '2026-09-01', '2026-09-03'),
(2, 6, '2026-08-18', '2026-08-25'),
(3, 3, '2026-11-20', NULL),          
(6, 2, '2026-01-10', '2026-01-12'),
(4, 6, '2026-11-25', NULL);          
 
