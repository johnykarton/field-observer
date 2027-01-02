# field-observer
Jednoduchá webová aplikace pro terénní dokumentaci pozorovacích bodů. Navržena pro použití na iPhonu v Safari – bez instalace, bez App Store.
K čemu to je
Při terénním průzkumu potřebuješ na jednom místě vidět:

kam přesně se díváš (azimut – geografický i magnetický)
jak je fotoaparát nakloněný (náklon β a γ)
kde stojíš (GPS)

Aplikace tato data sloučí do jednoho bodu, který si uložíš a exportuješ do CSV nebo GeoJSON pro další zpracování v QGIS.
Funkce

Geografický azimut (primární) + magnetický azimut s deklinací počítanou v telefonu (model WMM2025, platí do konce roku 2029)
Vodováha – vizuální 2D bublina + hodnoty β (předo-zadní) a γ (boční náklon)
GPS – souřadnice, nadmořská výška, přesnost
Uložení bodu – snapshot všech hodnot + volitelná poznámka / ID fotky
Export – CSV a GeoJSON kompatibilní s QGIS / QField
Body se ukládají průběžně v telefonu a zůstanou i po zavření aplikace (Safari a ikona na ploše mají každý svoje úložiště)
Po prvním otevření se spustí i bez signálu (nahoře svítí „připraveno offline“)
Nová verze se stáhne na pozadí a načte se až po klepnutí nebo při dalším spuštění
Nový projekt – vyprázdní seznam, před tím upozorní na nepotvrzený export, poslední projekt jde vrátit
Plán focení – nahrání bodů a větrníků z QGISu (viz níže), aplikace ukáže kam mířit a upozorní na odchylku nad 5° (u dalších fotek bodu, 1B, 1C, ji jen zapíše)
Funguje jako PWA – lze přidat na plochu jako ikonu

Jak spustit
Otevři v Safari na iPhonu:
https://johnykarton.github.io/field-observer/
Při prvním spuštění povol přístup k senzorům orientace. GPS se aktivuje automaticky.

⚠️ Používej Safari, ne Chrome. Chrome na iOS nemá přístup ke kompasu.

Plán focení
V QGISu exportuj vrstvu bodů focení a vrstvu větrníků do GeoJSON ve WGS 84 (EPSG:4326). V aplikaci klepni na Nahrát plán a vyber jeden nebo oba soubory najednou.

Body focení: číslo bodu ve sloupci cislo, bod, oznaceni, nazev nebo name, plánovaný azimut ve sloupci azimut nebo smer (ve stupních od zeměpisného severu)
Větrníky: název ve sloupci nazev nebo name. Poznají se podle názvu (VE1, VTE 2), podle sloupce typ, nebo podle názvu souboru či vrstvy
S větrníky se směr přepočítá podle místa, kde opravdu stojíš. Bez nich platí jen plánovaný azimut

Porovnává se údaj kompasu, chybu samotného kompasu aplikace nepozná.

Struktura exportu (CSV)

id                - Pořadové číslo bodu
timestamp         - Čas záznamu v UTC (ISO 8601)
lat / lon         - Souřadnice WGS-84
alt_m             - Nadmořská výška (m)
acc_m             - Přesnost GPS (m)
az_geo_deg        - Azimut – geografický sever (0–360°, 1 desetinné místo)
az_mag_deg        - Azimut – magnetický sever (0–360°, 1 desetinné místo)
decl_deg          - Magnetická deklinace použitá pro výpočet
tilt_beta_deg     - Náklon předo-zadní osa β
tilt_gamma_deg    - Náklon boční osa γ
note              - Poznámka / ID fotky
plan_point        - Bod plánu, se kterým se porovnávalo
plan_az_deg       - Azimut, kam se mělo mířit z místa uložení
plan_diff_deg     - Odchylka od plánu (+ vpravo, − vlevo)
