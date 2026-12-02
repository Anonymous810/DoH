DROP DATABASE IF EXISTS `web_server`;
CREATE DATABASE IF NOT EXISTS `web_server`;

USE `web_server`;

CREATE TABLE `users` (
    `user_id` INT(6) NOT NULL AUTO_INCREMENT,
    `username` VARCHAR(64) NOT NULL,
    `password` VARCHAR(64) NOT NULL,
    `firstname` VARCHAR(64) NOT NULL,
    `lastname` VARCHAR(64) NOT NULL,
    PRIMARY KEY (`user_id`)
) DEFAULT CHARSET=latin1;

CREATE TABLE `sessions` (
    `session_id` VARCHAR(64) NOT NULL,
    `user_id` INT(6) NOT NULL,
    Primary KEY (`session_id`)
) DEFAULT CHARSET=latin1;

CREATE TABLE `accounts`(
    `account_num` INT(12) NOT NULL,
    `user_id` INT(6) NOT NULL,
    `account_type` VARCHAR(8) NOT NULL,
    `current_balance` FLOAT(2) DEFAULT 0.00,
    `interest_rate` FLOAT(2),
    `over_draft` FLOAT(2),
    PRIMARY KEY (`account_num`)
) DEFAULT CHARSET=latin1;

INSERT INTO users (username, password, firstname, lastname) VALUES ('HalleyLabs', 'halcyondaze', 'Em', 'Essex'), ('Femtanyl', 'katamari', 'Noelle', 'Mansbridge'), ('Dither', 'pixel', 'Dither', 'NoSurname'), ('ChalkEaters', 'doomcrossing', 'Alios', 'Ergy'), ('demo', 'pass', 'Test', 'Account');
    
INSERT INTO accounts (account_num, user_id, account_type, current_balance, interest_rate, over_draft) VALUES 
    (000000097105, 1, 'IRA', 76928.68, 0.00, 0.00),
    (000000162507, 1, 'Savings', 862177.7,  0.4, 0.00), 
    (000001315862, 2, 'Savings', 200745.27,  0.4, 0.00), 
    (000001205566, 2, 'Checking', 794.7,  0.00, 1500.00), 
    (000002894923, 3, 'Savings', 146936.47, 0.4, 0.00),
    (000003047387, 4, 'Checking', 1508.01, 0.00, 500.00),
    (000003835725, 4, 'CD', 59078.78, 0.00, 0.00),
    (000004953718, 5, 'Savings', 41986.84, 0.4, 0.00),
    (000004861256, 5, 'Checking', 3261.28, 0.00, 1000.00);

CREATE USER 'server'@'172.22.0.3' IDENTIFIED BY 'server_pass';
FLUSH PRIVILEGES;
GRANT ALL ON web_server.* TO 'server'@'172.22.0.3';
FLUSH PRIVILEGES;

DROP DATABASE IF EXISTS `web_server_two`;
CREATE DATABASE `web_server_two`;

USE `web_server_two`;

CREATE TABLE `users` (
    `user_id` INT(6) NOT NULL AUTO_INCREMENT,
    `username` VARCHAR(64) NOT NULL,
    `password` VARCHAR(64) NOT NULL,
    `firstname` VARCHAR(64) NOT NULL,
    `lastname` VARCHAR(64) NOT NULL,
    PRIMARY KEY (`user_id`)
) DEFAULT CHARSET=latin1;

CREATE TABLE `sessions` (
    `session_id` VARCHAR(64) NOT NULL,
    `user_id` INT(6) NOT NULL,
    Primary KEY (`session_id`)
) DEFAULT CHARSET=latin1;

CREATE TABLE `accounts`(
    `account_num` INT(12) NOT NULL,
    `user_id` INT(6) NOT NULL,
    `account_type` VARCHAR(8) NOT NULL,
    `current_balance` FLOAT(2) DEFAULT 0.00,
    `interest_rate` FLOAT(2),
    `over_draft` FLOAT(2),
    PRIMARY KEY (`account_num`)
) DEFAULT CHARSET=latin1;

