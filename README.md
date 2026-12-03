# Aetheria – The Enchanted Sky Journal ✧

**Live app:** Add your Vercel URL here after deployment  
**Project type:** Responsive web dashboard using HTML, CSS, JavaScript, Chart.js, and two public APIs.

> “Where the Sky Meets Magic.”

Aetheria is a fairy-inspired weather and air-quality dashboard. It helps students and local communities explore how temperature, humidity, and particulate matter change over time in Cagayan de Oro, Iligan City, and Davao City.

## 1. Main question

**How do temperature and air-quality particle levels change over the next five days in selected Philippine cities?**

The dashboard is designed for students and community members who want an easy-to-read overview of forecast conditions. API values are model estimates and should not be treated as official health or emergency alerts.

## 2. Public APIs used

Both APIs are from Open-Meteo and do not require an API key for non-commercial use.

### API 1 – Open-Meteo Weather Forecast

- Documentation: https://open-meteo.com/en/docs
- Endpoint: `https://api.open-meteo.com/v1/forecast`
- Data used: `hourly.time`, `hourly.temperature_2m`, `hourly.relative_humidity_2m`, and `current.temperature_2m`, `current.apparent_temperature`, `current.relative_humidity_2m`.
- Example request URL (Cagayan de Oro):

```text
https://api.open-meteo.com/v1/forecast?latitude=8.4542&longitude=124.6319&hourly=temperature_2m%2Crelative_humidity_2m%2Cprecipitation&current=temperature_2m%2Crelative_humidity_2m%2Capparent_temperature&timezone=auto&forecast_days=5
```

### API 2 – Open-Meteo Air Quality

- Documentation: https://open-meteo.com/en/docs/air-quality-api
- Endpoint: `https://air-quality-api.open-meteo.com/v1/air-quality`
- Data used: `hourly.time`, `hourly.pm2_5`, and `hourly.pm10`.
- Example request URL (Cagayan de Oro):

```text
https://air-quality-api.open-meteo.com/v1/air-quality?latitude=8.4542&longitude=124.6319&hourly=pm2_5%2Cpm10&timezone=auto&forecast_days=5
```

**No API key is stored in the front-end.** These public endpoints are called directly from the browser.

## 3. Locations

| City | Latitude | Longitude |
|---|---:|---:|
| Cagayan de Oro | 8.4542 | 124.6319 |
| Iligan City | 8.2280 | 124.2452 |
| Davao City | 7.1907 | 125.4553 |

## 4. Chart plan and reasons

| Chart | Data | Chart type | Why this chart? |
|---|---|---|---|
| Temperature through time | Hourly temperature (°C) from Weather API | Line chart | Time is ordered data. A line shows rises and falls clearly. |
| Air quality particles | Hourly PM2.5 and PM10 (µg/m³) from Air Quality API | Two-series line chart | The two lines make it easy to compare two related numerical measurements over time. |
| Warmth & fine particles | Hourly temperature (°C) and PM2.5 (µg/m³), aligned by timestamp | Dual-axis line chart | Both variables share time labels but use different units and scales, so separate y-axes make comparison readable. |

Each chart includes a title, labeled axes with units, and a legend where multiple series are shown.

## 5. Data transformation

1. The city selector maps each city to its latitude and longitude.
2. JavaScript builds the request URLs using `URL` and `URLSearchParams`.
3. `Promise.all()` requests both APIs together.
4. The JSON response arrays are read from `hourly.time`, `hourly.temperature_2m`, `hourly.pm2_5`, and `hourly.pm10`.
5. Air-quality values are aligned to the weather timestamps using a JavaScript `Map`. This ensures the combined chart compares readings from matching hours.
6. The selected time range (24, 72, or 120 hours) slices the hourly arrays before chart rendering.
7. The current summary cards show temperature, feels-like temperature, humidity, and the closest hourly PM2.5 estimate.

## 6. Interactivity

- **City selector:** changes the latitude/longitude and reloads both APIs.
- **Time-range selector:** shows the next 24, 72, or 120 hours.
- **Refresh button:** requests fresh data.
- **Chart tooltips and legends:** users can inspect values and toggle chart series.
- **Responsive layout:** cards and charts adapt to mobile screens.

Before redrawing, the app calls `destroy()` on existing Chart.js instances to prevent duplicate charts. API failures display one clear status message.

## 7. Checks performed

Use this checklist while testing your own deployment:

- [ ] Both example API URLs open in a browser and return JSON.
- [ ] Browser DevTools Network tab shows successful API responses (HTTP 200).
- [ ] Browser Console has no errors.
- [ ] Changing the city reloads all charts.
- [ ] Changing the time range redraws the charts.
- [ ] Refresh button works.
- [ ] An API/network failure displays a readable error message.
- [ ] The live Vercel URL works on a phone.
- [ ] No API key or secret is committed to GitHub.

## 8. Screenshots and findings

Add your own screenshots after running and testing the app:

1. **Dashboard overview:** screenshot showing the selected city and summary cards.
2. **Temperature chart:** screenshot showing the line chart and its axes.
3. **Air quality chart:** screenshot showing PM2.5 and PM10.
4. **Combined chart:** screenshot showing temperature and PM2.5 with separate y-axes.
5. **Mobile view:** screenshot showing the app on a phone-sized screen.

### Findings (complete after observing live results)

Write 2–4 sentences based on your actual dashboard readings. For example, compare the highest and lowest temperature periods and describe whether PM2.5 and PM10 follow similar or different patterns. Do not write assumed results; use the values shown by your running app.

## 9. Run locally

No build tools are required.

1. Download or clone this repository.
2. Open the project folder.
3. Open `index.html` in a browser, or use the VS Code Live Server extension.
4. Make sure you have an internet connection because the app loads Chart.js and API data online.

## 10. Deploy to Vercel

1. Create a **public** GitHub repository named `aetheria-sky-journal`.
2. Upload `index.html`, `style.css`, `script.js`, `README.md`, and `vercel.json`.
3. Sign in to Vercel and choose **Add New → Project**.
4. Import the public GitHub repository.
5. For this static HTML project, leave the framework preset as **Other**. No build command is needed. The output directory can be `.`.
6. Deploy the project.
7. Open the Vercel URL on your phone and test the selectors and all charts.
8. Add the live URL to the top of this README.

## 11. Video demo (2–3 minutes)

Suggested presentation order:

1. Introduce Aetheria and its main question.
2. Show the city selector and change to another city.
3. Show the temperature chart.
4. Explain the PM2.5 and PM10 chart.
5. Explain why the combined chart has two y-axes.
6. Change the time range and refresh the dashboard.
7. Show the app on a phone.

## Credits

- Weather data: [Open-Meteo Weather Forecast API](https://open-meteo.com/en/docs)
- Air quality data: [Open-Meteo Air Quality API](https://open-meteo.com/en/docs/air-quality-api)
- Charts: [Chart.js](https://www.chartjs.org/)
