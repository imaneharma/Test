CREATE DATABASE IF NOT EXISTS technical_test;
USE technical_test;

CREATE TABLE IF NOT EXISTS UserPtf (
  id       INT AUTO_INCREMENT PRIMARY KEY,
  UserId   VARCHAR(100) NOT NULL DEFAULT 'user',
  RicosId  VARCHAR(100) NOT NULL,
  `Rank`   INT NOT NULL DEFAULT 0,
  UNIQUE KEY uq_user_ricos (UserId, RicosId)
);
