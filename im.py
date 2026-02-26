import json
import mysql.connector
from datetime import datetime

DB_CONFIG = {
    "host": "localhost",
    "user": "root",
    "password": "admin",
    "database": "technical_test"
}

def parse_date(val):
    if not val:
        return None
    try:
        return datetime.fromisoformat(val)
    except ValueError:
        pass
    for fmt in ("%Y-%m-%d", "%Y-%m-%d %H:%M:%S", "%m-%Y"):
        try:
            return datetime.strptime(val, fmt)
        except ValueError:
            continue
    return None

def parse_decimal(val):
    """Convertit une chaîne en float et enlève % si nécessaire"""
    if val is None:
        return None
    if isinstance(val, (int, float)):
        return val
    try:
        return float(str(val).replace('%',''))
    except ValueError:
        return None

# Charger le JSON
with open('C:\\Technical_Test\\data\\GetEDAuditTrails.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

# Liste de colonnes
keys = [
    # liste complète de toutes les colonnes comme avant
]

# Créer la requête INSERT
placeholders = ",".join(["%s"] * len(keys))
columns = ",".join(keys)
sql = f"INSERT INTO EDAuditTrail ({columns}) VALUES ({placeholders})"

# Connexion MySQL
conn = mysql.connector.connect(**DB_CONFIG)
cursor = conn.cursor()

for item in data:
    values = []
    for k in keys:
        val = item.get(k)
        if "Date" in k or "date" in k:
            values.append(parse_date(val))
        elif k.startswith("Tocade") or k.startswith("Var_") or k.startswith("Total") or k.startswith("Score") or k.startswith("MaxMacroCat") or k.startswith("Beneish") or k.endswith("_EUR") or k.endswith("_PCT"):
            values.append(parse_decimal(val))
        else:
            values.append(val)
    cursor.execute(sql, tuple(values))

conn.commit()
cursor.close()
conn.close()
print("✅ Import terminé avec succès")