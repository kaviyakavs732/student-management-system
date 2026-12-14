# OWASP ZAP testing guide

1. Run the app locally and use only your own test data.
2. Open OWASP ZAP and choose Automated Scan.
3. Target the local frontend (`http://localhost:5173`) or API (`http://localhost:5000`).
4. Start with a passive scan. Review alerts and affected URLs.
5. For active scanning, use only this local test environment that you own; active scans send attack-like requests and can modify/delete test data.
6. Review security headers, reflected/stored XSS, authentication handling, CORS and cookie flags.
7. Fix findings and re-run the scan. Record the date, ZAP version, scope, alerts and remediation.

Do not treat a ZAP scan as proof that an application is secure. Manually review findings and test authorization boundaries.
