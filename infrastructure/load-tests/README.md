# Load Testing with k6

## Run Smoke Test
```bash
k6 run --env API_URL=http://localhost:5000/api smoke.js
```

## Run Stress Test
```bash
k6 run --env API_URL=http://localhost:5000/api stress.js
```
