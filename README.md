What our own server (Cloudflare) hands out. Every file is listed in site/files.json with its fingerprint, together with the safety rules it is sent with. No password and no secret key is in here.


## Family Budgeting rates

`rates.json` holds the flat prices, stamp duty and course costs. The page itself carries a copy of these numbers, so after a change run `python3 -I tools/update_rates.py --write`, then commit `rates.json` and `site/` to `live`. The script stops on numbers that look wrong or change a lot.

## Finance news, Nifty 50 and Sensex

`site/news.json` holds the news by day and the opening and closing points. The page loads it by itself, so a daily update never touches the page. Write the new day in a small file and run `python3 -I tools/update_news.py new.json --write` (the format is at the top of the script), then commit `site/news.json` and `site/files.json` to `live`.
