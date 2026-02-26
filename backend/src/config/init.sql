-- ============================================================
-- Technical Test - Full SQL Schema
-- Run: mysql -u root -p < src/config/init.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS technical_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE technical_test;

-- ── 1. Portfolio (CRUD via API) ──────────────────────────────
CREATE TABLE IF NOT EXISTS UserPtf (
  id       INT AUTO_INCREMENT PRIMARY KEY,
  UserId   VARCHAR(100) NOT NULL DEFAULT 'user',
  RicosId  VARCHAR(100) NOT NULL,
  `Rank`   INT NOT NULL DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_user_ricos (UserId, RicosId)
) ENGINE=InnoDB;

-- ── 2. Companies (GetAllEdEsCpy) ─────────────────────────────
CREATE TABLE IF NOT EXISTS Company (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  ObjectId        VARCHAR(50),
  CPY             VARCHAR(50) NOT NULL,
  CPYLongName     VARCHAR(255),
  ORG_ID          VARCHAR(50),
  ORG_NAME        VARCHAR(255),
  PRI             VARCHAR(50),
  CPH_Reference   VARCHAR(50),
  GPE_ShortName   VARCHAR(255),
  imported_at     DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_cpy (CPY)
) ENGINE=InnoDB;

-- ── 3. PRI Info (GetLatestPRIInfo) ───────────────────────────
CREATE TABLE IF NOT EXISTS PRIInfo (
  id                                    INT AUTO_INCREMENT PRIMARY KEY,
  IndividualRisksPole_Code              VARCHAR(50) NOT NULL,
  CPYInternalRatings_FinalInternalRating VARCHAR(20),
  oldest_rating                         DATETIME,
  newest_rating                         DATETIME,
  EW_rate_pct                           DECIMAL(10,6),
  USS_rate_pct                          DECIMAL(10,6),
  Default_rate_pct                      DECIMAL(10,6),
  Article_8_rate_pct                    DECIMAL(10,6),
  Not_Flagged_rate_pct                  DECIMAL(10,6),
  revenues_sum                          DECIMAL(20,4),
  asofdate                              DATETIME,
  CutOff                                VARCHAR(20),
  Workspace                             VARCHAR(50),
  imported_at                           DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_pri_code (IndividualRisksPole_Code)
) ENGINE=InnoDB;

