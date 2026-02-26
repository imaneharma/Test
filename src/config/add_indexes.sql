USE technical_test;

-- EDAuditTrail — colonnes les plus interrogées
ALTER TABLE EDAuditTrail
  ADD INDEX idx_cpy_id   (CPY_CA_CIB_ID),
  ADD INDEX idx_asofdate (AsOfDate),
  ADD INDEX idx_cph_ecu  (CPH_ECU_ID),
  ADD INDEX idx_run      (CPY_RUN_entity),
  ADD INDEX idx_cpy_date (CPY_CA_CIB_ID, AsOfDate);

-- Company
ALTER TABLE Company
  ADD INDEX idx_pri (PRI),
  ADD INDEX idx_cph (CPH_Reference);

-- CPYNews
ALTER TABLE CPYNews
  ADD INDEX idx_news_ricos (RicosId),
  ADD INDEX idx_news_date  (PublicationDate);

-- ESDetail
ALTER TABLE ESDetail
  ADD INDEX idx_es_ricos (RicosId),
  ADD INDEX idx_es_pred  (PredictionID);

-- PRIInfo
ALTER TABLE PRIInfo
  ADD INDEX idx_pri_asof (asofdate);
