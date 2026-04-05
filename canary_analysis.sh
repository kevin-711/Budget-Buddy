#!/bin/bash

cd "$(dirname "$0")/.."
PROJECT_ROOT=$(pwd)

NGINX_CONF="$PROJECT_ROOT/nginx/nginx.conf"
CANARY_CONTAINER="budget_canary_backend"
CANARY_URL="http://localhost:4001"
HEALTH_ENDPOINT="/api/"
TEST_LOG_DURATION=15

promote() {
    echo "Promoting to Stable..."
    docker compose up -d --build backend_stable
    # Move back to 1% baseline
    sed -i 's/10%     backend_canary;/1%      backend_canary;/' "$NGINX_CONF"
    docker kill -s HUP budget_proxy
    echo "Successfully promoted deployment!"
    exit 0
}

reject() {
    echo "Analysis Failed. Rolling back..."
    # Immediate traffic diversion
    sed -i 's/10%     backend_canary;/1%      backend_canary;/' "$NGINX_CONF"
    docker kill -s HUP budget_proxy
    # Stop the faulty container
    docker compose stop backend_canary
    echo "System reverted to Stable."
    exit 1
}

echo "Starting analysis for container: $CANARY_CONTAINER"

# Check if the container is actually running
STATE=$(docker inspect -f '{{.State.Running}}' $CANARY_CONTAINER 2>/dev/null)
if [ "$STATE" != "true" ]; then
    echo "Canary container is not running."
    exit 1
fi

# Shift traffic to 10% for the soak period
echo "📡 Shifting 10% traffic to Canary..."
sed -i 's/1%      backend_canary;/10%     backend_canary;/' "$NGINX_CONF"
docker kill -s HUP budget_proxy

# Soak Period
echo "Waiting $TEST_LOG_DURATION seconds for soak..."
sleep $TEST_LOG_DURATION

# Check API endpoint
echo "🔍 Checking API endpoint: $CANARY_URL$HEALTH_ENDPOINT"
HTTP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$CANARY_URL$HEALTH_ENDPOINT")

if [ "$HTTP_STATUS" != "200" ]; then
    echo "API test failed with status $HTTP_STATUS."
    reject
fi

# Monitor logs for errors
echo "Scanning logs for errors..."
ERROR_COUNT=$(docker logs --since "${TEST_LOG_DURATION}s" $CANARY_CONTAINER 2>&1 | grep -Ei "error|exception|fatal|panic" | wc -l)

if [ "$ERROR_COUNT" -gt 0 ]; then
    echo "Detected $ERROR_COUNT error(s) in logs."
    docker logs $CANARY_CONTAINER | tail -n 5
    reject
fi

echo "ALL TESTS PASSED."
promote
