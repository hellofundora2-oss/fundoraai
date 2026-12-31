What our own server (Cloudflare) hands out. Every file is listed in site/files.json with its fingerprint, together with the safety rules it is sent with. No password and no secret key is in here.


## Family Budgeting rates

`rates.json` holds the flat prices, stamp duty and course costs. The page itself carries a copy of these numbers, so after a change run `python3 -I tools/update_rates.py --write`, then commit `rates.json` and `site/` to `live`. The script stops on numbers that look wrong or change a lot.
