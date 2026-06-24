#!/bin/bash
while true; do
  # Check server
  curl -s -o /dev/null http://localhost:3456/ || {
    cd /c/Users/ASUS/Desktop/chat && nohup node server.js > /tmp/server.log 2>&1 &
    echo "$(date): Server restarted"
  }
  # Check tunnel  
  curl -sk --noproxy '*' https://asus-claude-chat.loca.lt -o /dev/null || {
    pkill -f localtunnel 2>/dev/null
    nohup npx localtunnel --port 3456 --subdomain asus-claude-chat > /tmp/lt3.log 2>&1 &
    echo "$(date): Tunnel restarted"
  }
  sleep 60
done