-- ── 4. Audit Trails (GetEDAuditTrails) ───────────────────────
CREATE TABLE IF NOT EXISTS EDAuditTrail (
  id                              INT AUTO_INCREMENT PRIMARY KEY,
  CodeVersion                     VARCHAR(20),
  AsOfDate                        DATETIME,
  CPY_CA_CIB_ID                   VARCHAR(50),
  CPY_Long_Name                   VARCHAR(255),
  MaxMacroCat                     DECIMAL(10,4),
  Score                           DECIMAL(10,4),
  Story                           TEXT,
  CPH_Long_Name                   VARCHAR(255),
  CPH_Group_ID                    VARCHAR(50),
  CPH_ECU_ID                      VARCHAR(50),
  CPH_ECU_Long_Name               VARCHAR(255),
  CPY_Category_Code_L3            VARCHAR(50),
  CPY_Business_Line_Code          VARCHAR(50),
  CPY_Residence_Country_Code      VARCHAR(10),
  CPY_Control_Country_Code        VARCHAR(10),
  CPY_Risk_Country_Code           VARCHAR(10),
  CPY_Rating_NOR                  VARCHAR(20),
  CPY_Rating_NOR_Date             DATE,
  CPY_Rating_Methodology          VARCHAR(50),
  CPH_Rating_NOR                  VARCHAR(20),
  CPH_Rating_NOR_Date             DATE,
  CPH_Rating_Methodology          VARCHAR(50),
  CPY_RUN_entity                  VARCHAR(50),
  CPY_Business_Area_Code_L1       VARCHAR(50),
  CPY_Business_Area_Code_L2       VARCHAR(50),
  CPY_Business_Area_L2            VARCHAR(255),
  FEL_CEL                         VARCHAR(10),
  Under_Special_Supervision       VARCHAR(10),
  Date_Entrance_USS               DATE,
  Date_Exit_USS                   DATE,
  -- Financials
  Total_CPY_Authorization_Mio     DECIMAL(20,4),
  Total_CPY_Commitment_Mio        DECIMAL(20,4),
  Total_CPY_Utilisation_Mio       DECIMAL(20,4),
  Total_CPH_Authorization_Mio     DECIMAL(20,4),
  Total_CPH_Commitment_Mio        DECIMAL(20,4),
  Total_CPH_Utilisation_Mio       DECIMAL(20,4),
  -- Tocades / Indicators
  Tocade_InternalIndicators       DECIMAL(10,4),
  Story_InternalIndicators        TEXT,
  Tocade_Early_Warning            DECIMAL(10,4),
  Date_Entrance_Early_Warning     DATE,
  Date_Exit_Early_Warning         DATE,
  Tocade_News_Digimind            DECIMAL(10,4),
  Tocade_Forbearance              DECIMAL(10,4),
  Tocade_Utilizations             DECIMAL(10,4),
  Story_Utilizations              TEXT,
  Tocade_ExternalRating           DECIMAL(10,4),
  Story_ExternalRating            TEXT,
  Tocade_Market                   DECIMAL(10,4),
  Story_Market                    TEXT,
  Tocade_Equity                   DECIMAL(10,4),
  Story_Equity                    TEXT,
  Tocade_CDS                      DECIMAL(10,4),
  Story_CDS                       TEXT,
  Tocade_FinancialsRatios         DECIMAL(10,4),
  Story_FinancialsRatios          TEXT,
  Tocade_SectorIndicators         DECIMAL(10,4),
  Story_SectorIndicators          TEXT,
  Tocade_EarlySignal              DECIMAL(10,4),
  Story_EarlySignal               TEXT,
  Tocade_DynamicNOF               DECIMAL(10,4),
  Story_DynamicNOF                TEXT,
  Tocade_AlternativeSignals       DECIMAL(10,4),
  Story_AlternativeSignals        TEXT,
  Tocade_Fraude_1                 DECIMAL(10,4),
  Fraud_story                     TEXT,
  -- Market data
  ISIN                            VARCHAR(50),
  Spread5y                        DECIMAL(10,4),
  Var_CDS_1d                      DECIMAL(10,4),
  Var_CDS_1w                      DECIMAL(10,4),
  Var_CDS_1m                      DECIMAL(10,4),
  Var_CDS_1q                      DECIMAL(10,4),
  Var_CDS_1y                      DECIMAL(10,4),
  Var_Equity_1d                   DECIMAL(10,4),
  Var_Equity_1w                   DECIMAL(10,4),
  Var_Equity_1m                   DECIMAL(10,4),
  Var_Equity_1q                   DECIMAL(10,4),
  Var_Equity_1y                   DECIMAL(10,4),
  -- Ratings agencies
  Moodys_Rating                   VARCHAR(20),
  SnP_Rating                      VARCHAR(20),
  Fitch_Rating                    VARCHAR(20),
  -- Beneish indices
  Beneish_Asset_Quality_Index           DECIMAL(15,7),
  Beneish_Days_Sales_Receivables_Index  DECIMAL(15,7),
  Beneish_Sales_Growth_Index            DECIMAL(15,7),
  Beneish_Depreciation_Index            DECIMAL(15,7),
  Beneish_SGA_Expenses_Index            DECIMAL(15,7),
  Beneish_Total_Accruals_Total_Assets   DECIMAL(15,7),
  Beneish_Leverage_Index                DECIMAL(15,7),
  Beneish_Gross_Margin_Index            DECIMAL(15,7),
  -- Sector
  IFRS_stress_sector              VARCHAR(50),
  IFRS_stress_level               VARCHAR(10),
  -- Follow-up
  Comment                         TEXT,
  ManualFollowupFlag              VARCHAR(50),
  Comment_or_flag_date            DATE,
  imported_at                     DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_audit_cpy (CPY_CA_CIB_ID),
  INDEX idx_audit_date (AsOfDate)
) ENGINE=InnoDB;

-- ── 5. Early Signal Details (GetLatestESDetails) ─────────────
CREATE TABLE IF NOT EXISTS ESDetail (
  id                INT AUTO_INCREMENT PRIMARY KEY,
  PredictionID      VARCHAR(100),
  VariableName      VARCHAR(100),
  VariableType      VARCHAR(50),
  ValueString       VARCHAR(255),
  ValueDate         DATETIME,
  ValueFloat        DECIMAL(20,8),
  ShapContribution  DECIMAL(20,8),
  RicosId           VARCHAR(50),
  imported_at       DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_es_ricos (RicosId),
  INDEX idx_es_pred (PredictionID)
) ENGINE=InnoDB;

-- ── 6. News (GetLatestCPYEDNews) ─────────────────────────────
CREATE TABLE IF NOT EXISTS CPYNews (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  Title            VARCHAR(500),
  PublicationDate  DATETIME,
  Description      TEXT,
  Extract          TEXT,
  RicosId          VARCHAR(50),
  SearchType       VARCHAR(50),
  MatchReason      VARCHAR(100),
  Value            VARCHAR(100),
  score            INT DEFAULT 0,
  imported_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_news_ricos (RicosId),
  INDEX idx_news_date (PublicationDate)
) ENGINE=InnoDB;

-- ── 7. News Recaps (GetLatestCPYEDNewsRecaps) ────────────────
CREATE TABLE IF NOT EXISTS NewsRecap (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  recap_id     INT UNIQUE,
  recap        LONGTEXT,
  imported_at  DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