INSERT INTO users (username, password, firstname, lastname) VALUES ('HalleyLabs', 'halcyondaze', 'Em', 'Essex'), ('Femtanyl', 'katamari', 'Noelle', 'Mansbridge'), ('Dither', 'pixel', 'Dither', 'NoSurname'), ('ChalkEaters', 'doomcrossing', 'Alios', 'Ergy'), ('demo', 'pass', 'Test', 'Account');
    
INSERT INTO accounts (account_num, user_id, account_type, current_balance, interest_rate, over_draft) VALUES 
    (000000097105, 1, 'IRA', 76928.68, 0.00, 0.00),
    (000000162507, 1, 'Savings', 862177.7,  0.4, 0.00), 
    (000001315862, 2, 'Savings', 200745.27,  0.4, 0.00), 
    (000001205566, 2, 'Checking', 794.7,  0.00, 1500.00), 
    (000002894923, 3, 'Savings', 146936.47, 0.4, 0.00),
    (000003047387, 4, 'Checking', 1508.01, 0.00, 500.00),
    (000003835725, 4, 'CD', 59078.78, 0.00, 0.00),
    (000004953718, 5, 'Savings', 41986.84, 0.4, 0.00),
    (000004861256, 5, 'Checking', 3261.28, 0.00, 1000.00);
    
CREATE USER 'server_two'@'172.22.0.4' IDENTIFIED BY 'server_pass';
FLUSH PRIVILEGES;
GRANT ALL ON web_server_two.* TO 'server_two'@'172.22.0.4';
FLUsH PRIVILEGES;

DROP DATABASE IF EXISTS `web_server_three`;
CREATE DATABASE `web_server_three`;

USE `web_server_three`;

CREATE TABLE `users` (
    `user_id` INT(6) NOT NULL AUTO_INCREMENT,
    `username` VARCHAR(64) NOT NULL,
    `password` VARCHAR(64) NOT NULL,
    `firstname` VARCHAR(64) NOT NULL,
    `lastname` VARCHAR(64) NOT NULL,
    PRIMARY KEY (`user_id`)
) DEFAULT CHARSET=latin1;

CREATE TABLE `sessions` (
    `session_id` VARCHAR(64) NOT NULL,
    `user_id` INT(6) NOT NULL,
    Primary KEY (`session_id`)
) DEFAULT CHARSET=latin1;

CREATE TABLE `accounts`(
    `account_num` INT(12) NOT NULL,
    `user_id` INT(6) NOT NULL,
    `account_type` VARCHAR(8) NOT NULL,
    `current_balance` FLOAT(2) DEFAULT 0.00,
    `interest_rate` FLOAT(2),
    `over_draft` FLOAT(2),
    PRIMARY KEY (`account_num`)
) DEFAULT CHARSET=latin1;

INSERT INTO users (username, password, firstname, lastname) VALUES ('HalleyLabs', 'halcyondaze', 'Em', 'Essex'), ('Femtanyl', 'katamari', 'Noelle', 'Mansbridge'), ('Dither', 'pixel', 'Dither', 'NoSurname'), ('ChalkEaters', 'doomcrossing', 'Alios', 'Ergy'), ('demo', 'pass', 'Test', 'Account');
    
INSERT INTO accounts (account_num, user_id, account_type, current_balance, interest_rate, over_draft) VALUES 
    (000000097105, 1, 'IRA', 76928.68, 0.00, 0.00),
    (000000162507, 1, 'Savings', 862177.7,  0.4, 0.00), 
    (000001315862, 2, 'Savings', 200745.27,  0.4, 0.00), 
    (000001205566, 2, 'Checking', 794.7,  0.00, 1500.00), 
    (000002894923, 3, 'Savings', 146936.47, 0.4, 0.00),
    (000003047387, 4, 'Checking', 1508.01, 0.00, 500.00),
    (000003835725, 4, 'CD', 59078.78, 0.00, 0.00),
    (000004953718, 5, 'Savings', 41986.84, 0.4, 0.00),
    (000004861256, 5, 'Checking', 3261.28, 0.00, 1000.00);
    
CREATE USER 'server_three'@'172.22.0.5' IDENTIFIED BY 'server_pass';
FLUSH PRIVILEGES;
GRANT ALL ON web_server_three.* TO 'server_three'@'172.22.0.5';
FLUsH PRIVILEGES;

