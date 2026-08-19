# Official All-India Ward Dataset Directory (LGD)

Drop official Government of India Local Government Directory (LGD) ward dataset files (CSV, XLSX, or JSON) into this directory.

Expected columns for ingestion:
- state_code
- state_name
- district_code
- district_name
- local_body_code
- local_body_name
- ward_code (Official LGD Ward Identifier)
- ward_name
- ward_type
- population (optional)
- children_0_6 (optional)
- female_population (optional)
- literacy_rate (optional)
- households (optional)

Run `POST /risk-map/import-wards` or `python backend/services/ward_service.py` to validate and ingest official ward records.
